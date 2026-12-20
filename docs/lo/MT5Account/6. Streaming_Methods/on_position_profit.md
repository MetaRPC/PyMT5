# stream ກຳໄລ/ຂາດທຶນຂອງ position ແບບ real-time

> **Request:** ສະໝັກຮັບຂໍ້ມູນກຳໄລ/ຂາດທຶນແບບ real-time ຂອງ position ທີ່ເປີດຢູ່.

**ຂໍ້ມູນ API:**

* **Python API:** `MT5Account.on_position_profit(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.SubscriptionService`
* **ຄຳນິຍາມ proto:** `OnPositionProfit` (ກຳນົດໄວ້ໃນ `mt5-term-api-subscriptions.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.SubscriptionService`
* **method:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 ສະຫຼຸບໂດຍຫຍໍ້

* **ເຮັດຫຍັງໄດ້.** stream ອັບເດດກຳໄລ/ຂາດທຶນຂອງ position ເປັນໄລຍະ.
* **ໃຊ້ເມື່ອໃດ.** ໃຊ້ຕິດຕາມ P/L, ນຳ logic Stop Loss ມາໃຊ້ ແລະຕິດຕາມຜົນການຊື້ຂາຍຂອງບັນຊີ.
* **ອັບເດດເປັນໄລຍະ.** ລະບົບສົ່ງຂໍ້ມູນຕາມຊ່ວງເວລາທີ່ກຳນົດ (ຕົວຢ່າງ ທຸກ 500ms).

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອ:

* ຕິດຕາມກຳໄລ/ຂາດທຶນແບບ real-time ຂອງ position ທີ່ເປີດຢູ່
* ນຳ logic Stop Loss ແລະ Take Profit ແບບ dynamic ມາໃຊ້
* ຕິດຕາມຜົນການຊື້ຂາຍຂອງບັນຊີແບບ real-time
* ຕັ້ງການແຈ້ງເຕືອນກຳໄລ/ຂາດທຶນ
* ສ້າງ dashboard P&L ແບບ real-time
* ກວດພົບການປ່ຽນແປງຂອງ position ໄດ້ທັນທີ

---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດທີລະແຖວພ້ອມຕົວຢ່າງ, ເບິ່ງໄດ້ທີ່:
**[OnPositionProfit - ວິທີເຮັດວຽກ](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ສະໝັກຮັບຂໍ້ມູນກຳໄລແບບ real-time ຂອງ position ທີ່ເປີດຢູ່.

        Yields:
            OnPositionProfitData: ຂໍ້ມູນອັບເດດກຳໄລ.
        """
```

**message ຂອງ request:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // ໄລຍະຫ່າງໃນການກວດຂໍ້ມູນ ເປັນ milliseconds
  bool ignore_empty_data = 2;           // ຂ້າມ frame ທີ່ບໍ່ມີການປ່ຽນແປງ (ຄ່າເລີ່ມຕົ້ນ: true)
}
```

---

## 🔽 ຂໍ້ມູນຂາເຂົ້າ

| ພາຣາມິເຕີ            | ປະເພດ                         | ຄຳອະທິບາຍ                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ໄລຍະຫ່າງເປັນ milliseconds ສຳລັບກວດ server     |
| `ignore_empty`       | `bool`                         | ຂ້າມ frame ທີ່ບໍ່ມີການປ່ຽນແປງ (ຄ່າເລີ່ມຕົ້ນ: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | event ສຳລັບຍົກເລີກ stream (ບໍ່ບັງຄັບ)          |

---

## ⬆️ ຜົນທີ່ໄດ້ຮັບ - async generator

ຄືນຄ່າເປັນ async generator ທີ່ສົ່ງອັອບເຈັກ `OnPositionProfitData` ອອກມາ.

**field ໃນ OnPositionProfitData:**

| field                         | ປະເພດ                                  | ຄຳອະທິບາຍ                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | ປະເພດການອັບເດດ                        |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| position ທີ່ເປີດໃໝ່                   |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| position ທີ່ກຳໄລປ່ຽນແປງ              |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| position ທີ່ປິດແລ້ວ                    |
| `account_info`                | `OnEventAccountInfo`                   | ຂໍ້ມູນປັດຈຸບັນຂອງບັນຊີ                 |
| `terminal_instance_guid_id`   | `str`                                  | ຕົວລະບຸ instance ຂອງ terminal             |

**field ໃນ OnPositionProfitPositionInfo:**

| field             | ປະເພດ   | ຄຳອະທິບາຍ                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | index ຂອງ position ໃນລາຍການ              |
| `ticket`          | `uint64` | ໝາຍເລກ ticket ຂອງ position                |
| `profit`          | `double` | ກຳໄລ/ຂາດທຶນປັດຈຸບັນ                      |
| `position_symbol` | `string` | symbol ທີ່ຊື້ຂາຍ                         |

**field ໃນ OnEventAccountInfo:**

| field             | ປະເພດ   | ຄຳອະທິບາຍ                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | ຍອດເງິນໃນບັນຊີ                           |
| `equity`          | `double` | ມູນຄ່າ equity ຂອງບັນຊີ                   |
| `profit`          | `double` | ກຳໄລລວມ                                |
| `margin`          | `double` | margin ທີ່ໃຊ້ໄປ                         |
| `margin_free`     | `double` | margin ທີ່ຍັງເຫຼືອ                       |

**enum ປະເພດ position (SUB_ENUM_POSITION_TYPE):**

| ຊື່                         | ຄ່າ   | ຄຳອະທິບາຍ                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | position BUY (long)                   |
| `SUB_POSITION_TYPE_SELL`  | 1     | position SELL (short)                 |

**ວິທີໃຊ້:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# ເຂົ້າເຖິງຄ່າ enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 ໝາຍເຫດ ແລະເຄັດລັບ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** streaming method ທັງໝົດຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ທີ່ເກີດຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_stream_with_reconnect` ໂດຍອັດຕະໂນມັດ.
* **async generator:** method ຄືນຄ່າເປັນ async generator. ໃຊ້ `async for` ເພື່ອຮັບຂໍ້ມູນ.
* **ໄລຍະຫ່າງໃນການກວດ:** ເລືອກໄລຍະຫ່າງຕາມການໃຊ້ງານ. ໄລຍະຫ່າງສັ້ນຈະໄດ້ຮັບຂໍ້ມູນຖີ່ຂຶ້ນ ແຕ່ກໍເພີ່ມພາລະໃຫ້ລະບົບ.
* **ຂ້າມຂໍ້ມູນວ່າງ:** ຕັ້ງ `ignore_empty=True` ເພື່ອຂ້າມການອັບເດດເມື່ອບໍ່ມີອັນໃດປ່ຽນແປງ (ແນະນຳ).
* **ສາມລາຍການ:** ແຕ່ລະການອັບເດດມີ `new_positions`, `updated_positions` ແລະ `deleted_positions`.
* **ຂໍ້ມູນບັນຊີ:** ແຕ່ລະການອັບເດດລວມຍອດ balance, equity ແລະ margin ປັດຈຸບັນຂອງບັນຊີ.
* **ການຈັດການ resource:** ເມື່ອໃຊ້ສຳເລັດ ໃຫ້ຍົກເລີກ stream ທຸກຄັ້ງເພື່ອຄືນ resource.

---

## 🔗 ຕົວຢ່າງການໃຊ້ງານ

### 1) ຕິດຕາມ P&L ຂອງທຸກ position

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # ກວດຂໍ້ມູນທຸກ 500ms ແລະຂ້າມການອັບເດດວ່າງ
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # position ທີ່ເປີດໃໝ່
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # position ທີ່ອັບເດດ (ກຳໄລປ່ຽນແປງ)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # position ທີ່ປິດແລ້ວ
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L ສຸດທ້າຍ={pos.profit:.2f}")

            # ສະຫຼຸບບັນຊີ
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] ຍອດເງິນ={acc.balance:.2f}, "
                      f"equity={acc.equity:.2f}, ກຳໄລ={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("ກຳລັງຢຸດ stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) dashboard P&L ລວມແບບ real-time

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ຕິດຕາມທຸກ position
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # ເພີ່ມ position ໃໝ່
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ອັບເດດ position ທີ່ມີຢູ່
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ນຳ position ທີ່ປິດແລ້ວອອກ
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # ຄຳນວນ P&L ລວມ
            total_profit = sum(profit for _, profit in positions.values())

            # ສະແດງ dashboard
            print("\033[2J\033[H")  # ລ້າງໜ້າຈໍ
            print("=" * 60)
            print(f"ແຜງສະແດງ P&L ແບບ real-time")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"ຍອດເງິນ:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"Free:     ${acc.free_margin:,.2f}")
                print(f"Profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nposition ທີ່ເປີດຢູ່: {len(positions)}")
            print(f"P/L ລວມ: ${total_profit:,.2f}\n")

            # ສະແດງ position ແຕ່ລະລາຍການ
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດ dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) ປິດ position ອັດຕະໂນມັດເມື່ອກຳໄລຮອດເປົ້າ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # ກວດ position ທີ່ອັບເດດ ເພື່ອເບິ່ງວ່າກຳໄລຮອດເປົ້າແລ້ວຫຼືບໍ່
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] ກຳໄລຮອດເປົ້າສຳລັບ #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # ປິດ position
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Close all
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCESS] ປິດ position #{pos.ticket} ແລ້ວ")
                    else:
                        print(f"[FAILED] ປິດ #{pos.ticket} ບໍ່ສຳເລັດ: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດ auto TP...")

    finally:
        await account.channel.close()

# ປິດ position ເມື່ອກຳໄລຮອດ $100
asyncio.run(auto_take_profit(100.0))
```

### 4) ປ້ອງກັນເມື່ອຂາດທຶນເກີນຂີດຈຳກັດ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # ກວດເບິ່ງວ່າຂາດທຶນເກີນຂີດຈຳກັດຫຼືບໍ່
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] #{pos.ticket} ຂາດທຶນເກີນຂີດຈຳກັດ: "
                          f"${pos.profit:.2f}")

                    # ປິດສຸກເສີນ
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Allow higher slippage for emergency
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] ປິດ position #{pos.ticket} ແລ້ວ")
                    else:
                        print(f"[FAILED] ປິດບໍ່ສຳເລັດ: {result.error.description}")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການປ້ອງກັນການຂາດທຶນ...")

    finally:
        await account.channel.close()

# ປິດ position ເມື່ອຂາດທຶນເກີນ $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) ຕິດຕາມສະຖິຕິ P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # ເພີ່ມ position ໃໝ່
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # ອັບເດດສະຖິຕິ
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # ໝາຍວ່າ position ຖືກປິດແລ້ວ
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # ສະແດງສະຖິຕິ
        print("\n" + "=" * 70)
        print("ລາຍງານສະຖິຕິ P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Max profit:    ${s['max_profit']:>10,.2f}")
            print(f"  Max loss:      ${s['max_loss']:>10,.2f}")
            print(f"  Updates:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Final P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Current P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ຕິດຕາມສະຖິຕິເປັນເວລາ 5 ນາທີ
asyncio.run(track_pnl_stats(300))
```

### 6) ແຈ້ງເຕືອນກຳໄລລວມຂອງບັນຊີ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # ກວດເບິ່ງວ່າຮອດເປົ້າແລ້ວຫຼືບໍ່
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"ກຳໄລລວມຂອງບັນຊີ: ${total_profit:.2f}")
                    print(f"ຍອດເງິນ: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # ສະແດງຄວາມຄືບໜ້າ
                progress = (total_profit / target) * 100
                print(f"\rProfit: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nກຳລັງຢຸດການແຈ້ງເຕືອນ...")

    finally:
        await account.channel.close()

# ແຈ້ງເຕືອນເມື່ອກຳໄລລວມຮອດ $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ອ່ານລາຍລະອຽດ position ທັງໝົດ (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - ປິດ position
* [OnSymbolTick](./on_symbol_tick.md) - stream ອັບເດດລາຄາ
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ອ່ານຂໍ້ມູນບັນຊີ (snapshot)
