# Gids voor gRPC-streaming en abonnementbeheer

> **Complete gids** voor het werken met realtime abonnementen in PyMT5

Dit document behandelt:

- ✅ **Hoe je je correct abonneert** op marktdata-streams
- ✅ **Hoe je abonnementen stopt** zonder resource-lekken
- ✅ **Veelvoorkomende patronen** van eenvoudig tot geavanceerd
- ✅ **Architectuur** en ingebouwde veiligheidsmechanismen
- ✅ **Probleemoplossing** en best practices

---

## Inhoudsopgave

1. [Snelstart - eenvoudig abonnement](#snelstart-eenvoudig-abonnement)
2. [Beschikbare streaming-methoden](#beschikbare-streaming-methoden)
3. [Complete patronen (eenvoudig → geavanceerd)](#complete-patronen-eenvoudig-geavanceerd)
4. [Probleem: waarom streams beheer nodig hebben](#probleem-waarom-streams-beheer-nodig-hebben)
5. [Oplossingen en best practices](#oplossingen-en-best-practices)
6. [Geavanceerde voorbeelden met enums](#geavanceerde-voorbeelden-met-enums)
7. [Meerdere gelijktijdige streams](#meerdere-gelijktijdige-streams)
8. [Architectuur en veiligheid](#architectuur-opmerkingen)
9. [Probleemoplossing](#probleemoplossing-en-async-task-lekken)

---

## Snelstart - eenvoudig abonnement

### 1️⃣ Eenvoudigste patroon (auto-timeout)

**Gebruik asyncio.wait_for** - stopt automatisch nadat de tijd verstrijkt:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Verbinding opzetten
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream 10 seconden - stopt automatisch!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream afgerond")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(main())
```

**Wanneer gebruiken:** snelle voorbeelden, testen, korte monitoring-sessies

---

### 2️⃣ Patroon met handmatige controle

**Voor volledige controle** - jij bepaalt wanneer je stopt:

```python
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Maak een cancellation-event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prijs: {tick.bid:.5f}")

    # Start monitoren op de achtergrond
    monitor_task = asyncio.create_task(monitor_prices())

    # ... doe ander werk ...

    # Stop wanneer nodig
    await asyncio.sleep(5)
    cancel_event.set()  # Signaleer de stream om te stoppen
    await asyncio.sleep(0.5)  # Geef de stream tijd om op te ruimen

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(main())
```

**Wanneer gebruiken:** langdurige monitoring, achtergrondservices, productieapplicaties

---

## Beschikbare streaming-methoden

### MT5Account (low-level streams)

Alle streaming-methoden geven **async generators** terug die data-objecten leveren.

| Methode | Beschrijving | Geeft terug (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Realtime price ticks voor symbolen | `OnSymbolTickData` |
| `on_trade()` | Trade-events (orders uitgevoerd, gewijzigd, enz.) | `OnTradeData` |
| `on_position_profit()` | Positie-P&L-updates | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Order-/positie-tickets | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Low-level trade-transactie-events | `OnTradeTransactionData` |

**Allemaal ondersteunen ze de `cancellation_event`-parameter om netjes te stoppen!**

**Documentatie:**

- [Overzicht streaming-methoden](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Voorbeelden:**

- `examples/1_lowlevel/03_streaming_methods.py` - low-level streaming-voorbeelden

- `examples/2_service/05_service_streaming.py` - mid-level streaming-voorbeelden

---

## Complete patronen (eenvoudig → geavanceerd)

### Patroon 1: snel voorbeeld (5-10 seconden)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ✅ Auto-timeout - perfect om te testen
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(quick_stream_example())
# Stopt automatisch na 5 ticks of 10 seconden ✅
```

---

### Patroon 2: event-gelimiteerde streaming

```python
async def event_limited_streaming():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Max events ({max_events}) bereikt - stoppen")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Wacht op nette opruiming
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(event_limited_streaming())
```

---

### Patroon 3: voorwaardelijke stop

```python
async def condition_based_stop():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    try:
        # ✅ Stop wanneer aan een specifieke voorwaarde is voldaan
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prijs: {tick.bid:.5f}")

            # Stop als de prijs een drempel overschrijdt
            if tick.bid > 1.10000:
                print("Doelprijs bereikt!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(condition_based_stop())
```

---

### Patroon 4: achtergrondservice met handmatige controle

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start monitoren op de achtergrond"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Interne monitoring-loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Verwerk elke tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Jouw logica hier...

    async def stop(self):
        """Stop monitoren netjes"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Geef tijd om op te ruimen
            await self.task

# Gebruik:
async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Monitoren... Druk op Ctrl+C om te stoppen")
    await asyncio.sleep(30)  # Monitor 30 seconden

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(main())
```

---

## Probleem: waarom streams beheer nodig hebben

Bij het werken met gRPC-streaming in PyMT5 is het begrijpen van de levenscyclus van de stream cruciaal:

**Stream-abonnementen** (`on_symbol_tick`, `on_trade`, enz.) zijn **actieve async-tasks met netwerkverbindingen** die blijven draaien totdat ze expliciet worden gestopt.

---

## Uitleg van het probleem

### Wat er gebeurt zonder correcte opruiming

```python
# ❌ SLECHT: stream blijft eeuwig draaien
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEEM: stream draait nog op de achtergrond!
                   # ❌ PROBLEEM: gRPC-verbinding niet gesloten!

    # ❌ Stream blijft resources verbruiken
    # ❌ Netwerkverbinding blijft open
    # ❌ Geheugen hoopt zich geleidelijk op
```

**Resultaat:**

- Achtergrond-async-task blijft resources verbruiken
- MT5-terminal blijft updates sturen
- **Async-task-lek** - tasks hopen zich op in de event loop
- Netwerkverbinding blijft open
- Meerdere verlaten streams = **ernstig resource-lek**

---

## Oplossingen en best practices

## Oplossing 1: gebruik altijd cancellation_event ✅

### Patroon 1: maak cancellation_event vroeg aan

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ CRUCIAAL: maak een cancellation-event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Geef door aan de stream
        ):
            tick = tick_data.symbol_tick
            print(f"Prijs: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECT: signaleer om te stoppen
                break

    finally:
        # ✅ CRUCIAAL: geef de stream tijd om op te ruimen
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(proper_cancellation())
```

### Patroon 2: timeout met asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Prijs: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Stopt automatisch na 30 seconden
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream heeft de timeout bereikt")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(timeout_pattern())
```

---

## Oplossing 2: ruim altijd op in het finally-blok ✅

**CRUCIAAL:** verbreek altijd en wacht op het opruimen van de stream

### ✅ CORRECT - correcte opruiming

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Verwerk data...
            pass

    finally:
        # ✅ CRUCIAAL: correcte opruimvolgorde
        # Stap 1: signaleer alle streams om te stoppen
        cancel_event.set()

        # Stap 2: wacht op nette opruiming (0,5-1,0 seconden)
        await asyncio.sleep(0.5)

        # Stap 3: sluit het gRPC-kanaal
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(proper_cleanup())
```

---

## Veelgemaakte streaming-fouten

### ❌ Fout 1: geen cancellation-event

```python
# ❌ FOUT: geen manier om de stream netjes te stoppen
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Als je wilt stoppen - JE KUNT NIET netjes stoppen!
```

**Oplossing:**
```python
# ✅ CORRECT: kan altijd netjes stoppen
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nu kun je cancel_event.set() aanroepen om te stoppen
```

---

### ❌ Fout 2: break zonder opruiming

```python
# ❌ FOUT: break ruimt geen resources op
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream draait nog!

    # ❌ Geen opruiming - resources lekken!
```

**Oplossing:**
```python
# ✅ CORRECT: nette opruiming in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Tijd om op te ruimen
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")
```

---

### ❌ Fout 3: geen disconnect

```python
# ❌ FOUT: kanaal nooit gesloten
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Verwerk...
        pass

    # ❌ Vergeten te verbreken - verbinding lekt!
```

**Oplossing:**
```python
# ✅ CORRECT: verbreek altijd in finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Verwerk...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRUCIAAL: sluit het gRPC-kanaal
```

---

## Geavanceerde voorbeelden met enums

### Voorbeeld 1: filter trade-events op type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitor trade-events en filter op type met protobuf-enums.
    Laat zien hoe je met SUB_ENUM_TRADE_TRANSACTION_TYPE werkt.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Protobuf-enums gebruiken om te filteren
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Trade-transacties monitoren (gefilterd op type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filter op transactietype met enums
                if tx.type == ORDER_ADD:
                    print(f"[NIEUWE ORDER] Ticket={tx.order_ticket}, Symbool={tx.symbol}, "
                          f"Prijs={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER VERWIJDERD] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NIEUWE DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbool={tx.symbol}, Prijs={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(filter_trade_events())
```

---

### Voorbeeld 2: sorteer en filter posities op winst

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitor positie-winsten en sorteer op P&L.
    Laat geavanceerde dataverwerking met streaming zien.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Posities monitoren (gesorteerd op winst)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Verzamel alle bijgewerkte posities
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sorteer op winst (aflopend - winnaars eerst)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Totaal posities: {len(positions_sorted)}")
            print(f"{'Symbool':<10} {'Ticket':<10} {'Winst':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Toon top 5 winnaars en top 5 verliezers
            for pos in positions_sorted[:5]:  # Top 5 winnaars
                status = "✅ WINST" if pos.profit > 0 else "❌ VERLIES"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... middelste posities weggelaten ...")

            for pos in positions_sorted[-5:]:  # Top 5 verliezers
                status = "✅ WINST" if pos.profit > 0 else "❌ VERLIES"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Bereken statistieken
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Totaal P&L: {total_profit:+.2f} | Winnaars: {winners} | Verliezers: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Voorbeeld 3: filter orders op state en type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitor trade-events en filter orders op state en type.
    Laat complex filteren met meerdere enums zien.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definieer enum-waarden om te filteren
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Pending orders monitoren (gefilterd op state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Verwerk nieuwe orders - filter alleen pending limit orders
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NIEUWE PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Verwerk orders met gewijzigde state - toon alleen filled of cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} is uitgevoerd: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} is geannuleerd: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Voorbeeld 4: tick-aggregatie over meerdere symbolen met sortering

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregeer ticks van meerdere symbolen en sorteer op spread.
    Laat geavanceerde dataverwerking met meerdere symbolen zien.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Houd de laatste tick per symbool bij
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)} symbolen monitoren, sorteren op spread...")
        print("-" * 80)

        update_interval = 5  # Print gesorteerde resultaten elke 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Werk de laatste tick voor het symbool bij
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Toon elke N ticks een gesorteerd overzicht
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-overzicht (gesorteerd op spread):")
                print("-" * 80)
                print(f"{'Rang':<6} {'Symbool':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Bereken spreads en sorteer
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sorteer op spread (oplopend - kleinste eerst)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Toon gesorteerde resultaten
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Voor 4-cijferige paren
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Totaal ontvangen ticks: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Meerdere gelijktijdige streams

### Voorbeeld: draai meerdere streams tegelijk

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Draai meerdere streaming-methoden gelijktijdig.
    Laat correct beheer van meerdere streams zien.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Eén cancellation-event voor ALLE streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitor tick-data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK-FOUT] {e}")

    async def stream_trades():
        """Monitor trade-events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Event ontvangen: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE-FOUT] {e}")

    async def stream_profits():
        """Monitor positie-winsten"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} posities bijgewerkt")
        except Exception as e:
            print(f"[PROFIT-FOUT] {e}")

    async def auto_stop(duration: float):
        """Automatisch stoppen na duur"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Automatisch stoppen na {duration} seconden...")
        cancel_event.set()

    try:
        print("Meerdere gelijktijdige streams starten...")
        print("-" * 60)

        # ✅ Draai alle streams gelijktijdig
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop alles na 30 seconden
        )

    finally:
        # ✅ Zorg dat het cancellation-event is gezet
        cancel_event.set()

        # ✅ Wacht tot alle streams zijn opgeruimd
        await asyncio.sleep(0.5)

        # ✅ Verbreek (sluit het kanaal)
        try:
            await account.disconnect()
            print("[DONE] Alle streams netjes gestopt")
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Architectuur-opmerkingen

### Hoe Python-streaming werkt in MT5Account

**🔑 Cruciaal om te begrijpen:**

**ALLE streaming-methoden** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) gebruiken intern **hetzelfde verborgen mechanisme**: `execute_stream_with_reconnect`.

Dit is waarom:
- Het gedrag van de while-lus geldt voor **ALLE** streaming-operaties
- Het `cancellation_event`-mechanisme is vereist voor **ALLE** streaming-methoden
- De regels voor resource-opruiming zijn **identiek** voor alle streaming-operaties

**Gebruikers zien dit niet rechtstreeks** - wanneer je `account.on_symbol_tick()` aanroept, roept het intern `execute_stream_with_reconnect` aan, dat de oneindige herverbindingslus bevat.

**Datastroom:**

```
Gebruikerscode (async for-lus)
    ↓
Async generator (levert data)
    ↓
execute_stream_with_reconnect (achtergrond-async-task)
    ↓
gRPC ClientStream
    ↓
Netwerk (naar MT5-terminal)
```

**Doorgifte van cancellation:**
```
Gebruikerscode → cancellation_event → async generator → gRPC-aanroep → Netwerk
```

**Wanneer je cancellation_event zet:**

1. De gebruiker roept `cancel_event.set()` aan in zijn code
2. De while-lus controleert de voorwaarde bij de volgende iteratie:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Na .set() → beide voorwaarden False → lus STOPT
   ```
3. De huidige iteratie eindigt (async for levert de laatste data)
4. Het `finally`-blok wordt uitgevoerd → `stream.cancel()` sluit de gRPC-stream ✅
5. De lus breekt af (geen nieuwe streams gemaakt)
6. De netwerkverbinding sluit
7. Resources vrijgegeven ✅

**Belangrijk inzicht:** de while-lus controleert `cancellation_event.is_set()` **bij elke iteratie**. Het aanroepen van `.set()` zorgt dat de lus stopt nadat de huidige stream klaar is.

### Opruimmechanisme van MT5Account

⚠️ **Belangrijk:** dit mechanisme is **intern voor ALLE streaming-methoden**. Wanneer je een streaming-methode aanroept (`on_symbol_tick`, `on_trade`, enz.), gebruik je in werkelijkheid `execute_stream_with_reconnect` achter de schermen.

De methode `execute_stream_with_reconnect` heeft ingebouwde herverbindingslogica met automatische stream-opruiming:

```python
# In MT5Account (echte structuur)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ CRUCIAAL: oneindige herverbindingslus
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Geef data aan de gebruiker
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Netwerk-error → probeer opnieuw te verbinden
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Sluit ALTIJD de huidige gRPC-stream

        # Herverbindingslogica
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Lus gaat door → maakt een NIEUWE stream
        else:
            break  # Alleen hier verlaten
```

**Wat dit betekent:**

✅ **Wat het WEL doet:**
- Sluit de huidige gRPC-stream automatisch (in het `finally`-blok)
- Handelt netwerk-errors af met automatische herverbinding
- Ruimt resources op voor elke afzonderlijke stream

⚠️ **Wat het NIET doet:**
- **De herverbindingslus stoppen** zonder `cancellation_event`
- **Voorkomen dat nieuwe streams** worden gemaakt

**Cruciaal om te begrijpen:**

```python
# ❌ ZONDER cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Geen cancellation_event!
    if count >= 10:
        break  # Gebruiker breekt af → huidige stream sluit ✅
                # MAAR while-lus gaat door → maakt een NIEUWE stream ❌
                # → LEAK: verweesde stream blijft draaien

# ✅ MET cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stopt de while-lus ✅
        break               # Huidige stream sluit ✅
                            # → SCHOON: geen nieuwe streams gemaakt
```

**Kortom:**

- ✅ `stream.cancel()` ruimt de **huidige** stream op
- ❌ **Alleen** `cancellation_event.set()` stopt de **herverbindings-while-lus**
- 🔑 **Hoe het werkt**: `while cancellation_event is None or not cancellation_event.is_set()` controleert bij elke iteratie
- 🔴 **Zonder cancellation_event** → while-voorwaarde is altijd True → lus draait eeuwig → **LEAK**
- 🔴 **Met cancellation_event maar zonder .set()** → while-voorwaarde blijft True → lus draait eeuwig → **LEAK**
- ✅ **Met cancellation_event.set()** → while-voorwaarde wordt False → lus stopt → **CLEAN**
- ✅ **Je MOET `disconnect()` aanroepen** om de gRPC-verbinding vrij te geven (het sluit het kanaal)

---

## Aanbevelingen

### ✅ DOEN:

1. **Gebruik altijd `cancellation_event`** bij streaming-methoden
2. **Roep altijd `cancel_event.set()` aan** voordat je afsluit
3. **Gebruik altijd `try/finally`-blokken** voor opruiming
4. **Wacht altijd 0,5-1,0 seconden** na het zetten van cancellation_event
5. **Verbreek altijd** in het finally-blok: `await account.disconnect()`
6. **Gebruik `asyncio.wait_for()`** voor automatische timeouts
7. **Gebruik `asyncio.gather()`** om meerdere streams gelijktijdig te draaien

### ❌ NIET DOEN:

1. **Start nooit streaming zonder cancellation_event**
2. **Breek nooit uit de lus zonder cancellation_event te zetten**
3. **Vergeet nooit het finally-blok** met opruimcode
4. **Sla nooit de wachtperiode over** na cancellation
5. **Laat het kanaal nooit open** na streaming
6. **Negeer nooit exceptions** van streams

---

## Probleemoplossing en async-task-lekken

### Controleren op task-lekken

```python
import asyncio

async def check_task_leaks():
    # Vóór het streamen
    before = len(asyncio.all_tasks())
    print(f"Tasks ervoor: {before}")

    # Jouw streaming-code hier...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Waarschuwing bij verbreken: {e}")

    # Na het streamen (wacht even op opruiming)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks erna: {after}")
    print(f"Gelekte tasks: {after - before}")
    # Zou 0-1 moeten zijn als het correct is opgeruimd

asyncio.run(check_task_leaks())
```

### Openstaande tasks debuggen

```python
import asyncio

async def debug_pending_tasks():
    # Haal alle tasks op
    tasks = asyncio.all_tasks()

    print(f"Totaal openstaande tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  DRAAIT NOG!")
        print()
```

### Veelvoorkomende lek-patronen

1. **cancellation_event niet gebruiken:**
   ```python
   # ❌ Lek: stream stopt nooit
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event-parameter vergeten
       pass
   ```

2. **cancellation_event niet zetten:**
   ```python
   # ❌ Lek: stream blijft draaien na break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() vergeten
   ```

3. **Kanaal niet sluiten:**
   ```python
   # ❌ Lek: verbinding blijft open
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() vergeten
   ```

---

## Zie ook

* **[Overzicht streaming-methoden](../MT5Account/MT5Account.Master.Overview.md)** - Volledige documentatie van streaming-methoden
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Referentie voor tick-streaming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Referentie voor trade-events
* **[Python asyncio-documentatie](https://docs.python.org/3/library/asyncio.html)** - Officiële asyncio-gids
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Officiële gRPC Python-gids

---

**Onthoud:** streams zijn krachtige tools voor realtime marktdata, maar ze vereisen correct beheer van de levenscyclus. Beheers cancellation_event, ruim altijd op in finally-blokken, en je streaming-code wordt robuust en lekvrij. Veel plezier met streamen! 🚀
