# Guide till gRPC-strömning och hantering av prenumerationer

> **Komplett guide** till att arbeta med realtidsprenumerationer i PyMT5

Detta dokument täcker:

- ✅ **Hur du prenumererar korrekt** på marknadsdataströmmar
- ✅ **Hur du stoppar prenumerationer** utan resursläckor
- ✅ **Vanliga mönster** från enkla till avancerade
- ✅ **Arkitektur** och inbyggda säkerhetsmekanismer
- ✅ **Felsökning** och bästa praxis

---

## Innehållsförteckning

1. [Snabbstart - enkel prenumeration](#snabbstart-enkel-prenumeration)
2. [Tillgängliga strömmande metoder](#tillgängliga-strömmande-metoder)
3. [Fullständiga mönster (enkelt → avancerat)](#fullständiga-mönster-enkelt-avancerat)
4. [Problem: varför strömmar behöver hantering](#problem-varför-strömmar-behöver-hantering)
5. [Lösningar och bästa praxis](#lösningar-och-bästa-praxis)
6. [Avancerade exempel med enums](#avancerade-exempel-med-enums)
7. [Flera samtidiga strömmar](#flera-samtidiga-strömmar)
8. [Arkitektur och säkerhet](#arkitekturanteckningar)
9. [Felsökning](#felsökning-och-läckor-av-async-tasks)

---

## Snabbstart - enkel prenumeration

### 1️⃣ Enklaste mönstret (auto-timeout)

**Använd asyncio.wait_for** - stoppar automatiskt när tiden går ut:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Sätt upp anslutningen
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Strömma i 10 sekunder - stoppar automatiskt!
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
        print("Strömmen avslutad")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(main())
```

**När du ska använda det:** Snabba exempel, testning, korta övervakningssessioner

---

### 2️⃣ Mönster med manuell kontroll

**För full kontroll** - du bestämmer när det ska stoppa:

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

    # ✅ Skapa ett cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

    # Starta övervakningen i bakgrunden
    monitor_task = asyncio.create_task(monitor_prices())

    # ... gör annat arbete ...

    # Stoppa vid behov
    await asyncio.sleep(5)
    cancel_event.set()  # Signalera strömmen att stoppa
    await asyncio.sleep(0.5)  # Ge strömmen tid att städa upp

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(main())
```

**När du ska använda det:** Långsiktig övervakning, bakgrundstjänster, produktionsapplikationer

---

## Tillgängliga strömmande metoder

### MT5Account (strömmar på låg nivå)

Alla strömmande metoder returnerar **async-generatorer** som ger dataobjekt.

| Metod | Beskrivning | Returnerar (async-generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Pristicks i realtid för symboler | `OnSymbolTickData` |
| `on_trade()` | Handelshändelser (order utförda, ändrade, osv.) | `OnTradeData` |
| `on_position_profit()` | Position-P&L-uppdateringar | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Order-/positions-tickets | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Handelstransaktionshändelser på låg nivå | `OnTradeTransactionData` |

**Alla har stöd för parametern `cancellation_event` för elegant stopp!**

**Dokumentation:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Exempel:**

- `examples/1_lowlevel/03_streaming_methods.py` - Strömningsexempel på låg nivå

- `examples/2_service/05_service_streaming.py` - Strömningsexempel på mellannivå

---

## Fullständiga mönster (enkelt → avancerat)

### Mönster 1: Snabbt exempel (5-10 sekunder)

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
        # ✅ Auto-timeout - perfekt för testning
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
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(quick_stream_example())
# Stoppar automatiskt efter 5 ticks eller 10 sekunder ✅
```

---

### Mönster 2: Händelsebegränsad strömning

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
                print(f"Max antal händelser ({max_events}) nått - stoppar")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Vänta på elegant uppstädning
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(event_limited_streaming())
```

---

### Mönster 3: Villkorsbaserat stopp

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
        # ✅ Stoppa när ett specifikt villkor uppfylls
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            # Stoppa om priset korsar tröskelvärdet
            if tick.bid > 1.10000:
                print("Målpris nått!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(condition_based_stop())
```

---

### Mönster 4: Bakgrundstjänst med manuell kontroll

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Starta övervakningen i bakgrunden"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Intern övervakningsloop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Bearbeta varje tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Din logik här...

    async def stop(self):
        """Stoppa övervakningen elegant"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Ge tid att städa upp
            await self.task

# Användning:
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

    print("Övervakar... Tryck Ctrl+C för att stoppa")
    await asyncio.sleep(30)  # Övervaka i 30 sekunder

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(main())
```

---

## Problem: varför strömmar behöver hantering

När du arbetar med gRPC-strömning i PyMT5 är det kritiskt att förstå strömmens livscykel:

**Strömprenumerationer** (`on_symbol_tick`, `on_trade`, osv.) är **aktiva async-tasks med nätverksanslutningar** som fortsätter köra tills de uttryckligen stoppas.

---

## Problemförklaring

### Vad som händer utan korrekt uppstädning

```python
# ❌ DÅLIGT: Strömmen fortsätter köra för evigt
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Strömmen körs fortfarande i bakgrunden!
                   # ❌ PROBLEM: gRPC-anslutningen stängdes inte!

    # ❌ Strömmen fortsätter förbruka resurser
    # ❌ Nätverksanslutningen förblir öppen
    # ❌ Minnet ackumuleras gradvis
```

**Resultat:**

- Async-bakgrundstasken fortsätter förbruka resurser
- MT5-terminalen fortsätter skicka uppdateringar
- **Async-task-läcka** - tasks ackumuleras i event-loopen
- Nätverksanslutningen förblir öppen
- Flera övergivna strömmar = **allvarlig resursläcka**

---

## Lösningar och bästa praxis

## Lösning 1: Använd alltid cancellation_event ✅

### Mönster 1: Skapa cancellation_event tidigt

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITISKT: Skapa ett cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Skicka till strömmen
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ RÄTT: Signalera att stoppa
                break

    finally:
        # ✅ KRITISKT: Ge strömmen tid att städa upp
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(proper_cancellation())
```

### Mönster 2: Timeout med asyncio.wait_for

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
                print(f"Price: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Stoppar automatiskt efter 30 sekunder
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Strömmen nådde timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(timeout_pattern())
```

---

## Lösning 2: Städa alltid upp i finally-blocket ✅

**KRITISKT:** Koppla alltid från och vänta på strömmens uppstädning

### ✅ RÄTT - korrekt uppstädning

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
            # Bearbeta data...
            pass

    finally:
        # ✅ KRITISKT: Korrekt uppstädningssekvens
        # Steg 1: Signalera alla strömmar att stoppa
        cancel_event.set()

        # Steg 2: Vänta på elegant uppstädning (0.5-1.0 sekunder)
        await asyncio.sleep(0.5)

        # Steg 3: Stäng gRPC-kanalen
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(proper_cleanup())
```

---

## Vanliga strömningsmisstag

### ❌ Misstag 1: Inget cancellation event

```python
# ❌ FEL: Inget sätt att stoppa strömmen elegant
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Om du vill stoppa - DU KAN INTE stoppa elegant!
```

**Åtgärd:**
```python
# ✅ RÄTT: Kan stoppa elegant när som helst
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nu kan du anropa cancel_event.set() för att stoppa
```

---

### ❌ Misstag 2: Break utan uppstädning

```python
# ❌ FEL: Break städar inte upp resurser
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Strömmen körs fortfarande!

    # ❌ Ingen uppstädning - resurser läcker!
```

**Åtgärd:**
```python
# ✅ RÄTT: Korrekt uppstädning i finally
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
        await asyncio.sleep(0.5)  # ✅ Uppstädningstid
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")
```

---

### ❌ Misstag 3: Ingen disconnect

```python
# ❌ FEL: Kanalen stängs aldrig
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Bearbeta...
        pass

    # ❌ Glömde att koppla från - anslutningsläcka!
```

**Åtgärd:**
```python
# ✅ RÄTT: Koppla alltid från i finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Bearbeta...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITISKT: stänger gRPC-kanalen
```

---

## Avancerade exempel med enums

### Exempel 1: Filtrera handelshändelser efter typ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Övervaka handelshändelser och filtrera efter typ med protobuf-enums.
    Visar hur man arbetar med SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Använder protobuf-enums för filtrering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Övervakar handelstransaktioner (filtrerade efter typ)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtrera efter transaktionstyp med enums
                if tx.type == ORDER_ADD:
                    print(f"[NY ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER BORTTAGEN] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NY AFFÄR] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(filter_trade_events())
```

---

### Exempel 2: Sortera och filtrera positioner efter vinst

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Övervaka positionsvinster och sortera efter P&L.
    Visar avancerad databearbetning med strömning.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Övervakar positioner (sorterade efter vinst)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Samla alla uppdaterade positioner
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sortera efter vinst (fallande - vinnare först)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Totalt antal positioner: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Vinst':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Visa topp 5 vinnare och topp 5 förlorare
            for pos in positions_sorted[:5]:  # Topp 5 vinnare
                status = "✅ VINST" if pos.profit > 0 else "❌ FÖRLUST"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... mellersta positioner utelämnade ...")

            for pos in positions_sorted[-5:]:  # Topp 5 förlorare
                status = "✅ VINST" if pos.profit > 0 else "❌ FÖRLUST"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Beräkna statistik
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Vinnare: {winners} | Förlorare: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Exempel 3: Filtrera order efter tillstånd och typ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Övervaka handelshändelser och filtrera order efter tillstånd och typ.
    Visar komplex filtrering med flera enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Definiera enum-värden för filtrering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Övervakar pending orders (filtrerade efter tillstånd)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Bearbeta nya order - filtrera endast pending limit orders
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NY PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Bearbeta order med ändrat tillstånd - visa endast fyllda eller avbrutna
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} fylldes: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} avbröts: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Exempel 4: Aggregering av ticks för flera symboler med sortering

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregera ticks från flera symboler och sortera efter spread.
    Visar avancerad databearbetning med flera symboler.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Spåra den senaste ticken för varje symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Övervakar {len(symbols)} symboler, sorterar efter spread...")
        print("-" * 80)

        update_interval = 5  # Skriv ut sorterade resultat var 5:e tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Uppdatera senaste ticken för symbolen
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Var N:e tick, visa en sorterad sammanfattning
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-sammanfattning (sorterad efter spread):")
                print("-" * 80)
                print(f"{'Rang':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Beräkna spreads och sortera
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sortera efter spread (stigande - snävast först)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Visa sorterade resultat
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # För 4-siffriga par
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Totalt antal mottagna ticks: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Flera samtidiga strömmar

### Exempel: Kör flera strömmar samtidigt

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Kör flera strömmande metoder samtidigt.
    Visar korrekt hantering av flera strömmar.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Ett enda cancellation event för ALLA strömmar
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Övervaka tick-data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK-FEL] {e}")

    async def stream_trades():
        """Övervaka handelshändelser"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Händelse mottagen: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE-FEL] {e}")

    async def stream_profits():
        """Övervaka positionsvinster"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positioner uppdaterade")
        except Exception as e:
            print(f"[PROFIT-FEL] {e}")

    async def auto_stop(duration: float):
        """Stoppa automatiskt efter varaktigheten"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Stoppar automatiskt efter {duration} sekunder...")
        cancel_event.set()

    try:
        print("Startar flera samtidiga strömmar...")
        print("-" * 60)

        # ✅ Kör alla strömmar samtidigt
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stoppa alla efter 30 sekunder
        )

    finally:
        # ✅ Säkerställ att cancellation event är satt
        cancel_event.set()

        # ✅ Vänta på att alla strömmar städar upp
        await asyncio.sleep(0.5)

        # ✅ Koppla från (stänger kanalen)
        try:
            await account.disconnect()
            print("[DONE] Alla strömmar stoppade elegant")
        except Exception as e:
            print(f"⚠️  Varning vid frånkoppling: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Arkitekturanteckningar

### Hur Python-strömning fungerar i MT5Account

**🔑 Kritisk förståelse:**

**ALLA strömmande metoder** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) använder internt **samma dolda mekanism**: `execute_stream_with_reconnect`.

Det är därför:
- While-loopens beteende gäller för **ALLA** strömningsoperationer
- Mekanismen `cancellation_event` krävs för **ALLA** strömmande metoder
- Reglerna för resursuppstädning är **identiska** för alla strömningsoperationer

**Användarna ser inte detta direkt** - när du anropar `account.on_symbol_tick()` anropar den internt `execute_stream_with_reconnect` som innehåller den oändliga återanslutningsloopen.

**Dataflöde:**

```
Användarkod (async for-loop)
    ↓
Async-generator (ger data)
    ↓
execute_stream_with_reconnect (async-bakgrundstask)
    ↓
gRPC ClientStream
    ↓
Nätverk (till MT5-terminalen)
```

**Spridning av avbrott:**
```
Användarkod → cancellation_event → async-generator → gRPC-anrop → Nätverk
```

**När du sätter cancellation_event:**

1. Användaren anropar `cancel_event.set()` i sin kod
2. While-loopen kontrollerar villkoret vid nästa iteration:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Efter .set() → båda villkoren False → loopen STOPPAR
   ```
3. Den aktuella iterationen avslutas (async for ger sista data)
4. `finally`-blocket körs → `stream.cancel()` stänger gRPC-strömmen ✅
5. Loopen bryts (inga nya strömmar skapas)
6. Nätverksanslutningen stängs
7. Resurser frigjorda ✅

**Nyckelinsikt:** While-loopen kontrollerar `cancellation_event.is_set()` **vid varje iteration**. Att anropa `.set()` får loopen att avslutas efter att den aktuella strömmen är klar.

### MT5Account:s uppstädningsmekanism

⚠️ **Viktigt:** Denna mekanism är **intern i ALLA strömmande metoder**. När du anropar någon strömmande metod (`on_symbol_tick`, `on_trade`, osv.) använder du i själva verket `execute_stream_with_reconnect` bakom kulisserna.

Metoden `execute_stream_with_reconnect` har inbyggd återanslutningslogik med automatisk strömuppstädning:

```python
# I MT5Account (verklig struktur)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITISKT: Oändlig återanslutningsloop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Ge data till användaren
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Nätverksfel → försök återansluta
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ STÄNGER ALLTID den aktuella gRPC-strömmen

        # Återanslutningslogik
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loopen fortsätter → skapar en NY ström
        else:
            break  # Avsluta endast här
```

**Vad detta innebär:**

✅ **Vad den GÖR:**
- Stänger den aktuella gRPC-strömmen automatiskt (i `finally`-blocket)
- Hanterar nätverksfel med automatisk återanslutning
- Städar upp resurser för varje enskild ström

⚠️ **Vad den INTE gör:**
- **Stoppar återanslutningsloopen** utan `cancellation_event`
- **Förhindrar att nya strömmar** skapas

**Kritisk förståelse:**

```python
# ❌ UTAN cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Inget cancellation_event!
    if count >= 10:
        break  # Användaren gör break → aktuell ström stängs ✅
                # MEN while-loopen fortsätter → skapar en NY ström ❌
                # → LÄCKA: övergiven ström fortsätter köra

# ✅ MED cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stoppar while-loopen ✅
        break               # Aktuell ström stängs ✅
                            # → RENT: inga nya strömmar skapas
```

**Summa summarum:**

- ✅ `stream.cancel()` städar upp **den aktuella** strömmen
- ❌ **Endast** `cancellation_event.set()` stoppar **återanslutnings-while-loopen**
- 🔑 **Hur det fungerar**: `while cancellation_event is None or not cancellation_event.is_set()` kontrollerar vid varje iteration
- 🔴 **Utan cancellation_event** → while-villkoret är alltid True → loopen körs för evigt → **LÄCKA**
- 🔴 **Med cancellation_event men utan .set()** → while-villkoret förblir True → loopen körs för evigt → **LÄCKA**
- ✅ **Med cancellation_event.set()** → while-villkoret blir False → loopen stoppar → **RENT**
- ✅ **Du MÅSTE anropa `disconnect()`** för att frigöra gRPC-anslutningen (den stänger kanalen)

---

## Rekommendationer

### ✅ GÖR:

1. **Använd alltid `cancellation_event`** med strömmande metoder
2. **Anropa alltid `cancel_event.set()`** innan du avslutar
3. **Använd alltid `try/finally`-block** för uppstädning
4. **Vänta alltid 0.5-1.0 sekunder** efter att du satt cancellation_event
5. **Koppla alltid från** i finally-blocket: `await account.disconnect()`
6. **Använd `asyncio.wait_for()`** för automatiska timeouts
7. **Använd `asyncio.gather()`** för att köra flera strömmar samtidigt

### ❌ GÖR INTE:

1. **Starta aldrig strömning utan cancellation_event**
2. **Gör aldrig break från loopen utan att sätta cancellation_event**
3. **Glöm aldrig finally-blocket** med uppstädningskod
4. **Hoppa aldrig över väntetiden** efter avbrott
5. **Lämna aldrig kanalen öppen** efter strömning
6. **Ignorera aldrig exceptions** från strömmar

---

## Felsökning och läckor av async-tasks

### Kontrollera task-läckor

```python
import asyncio

async def check_task_leaks():
    # Före strömning
    before = len(asyncio.all_tasks())
    print(f"Uppgifter före: {before}")

    # Din strömningskod här...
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
            print(f"⚠️  Varning vid frånkoppling: {e}")

    # Efter strömning (vänta lite på uppstädning)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Uppgifter efter: {after}")
    print(f"Läckta tasks: {after - before}")
    # Bör vara 0-1 om det städats upp korrekt

asyncio.run(check_task_leaks())
```

### Felsöka väntande tasks

```python
import asyncio

async def debug_pending_tasks():
    # Hämta alla tasks
    tasks = asyncio.all_tasks()

    print(f"Totalt antal väntande tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Klar: {task.done()}")
        if not task.done():
            print(f"  ⚠️  KÖR FORTFARANDE!")
        print()
```

### Vanliga läckmönster

1. **Använder inte cancellation_event:**
   ```python
   # ❌ Läcka: strömmen stoppar aldrig
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Glömde parametern cancellation_event
       pass
   ```

2. **Sätter inte cancellation_event:**
   ```python
   # ❌ Läcka: strömmen fortsätter köra efter break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Glömde cancel_event.set()
   ```

3. **Stänger inte kanalen:**
   ```python
   # ❌ Läcka: anslutningen förblir öppen
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Glömde await account.disconnect()
   ```

---

## Se även

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** - Komplett dokumentation för strömmande metoder
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Referens för tick-strömning
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Referens för handelshändelser
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - Officiell asyncio-guide
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Officiell gRPC Python-guide

---

**Kom ihåg:** Strömmar är kraftfulla verktyg för marknadsdata i realtid, men de kräver korrekt hantering av livscykeln. Bemästra cancellation_event, städa alltid upp i finally-block, så blir din strömningskod robust och läckfri. Lycka till med strömningen! 🚀
