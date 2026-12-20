# استریم سود/زیان بی‌درنگ موقعیت

> **درخواست:** اشتراک در به‌روزرسانی‌های بی‌درنگ سود/زیان برای موقعیت‌های باز.

**اطلاعات API:**

* **Python API:** `MT5Account.on_position_profit(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.SubscriptionService`
* **تعریف Proto:** `OnPositionProfit` (تعریف‌شده در `mt5-term-api-subscriptions.proto`)

### RPC

* **سرویس:** `mt5_term_api.SubscriptionService`
* **متد:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **کلاینت سطح‌پایین (تولیدشده):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 فقط ملزومات

* **چیست.** استریم دوره‌ای به‌روزرسانی‌های سود/زیان موقعیت.
* **چرا به آن نیاز دارید.** پایش P&L، پیاده‌سازی منطق stop-loss، ردگیری عملکرد حساب.
* **به‌روزرسانی‌های دوره‌ای.** به‌روزرسانی‌ها در بازه‌های مشخص ارسال می‌شوند (مثلاً هر 500ms).

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* پایش بی‌درنگ سود/زیان برای موقعیت‌های باز
* پیاده‌سازی منطق پویای stop-loss و take-profit
* ردگیری بی‌درنگ عملکرد حساب
* راه‌اندازی هشدارهای سود/زیان
* ساخت داشبوردهای بی‌درنگ P&L
* تشخیص فوری تغییرات موقعیت

---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با مثال، ببینید:
**[OnPositionProfit - چگونه کار می‌کند](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        به به‌روزرسانی‌های بی‌درنگ سود برای موقعیت‌های باز مشترک می‌شود.

        Yields:
            OnPositionProfitData: دادهٔ به‌روزرسانی سود.
        """
```

**پیام درخواست:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | بازه بر حسب میلی‌ثانیه برای نظرسنجی سرور   |
| `ignore_empty`       | `bool`                         | رد کردن فریم‌های بدون تغییر (پیش‌فرض: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو استریم (اختیاری)          |

---

## ⬆️ خروجی - Async Generator

یک async generator برمی‌گرداند که اشیاء `OnPositionProfitData` را yield می‌کند.

**فیلدهای OnPositionProfitData:**

| فیلد                         | نوع                                   | توضیح                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | نوع به‌روزرسانی                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| موقعیت‌های تازه بازشده               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| موقعیت‌هایی با تغییر سود        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| موقعیت‌های بسته‌شده                     |
| `account_info`                | `OnEventAccountInfo`                   | اطلاعات کنونی حساب          |
| `terminal_instance_guid_id`   | `str`                                  | شناسهٔ نمونهٔ ترمینال         |

**فیلدهای OnPositionProfitPositionInfo:**

| فیلد             | نوع     | توضیح                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | اندیس موقعیت در فهرست               |
| `ticket`          | `uint64` | شمارهٔ تیکت موقعیت                   |
| `profit`          | `double` | سود/زیان کنونی                      |
| `position_symbol` | `string` | نماد معاملاتی                           |

**فیلدهای OnEventAccountInfo:**

| فیلد             | نوع     | توضیح                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | موجودی حساب                          |
| `equity`          | `double` | Equity حساب                           |
| `profit`          | `double` | مجموع سود                             |
| `margin`          | `double` | مارجین استفاده‌شده                              |
| `margin_free`     | `double` | مارجین آزاد                              |

**enum نوع موقعیت (SUB_ENUM_POSITION_TYPE):**

| نام                      | مقدار | توضیح                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | موقعیت خرید (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | موقعیت فروش (short)                |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# دسترسی به مقادیر enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای استریم `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی با اتصال مجدد خودکار از طریق `execute_stream_with_reconnect` دارند.
* **Async generator:** این متد یک async generator برمی‌گرداند - برای مصرف داده از `async for` استفاده کنید.
* **بازهٔ نظرسنجی:** بازه را بر اساس نیازتان انتخاب کنید - بازه‌های کوتاه‌تر = به‌روزرسانی‌های مکررتر اما بار بیشتر.
* **نادیده‌گرفتن خالی:** `ignore_empty=True` را قرار دهید تا وقتی چیزی تغییر نکرده به‌روزرسانی‌ها رد شوند (توصیه‌شده).
* **سه فهرست:** هر به‌روزرسانی شامل `new_positions`، `updated_positions` و `deleted_positions` است.
* **اطلاعات حساب:** هر به‌روزرسانی شامل موجودی، Equity و مارجین کنونی حساب است.
* **مدیریت منابع:** همیشه پس از اتمام، استریم‌ها را لغو کنید تا منابع آزاد شوند.

---

## 🔗 نمونه‌های استفاده

### 1) پایش P&L همهٔ موقعیت‌ها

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
        # هر 500ms نظرسنجی کن، به‌روزرسانی‌های خالی را رد کن
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # موقعیت‌های جدید
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] موقعیت #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # موقعیت‌های به‌روزشده (سود تغییر کرد)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] موقعیت #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # موقعیت‌های بسته‌شده
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] موقعیت #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L نهایی={pos.profit:.2f}")

            # خلاصهٔ حساب
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] موجودی={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, سود={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("توقف استریم...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) داشبورد بی‌درنگ مجموع P&L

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

    # ردگیری همهٔ موقعیت‌ها
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # افزودن موقعیت‌های جدید
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # به‌روزرسانی موقعیت‌های موجود
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # حذف موقعیت‌های بسته‌شده
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # محاسبهٔ مجموع P&L
            total_profit = sum(profit for _, profit in positions.values())

            # نمایش داشبورد
            print("\033[2J\033[H")  # پاک کردن صفحه
            print("=" * 60)
            print(f"داشبورد بی‌درنگ P&L")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"موجودی:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"مارجین:   ${acc.margin:,.2f}")
                print(f"آزاد:     ${acc.free_margin:,.2f}")
                print(f"سود:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nموقعیت‌های باز: {len(positions)}")
            print(f"مجموع P&L: ${total_profit:,.2f}\n")

            # نمایش تک‌تک موقعیت‌ها
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nتوقف داشبورد...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) stop-loss خودکار بر هدف سود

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
            # بررسی موقعیت‌های به‌روزشده برای هدف سود
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] سود به هدف رسید برای #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # بستن موقعیت
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # بستن کل
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # موفقیت
                        print(f"[SUCCESS] موقعیت #{pos.ticket} بسته شد")
                    else:
                        print(f"[FAILED] نتوانست #{pos.ticket} را ببندد: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nتوقف auto TP...")

    finally:
        await account.channel.close()

# بستن موقعیت‌ها وقتی به سود $100 می‌رسند
asyncio.run(auto_take_profit(100.0))
```

### 4) حفاظت در برابر حد زیان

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
            # بررسی زیان‌های بیش‌ازحد
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] حد زیان برای #{pos.ticket} رد شد: "
                          f"${pos.profit:.2f}")

                    # بستن اضطراری
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # slippage بالاتر برای حالت اضطراری مجاز است
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] موقعیت #{pos.ticket} بسته شد")
                    else:
                        print(f"[FAILED] نتوانست ببندد: {result.error.description}")

    except KeyboardInterrupt:
        print("\nتوقف حفاظت زیان...")

    finally:
        await account.channel.close()

# بستن موقعیت‌ها وقتی بیش از $50 زیان می‌دهند
asyncio.run(loss_limit_protection(-50.0))
```

### 5) ردیاب آمار P&L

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

    # ذخیرهٔ آمار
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

            # افزودن موقعیت‌های جدید
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # به‌روزرسانی آمار
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # علامت‌گذاری موقعیت‌های حذف‌شده
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # چاپ آمار
        print("\n" + "=" * 70)
        print("گزارش آمار P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "بسته" if s.get('closed') else "باز"
            print(f"\nموقعیت #{ticket} ({s['symbol']}) - {status}")
            print(f"  بیشینهٔ سود:    ${s['max_profit']:>10,.2f}")
            print(f"  بیشینهٔ زیان:      ${s['max_loss']:>10,.2f}")
            print(f"  به‌روزرسانی‌ها:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L نهایی:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L کنونی:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ردگیری آمار برای 5 دقیقه
asyncio.run(track_pnl_stats(300))
```

### 6) هشدار مجموع سود حساب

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

                # بررسی رسیدن به هدف
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"مجموع سود حساب: ${total_profit:.2f}")
                    print(f"موجودی: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # نمایش پیشرفت
                progress = (total_profit / target) * 100
                print(f"\rسود: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% از هدف)", end="")

    except KeyboardInterrupt:
        print("\nتوقف هشدار...")

    finally:
        await account.channel.close()

# هشدار وقتی مجموع سود به $500 می‌رسد
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 همچنین ببینید

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - دریافت جزئیات کامل موقعیت (عکس لحظه‌ای)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - بستن موقعیت‌ها
* [OnSymbolTick](./on_symbol_tick.md) - استریم به‌روزرسانی‌های قیمت
* [AccountSummary](../1.%20Account_Information/account_summary.md) - دریافت اطلاعات حساب (عکس لحظه‌ای)
