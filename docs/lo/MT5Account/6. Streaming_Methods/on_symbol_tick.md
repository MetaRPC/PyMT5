# stream tick ຂອງ symbol ແບບ real-time

> **Request:** ສະໝັກຮັບຂໍ້ມູນ tick ແບບ real-time ສຳລັບ symbol ທີ່ລະບຸ.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.SubscriptionService`
* **ຄຳນິຍາມ proto:** `OnSymbolTick` (ກຳນົດໄວ້ໃນ `mt5-term-api-subscriptions.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.SubscriptionService`
* **method:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** stream tick ລາຄາແບບ real-time ຂອງ symbol ທີ່ລະບຸ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ຕິດຕາມລາຄາສົດ, ນຳ strategy ທີ່ອີງໃສ່ tick ມາໃຊ້ ແລະຕິດຕາມຄວາມເຄື່ອນໄຫວຂອງຕະຫຼາດ.
* **ຄວາມຖີ່ສູງ.** ໃນຊ່ວງທີ່ມີການຊື້ຂາຍຄຶກຄື້ນ ອາດມີການອັບເດດຫຼາຍຄັ້ງຕໍ່ວິນາທີ.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຕິດຕາມການປ່ຽນລາຄາຂອງ symbol ແບບ real-time
* ນຳ strategy ການຊື້ຂາຍທີ່ອີງໃສ່ tick ມາໃຊ້
* ຕິດຕາມ Spread ລະຫວ່າງ Bid ແລະ Ask ແບບ real-time
* ສ້າງ dashboard ສະແດງລາຄາສົດ
* ກວດພົບການເຄື່ອນໄຫວຂອງລາຄາໄດ້ທັນທີ
* ເກັບຂໍ້ມູນ tick ໄວ້ວິເຄາະ


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ສະໝັກຮັບຂໍ້ມູນ tick ແບບ real-time ສຳລັບ symbol ທີ່ລະບຸ.

        Yields:
            OnSymbolTickData: stream ແບບ async ຂອງ response ຂໍ້ມູນ tick.
        """
```

**message ຂອງ request:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // ລາຍການ symbol ທີ່ຈະສະໝັກຮັບຂໍ້ມູນ
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | ຊື່ symbol ທີ່ຈະສະໝັກຮັບ (ຕົວຢ່າງ ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ stream (ບໍ່ບັງຄັບ)          |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ - async generator

ຄືນຄ່າເປັນ async generator ທີ່ສົ່ງອັອບເຈັກ `OnSymbolTickData` ອອກມາ.

**field ໃນ OnSymbolTickData:**

| field                         | ປະເພດ                    | ຄຳອະທິບາຍ                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | ຂໍ້ມູນ tick (ເບິ່ງລາຍລະອຽດຂ້າງລຸ່ມ)       |
| `terminal_instance_guid_id`   | `str`                     | ຕົວລະບຸ instance ຂອງ terminal             |

**field ໃນ MrpcSubscriptionMqlTick:**

| field         | ປະເພດ                        | ຄຳອະທິບາຍ                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | ຊື່ symbol                                |
| `time`        | `google.protobuf.Timestamp`   | ເວລາອັບເດດລາຄາຄັ້ງລ່າສຸດ                |
| `time_msc`    | `int64`                       | ເວລາອັບເດດລາຄາຄັ້ງລ່າສຸດ (milliseconds) |
| `bid`         | `float64`| ລາຄາ Bid ປັດຈຸບັນ                         |
| `ask`         | `float64`| ລາຄາ Ask ປັດຈຸບັນ                         |
| `last`        | `float64`| ລາຄາ deal ລ່າສຸດ (Last)                   |
| `volume`      | `uint64` | volume ສຳລັບລາຄາ Last ປັດຈຸບັນ             |
| `volume_real` | `float64`| volume ຈິງສຳລັບລາຄາ Last ປັດຈຸບັນ          |
| `flags`       | `uint32` | flag ຂອງ tick (ລະບຸການຊື້/ຂາຍ)            |


---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OnSymbolTick - ວິທີເຮັດວຽກ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** streaming method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_stream_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **async generator:** method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **ຫຼາຍ symbol:** ສາມາດສະໝັກຮັບຂໍ້ມູນຂອງຫຼາຍ symbol ໃນ stream ດຽວໄດ້.
* **ການຍົກເລີກ:** ສົ່ງ `asyncio.Event` ເຂົ້າໄປ ແລະເອີ້ນ `event.set()` ເພື່ອຢຸດ stream ຢ່າງຮຽບຮ້ອຍ.
* **ຄວາມຖີ່ສູງ:** stream tick ອາດມີຄວາມຖີ່ສູງຫຼາຍ. ຄວນຂຽນການປະມວນຜົນໃຫ້ມີປະສິດທິພາບ.
* **ການຈັດການ resource:** ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ຍົກເລີກ stream ທຸກຄັ້ງເພື່ອຄືນ resource.
* **error-handling:** error ຈະຖືກສົ່ງຂຶ້ນມາເປັນ exception. ຄວນຄອບດ້ວຍ try/except ເພື່ອເຮັດ error-handling.
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ instance terminal, server ຈະສ້າງໃຫ້ເອງ.
  ຫາກຕ້ອງການກຳນົດເອງ (ຕົວຢ່າງ ໃນການໃຊ້ stream), ໃຫ້ສົ່ງ `id_=uuid4()` ເຂົ້າ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ຕິດຕາມ tick ສົດຂອງ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # ສະໝັກຮັບ tick ຂອງ EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("ກຳລັງຢຸດ stream tick...")

    finally:
        await account.channel.close()

# ເລີ່ມເຮັດວຽກ
asyncio.run(monitor_ticks())
```

### 2) ຕິດຕາມຫຼາຍ symbol ແລະຍົກເລີກໄດ້

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ສ້າງ event ສຳລັບຍົກເລີກ
    cancel_event = asyncio.Event()

    # ຢຸດຫຼັງຈາກ 30 ວິນາທີ
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nກຳລັງຢຸດ stream...")

    try:
        # ເລີ່ມ task ຍົກເລີກອັດຕະໂນມັດ
        cancel_task = asyncio.create_task(auto_cancel())

        # ສະໝັກຮັບຂໍ້ມູນຫຼາຍ symbol
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) ຕິດຕາມສະຖິຕິ Spread ລະຫວ່າງ Bid ແລະ Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ບ່ອນເກັບສະຖິຕິ
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # ຢຸດຫຼັງຈາກ 60 ວິນາທີ
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # ສະແດງສະຖິຕິ
        print("\n=== ສະຖິຕິ Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  ຈຳນວນ tick ທີ່ຮັບ: {len(spread_list)}")
            print(f"  Spread ສະເລ່ຍ: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Max spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) ລະບົບແຈ້ງເຕືອນລາຄາ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ກຳນົດການແຈ້ງເຕືອນລາຄາ
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # ກວດເບິ່ງວ່າລາຄາສູງກວ່າຂີດກຳນົດຫຼືບໍ່
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"ສູງກວ່າ {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # ກວດເບິ່ງວ່າລາຄາຕ່ຳກວ່າຂີດກຳນົດຫຼືບໍ່
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"ຕ່ຳກວ່າ {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # ຢຸດຖ້າການແຈ້ງເຕືອນທຸກລາຍການຖືກກະຕຸ້ນແລ້ວ
            if len(triggered) == len(alerts) * 2:
                print("\nການແຈ້ງເຕືອນທຸກລາຍການຖືກກະຕຸ້ນແລ້ວ. ກຳລັງຢຸດ...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) ບັນທຶກ tick ແບບ real-time ລົງ CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # ຢຸດຫຼັງຈາກ 5 ນາທີ
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # ເປີດໄຟລ໌ CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # ຂຽນລົງ CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"ບັນທຶກ tick ແລ້ວ {tick_count} ລາຍການ...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nຈຳນວນ tick ທີ່ບັນທຶກທັງໝົດ: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) ຕິດຕາມ tick ພ້ອມກັນດ້ວຍຫຼາຍ task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Process EURUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def process_gbpusd_ticks(account):
    """Process GBPUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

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

    try:
        # ເຮັດວຽກຫຼາຍ stream ພ້ອມກັນ
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດ stream...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ອ່ານ snapshot tick ປັດຈຸບັນຄັ້ງດຽວ
* [OnTrade](./on_trade.md) - stream ເຫດການຊື້ຂາຍ
* [OnPositionProfit](./on_position_profit.md) - stream ຂໍ້ມູນກຳໄລຂອງ position
