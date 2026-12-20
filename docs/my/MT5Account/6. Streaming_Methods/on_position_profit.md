# position အမြတ်/အရှုံး ကို ချက်ချင်း ရောက်လာအောင် stream လုပ်ခြင်း

> **တောင်းဆိုမှု:** ဖွင့်ထားတဲ့ position ရဲ့ ချက်ချင်း ရောက်လာတဲ့ အမြတ်/အရှုံး အပ်ဒိတ် ကို စာရင်းသွင်း။

**API အချက်အလက်:**

* **Python API:** `MT5Account.on_position_profit(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **proto သတ်မှတ်ချက်:** `OnPositionProfit` (`mt5-term-api-subscriptions.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **မက်သဒ်:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** position အမြတ်/အရှုံး အပ်ဒိတ် ကို အချိန်ပိုင်း stream။
* **ဘာလို့ လိုသလဲ.** အမြတ်/အရှုံး စောင့်ကြည့်၊ SL ကုဒ် ရေး၊ အကောင့် ရလဒ် ခြေရာခံ။
* **အချိန်ပိုင်း အပ်ဒိတ်.** သတ်မှတ် ကြားအချိန် မှာ အပ်ဒိတ် ပို့တယ် (ဥပမာ 500ms တိုင်း)။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* ဖွင့်ထားတဲ့ position ရဲ့ ချက်ချင်း ရောက်လာတဲ့ အမြတ်/အရှုံး စောင့်ကြည့်
* ပြောင်းလဲ SL/TP ကုဒ် ရေး
* အကောင့် ရလဒ် ကို ချက်ချင်း ရောက်လာအောင် ခြေရာခံ
* အမြတ်/အရှုံး သတိပေး တင်
* ချက်ချင်း ရောက်လာတဲ့ အမြတ်/အရှုံး dashboard ရေး
* position ပြောင်းလဲမှု ကို ချက်ချင်း သိ

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OnPositionProfit - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        ဖွင့်ထားတဲ့ position ရဲ့ အမြတ် update ကို အချိန်နဲ့တပြေးညီ subscribe လုပ်တယ်။

        Yields:
            OnPositionProfitData: အမြတ် update အချက်အလက်။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | server ကို မေးတဲ့ ကြားအချိန်၊ မီလီစက္ကန့် နဲ့ |
| `ignore_empty`       | `bool`                         | အပြောင်းအလဲ မရှိတဲ့ frame ကျော် (ပုံမှန်: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | stream ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ် - async generator

`OnPositionProfitData` object တွေ ထုတ်ပေးတဲ့ async generator ပြန်တယ်။

**OnPositionProfitData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | အပ်ဒိတ် အမျိုးအစား |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| အသစ် ဖွင့်ထားတဲ့ position |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| အမြတ် ပြောင်းသွားတဲ့ position |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| ပိတ်ပြီးသား position |
| `account_info`                | `OnEventAccountInfo`                   | လက်ရှိ အကောင့် အချက် |
| `terminal_instance_guid_id`   | `str`                                  | terminal instance မှတ်ပုံ |

**OnPositionProfitPositionInfo အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | စာရင်း ထဲ က position အညွှန်း |
| `ticket`          | `uint64` | position ticket နံပါတ် |
| `profit`          | `double` | လက်ရှိ အမြတ်/အရှုံး |
| `position_symbol` | `string` | အရောင်းအဝယ် symbol |

**OnEventAccountInfo အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | အကောင့် balance |
| `equity`          | `double` | အကောင့် equity |
| `profit`          | `double` | စုစုပေါင်း အမြတ် |
| `margin`          | `double` | သုံးနေတဲ့ margin |
| `margin_free`     | `double` | လွတ်နေတဲ့ margin |

**position အမျိုးအစား enum (`SUB_ENUM_POSITION_TYPE`):**

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | BUY position (long) |
| `SUB_POSITION_TYPE_SELL`  | 1     | SELL position (short) |

**သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# enum တန်ဖိုး ယူ
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` stream မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_stream_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **async generator:** မက်သဒ် က async generator ပြန်တယ် — ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **မေးမြန်း ကြားအချိန်:** လိုအပ်ချက် အလိုက် ကြားအချိန် ရွေးပါ — တိုရင် အပ်ဒိတ် ပို မကြာ၊ ဝန် ပို များ။
* **အလွတ် ကျော်:** ဘာမှ မပြောင်းရင် အပ်ဒိတ် ကျော်ဖို့ `ignore_empty=True` ထားပါ (အကြံပြု)။
* **စာရင်း သုံးခု:** အပ်ဒိတ် တစ်ခုချင်း မှာ `new_positions`၊ `updated_positions`၊ `deleted_positions` ပါတယ်။
* **အကောင့် အချက်:** အပ်ဒိတ် တစ်ခုချင်း မှာ လက်ရှိ balance၊ equity၊ margin ပါတယ်။
* **အရင်းအမြစ်:** လုပ်ပြီးရင် အရင်းအမြစ် လွှတ်ဖို့ stream ကို အမြဲ ပယ်ဖျက်ပါ။

---

## 🔗 ဥပမာ

### 1) position အားလုံး ရဲ့ အမြတ်/အရှုံး စောင့်ကြည့်ခြင်း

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
        # 500ms ခြား ပြီး စစ်၊ အလွတ် အပ်ဒိတ် ကျော်
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # position အသစ်
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # ပြင်ထားတဲ့ position (အမြတ် ပြောင်းသွား)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # ပိတ်ပြီးသား position
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"နောက်ဆုံး အမြတ်/အရှုံး={pos.profit:.2f}")

            # အကောင့် အကျဉ်း
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Balance={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, အမြတ်={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("stream ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) ချက်ချင်း ရောက်လာတဲ့ စုစုပေါင်း အမြတ်/အရှုံး ပြား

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

    # position အားလုံး ခြေရာခံ
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # position အသစ် ထည့်
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ရှိပြီးသား position အပ်ဒိတ်
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ပိတ်ပြီးသား position ဖယ်
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # အမြတ်/အရှုံး စုစုပေါင်း တွက်
            total_profit = sum(profit for _, profit in positions.values())

            # ပြား ပြ
            print("\033[2J\033[H")  # မျက်နှာပြင် ရှင်း
            print("=" * 60)
            print(f"အချိန်နဲ့တပြေးညီ အမြတ်/အရှုံး dashboard")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"balance:  ${acc.balance:,.2f}")
                print(f"equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"လွတ်:     ${acc.free_margin:,.2f}")
                print(f"အမြတ်:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nဖွင့်ထားတဲ့ position: {len(positions)}")
            print(f"စုစုပေါင်း P&L: ${total_profit:,.2f}\n")

            # position တစ်ခုချင်း ပြ
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\ndashboard ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) အမြတ် ပန်းတိုင် မှာ အလိုအလျောက် SL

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
            # အမြတ် ပန်းတိုင် အတွက် ပြင်ထားတဲ့ position စစ်
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] အမြတ် ရောက်ပြီး #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # position ပိတ်
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # အားလုံး ပိတ်
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # အောင်မြင်
                        print(f"[SUCCESS] Position #{pos.ticket} ပိတ်ပြီး")
                    else:
                        print(f"[FAILED] မပိတ်နိုင်ဘူး #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nauto TP ရပ်နေတယ်...")

    finally:
        await account.channel.close()

# အမြတ် $100 ရောက်ရင် position ပိတ်
asyncio.run(auto_take_profit(100.0))
```

### 4) အရှုံး ကန့်သတ် ကာကွယ်မှု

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
            # အရှုံး များလွန်းတာ စစ်
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] အရှုံး ကန့်သတ်ချက် ကျော်ပြီး #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # အရေးပေါ် ပိတ်
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # အရေးပေါ် ဆိုရင် slippage ပိုပေး
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Position #{pos.ticket} ပိတ်ပြီး")
                    else:
                        print(f"[FAILED] မပိတ်နိုင်ဘူး: {result.error.description}")

    except KeyboardInterrupt:
        print("\nအရှုံး ကာကွယ်မှု ရပ်နေတယ်...")

    finally:
        await account.channel.close()

# အရှုံး $50 ကျော်ရင် position ပိတ်
asyncio.run(loss_limit_protection(-50.0))
```

### 5) အမြတ်/အရှုံး စာရင်းအင်း ခြေရာခံခြင်း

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

    # စာရင်းအင်း သိမ်းရန်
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

            # position အသစ် ထည့်
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # စာရင်းအင်း အပ်ဒိတ်
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # ဖျက်ထားတဲ့ position မှတ်
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # စာရင်းအင်း ထုတ်
        print("\n" + "=" * 70)
        print("အမြတ်/အရှုံး စာရင်း အစီရင်ခံစာ")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  အမြတ် အများဆုံး:    ${s['max_profit']:>10,.2f}")
            print(f"  အရှုံး အများဆုံး:      ${s['max_loss']:>10,.2f}")
            print(f"  update:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  နောက်ဆုံး အမြတ်/အရှုံး:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  လက်ရှိ အမြတ်/အရှုံး:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ၅ မိနစ် စာရင်းအင်း ခြေရာခံ
asyncio.run(track_pnl_stats(300))
```

### 6) အကောင့် စုစုပေါင်း အမြတ် သတိပေးချက်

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

                # ပန်းတိုင် ရောက်ပြီလား စစ်
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"စုစုပေါင်း အကောင့် အမြတ်: ${total_profit:.2f}")
                    print(f"balance: ${update.account_info.balance:.2f}")
                    print(f"equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # တိုးတက်မှု ပြ
                progress = (total_profit / target) * 100
                print(f"\rအမြတ်: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% ပစ်မှတ် ရဲ့)", end="")

    except KeyboardInterrupt:
        print("\nသတိပေးချက် ရပ်နေတယ်...")

    finally:
        await account.channel.close()

# စုစုပေါင်း အမြတ် $500 ရောက်ရင် သတိပေး
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - position အသေးစိတ် အပြည့် ယူ (လက်ရှိ အခြေအနေ)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - position ပိတ်
* [OnSymbolTick](./on_symbol_tick.md) - ဈေး အပ်ဒိတ် stream
* [AccountSummary](../1.%20Account_Information/account_summary.md) - အကောင့် အချက် ယူ (လက်ရှိ အခြေအနေ)
