# Guide til gRPC-streaming og håndtering af abonnementer

> **Komplet guide** til at arbejde med realtidsabonnementer i PyMT5

Dette dokument dækker:

- ✅ **Sådan abonnerer du korrekt** på markedsdata-streams
- ✅ **Sådan stopper du abonnementer** uden ressourcelækager
- ✅ **Almindelige mønstre** fra simple til avancerede
- ✅ **Arkitektur** og indbyggede sikkerhedsmekanismer
- ✅ **Fejlfinding** og best practices

---

## Indholdsfortegnelse

1. [Hurtig start - simpelt abonnement](#hurtig-start-simpelt-abonnement)
2. [Tilgængelige streaming-metoder](#tilgngelige-streaming-metoder)
3. [Komplette mønstre (simple → avancerede)](#komplette-mnstre-simple-avancerede)
4. [Problem: Hvorfor streams skal håndteres](#problem-hvorfor-streams-skal-handteres)
5. [Løsninger og best practices](#lsninger-og-best-practices)
6. [Avancerede eksempler med enums](#avancerede-eksempler-med-enums)
7. [Flere samtidige streams](#flere-samtidige-streams)
8. [Arkitektur og sikkerhed](#arkitekturnoter)
9. [Fejlfinding](#fejlfinding-og-lkager-af-async-tasks)

---

## Hurtig start - simpelt abonnement

### 1️⃣ Det enkleste mønster (auto-timeout)

**Brug asyncio.wait_for** - stopper automatisk, når tiden er udløbet:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Opsæt forbindelse
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream i 10 sekunder - stopper automatisk!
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
        print("Stream afsluttet")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(main())
```

**Hvornår bruges det:** Hurtige eksempler, test, korte overvågningssessioner

---

### 2️⃣ Mønster med manuel kontrol

**Til fuld kontrol** - du bestemmer, hvornår der skal stoppes:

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

    # ✅ Opret cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

    # Start overvågning i baggrunden
    monitor_task = asyncio.create_task(monitor_prices())

    # ... lav andet arbejde ...

    # Stop når det er nødvendigt
    await asyncio.sleep(5)
    cancel_event.set()  # Signalér at streamen skal stoppe
    await asyncio.sleep(0.5)  # Giv streamen tid til oprydning

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(main())
```

**Hvornår bruges det:** Langvarig overvågning, baggrundstjenester, produktionsapplikationer

---

## Tilgængelige streaming-metoder

### MT5Account (lavniveau-streams)

Alle streaming-metoder returnerer **async generators**, der yielder dataobjekter.

| Metode | Beskrivelse | Returnerer (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Realtids-pris-ticks for symboler | `OnSymbolTickData` |
| `on_trade()` | Handelshændelser (ordrer udført, redigeret osv.) | `OnTradeData` |
| `on_position_profit()` | P&L-opdateringer for positioner | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets for ordrer/positioner | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Lavniveau-handelstransaktionshændelser | `OnTradeTransactionData` |

**Alle understøtter parameteren `cancellation_event` til at stoppe kontrolleret!**

**Dokumentation:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Eksempler:**

- `examples/1_lowlevel/03_streaming_methods.py` - Lavniveau-streaming-eksempler

- `examples/2_service/05_service_streaming.py` - Mellemniveau-streaming-eksempler

---

## Komplette mønstre (simple → avancerede)

### Mønster 1: Hurtigt eksempel (5-10 sekunder)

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
        # ✅ Auto-timeout - perfekt til test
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
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(quick_stream_example())
# Stopper automatisk efter 5 ticks eller 10 sekunder ✅
```

---

### Mønster 2: Hændelsesbegrænset streaming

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
                print(f"Maks. antal hændelser ({max_events}) nået - stopper")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Vent på kontrolleret oprydning
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(event_limited_streaming())
```

---

### Mønster 3: Betinget stop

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
        # ✅ Stop når en bestemt betingelse er opfyldt
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

            # Stop hvis prisen krydser grænsen
            if tick.bid > 1.10000:
                print("Målpris nået!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(condition_based_stop())
```

---

### Mønster 4: Baggrundstjeneste med manuel kontrol

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start overvågning i baggrunden"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Intern overvågningsløkke"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Behandl hver tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Din logik her...

    async def stop(self):
        """Stop overvågningen kontrolleret"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Giv tid til oprydning
            await self.task

# Brug:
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

    print("Overvåger... Tryk Ctrl+C for at stoppe")
    await asyncio.sleep(30)  # Overvåg i 30 sekunder

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(main())
```

---

## Problem: Hvorfor streams skal håndteres

Når du arbejder med gRPC-streaming i PyMT5, er det afgørende at forstå streamens livscyklus:

**Stream-abonnementer** (`on_symbol_tick`, `on_trade` osv.) er **aktive async-tasks med netværksforbindelser**, der fortsætter med at køre, indtil de stoppes eksplicit.

---

## Forklaring af problemet

### Hvad der sker uden korrekt oprydning

```python
# ❌ DÅRLIGT: Streamen fortsætter med at køre for evigt
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Streamen kører stadig i baggrunden!
                   # ❌ PROBLEM: gRPC-forbindelsen er ikke lukket!

    # ❌ Streamen fortsætter med at forbruge ressourcer
    # ❌ Netværksforbindelsen forbliver åben
    # ❌ Hukommelsen hober sig gradvist op
```

**Resultat:**

- Baggrunds-async-task fortsætter med at forbruge ressourcer
- MT5-terminalen fortsætter med at sende opdateringer
- **Async-task-lækage** - tasks hober sig op i event loop
- Netværksforbindelsen forbliver åben
- Flere forladte streams = **alvorlig ressourcelækage**

---

## Løsninger og best practices

## Løsning 1: Brug altid cancellation_event ✅

### Mønster 1: Opret cancellation_event tidligt

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITISK: Opret cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Send til streamen
        ):
            tick = tick_data.symbol_tick
            print(f"Pris: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ KORREKT: Signalér at der skal stoppes
                break

    finally:
        # ✅ KRITISK: Giv streamen tid til oprydning
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(proper_cancellation())
```

### Mønster 2: Timeout med asyncio.wait_for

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
                print(f"Pris: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Stopper automatisk efter 30 sekunder
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Streamen nåede timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(timeout_pattern())
```

---

## Løsning 2: Ryd altid op i finally-blokken ✅

**KRITISK:** Kald altid disconnect og vent på, at streamen rydder op

### ✅ KORREKT - Korrekt oprydning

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
            # Behandl data...
            pass

    finally:
        # ✅ KRITISK: Korrekt oprydningssekvens
        # Trin 1: Signalér at alle streams skal stoppe
        cancel_event.set()

        # Trin 2: Vent på kontrolleret oprydning (0,5-1,0 sekunder)
        await asyncio.sleep(0.5)

        # Trin 3: Luk gRPC-kanalen
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(proper_cleanup())
```

---

## Almindelige streaming-fejl

### ❌ Fejl 1: Ingen cancellation event

```python
# ❌ FORKERT: Ingen måde at stoppe streamen kontrolleret på
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Hvis du vil stoppe - KAN DU IKKE stoppe kontrolleret!
```

**Løsning:**
```python
# ✅ KORREKT: Kan stoppe kontrolleret når som helst
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nu kan cancel_event.set() kaldes for at stoppe
```

---

### ❌ Fejl 2: Break uden oprydning

```python
# ❌ FORKERT: Break rydder ikke ressourcer op
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Streamen kører stadig!

    # ❌ Ingen oprydning - ressourcer lækker!
```

**Løsning:**
```python
# ✅ KORREKT: Korrekt oprydning i finally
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
        await asyncio.sleep(0.5)  # ✅ Oprydningstid
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")
```

---

### ❌ Fejl 3: Ingen disconnect

```python
# ❌ FORKERT: Kanalen lukkes aldrig
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Behandl...
        pass

    # ❌ Glemte at kalde disconnect - forbindelseslækage!
```

**Løsning:**
```python
# ✅ KORREKT: Kald altid disconnect i finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Behandl...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITISK: lukker gRPC-kanalen
```

---

## Avancerede eksempler med enums

### Eksempel 1: Filtrér handelshændelser efter type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Overvåg handelshændelser og filtrér efter type ved hjælp af protobuf-enums.
    Viser, hvordan man arbejder med SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Brug af protobuf-enums til filtrering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Overvåger handelstransaktioner (filtreret efter type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrér efter transaktionstype ved hjælp af enums
                if tx.type == ORDER_ADD:
                    print(f"[NY ORDRE] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Pris={tx.price:.5f}, Volumen={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDRE SLETTET] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NY HANDEL] Handel={tx.deal_ticket}, Ordre={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Pris={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(filter_trade_events())
```

---

### Eksempel 2: Sortér og filtrér positioner efter profit

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Overvåg positioners profit og sortér efter P&L.
    Viser avanceret databehandling med streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Overvåger positioner (sorteret efter profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Saml alle opdaterede positioner
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sortér efter profit (faldende - vindere først)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[OPDATERING] Positioner i alt: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Vis top 5 vindere og top 5 tabere
            for pos in positions_sorted[:5]:  # Top 5 vindere
                status = "✅ PROFIT" if pos.profit > 0 else "❌ TAB"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... midterste positioner udeladt ...")

            for pos in positions_sorted[-5:]:  # Top 5 tabere
                status = "✅ PROFIT" if pos.profit > 0 else "❌ TAB"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Beregn statistik
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Vindere: {winners} | Tabere: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Eksempel 3: Filtrér ordrer efter state og type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Overvåg handelshændelser og filtrér ordrer efter state og type.
    Viser kompleks filtrering ved hjælp af flere enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definér enum-værdier til filtrering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Overvåger afventende ordrer (filtreret efter state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Behandl nye ordrer - filtrér kun afventende limit-ordrer
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NY AFVENTENDE] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Behandl ordrer med ændret state - vis kun udfyldte eller annullerede
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[UDFYLDT] Ordre #{current.ticket} blev udfyldt: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[ANNULLERET] Ordre #{current.ticket} blev annulleret: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Eksempel 4: Tick-aggregering på tværs af symboler med sortering

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregér ticks fra flere symboler og sortér efter spread.
    Viser avanceret databehandling med flere symboler.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Hold styr på den seneste tick for hvert symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Overvåger {len(symbols)} symboler, sorterer efter spread...")
        print("-" * 80)

        update_interval = 5  # Udskriv sorterede resultater for hver 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Opdatér seneste tick for symbolet
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Vis en sorteret oversigt for hver N ticks
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-oversigt (sorteret efter spread):")
                print("-" * 80)
                print(f"{'Rang':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Beregn spreads og sortér
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sortér efter spread (stigende - mindste først)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Vis sorterede resultater
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For par med 4 decimaler
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Modtagne ticks i alt: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Flere samtidige streams

### Eksempel: Kør flere streams samtidig

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Kør flere streaming-metoder samtidig.
    Viser korrekt håndtering af flere streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Én cancellation event for ALLE streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Overvåg tick-data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Overvåg handelshændelser"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Hændelse modtaget: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Overvåg positioners profit"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positioner opdateret")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Automatisk stop efter varighed"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Stopper automatisk efter {duration} sekunder...")
        cancel_event.set()

    try:
        print("Starter flere samtidige streams...")
        print("-" * 60)

        # ✅ Kør alle streams samtidig
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop alle efter 30 sekunder
        )

    finally:
        # ✅ Sørg for, at cancellation event er sat
        cancel_event.set()

        # ✅ Vent på, at alle streams rydder op
        await asyncio.sleep(0.5)

        # ✅ Disconnect (lukker kanalen)
        try:
            await account.disconnect()
            print("[DONE] Alle streams stoppet kontrolleret")
        except Exception as e:
            print(f"⚠️  Advarsel ved disconnect: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Arkitekturnoter

### Sådan fungerer Python-streaming i MT5Account

**🔑 Afgørende forståelse:**

**ALLE streaming-metoder** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) bruger internt den **samme skjulte mekanisme**: `execute_stream_with_reconnect`.

Derfor:
- Adfærden i while-løkken gælder for **ALLE** streaming-operationer
- `cancellation_event`-mekanismen er påkrævet for **ALLE** streaming-metoder
- Reglerne for ressourceoprydning er **identiske** for alle streaming-operationer

**Brugere ser ikke dette direkte** - når du kalder `account.on_symbol_tick()`, kalder den internt `execute_stream_with_reconnect`, som indeholder den uendelige reconnection-løkke.

**Dataflow:**

```
Brugerkode (async for-løkke)
    ↓
Async generator (yielder data)
    ↓
execute_stream_with_reconnect (baggrunds-async-task)
    ↓
gRPC ClientStream
    ↓
Netværk (til MT5-terminal)
```

**Udbredelse af cancellation:**
```
Brugerkode → cancellation_event → async generator → gRPC-kald → Netværk
```

**Når du sætter cancellation_event:**

1. Brugeren kalder `cancel_event.set()` i sin kode
2. While-løkken tjekker betingelsen ved næste iteration:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Efter .set() → begge betingelser er False → løkken STOPPER
   ```
3. Den aktuelle iteration afsluttes (async for yielder de sidste data)
4. `finally`-blokken udføres → `stream.cancel()` lukker gRPC-streamen ✅
5. Løkken afbrydes (ingen nye streams oprettes)
6. Netværksforbindelsen lukkes
7. Ressourcer frigives ✅

**Vigtig indsigt:** While-løkken tjekker `cancellation_event.is_set()` **ved hver iteration**. Et kald til `.set()` får løkken til at afslutte, når den aktuelle stream er færdig.

### Oprydningsmekanisme i MT5Account

⚠️ **Vigtigt:** Denne mekanisme er **intern i ALLE streaming-metoder**. Når du kalder en vilkårlig streaming-metode (`on_symbol_tick`, `on_trade` osv.), bruger du i virkeligheden `execute_stream_with_reconnect` bag kulisserne.

Metoden `execute_stream_with_reconnect` har indbygget reconnection-logik med automatisk stream-oprydning:

```python
# I MT5Account (reel struktur)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITISK: Uendelig reconnection-løkke
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Yield data til brugeren
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Netværksfejl → forsøg reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Lukker ALTID den aktuelle gRPC-stream

        # Reconnection-logik
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Løkken fortsætter → opretter NY stream
        else:
            break  # Afslut kun her
```

**Hvad dette betyder:**

✅ **Hvad den GØR:**
- Lukker den aktuelle gRPC-stream automatisk (i `finally`-blokken)
- Håndterer netværksfejl med automatisk reconnection
- Rydder ressourcer op for hver enkelt stream

⚠️ **Hvad den IKKE gør:**
- **Stopper reconnection-løkken** uden `cancellation_event`
- **Forhindrer** at nye streams oprettes

**Afgørende forståelse:**

```python
# ❌ UDEN cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Ingen cancellation_event!
    if count >= 10:
        break  # Bruger afbryder → aktuel stream lukkes ✅
                # MEN while-løkken fortsætter → opretter NY stream ❌
                # → LÆKAGE: forældreløs stream fortsætter med at køre

# ✅ MED cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stopper while-løkken ✅
        break               # Aktuel stream lukkes ✅
                            # → RENT: ingen nye streams oprettes
```

**Konklusion:**

- ✅ `stream.cancel()` rydder op efter den **aktuelle** stream
- ❌ **Kun** `cancellation_event.set()` stopper **reconnection-while-løkken**
- 🔑 **Sådan virker det**: `while cancellation_event is None or not cancellation_event.is_set()` tjekker ved hver iteration
- 🔴 **Uden cancellation_event** → while-betingelsen er altid True → løkken kører for evigt → **LÆKAGE**
- 🔴 **Med cancellation_event men uden .set()** → while-betingelsen forbliver True → løkken kører for evigt → **LÆKAGE**
- ✅ **Med cancellation_event.set()** → while-betingelsen bliver False → løkken stopper → **RENT**
- ✅ **Du SKAL kalde `disconnect()`** for at frigive gRPC-forbindelsen (den lukker kanalen)

---

## Anbefalinger

### ✅ GØR:

1. **Brug altid `cancellation_event`** sammen med streaming-metoder
2. **Kald altid `cancel_event.set()`** før du afslutter
3. **Brug altid `try/finally`-blokke** til oprydning
4. **Vent altid 0,5-1,0 sekunder** efter at have sat cancellation_event
5. **Kald altid disconnect** i finally-blokken: `await account.disconnect()`
6. **Brug `asyncio.wait_for()`** til automatiske timeouts
7. **Brug `asyncio.gather()`** til at køre flere streams samtidig

### ❌ UNDGÅ:

1. **Start aldrig streaming uden cancellation_event**
2. **Afbryd aldrig løkken uden at sætte cancellation_event**
3. **Glem aldrig finally-blokken** med oprydningskode
4. **Spring aldrig ventetiden over** efter cancellation
5. **Lad aldrig kanalen stå åben** efter streaming
6. **Ignorér aldrig exceptions** fra streams

---

## Fejlfinding og lækager af async-tasks

### Tjek for task-lækager

```python
import asyncio

async def check_task_leaks():
    # Før streaming
    before = len(asyncio.all_tasks())
    print(f"Tasks før: {before}")

    # Din streaming-kode her...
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
            print(f"⚠️  Advarsel ved disconnect: {e}")

    # Efter streaming (vent lidt på oprydning)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks efter: {after}")
    print(f"Lækkede tasks: {after - before}")
    # Bør være 0-1, hvis der er ryddet korrekt op

asyncio.run(check_task_leaks())
```

### Debugging af ventende tasks

```python
import asyncio

async def debug_pending_tasks():
    # Hent alle tasks
    tasks = asyncio.all_tasks()

    print(f"Ventende tasks i alt: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Færdig: {task.done()}")
        if not task.done():
            print(f"  ⚠️  KØRER STADIG!")
        print()
```

### Almindelige lækagemønstre

1. **Bruger ikke cancellation_event:**
   ```python
   # ❌ Lækage: streamen stopper aldrig
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Glemte parameteren cancellation_event
       pass
   ```

2. **Sætter ikke cancellation_event:**
   ```python
   # ❌ Lækage: streamen fortsætter med at køre efter break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Glemte cancel_event.set()
   ```

3. **Lukker ikke kanalen:**
   ```python
   # ❌ Lækage: forbindelsen forbliver åben
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Glemte await account.disconnect()
   ```

---

## Se også

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** - Komplet dokumentation for streaming-metoder
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Reference for tick-streaming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Reference for handelshændelser
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - Officiel asyncio-guide
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Officiel gRPC Python-guide

---

**Husk:** Streams er stærke værktøjer til markedsdata i realtid, men de kræver korrekt livscyklusstyring. Bliv fortrolig med cancellation_event, ryd altid op i finally-blokke, og din streaming-kode vil være robust og lækagefri. God streaming! 🚀
