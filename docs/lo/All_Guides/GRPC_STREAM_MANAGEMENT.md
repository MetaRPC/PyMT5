# ຄູ່ມື gRPC Streaming ແລະ ການຈັດການ Subscriptions

> **ຄູ່ມືຄົບຖ້ວນ** ການໃຊ້ subscriptions ແບບ real time ໃນ PyMT5

ຄູ່ມືນີ້ອະທິບາຍ:

- ✅ **ວິທີ subscribe ທີ່ຖືກຕ້ອງ** ເພື່ອຮັບ market data streams
- ✅ **ວິທີຢຸດ subscriptions** ໂດຍບໍ່ໃຫ້ resources ຄ້າງ
- ✅ **ຮູບແບບທີ່ໃຊ້ບ່ອຍ** ຈາກງ່າຍຫາຂັ້ນສູງ
- ✅ **ໂຄງສ້າງ** ແລະ ກົນໄກປ້ອງກັນທີ່ມີໃນລະບົບ
- ✅ **ການແກ້ບັນຫາ** ແລະ ແນວທາງທີ່ແນະນຳ

---

## ສາລະບານ

1. [ເລີ່ມຕົ້ນດ່ວນ ການ subscribe ແບບງ່າຍ](#quick-start-simple-subscription)
2. [Streaming methods ທີ່ມີ](#available-streaming-methods)
3. [ຮູບແບບຄົບຖ້ວນ (ງ່າຍ → ຂັ້ນສູງ)](#complete-patterns-simple-advanced)
4. [ເຫດຜົນທີ່ຕ້ອງຈັດການ streams](#problem-why-streams-need-management)
5. [ວິທີແກ້ໄຂ ແລະ ແນວທາງທີ່ແນະນຳ](#solutions-and-best-practices)
6. [ຕົວຢ່າງຂັ້ນສູງທີ່ໃຊ້ Enums](#advanced-examples-with-enums)
7. [ຫຼາຍ streams ພ້ອມກັນ](#multiple-concurrent-streams)
8. [ໂຄງສ້າງ ແລະ ຄວາມປອດໄພ](#architecture-notes)
9. [ການແກ້ບັນຫາ](#troubleshooting-and-async-task-leaks)

---

## ເລີ່ມຕົ້ນດ່ວນ ການ subscribe ແບບງ່າຍ { #quick-start-simple-subscription }

### 1️⃣ ວິທີງ່າຍສຸດ (Auto-timeout)

**ໃຊ້ asyncio.wait_for** ເພື່ອຢຸດອັດຕະໂນມັດເມື່ອຄົບເວລາ:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ຕັ້ງຄ່າ connection
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ ເປີດ stream 10 ວິນາທີ ແລ້ວຢຸດອັດຕະໂນມັດ!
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
        print("ສະຕຣີມສິ້ນສຸດແລ້ວ")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(main())
```

**ເວລາໃຊ້:** ຕົວຢ່າງດ່ວນ, ການທົດສອບ ແລະ ການຕິດຕາມໄລຍະສັ້ນ

---

### 2️⃣ ຄວບຄຸມເອງ

**ເມື່ອຕ້ອງການຄວບຄຸມເຕັມທີ່** ທ່ານກຳນົດເອງວ່າຈະຢຸດເມື່ອໃດ:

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

    # ✅ ສ້າງ cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ລາຄາ: {tick.bid:.5f}")

    # ເລີ່ມຕິດຕາມໃນ background
    monitor_task = asyncio.create_task(monitor_prices())

    # ... do other work ...

    # ຢຸດເມື່ອຕ້ອງການ
    await asyncio.sleep(5)
    cancel_event.set()  # ສົ່ງສັນຍານໃຫ້ stream ຢຸດ
    await asyncio.sleep(0.5)  # ລໍຖ້າໃຫ້ stream ລ້າງ resources

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(main())
```

**ເວລາໃຊ້:** ຕິດຕາມໄລຍະຍາວ, background services ແລະ production apps

---

## Streaming methods ທີ່ມີ { #available-streaming-methods }

### MT5Account (Streams ລະດັບຕ່ຳ)

Streaming methods ທັງໝົດສົ່ງຄືນ **async generators** ທີ່ yield data objects.

| Method | ຄຳອະທິບາຍ | ຄ່າທີ່ສົ່ງຄືນ (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Price ticks ຂອງ symbols ແບບ real time | `OnSymbolTickData` |
| `on_trade()` | Trade events (orders ທີ່ດຳເນີນການ, ແກ້ໄຂ ແລະອື່ນໆ) | `OnTradeData` |
| `on_position_profit()` | ການອັບເດດ P/L ຂອງ positions | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets ຂອງ orders/positions | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Trade transaction events ລະດັບຕ່ຳ | `OnTradeTransactionData` |

**ທຸກ method ຮອງຮັບ `cancellation_event` ເພື່ອຢຸດຢ່າງເປັນລະບຽບ.**

**ເອກະສານ:**

- [ພາບລວມ streaming methods](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**ຕົວຢ່າງ:**

- `examples/1_lowlevel/03_streaming_methods.py` - ຕົວຢ່າງ streaming ລະດັບຕ່ຳ

- `examples/2_service/05_service_streaming.py` - ຕົວຢ່າງ streaming ລະດັບກາງ

---

## ຮູບແບບຄົບຖ້ວນ (ງ່າຍ → ຂັ້ນສູງ) { #complete-patterns-simple-advanced }

### ຮູບແບບ 1: ຕົວຢ່າງດ່ວນ (5-10 ວິນາທີ)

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
        # ✅ Auto-timeout ເໝາະສຳລັບທົດສອບ
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(quick_stream_example())
# ຢຸດອັດຕະໂນມັດຫຼັງ 5 ticks ຫຼື 10 ວິນາທີ ✅
```

---

### ຮູບແບບ 2: ຈຳກັດ Streaming ຕາມຈຳນວນ events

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
                print(f"ຮອດຈຳນວນ events ສູງສຸດ ({max_events}) ແລ້ວ - ກຳລັງຢຸດ")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ລໍຖ້າໃຫ້ລ້າງ resources ຮຽບຮ້ອຍ
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(event_limited_streaming())
```

---

### ຮູບແບບ 3: ຢຸດຕາມເງື່ອນໄຂ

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
        # ✅ ຢຸດເມື່ອກົງກັບເງື່ອນໄຂ
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ລາຄາ: {tick.bid:.5f}")

            # ຢຸດເມື່ອລາຄາຂ້າມຂອບເຂດ
            if tick.bid > 1.10000:
                print("ຮອດລາຄາເປົ້າໝາຍແລ້ວ!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(condition_based_stop())
```

---

### ຮູບແບບ 4: Background service ທີ່ຄວບຄຸມເອງ

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """ເລີ່ມຕິດຕາມໃນ background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """loop ພາຍໃນສຳລັບຕິດຕາມ"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """ປະມວນຜົນແຕ່ລະ tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # ໃສ່ logic ຂອງທ່ານຢູ່ບ່ອນນີ້...

    async def stop(self):
        """ຢຸດການຕິດຕາມແລະລ້າງ resources"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # ລໍຖ້າໃຫ້ລ້າງ resources
            await self.task

# ວິທີໃຊ້:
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

    print("ກຳລັງຕິດຕາມ... ກົດ Ctrl+C ເພື່ອຢຸດ")
    await asyncio.sleep(30)  # ຕິດຕາມ 30 ວິນາທີ

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(main())
```

---

## ເຫດຜົນທີ່ຕ້ອງຈັດການ Streams { #problem-why-streams-need-management }

ເມື່ອໃຊ້ gRPC streaming ໃນ PyMT5 ຄວນເຂົ້າໃຈວົງຈອນຂອງ stream:

**Stream subscriptions** (`on_symbol_tick`, `on_trade` ແລະອື່ນໆ) ແມ່ນ **async tasks ທີ່ມີ network connections** ແລະ ເຮັດວຽກຕໍ່ຈົນກວ່າຈະສັ່ງຢຸດ.

---

## ອະທິບາຍບັນຫາ

### ສິ່ງທີ່ເກີດຂຶ້ນຖ້າບໍ່ cleanup ໃຫ້ຖືກຕ້ອງ

```python
# ❌ ຜິດ: stream ຍັງເຮັດວຽກຕໍ່ໄປບໍ່ຢຸດ
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"ລາຄາ tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Stream still running in background!
                   # ❌ ບັນຫາ: ບໍ່ໄດ້ປິດ gRPC connection!

    # ❌ stream ຍັງໃຊ້ resources ຕໍ່ໄປ
    # ❌ network connection ຍັງເປີດຄ້າງ
    # ❌ memory ຄ່ອຍໆເພີ່ມຂຶ້ນ
```

**ຜົນທີ່ຕາມມາ:**

- Background async task ຍັງໃຊ້ resources ຕໍ່ໄປ
- MT5 terminal ຍັງສົ່ງ updates
- **Async task ຄ້າງ** - tasks ສະສົມຢູ່ໃນ event loop
- Network connection ຍັງເປີດຄ້າງ
- Streams ຫຼາຍອັນທີ່ປ່ອຍຄ້າງ = **resource leak ຮ້າຍແຮງ**

---

## ວິທີແກ້ໄຂ ແລະ ແນວທາງທີ່ແນະນຳ { #solutions-and-best-practices }

## ວິທີ 1: ໃຊ້ cancellation_event ສະເໝີ ✅

### ຮູບແບບ 1: ສ້າງ cancellation_event ລ່ວງໜ້າ

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ ສຳຄັນ: ສ້າງ cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ ສົ່ງໃຫ້ stream
        ):
            tick = tick_data.symbol_tick
            print(f"ລາຄາ: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ ຖືກຕ້ອງ: ສົ່ງສັນຍານໃຫ້ຢຸດ
                break

    finally:
        # ✅ ສຳຄັນ: ລໍຖ້າໃຫ້ stream ລ້າງ resources
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(proper_cancellation())
```

### ຮູບແບບ 2: Timeout ດ້ວຍ asyncio.wait_for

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
                print(f"ລາຄາ: {tick_data.symbol_tick.bid:.5f}")

        # ✅ ຢຸດອັດຕະໂນມັດຫຼັງ 30 ວິນາທີ
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("ສະຕຣີມໝົດເວລາແລ້ວ")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(timeout_pattern())
```

---

## ວິທີ 2: cleanup ໃນ finally block ສະເໝີ ✅

**ສຳຄັນ:** ຕັດ connection ແລະ ລໍຖ້າ stream cleanup ສະເໝີ

### ✅ ຖືກຕ້ອງ ເຮັດ cleanup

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
            # ປະມວນຜົນຂໍ້ມູນ...
            pass

    finally:
        # ✅ ສຳຄັນ: ລຳດັບການລ້າງ resources
        # ຂັ້ນ 1: ສົ່ງສັນຍານໃຫ້ streams ທັງໝົດຢຸດ
        cancel_event.set()

        # ຂັ້ນ 2: ລໍຖ້າໃຫ້ລ້າງ resources ຮຽບຮ້ອຍ (0.5-1.0 ວິນາທີ)
        await asyncio.sleep(0.5)

        # ຂັ້ນ 3: ປິດ gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(proper_cleanup())
```

---

## ຂໍ້ຜິດພາດ Streaming ທີ່ພົບບ່ອຍ

### ❌ ຂໍ້ຜິດພາດ 1: ບໍ່ມີ Cancellation Event

```python
# ❌ ຜິດ: ບໍ່ມີວິທີຢຸດ stream ໃຫ້ຮຽບຮ້ອຍ
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # ຖ້າຕ້ອງການຢຸດ ຈະຢຸດໃຫ້ຮຽບຮ້ອຍບໍ່ໄດ້!
```

**ວິທີແກ້:**
```python
# ✅ ຖືກຕ້ອງ: ຢຸດໄດ້ຮຽບຮ້ອຍທຸກເວລາ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # ຕອນນີ້ເອີ້ນ cancel_event.set() ເພື່ອຢຸດໄດ້
```

---

### ❌ ຂໍ້ຜິດພາດ 2: Break ໂດຍບໍ່ cleanup

```python
# ❌ ຜິດ: break ບໍ່ໄດ້ລ້າງ resources
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream ຍັງເຮັດວຽກຢູ່!

    # ❌ ບໍ່ໄດ້ລ້າງ resources - ເກີດ resource leak!
```

**ວິທີແກ້:**
```python
# ✅ ຖືກຕ້ອງ: ລ້າງ resources ໃນ finally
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
        await asyncio.sleep(0.5)  # ✅ ເວລາລ້າງ resources
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")
```

---

### ❌ ຂໍ້ຜິດພາດ 3: ບໍ່ Disconnect

```python
# ❌ ຜິດ: Channel ບໍ່ໄດ້ປິດ
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # ປະມວນຜົນ...
        pass

    # ❌ ລືມ disconnect - connection ຍັງເປີດຢູ່!
```

**ວິທີແກ້:**
```python
# ✅ ຖືກຕ້ອງ: ເອີ້ນ disconnect ໃນ finally ສະເໝີ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # ປະມວນຜົນ...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ ສຳຄັນ: ປິດ gRPC channel
```

---

## ຕົວຢ່າງຂັ້ນສູງທີ່ໃຊ້ Enums { #advanced-examples-with-enums }

### ຕົວຢ່າງ 1: ກັ່ນຕອງ Trade Events ຕາມປະເພດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    ຕິດຕາມ trade events ແລະ ກັ່ນຕອງຕາມ type ໂດຍໃຊ້ protobuf enums.
    ສະແດງວິທີໃຊ້ SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ໃຊ້ protobuf enums ເພື່ອກັ່ນຕອງ
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("ກຳລັງຕິດຕາມ trade transactions (ກັ່ນຕອງຕາມ type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ ກັ່ນຕອງຕາມ transaction type ດ້ວຍ enums
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] ໝາຍເລກ ticket={tx.order_ticket}, symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] ໝາຍເລກ ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] ໝາຍເລກ deal={tx.deal_ticket}, order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(filter_trade_events())
```

---

### ຕົວຢ່າງ 2: ຈັດລຽງ ແລະ ກັ່ນຕອງ Positions ຕາມ Profit

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    ຕິດຕາມ profit ຂອງ positions ແລະ ຈັດຕາມ P&L.
    ສະແດງການປະມວນຜົນຂໍ້ມູນຂັ້ນສູງດ້ວຍ streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("ກຳລັງຕິດຕາມ positions (ຈັດຕາມ profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ ເກັບ positions ທີ່ອັບເດດທັງໝົດ
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ ຈັດຕາມ profit ຈາກຫຼາຍຫາໜ້ອຍ
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] position ທັງໝົດ: {len(positions_sorted)}")
            print(f"{'symbol':<10} {'ໝາຍເລກ ticket':<10} {'ກຳໄລ/ຂາດທຶນ':<12} {'ສະຖານະ':<10}")
            print("-" * 60)

            # ✅ ສະແດງ 5 positions ທີ່ກຳໄລສູງສຸດ ແລະ 5 ທີ່ຂາດທຶນສູງສຸດ
            for pos in positions_sorted[:5]:  # 5 positions ທີ່ກຳໄລສູງສຸດ
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... ຂ້າມ positions ສ່ວນກາງ ...")

            for pos in positions_sorted[-5:]:  # 5 positions ທີ່ຂາດທຶນສູງສຸດ
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ ຄຳນວນສະຖິຕິ
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P/L ລວມ: {total_profit:+.2f} | ກຳໄລ: {winners} | ຂາດທຶນ: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### ຕົວຢ່າງ 3: ກັ່ນຕອງ Orders ຕາມ state ແລະ type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    ຕິດຕາມ trade events ແລະ ກັ່ນຕອງ orders ຕາມ state ແລະ type.
    ສະແດງການກັ່ນຕອງທີ່ໃຊ້ຫຼາຍ enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ກຳນົດຄ່າ enum ສຳລັບກັ່ນຕອງ
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("ກຳລັງຕິດຕາມຄຳສັ່ງລໍຖ້າ (ກັ່ນຕອງຕາມ state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ ປະມວນຜົນ orders ໃໝ່ ໂດຍກັ່ນຕອງສະເພາະ pending LIMIT orders
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ ປະມວນຜົນ orders ທີ່ state ປ່ຽນ ສະແດງສະເພາະທີ່ filled ຫຼື cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] order #{current.ticket} ຖືກດຳເນີນການແລ້ວ: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] order #{current.ticket} ຖືກຍົກເລີກແລ້ວ: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(filter_orders_by_state())
```

---

### ຕົວຢ່າງ 4: ລວມ Ticks ຈາກຫຼາຍ Symbols ແລ້ວຈັດລຽງ

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    ລວບລວມ ticks ຈາກຫຼາຍ symbols ແລະ ຈັດຕາມ Spread.
    ສະແດງການປະມວນຜົນຂໍ້ມູນຈາກຫຼາຍ symbols.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ຕິດຕາມ tick ລ່າສຸດຂອງແຕ່ລະ symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"ກຳລັງຕິດຕາມ {len(symbols)} symbol ແລະ ຈັດລຽງຕາມ Spread...")
        print("-" * 80)

        update_interval = 5  # ພິມຜົນທີ່ຈັດລຽງທຸກ 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ ອັບເດດ tick ລ່າສຸດຂອງ symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ ສະແດງສະຫຼຸບທີ່ຈັດລຽງທຸກ N ticks
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] ສະຫຼຸບ ticks (ຈັດຕາມ Spread):")
                print("-" * 80)
                print(f"{'ລຳດັບ':<6} {'symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'ຈຳນວນ tick':<8}")
                print("-" * 80)

                # ✅ ຄຳນວນ Spread ແລະ ຈັດລຽງ
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # ຈັດຕາມ Spread ຈາກນ້ອຍຫາຫຼາຍ
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ ສະແດງຜົນທີ່ຈັດລຽງແລ້ວ
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"ຈຳນວນ ticks ທີ່ໄດ້ຮັບ: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## ຫຼາຍ Streams ພ້ອມກັນ { #multiple-concurrent-streams }

### ຕົວຢ່າງ ເປີດຫຼາຍ Streams ພ້ອມກັນ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    ເປີດ streaming methods ຫຼາຍອັນພ້ອມກັນ.
    ສະແດງວິທີຈັດການ streams ຫຼາຍອັນ.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ ໃຊ້ cancellation event ດຽວສຳລັບ streams ທັງໝົດ
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """ຕິດຕາມ tick data"""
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
        """ຕິດຕາມ trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] ໄດ້ຮັບ event: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """ຕິດຕາມ profit ຂອງ positions"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positions ທີ່ອັບເດດ")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """ຢຸດອັດຕະໂນມັດເມື່ອຄົບເວລາ"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] ຢຸດອັດຕະໂນມັດຫຼັງ {duration} ວິນາທີ...")
        cancel_event.set()

    try:
        print("ກຳລັງເປີດ streams ຫຼາຍອັນພ້ອມກັນ...")
        print("-" * 60)

        # ✅ ເປີດ streams ທັງໝົດພ້ອມກັນ
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # ຢຸດທັງໝົດຫຼັງ 30 ວິນາທີ
        )

    finally:
        # ✅ ກວດວ່າໄດ້ set cancellation event ແລ້ວ
        cancel_event.set()

        # ✅ ລໍຖ້າໃຫ້ streams ທັງໝົດລ້າງ resources
        await asyncio.sleep(0.5)

        # ✅ ເອີ້ນ disconnect ເພື່ອປິດ channel
        try:
            await account.disconnect()
            print("[DONE] Streams ທັງໝົດຢຸດຢ່າງຮຽບຮ້ອຍ")
        except Exception as e:
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## ໝາຍເຫດດ້ານໂຄງສ້າງ { #architecture-notes }

### Python Streaming ເຮັດວຽກໃນ MT5Account ແນວໃດ

**🔑 ຈຸດສຳຄັນ:**

**Streaming methods ທັງໝົດ** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) ໃຊ້ກົນໄກພາຍໃນດຽວກັນ ຄື `execute_stream_with_reconnect`.

ດັ່ງນັ້ນ
- ການເຮັດວຽກຂອງ while loop ຄອບຄຸມ streaming ທັງໝົດ
- ທຸກ streaming method ຕ້ອງໃຊ້ `cancellation_event`
- ກົດການ cleanup resources ຄືກັນສຳລັບ streaming ທັງໝົດ

ເມື່ອເອີ້ນ `account.on_symbol_tick()` ພາຍໃນຈະເອີ້ນ `execute_stream_with_reconnect` ທີ່ມີ loop ສຳລັບ reconnect ຕໍ່ເນື່ອງ.

**ການໄຫຼຂອງຂໍ້ມູນ:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**ການສົ່ງສັນຍານ cancellation:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**ເມື່ອຕັ້ງ cancellation_event:**

1. ຜູ້ໃຊ້ເອີ້ນ `cancel_event.set()` ໃນ code
2. While loop ກວດເງື່ອນໄຂໃນຮອບຕໍ່ໄປ:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # ຫຼັງ .set() → ທັງສອງເງື່ອນໄຂເປັນ False → loop ຢຸດ
   ```
3. ຮອບປັດຈຸບັນຈົບ (async for ສົ່ງຂໍ້ມູນສຸດທ້າຍ)
4. `finally` block ເຮັດວຽກ → `stream.cancel()` ປິດ gRPC stream ✅
5. Loop ຢຸດ ແລະ ບໍ່ສ້າງ streams ໃໝ່
6. ປິດ network connection
7. ຄືນ resources ✅

**ຈຸດສຳຄັນ:** While loop ກວດ `cancellation_event.is_set()` **ທຸກຮອບ**. ການເອີ້ນ `.set()` ຈະເຮັດໃຫ້ loop ອອກຫຼັງ stream ປັດຈຸບັນຈົບ.

### ກົນໄກ Cleanup ຂອງ MT5Account

⚠️ **ສຳຄັນ:** ກົນໄກນີ້ຢູ່ພາຍໃນ streaming methods ທັງໝົດ. ເມື່ອເອີ້ນ `on_symbol_tick`, `on_trade` ຫຼື method ອື່ນ ມັນໃຊ້ `execute_stream_with_reconnect` ພາຍໃນ.

Method `execute_stream_with_reconnect` ມີ logic ສຳລັບ reconnect ແລະ cleanup stream ອັດຕະໂນມັດ:

```python
# ໃນ MT5Account (ໂຄງສ້າງຈິງ)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ ສຳຄັນ: loop ເຊື່ອມຕໍ່ຄືນບໍ່ສິ້ນສຸດ
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # ສົ່ງຂໍ້ມູນໃຫ້ຜູ້ໃຊ້
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # ເກີດ network error → ລອງເຊື່ອມຕໍ່ຄືນ
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ປິດ gRPC stream ປັດຈຸບັນສະເໝີ

        # Logic ສຳລັບການເຊື່ອມຕໍ່ຄືນ
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Loop ຍັງສືບຕໍ່ → ສ້າງ stream ໃໝ່
        else:
            break  # ອອກໄດ້ຢູ່ບ່ອນນີ້ເທົ່ານັ້ນ
```

**ຄວາມໝາຍ:**

✅ **ສິ່ງທີ່ມັນເຮັດ:**
- ປິດ gRPC stream ປັດຈຸບັນອັດຕະໂນມັດໃນ `finally` block
- ຈັດການ network errors ດ້ວຍ reconnect ອັດຕະໂນມັດ
- ຄືນ resources ຂອງແຕ່ລະ stream

⚠️ **ສິ່ງທີ່ມັນບໍ່ເຮັດ:**
- **ຢຸດ reconnection loop** ໂດຍບໍ່ມີ `cancellation_event`
- **ປ້ອງກັນການສ້າງ streams ໃໝ່**

**ຈຸດທີ່ຄວນເຂົ້າໃຈ:**

```python
# ❌ ເມື່ອບໍ່ມີ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # ບໍ່ມີ cancellation_event!
    if count >= 10:
        break  # ຜູ້ໃຊ້ break → stream ປັດຈຸບັນປິດ ✅
                # ແຕ່ while loop ຍັງສືບຕໍ່ → ສ້າງ stream ໃໝ່ ❌
                # → LEAK: stream ທີ່ບໍ່ມີຜູ້ໃຊ້ຍັງເຮັດວຽກ

# ✅ ເມື່ອມີ cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # ຢຸດ while loop ✅
        break               # Stream ປັດຈຸບັນປິດ ✅
                            # → ຮຽບຮ້ອຍ: ບໍ່ສ້າງ streams ໃໝ່
```

**ສະຫຼຸບ:**

- ✅ `stream.cancel()` ຄືນ resources ຂອງ stream **ປັດຈຸບັນ**
- ❌ **ມີພຽງ** `cancellation_event.set()` ທີ່ຢຸດ **reconnection while loop**
- 🔑 **ວິທີເຮັດວຽກ** `while cancellation_event is None or not cancellation_event.is_set()` ກວດທຸກຮອບ
- 🔴 **ບໍ່ມີ cancellation_event** → ເງື່ອນໄຂ while ເປັນ True ສະເໝີ → loop ບໍ່ຢຸດ → **LEAK**
- 🔴 **ມີ cancellation_event ແຕ່ບໍ່ເອີ້ນ .set()** → while ຍັງເປັນ True → loop ບໍ່ຢຸດ → **LEAK**
- ✅ **ເມື່ອເອີ້ນ cancellation_event.set()** → while ເປັນ False → loop ຢຸດ → **CLEAN**
- ✅ **ຕ້ອງເອີ້ນ `disconnect()`** ເພື່ອປິດ gRPC channel

---

## ຄຳແນະນຳ

### ✅ ຄວນເຮັດ:

1. **ໃຊ້ `cancellation_event` ສະເໝີ** ກັບ streaming methods
2. **ເອີ້ນ `cancel_event.set()` ສະເໝີ** ກ່ອນອອກ
3. **ໃຊ້ `try/finally` ສະເໝີ** ເພື່ອ cleanup
4. **ລໍຖ້າ 0.5-1.0 ວິນາທີສະເໝີ** ຫຼັງຕັ້ງ cancellation_event
5. **disconnect ໃນ finally block ສະເໝີ**: `await account.disconnect()`
6. **ໃຊ້ `asyncio.wait_for()`** ເພື່ອກຳນົດ timeout
7. **ໃຊ້ `asyncio.gather()`** ເພື່ອເປີດຫຼາຍ streams ພ້ອມກັນ

### ❌ ບໍ່ຄວນເຮັດ:

1. **ຢ່າເລີ່ມ streaming ໂດຍບໍ່ມີ cancellation_event**
2. **ຢ່າ break ອອກຈາກ loop ກ່ອນຕັ້ງ cancellation_event**
3. **ຢ່າລືມ finally block** ທີ່ມີ code ສຳລັບ cleanup
4. **ຢ່າຂ້າມເວລາລໍຖ້າ** ຫຼັງ cancellation
5. **ຢ່າປ່ອຍ channel ເປີດຄ້າງ** ຫຼັງ streaming
6. **ຢ່າລະເລີຍ exceptions** ຈາກ streams

---

## ການແກ້ບັນຫາ Async Task Leaks { #troubleshooting-and-async-task-leaks }

### ກວດຫາ Task Leaks

```python
import asyncio

async def check_task_leaks():
    # ກ່ອນ streaming
    before = len(asyncio.all_tasks())
    print(f"ຈຳນວນ task ກ່ອນເລີ່ມ: {before}")

    # ໃສ່ streaming code ຂອງທ່ານຢູ່ບ່ອນນີ້...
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
            print(f"⚠️  ຄຳເຕືອນການຕັດການເຊື່ອມຕໍ່: {e}")

    # ຫຼັງ streaming (ລໍຖ້າຈັກໜ່ອຍໃຫ້ລ້າງ resources)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"ຈຳນວນ task ຫຼັງຈາກນັ້ນ: {after}")
    print(f"ຈຳນວນ task ທີ່ຍັງຄ້າງ: {after - before}")
    # ຄວນເຫຼືອ 0-1 ຖ້າລ້າງ resources ຖືກຕ້ອງ

asyncio.run(check_task_leaks())
```

### Debugging ຂອງ Pending Tasks

```python
import asyncio

async def debug_pending_tasks():
    # ອ່ານ tasks ທັງໝົດ
    tasks = asyncio.all_tasks()

    print(f"ຈຳນວນ tasks ທີ່ຍັງຄ້າງ: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"task {i}: {task.get_name()}")
        print(f"  coroutine: {task.get_coro()}")
        print(f"  ສຳເລັດແລ້ວ: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ຍັງເຮັດວຽກຢູ່!")
        print()
```

### ຮູບແບບ Leak ທີ່ພົບບ່ອຍ

1. **ບໍ່ໃຊ້ cancellation_event:**
   ```python
   # ❌ Leak: stream ບໍ່ຢຸດ
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # ລືມ parameter cancellation_event
       pass
   ```

2. **ບໍ່ໄດ້ຕັ້ງ cancellation_event:**
   ```python
   # ❌ Leak: stream ຍັງເຮັດວຽກຫຼັງ break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # ລືມ cancel_event.set()
   ```

3. **ບໍ່ໄດ້ປິດ channel:**
   ```python
   # ❌ Leak: connection ຍັງເປີດຢູ່
   cancel_event.set()
   await asyncio.sleep(0.5)
   # ລືມ await account.disconnect()
   ```

---

## ເບິ່ງເພີ່ມເຕີມ

* **[ພາບລວມ streaming methods](../MT5Account/MT5Account.Master.Overview.md)** - ເອກະສານ streaming methods ຄົບຖ້ວນ
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - ເອກະສານ tick streaming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - ເອກະສານ trade events
* **[Python asyncio documentation](https://docs.python.org/3/library/asyncio.html)** - ຄູ່ມື asyncio ທາງການ
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - ຄູ່ມື gRPC Python ທາງການ

---

**ຈື່ໄວ້:** Streams ເໝາະສຳລັບຂໍ້ມູນຕະຫຼາດແບບ real time ແຕ່ຕ້ອງຈັດການວົງຈອນຂອງມັນ. ໃຊ້ cancellation_event ແລະ cleanup ໃນ finally blocks ສະເໝີ ເພື່ອປ້ອງກັນ resources ຄ້າງ. 🚀
