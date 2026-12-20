# gRPC streamelés és feliratkozás-kezelés

> **Teljes útmutató** a valós idejű feliratkozásokhoz a PyMT5-ben

Ez a dokumentum lefedi:

- ✅ **Hogyan iratkozz fel helyesen** a piaci adatstreamekre
- ✅ **Hogyan állítsd le a feliratkozásokat** erőforrás-szivárgás nélkül
- ✅ **Gyakori minták** az egyszerűtől a haladóig
- ✅ **Architektúra** és a beépített biztonsági mechanizmusok
- ✅ **Hibaelhárítás** és jó gyakorlatok

---

## Tartalom

1. [Gyors kezdés – egyszerű feliratkozás](#gyors-kezdes-egyszeru-feliratkozas)
2. [Elérhető streaming metódusok](#elerheto-streaming-metodusok)
3. [Teljes minták (egyszerűtől a haladóig)](#teljes-mintak-egyszerutol-a-haladoig)
4. [A probléma: miért kell a streameket kezelni](#a-problema-miert-kell-a-streameket-kezelni)
5. [Megoldások és jó gyakorlatok](#megoldasok-es-jo-gyakorlatok)
6. [Haladó példák enumokkal](#halado-peldak-enumokkal)
7. [Több párhuzamos stream](#tobb-parhuzamos-stream)
8. [Architektúra és biztonság](#architektura-es-biztonsag)
9. [Hibaelhárítás](#hibakereses-es-async-feladat-szivargas)

---

## Gyors kezdés – egyszerű feliratkozás {#gyors-kezdes-egyszeru-feliratkozas}

### 1️⃣ A legegyszerűbb minta (automatikus időtúllépés)

**Használd az `asyncio.wait_for`-t** – az idő lejártakor magától leáll:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Kapcsolat felépítése
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Stream 10 másodpercig – magától leáll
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
        print("Stream finished")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

**Mikor használd:** rövid példák, tesztelés, rövid figyelési munkamenetek

---

### 2️⃣ Kézi vezérlés

**Teljes kontrollhoz** – te döntöd el, mikor álljon le:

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

    # Megszakító esemény
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

    # Figyelés indítása a háttérben
    monitor_task = asyncio.create_task(monitor_prices())

    # ... más munka ...

    # Leállítás, amikor kell
    await asyncio.sleep(5)
    cancel_event.set()  # Jelzés a streamnek, hogy álljon le
    await asyncio.sleep(0.5)  # Idő a stream takarítására

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

**Mikor használd:** hosszú távú figyelés, háttérszolgáltatások, éles alkalmazások

---

## Elérhető streaming metódusok {#elerheto-streaming-metodusok}

### MT5Account (alacsony szintű streamek)

Minden streaming metódus **async generátort** ad vissza, amely adatobjektumokat szolgáltat.

| Metódus | Leírás | Mit ad (async generátor) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Valós idejű ártickek szimbólumokra | `OnSymbolTickData` |
| `on_trade()` | Kereskedési események (megbízás teljesült, módosult stb.) | `OnTradeData` |
| `on_position_profit()` | Pozíció P&L frissítések | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Megbízás- és pozícióticketek | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Alacsony szintű trade-tranzakció események | `OnTradeTransactionData` |

**Mindegyik támogatja a `cancellation_event` paramétert a kulturált leállításhoz.**

**Dokumentáció:**

- [Streaming metódusok áttekintése](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Példák:**

- `examples/1_lowlevel/03_streaming_methods.py` – alacsony szintű streaming példák

- `examples/2_service/05_service_streaming.py` – középszintű streaming példák

---

## Teljes minták (egyszerűtől a haladóig) {#teljes-mintak-egyszerutol-a-haladoig}

### 1. minta: rövid példa (5–10 másodperc)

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
        # Automatikus időtúllépés – teszteléshez ideális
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
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(quick_stream_example())
# 5 tick vagy 10 másodperc után magától leáll
```

---

### 2. minta: eseményszámhoz kötött streamelés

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
                print(f"Max events ({max_events}) reached - stopping")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Várakozás a kulturált takarításra
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(event_limited_streaming())
```

---

### 3. minta: feltétel alapú leállítás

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
        # Leállítás, ha egy konkrét feltétel teljesül
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            # Leállítás, ha az ár átlépi a küszöböt
            if tick.bid > 1.10000:
                print("Target price reached!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(condition_based_stop())
```

---

### 4. minta: háttérszolgáltatás kézi vezérléssel

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Figyelés indítása a háttérben"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Belső figyelő ciklus"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Minden tick feldolgozása"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # A saját logikád ide...

    async def stop(self):
        """A figyelés kulturált leállítása"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Idő a takarításra
            await self.task

# Használat:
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

    print("Monitoring... Press Ctrl+C to stop")
    await asyncio.sleep(30)  # 30 másodperc figyelés

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Disconnect warning: {e}")

asyncio.run(main())
```

---

## A probléma: miért kell a streameket kezelni {#a-problema-miert-kell-a-streameket-kezelni}

A gRPC streamelésnél a PyMT5-ben a stream életciklusának megértése kritikus:

A **stream-feliratkozások** (`on_symbol_tick`, `on_trade` stb.) **aktív async feladatok hálózati kapcsolattal**, és addig futnak, amíg kifejezetten le nem állítod őket.

---

## A probléma magyarázata

### Mi történik rendes takarítás nélkül

```python
# ROSSZ: a stream örökké fut tovább
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # PROBLÉMA: a stream a háttérben még fut
                   # PROBLÉMA: a gRPC kapcsolat nincs lezárva

    # A stream tovább fogyasztja az erőforrásokat
    # A hálózati kapcsolat nyitva marad
    # A memória fokozatosan nő
```

**Eredmény:**

- A háttérbeli async feladat tovább fogyasztja az erőforrásokat
- Az MT5 terminál tovább küldi a frissítéseket
- **Async feladat-szivárgás** – a feladatok felgyűlnek az event loopban
- A hálózati kapcsolat nyitva marad
- Több elhagyott stream = **komoly erőforrás-szivárgás**

---

## Megoldások és jó gyakorlatok {#megoldasok-es-jo-gyakorlatok}

## 1. megoldás: mindig használj `cancellation_event`-et

### 1. minta: a `cancellation_event` korai létrehozása

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # KRITIKUS: megszakító esemény létrehozása
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # Átadod a streamnek
        ):
            tick = tick_data.symbol_tick
            print(f"Price: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # HELYES: jelzés a leállásra
                break

    finally:
        # KRITIKUS: adj időt a stream takarítására
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(proper_cancellation())
```

### 2. minta: időtúllépés `asyncio.wait_for`-ral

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

        # 30 másodperc után magától leáll
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream reached timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(timeout_pattern())
```

---

## 2. megoldás: a takarítás mindig a `finally` blokkban legyen

**KRITIKUS:** mindig bontsd a kapcsolatot, és várj a stream takarítására

### HELYES – rendes takarítás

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
            # Adat feldolgozása...
            pass

    finally:
        # KRITIKUS: a rendes takarítás sorrendje
        # 1. lépés: minden streamnek jelzés a leállásra
        cancel_event.set()

        # 2. lépés: várakozás a kulturált takarításra (0,5–1,0 másodperc)
        await asyncio.sleep(0.5)

        # 3. lépés: a gRPC csatorna lezárása
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(proper_cleanup())
```

---

## Gyakori streaming hibák

### 1. hiba: nincs megszakító esemény

```python
# ROSSZ: nincs mód a stream kulturált leállítására
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Ha le akarod állítani – kulturáltan NEM tudod
```

**Javítás:**
```python
# HELYES: bármikor kulturáltan leállítható
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Most a cancel_event.set() leállítja
```

---

### 2. hiba: `break` takarítás nélkül

```python
# ROSSZ: a break nem szabadítja fel az erőforrásokat
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # A stream még fut

    # Nincs takarítás – az erőforrások szivárognak
```

**Javítás:**
```python
# HELYES: rendes takarítás a finally-ban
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
        await asyncio.sleep(0.5)  # Idő a takarításra
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")
```

---

### 3. hiba: nincs `disconnect`

```python
# ROSSZ: a csatorna soha nem záródik
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Feldolgozás...
        pass

    # Elfelejtetted a disconnectet – a kapcsolat szivárog
```

**Javítás:**
```python
# HELYES: a disconnect mindig a finally-ban
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Feldolgozás...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # KRITIKUS: lezárja a gRPC csatornát
```

---

## Haladó példák enumokkal {#halado-peldak-enumokkal}

### 1. példa: kereskedési események szűrése típus szerint

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Kereskedési események figyelése és szűrése típus szerint, protobuf enumokkal.
    Megmutatja a SUB_ENUM_TRADE_TRANSACTION_TYPE használatát.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # Szűrés protobuf enumokkal
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitoring trade transactions (filtered by type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # Szűrés tranzakciótípus szerint, enumokkal
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(filter_trade_events())
```

---

### 2. példa: pozíciók rendezése és szűrése profit szerint

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Pozícióprofitok figyelése és rendezése P&L szerint.
    Haladó adatfeldolgozás streameléssel.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitoring positions (sorted by profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # Az összes frissített pozíció összegyűjtése
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # Rendezés profit szerint (csökkenő – a nyerők elöl)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Total positions: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # A top 5 nyerő és a top 5 vesztes
            for pos in positions_sorted[:5]:  # Top 5 nyerő
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... middle positions omitted ...")

            for pos in positions_sorted[-5:]:  # Top 5 vesztes
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # Statisztika
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Winners: {winners} | Losers: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### 3. példa: megbízások szűrése állapot és típus szerint

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Kereskedési események figyelése, a megbízások szűrése állapot és típus szerint.
    Összetett szűrés több enummal.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # Enum értékek a szűréshez
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitoring pending orders (filtered by state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # Új megbízások – csak a függő limit megbízások
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # Állapotváltás – csak a teljesült vagy törölt megbízások
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} was filled: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} was cancelled: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(filter_orders_by_state())
```

---

### 4. példa: több szimbólum tickjeinek aggregálása és rendezése

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Tickek aggregálása több szimbólumról, rendezés spread szerint.
    Haladó adatfeldolgozás több szimbólummal.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # A legutóbbi tick minden szimbólumra
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitoring {len(symbols)} symbols, sorting by spread...")
        print("-" * 80)

        update_interval = 5  # Rendezett eredmény minden 5. ticknél
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # A szimbólum legutóbbi tickjének frissítése
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # Minden N. ticknél rendezett összegzés
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick Summary (sorted by spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # Spreadek számítása és rendezés
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Rendezés spread szerint (növekvő – a legszűkebb elöl)
                symbol_spreads.sort(key=lambda x: x[2])

                # A rendezett eredmény kiírása
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4 tizedes párokhoz
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total ticks received: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Több párhuzamos stream {#tobb-parhuzamos-stream}

### Példa: több stream egyszerre

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Több streaming metódus párhuzamos futtatása.
    Több stream rendes kezelése.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # Egyetlen megszakító esemény MINDEN streamhez
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Tick adatok figyelése"""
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
        """Kereskedési események figyelése"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Event received: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Pozícióprofitok figyelése"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positions updated")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Automatikus leállítás a megadott idő után"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Auto-stopping after {duration} seconds...")
        cancel_event.set()

    try:
        print("Starting multiple concurrent streams...")
        print("-" * 60)

        # Minden stream párhuzamosan
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Mind leáll 30 másodperc után
        )

    finally:
        # A megszakító esemény biztosan be legyen állítva
        cancel_event.set()

        # Várakozás, amíg minden stream takarít
        await asyncio.sleep(0.5)

        # Kapcsolat bontása (lezárja a csatornát)
        try:
            await account.disconnect()
            print("[DONE] All streams stopped gracefully")
        except Exception as e:
            print(f"⚠️  Disconnect warning: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Architektúra és biztonság {#architektura-es-biztonsag}

### Hogyan működik a Python streamelés az MT5Accountban

**🔑 Amit érteni kell:**

**MINDEN streaming metódus** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) belül **ugyanazt a rejtett mechanizmust** használja: az `execute_stream_with_reconnect`-et.

Ezért:

- A while-ciklus viselkedése **MINDEN** streaming műveletre érvényes
- A `cancellation_event` mechanizmus **MINDEN** streaming metódusnál kell
- Az erőforrás-takarítás szabályai **azonosak** minden streaming műveletnél

**Ezt közvetlenül nem látod** – amikor az `account.on_symbol_tick()`-et hívod, belül az `execute_stream_with_reconnect` fut, és abban van a végtelen újracsatlakozási ciklus.

**Adatfolyam:**

```
A te kódod (async for ciklus)
    ↓
Async generátor (adatot szolgáltat)
    ↓
execute_stream_with_reconnect (háttérbeli async feladat)
    ↓
gRPC ClientStream
    ↓
Hálózat (az MT5 terminál felé)
```

**A megszakítás terjedése:**
```
A te kódod → cancellation_event → async generátor → gRPC hívás → hálózat
```

**Amikor beállítod a `cancellation_event`-et:**

1. A kódodban meghívod a `cancel_event.set()`-et
2. A while-ciklus a következő iteráción ellenőrzi a feltételt:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() után mindkét feltétel hamis → a ciklus MEGÁLL
   ```
3. Az aktuális iteráció befejeződik (az `async for` kiadja az utolsó adatot)
4. Lefut a `finally` blokk → a `stream.cancel()` lezárja a gRPC streamet
5. A ciklus kilép (új stream nem jön létre)
6. A hálózati kapcsolat lezárul
7. Az erőforrások felszabadulnak

**A lényegi meglátás:** a while-ciklus **minden iteráción** megnézi a `cancellation_event.is_set()` értékét. A `.set()` hívás után a ciklus kilép, amint az aktuális stream véget ér.

### Az MT5Account takarítási mechanizmusa

⚠️ **Fontos:** ez a mechanizmus **MINDEN streaming metódus belseje**. Bármelyik streaming metódust hívod (`on_symbol_tick`, `on_trade` stb.), a háttérben az `execute_stream_with_reconnect` fut.

Az `execute_stream_with_reconnect` beépített újracsatlakozási logikát tartalmaz, automatikus stream-takarítással:

```python
# Az MT5Accountban (a valódi szerkezet)
async def execute_stream_with_reconnect(..., cancellation_event):
    # KRITIKUS: végtelen újracsatlakozási ciklus
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Adat továbbítása a hívónak
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Hálózati hiba → újracsatlakozás
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # MINDIG lezárja az aktuális gRPC streamet

        # Újracsatlakozási logika
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # A ciklus folytatódik → ÚJ stream jön létre
        else:
            break  # Csak itt lép ki
```

**Mit jelent ez:**

✅ **Amit MEGTESZ:**

- Az aktuális gRPC streamet automatikusan lezárja (a `finally` blokkban)
- A hálózati hibákat automatikus újracsatlakozással kezeli
- Minden egyes stream erőforrásait felszabadítja

⚠️ **Amit NEM TESZ MEG:**

- **Nem állítja le az újracsatlakozási ciklust** `cancellation_event` nélkül
- **Nem akadályozza meg**, hogy új streamek jöjjenek létre

**A kritikus különbség:**

```python
# cancellation_event NÉLKÜL:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Nincs cancellation_event
    if count >= 10:
        break  # A hívó kilép → az aktuális stream lezárul
                # DE a while-ciklus megy tovább → ÚJ stream jön létre
                # → SZIVÁRGÁS: az árva stream tovább fut

# cancellation_event-TEL:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Leállítja a while-ciklust
        break               # Az aktuális stream lezárul
                            # → TISZTA: új stream nem jön létre
```

**A lényeg:**

- A `stream.cancel()` az **aktuális** streamet takarítja
- **Csak** a `cancellation_event.set()` állítja le az **újracsatlakozási while-ciklust**
- **Hogyan működik:** a `while cancellation_event is None or not cancellation_event.is_set()` minden iteráción ellenőriz
- **`cancellation_event` nélkül** a while feltétele mindig igaz, a ciklus örökké fut, és **szivárgás** keletkezik
- **`cancellation_event` van, de nincs `.set()`** – a while feltétele igaz marad, a ciklus örökké fut, és **szivárgás** keletkezik
- **`cancellation_event.set()` hívással** a while feltétele hamis lesz, a ciklus megáll, és az állapot **tiszta**
- A gRPC kapcsolat felszabadításához **kötelező a `disconnect()`** (ez zárja a csatornát)

---

## Ajánlások

### Ezt tedd:

1. **Mindig használj `cancellation_event`-et** a streaming metódusoknál
2. **Mindig hívd a `cancel_event.set()`-et** kilépés előtt
3. **Mindig használj `try/finally` blokkot** a takarításhoz
4. **Mindig várj 0,5–1,0 másodpercet** a `cancellation_event` beállítása után
5. **Mindig bontsd a kapcsolatot** a finally blokkban: `await account.disconnect()`
6. **Használd az `asyncio.wait_for()`-t** automatikus időtúllépéshez
7. **Használd az `asyncio.gather()`-t**, ha több stream fut párhuzamosan

### Ezt kerüld:

1. **Soha ne indíts streamet `cancellation_event` nélkül**
2. **Soha ne lépj ki a ciklusból a `cancellation_event` beállítása nélkül**
3. **Soha ne felejtsd el a finally blokkot** a takarító kóddal
4. **Soha ne hagyd ki a várakozást** a megszakítás után
5. **Soha ne hagyd nyitva a csatornát** a streamelés után
6. **Soha ne hagyd figyelmen kívül a streamek kivételeit**

---

## Hibaelhárítás és async feladat-szivárgás {#hibakereses-es-async-feladat-szivargas}

### Feladat-szivárgás ellenőrzése

```python
import asyncio

async def check_task_leaks():
    # Streamelés előtt
    before = len(asyncio.all_tasks())
    print(f"Tasks before: {before}")

    # A streaming kódod ide...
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
            print(f"⚠️  Disconnect warning: {e}")

    # Streamelés után (egy kis várakozás a takarításra)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tasks after: {after}")
    print(f"Leaked tasks: {after - before}")
    # 0–1 legyen, ha a takarítás rendes

asyncio.run(check_task_leaks())
```

### Függőben lévő feladatok nyomkövetése

```python
import asyncio

async def debug_pending_tasks():
    # Minden feladat
    tasks = asyncio.all_tasks()

    print(f"Total pending tasks: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  STILL RUNNING!")
        print()
```

### Gyakori szivárgási minták

1. **Nincs `cancellation_event`:**
   ```python
   # Szivárgás: a stream soha nem áll le
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Hiányzik a cancellation_event paraméter
       pass
   ```

2. **A `cancellation_event` nincs beállítva:**
   ```python
   # Szivárgás: a stream a break után is fut
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Hiányzik a cancel_event.set()
   ```

3. **A csatorna nincs lezárva:**
   ```python
   # Szivárgás: a kapcsolat nyitva marad
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Hiányzik az await account.disconnect()
   ```

---

## Lásd még

* **[Streaming metódusok áttekintése](../MT5Account/MT5Account.Master.Overview.md)** – a streaming metódusok teljes dokumentációja
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** – tick-streamelés referencia
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** – kereskedési események referenciája
* **[Python asyncio dokumentáció](https://docs.python.org/3/library/asyncio.html)** – hivatalos asyncio útmutató
* **[gRPC Python](https://grpc.io/docs/languages/python/)** – hivatalos gRPC Python útmutató

---

**Ne feledd:** a streamek erős eszközök a valós idejű piaci adatokhoz, de az életciklusukat kezelni kell. Sajátítsd el a `cancellation_event`-et, a takarítás mindig a `finally` blokkban legyen, és a streaming kódod stabil és szivárgásmentes lesz. Jó streamelést.
