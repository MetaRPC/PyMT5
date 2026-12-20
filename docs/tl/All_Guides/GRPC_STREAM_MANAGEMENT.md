# Gabay sa gRPC Streaming at Pamamahala ng Subscription

> **Kumpletong gabay** sa pakikipagtrabaho sa real-time subscription sa PyMT5

Saklaw ng dokumentong ito ang:

- ✅ **Paano mag-subscribe nang tama** sa market data stream
- ✅ **Paano itigil ang subscription** nang walang resource leak
- ✅ **Karaniwang pattern** mula simple hanggang advanced
- ✅ **Arkitektura** at built-in safety mechanism
- ✅ **Troubleshooting** at best practice

---

## Talaan ng Nilalaman

1. [Mabilis na Simula — Simpleng Subscription](#quick-start-simple-subscription)
2. [Mga Available na Streaming Method](#available-streaming-methods)
3. [Kumpletong Pattern (Simple → Advanced)](#complete-patterns-simple-advanced)
4. [Problema: Bakit Kailangang Pamahalaan ang Stream](#problem-why-streams-need-management)
5. [Mga Solusyon at Best Practice](#solutions-and-best-practices)
6. [Advanced na Halimbawa gamit ang Enum](#advanced-examples-with-enums)
7. [Maramihang Sabay-sabay na Stream](#multiple-concurrent-streams)
8. [Arkitektura at Kaligtasan](#architecture-notes)
9. [Troubleshooting](#troubleshooting-and-async-task-leaks)

---

## Mabilis na Simula — Simpleng Subscription

### 1️⃣ Pinakasimpleng Pattern (Auto-timeout)

**Gamitin ang asyncio.wait_for** - awtomatikong humihinto pagkatapos ng timeout:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # I-setup ang koneksyon
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Mag-stream ng 10 segundo — awtomatikong humihinto!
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
        print("Tapos na ang stream")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(main())
```

**Kailan gamitin:** Mabilis na halimbawa, testing, maikling monitoring session

---

### 2️⃣ Manual Control Pattern

**Para sa buong kontrol** - ikaw ang magdedesisyon kung kailan titigil:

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

    # ✅ Gumawa ng cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Presyo: {tick.bid:.5f}")

    # Simulan ang monitoring sa background
    monitor_task = asyncio.create_task(monitor_prices())

    # ... lakukan pekerjaan lain ...

    # Huminto kung kinakailangan
    await asyncio.sleep(5)
    cancel_event.set()  # Mag-signal sa stream na huminto
    await asyncio.sleep(0.5)  # Bigyan ng oras ang stream para mag-cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(main())
```

**Kailan gamitin:** Pangmatagalang monitoring, background service, production app

---

## Mga Available na Streaming Method

### MT5Account (Low-level Stream)

Lahat ng streaming method ay nagbabalik ng **async generator** na nagyi-yield ng data object.

| Method | Paglalarawan | Nagbabalik (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Tick presyo real-time para sa symbol | `OnSymbolTickData` |
| `on_trade()` | Event trade (order dieksekusi, dimodifikasi, dll.) | `OnTradeData` |
| `on_position_profit()` | Update sa P&L ng posisyon | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Order/position ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Low-level trade transaction event | `OnTradeTransactionData` |

**Lahat ay sumusuporta sa parameter na `cancellation_event` para sa maayos na paghinto!**

**Dokumentasyon:**

- [Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Halimbawa:**

- `examples/1_lowlevel/03_streaming_methods.py` - Low-level streaming example

- `examples/2_service/05_service_streaming.py` - Mid-level streaming example

---

## Kumpletong Pattern (Simple → Advanced)

### Pola 1: Halimbawa Cepat (5-10 detik)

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
        # ✅ Auto-timeout - sempurna para sa pengujian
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
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(quick_stream_example())
# Huminto pagkatapos ng 5 tick o 10 segundo nang awtomatiko ✅
```

---

### Pola 2: Streaming Dibatasi Event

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
                print(f"Event maksimum ({max_events}) tercapai - huminto")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Maghintay ng maayos na cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(event_limited_streaming())
```

---

### Pattern 3: Condition-based stop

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
        # ✅ Huminto kapag natugunan ang partikular na kondisyon
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Presyo: {tick.bid:.5f}")

            # Huminto kung lampas ang presyo sa threshold
            if tick.bid > 1.10000:
                print("Presyo target tercapai!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(condition_based_stop())
```

---

### Pola 4: Layanan Latar Belakang gamit ang Kontrol Manual

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Simulan ang monitoring sa background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Internal monitoring loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Iproses ang bawat tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Logika ikaw di sini...

    async def stop(self):
        """Huminto nang maayos ang monitoring"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Beri waktu para sa cleanup
            await self.task

# Paggamit:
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

    print("Nagmo-monitor... Tekan Ctrl+C para sa huminto")
    await asyncio.sleep(30)  # Pantau selama 30 detik

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(main())
```

---

## Problema: Bakit Kailangang Pamahalaan ang Stream

Kapag gumagana sa gRPC streaming sa PyMT5, kritikal na maintindihan ang stream lifecycle:

**Ang mga stream subscription** (`on_symbol_tick`, `on_trade`, atbp.) ay **aktibong async task na may network connection** na patuloy na tumatakbo hanggang hayagang itigil.

---

## Paliwanag sa Problema

### Ano ang Nangyayari Kung Walang Tamang Cleanup

```python
# ❌ BURUK: Stream terus berjalan selamanya
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEMA: Patuloy pa ang stream sa background!
                   # ❌ PROBLEMA: hindi naisara ang gRPC connection!

    # ❌ Stream terus mengonsumsi resource
    # ❌ Koneksyon jaringan tetap terbuka
    # ❌ Memori menumpuk secara bertahap
```

**Resulta:**

- Async task latar belakang terus mengonsumsi resource
- Terminal MT5 terus mengirim pembagoan
- **Async task leak** — nauumipon ang mga task sa event loop
- Koneksyon jaringan tetap terbuka
- Maraming stream na naiwan = **malubhang resource leak**

---

## Mga Solusyon at Best Practice

## Solusyon 1: Laging gumamit ng cancellation_event ✅

### Pola 1: Buat cancellation_event lebih awal

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRITIKAL: Gumawa ng cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Berikan sa stream
        ):
            tick = tick_data.symbol_tick
            print(f"Presyo: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ TAMA: Magbigay ng signal para huminto
                break

    finally:
        # ✅ KRITIKAL: Bigyan ng oras ang stream para mag-cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(proper_cancellation())
```

### Pattern 2: Timeout gamit ang asyncio.wait_for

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
                print(f"Presyo: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Awtomatikong huminto pagkatapos ng 30 segundo
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream mencapai timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(timeout_pattern())
```

---

## Solusyon 2: Laging mag-cleanup sa finally block ✅

**KRITIKAL:** Laging mag-disconnect at maghintay ng stream cleanup

### ✅ TAMA — Tamang cleanup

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
            # Iproses ang data...
            pass

    finally:
        # ✅ KRITIKAL: Tamang pagkakasunod ng cleanup
        # Hakbang 1: Mag-signal sa lahat ng stream na huminto
        cancel_event.set()

        # Hakbang 2: Maghintay ng maayos na cleanup (0.5–1.0 segundo)
        await asyncio.sleep(0.5)

        # Hakbang 3: Isara ang gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(proper_cleanup())
```

---

## Karaniwang Pagkakamali sa Streaming

### ❌ Pagkakamali 1: Walang Cancellation Event

```python
# ❌ MALI: Walang maayos na paraan para ihinto ang stream
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Kung gusto mong huminto — HINDI MO MAGAGAWA nang maayos!
```

**Ayos:**
```python
# ✅ TAMA: Puwedeng huminto nang maayos anytime
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Ngayon puwedeng tawagin ang cancel_event.set() para huminto
```

---

### ❌ Pagkakamali 2: Break nang walang cleanup

```python
# ❌ MALI: Break ay hindi naglilinis ng resource
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Patuloy pa ang stream!

    # ❌ Walang cleanup — may resource leak!
```

**Ayos:**
```python
# ✅ TAMA: Tamang cleanup sa finally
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
        await asyncio.sleep(0.5)  # ✅ Waktu cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")
```

---

### ❌ Pagkakamali 3: Walang Disconnect

```python
# ❌ MALI: Hindi kailanman isinasara ang channel
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Iproses...
        pass

    # ❌ Nakalimutang mag-disconnect — tumutagas ang koneksyon!
```

**Ayos:**
```python
# ✅ TAMA: Laging mag-disconnect sa finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Iproses...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRITIKAL: menutup channel gRPC
```

---

## Advanced na Halimbawa gamit ang Enum

### Halimbawa 1: I-filter ang Trade Event ayon sa Uri

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Mag-monitor ng trade event at mag-filter ayon sa uri gamit ang protobuf enum.
    Ipinapakita kung paano gamitin ang SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Gamit ang protobuf enum para sa filtering
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Nagmo-monitor ng trade transaction (na-filter ayon sa uri)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ I-filter ayon sa uri ng transaction gamit ang enum
                if tx.type == ORDER_ADD:
                    print(f"[ORDER BARU] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Harga={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DIHAPUS] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[DEAL BARU] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Harga={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(filter_trade_events())
```

---

### Halimbawa 2: I-sort at I-filter ang Posisyon ayon sa Profit

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    I-monitor ang profit ng posisyon at i-sort ayon sa P&L.
    Ipinapakita ang advanced na data processing gamit ang streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Nagmo-monitor ng posisyon (na-sort ayon sa profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Tipunin ang lahat ng na-update na posisyon
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ I-sort ayon sa profit (pababa — panalo muna)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Kabuuang posisyon: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Ipakita ang top 5 na tubo at top 5 na lugi
            for pos in positions_sorted[:5]:  # top 5 na tubo
                status = "✅ UNTUNG" if pos.profit > 0 else "❌ RUGI"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... tinanggal ang mga posisyon sa gitna ...")

            for pos in positions_sorted[-5:]:  # top 5 na lugi
                status = "✅ UNTUNG" if pos.profit > 0 else "❌ RUGI"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Kalkulahin ang istatistika
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Total P&L: {total_profit:+.2f} | Untung: {winners} | Rugi: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Halimbawa 3: I-filter ang Order ayon sa State at Uri

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Mag-monitor ng trade event at i-filter ang order ayon sa state at uri.
    Nagpapakita ng complex filtering gamit ang ilang enum.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Tukuyin ang mga halaga ng enum para sa filtering
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Nagmo-monitor ng pending order (na-filter ayon sa state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Iproses ang dating order — i-filter ang pending limit order lang
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[PENDING BARU] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Iproses ang order na nagbago ang state — ipakita lang ang na-fill o kinansela
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[NA-FILL] Order #{current.ticket} na-fill: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[KINANSELA] Order #{current.ticket} kinansela: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Halimbawa 4: Agregasi Tick Multi-Symbol gamit ang Pengurutan

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    I-aggregate ang ticks mula sa ilang symbol at i-sort ayon sa spread.
    Nagpapakita ng advanced na data processing sa maraming symbol.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Subaybayan ang huling tick para sa bawat symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Nagmo-monitor ng {len(symbols)} symbol, naka-sort ayon sa spread...")
        print("-" * 80)

        update_interval = 5  # I-print ang naka-sort na resulta bawat 5 tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ I-update ang huling tick para sa symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Bawat N tick, ipakita ang naka-sort na buod
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Buod ng Tick (naka-sort ayon sa spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Kalkulahin ang spread at i-sort
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # I-sort ayon sa spread (pataas — pinakakitid muna)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Ipakita ang naka-sort na resulta
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Para sa 4-digit pair
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Kabuuang tick na natanggap: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Maramihang Sabay-sabay na Stream

### Halimbawa: Patakbuhin ang Ilang Stream nang Sabay-sabay

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Patakbuhin ang ilang streaming method nang sabay-sabay.
    Nagpapakita ng tamang pamamahala ng maraming stream.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Satu cancellation event para sa SEMUA stream
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """I-monitor ang tick data"""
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
        """I-monitor ang trade event"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Natanggap na event: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """I-monitor ang profit ng posisyon"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} posisyon na na-update")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-stop pagkatapos ng duration"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Auto-stop pagkatapos ng {duration} segundo...")
        cancel_event.set()

    try:
        print("Sinisimulan ang ilang stream nang sabay-sabay...")
        print("-" * 60)

        # ✅ Patakbuhin ang lahat ng stream nang sabay-sabay
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Ihinto ang lahat pagkatapos ng 30 segundo
        )

    finally:
        # ✅ Pastikan cancellation event diset
        cancel_event.set()

        # ✅ Tunggu semua stream para sa cleanup
        await asyncio.sleep(0.5)

        # ✅ Disconnect (menutup channel)
        try:
            await account.disconnect()
            print("[SELESAI] Semua stream huminto gamit ang mulus")
        except Exception as e:
            print(f"⚠️  Babala sa disconnect: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Tala sa Arkitektura

### Paano Gumagana ang Python Streaming sa MT5Account

**🔑 Mahalagang maintindihan:**

**LAHAT ng streaming method** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) ay gumagamit sa panloob ng **parehong nakatagong mekanismo**: `execute_stream_with_reconnect`.

Kaya:
- Parehong while-loop behavior sa **LAHAT** ng streaming operation
- Kailangan ang `cancellation_event` sa **LAHAT** ng streaming method
- **Magkapareho** ang resource cleanup rule sa lahat ng streaming operation

**Hindi mo ito direktang nakikita** — kapag tumawag ka ng `account.on_symbol_tick()`, sa loob ay `execute_stream_with_reconnect` na may walang-hanggang reconnection loop.

**Data flow:**

```
User code (async for loop)
    ↓
Async generator (nagyi-yield ng data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (patungong MT5 terminal)
```

**Pagpapakalat ng cancellation:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**Kapag nag-set ka ng cancellation_event:**

1. Tumatawag ang user ng `cancel_event.set()` sa code niya
2. Susuriin ng while loop ang kondisyon sa susunod na iteration:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Pagkatapos ng .set() → parehong kondisyon ay False → HUMIHINTO ang loop
   ```
3. Natatapos ang kasalukuyang iteration (huling data ng async for)
4. Tumatakbo ang `finally` block → `stream.cancel()` ay nagsasara ng gRPC stream ✅
5. Humihinto ang loop (walang bagong stream)
6. Nagsasara ang network connection
7. Nabibigyang-laya ang mga resource ✅

**Pangunahing ideya:** Sinusuri ng while loop ang `cancellation_event.is_set()` **sa bawat iteration**. Kapag tinawag ang `.set()`, lalabas ang loop pagkatapos matapos ang kasalukuyang stream.

### Cleanup Mechanism ng MT5Account

⚠️ **Mahalaga:** **Panloob** sa **LAHAT** ng streaming method ang mekanismong ito. Anumang streaming method (`on_symbol_tick`, `on_trade`, atbp.) ay `execute_stream_with_reconnect` sa likod.

May built-in reconnection logic ang `execute_stream_with_reconnect` na may awtomatikong stream cleanup:

```python
# Sa MT5Account (tunay na istruktura)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRITIKAL: Walang-hanggang reconnection loop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # I-yield ang data sa user
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → subukang mag-reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ LAGING isinasara ang kasalukuyang gRPC stream

        # Reconnection logic
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Nagpapatuloy ang loop → gumagawa ng BAGONG stream
        else:
            break  # Dito lang lumalabas
```

**Ano ang ibig sabihin nito:**

✅ **Ginagawa nito:**
- Awtomatikong isinasara ang kasalukuyang gRPC stream (sa `finally` block)
- Hinahawakan ang network error na may auto-reconnect
- Nililinis ang resource para sa bawat stream

⚠️ **Hindi nito ginagawa:**
- **Hindi nito pinapatigil ang reconnection loop** kung walang `cancellation_event`
- **Hindi nito pinipigil ang bagong stream** na magawa

**Kritikal na maintindihan:**

```python
# ❌ WALANG cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Walang cancellation_event!
    if count >= 10:
        break  # User break → nagsasara ang kasalukuyang stream ✅
                # PERO nagpapatuloy ang while loop → gumagawa ng BAGONG stream ❌
                # → LEAK: tumatakbo pa ang naulilang stream

# ✅ MAY cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Pinapatigil ang while loop ✅
        break               # Nagsasara ang kasalukuyang stream ✅
                            # → MALINIS: walang bagong stream
```

**Buod:**

- ✅ Nililinis ng `stream.cancel()` ang **kasalukuyang** stream
- ❌ **Tanging** `cancellation_event.set()` ang tumitigil sa **reconnection while loop**
- 🔑 **Paano gumagana**: sinusuri ng `while cancellation_event is None or not cancellation_event.is_set()` sa bawat iteration
- 🔴 **Walang cancellation_event** → laging True ang while → walang-hanggang loop → **LEAK**
- 🔴 **May cancellation_event pero walang .set()** → nananatiling True → walang-hanggang loop → **LEAK**
- ✅ **May cancellation_event.set()** → False na ang while → humihinto ang loop → **MALINIS**
- ✅ **DAPAT mong tawagan ang `disconnect()`** para palayain ang gRPC connection (isinasara nito ang channel)

---

## Mga Rekomendasyon

### ✅ GAWIN:

1. **Laging gumamit ng `cancellation_event`** sa streaming method
2. **Laging tawagan ang `cancel_event.set()`** bago lumabas
3. **Laging gumamit ng `try/finally` block** para sa cleanup
4. **Maghintay ng 0.5–1.0 segundo** pagkatapos i-set ang `cancellation_event`
5. **Laging mag-disconnect** sa `finally` block: `await account.disconnect()`
6. **Gamitin ang `asyncio.wait_for()`** para sa auto timeout
7. **Gamitin ang `asyncio.gather()`** para magpatakbo ng maraming stream nang sabay

### ❌ HUWAG:

1. **Huwag magsimula ng streaming nang walang `cancellation_event`**
2. **Huwag mag-break sa loop nang hindi naka-set ang `cancellation_event`**
3. **Huwag kalimutan ang `finally` block** na may cleanup code
4. **Huwag laktawan ang hintay pagkatapos ng cancellation**
5. **Huwag iwanang bukas ang channel** pagkatapos mag-stream
6. **Huwag balewalain ang exception** mula sa stream

---

## Troubleshooting at Async Task Leaks

### Pagsuri sa Task Leaks

```python
import asyncio

async def check_task_leaks():
    # Bago mag-stream
    before = len(asyncio.all_tasks())
    print(f"Mga task bago: {before}")

    # Ilagay ang streaming code dito...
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
            print(f"⚠️  Babala sa disconnect: {e}")

    # Pagkatapos mag-stream (maghintay sandali para sa cleanup)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Mga task pagkatapos: {after}")
    print(f"Mga task na tumagas: {after - before}")
    # Dapat 0–1 kung nalinis nang tama

asyncio.run(check_task_leaks())
```

### Pag-debug ng Pending Task

```python
import asyncio

async def debug_pending_tasks():
    # Kunin ang lahat ng task
    tasks = asyncio.all_tasks()

    print(f"Kabuuang pending na task: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Tapos: {task.done()}")
        if not task.done():
            print(f"  ⚠️  TUMATAKBO PA!")
        print()
```

### Karaniwang Pattern ng Leak

1. **Hindi gumagamit ng cancellation_event:**
   ```python
   # ❌ Bocor: stream hindi pernah huminto
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Nakalimutan ang parameter na cancellation_event
       pass
   ```

2. **Hindi nagse-set ng cancellation_event:**
   ```python
   # ❌ Tumutagas: patuloy ang stream pagkatapos ng break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Nakalimutan ang cancel_event.set()
   ```

3. **Hindi isinasara ang channel:**
   ```python
   # ❌ Tumutagas: nananatiling bukas ang koneksyon
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Nakalimutan ang await account.disconnect()
   ```

---

## Tingnan din

* **[Streaming Methods Overview](../MT5Account/MT5Account.Master.Overview.md)** - Dokumentasi lengkap method streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Referensi streaming tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Referensi event trade
* **[Dokumentasi asyncio Python](https://docs.python.org/3/library/asyncio.html)** - Panduan asyncio resmi
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Panduan gRPC Python resmi

---

**Remember:** Streams are powerful tools for real-time market data, but they require proper lifecycle management. Master cancellation_event, always cleanup in finally blocks, and your streaming code will be robust and leak-free. Happy streaming! 🚀
