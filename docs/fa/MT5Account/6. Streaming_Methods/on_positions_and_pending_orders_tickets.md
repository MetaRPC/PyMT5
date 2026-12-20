# استریم تیکت‌های موقعیت و سفارش معلق

> **درخواست:** اشتراک در به‌روزرسانی‌های دوره‌ای شناسه‌های تیکت موقعیت و سفارش معلق.

**اطلاعات API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.SubscriptionService`
* **تعریف Proto:** `OnPositionsAndPendingOrdersTickets` (تعریف‌شده در `mt5-term-api-subscriptions.proto`)

### RPC

* **سرویس:** `mt5_term_api.SubscriptionService`
* **متد:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **کلاینت سطح‌پایین (تولیدشده):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 فقط ملزومات

* **چیست.** استریم دوره‌ای شناسه‌های تیکت برای موقعیت‌های باز و سفارش‌های معلق.
* **چرا به آن نیاز دارید.** پایش سبک موقعیت‌ها/سفارش‌ها، تشخیص تغییرات بدون دادهٔ کامل.
* **به‌روزرسانی‌های دوره‌ای.** عکس لحظه‌ای در بازه‌های مشخص ارسال می‌شود (مثلاً هر 1000ms).

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* پایش تغییرات تعداد موقعیت و سفارش
* تشخیص باز شدن موقعیت‌های جدید (ظاهر شدن تیکت‌های جدید)
* تشخیص بسته شدن موقعیت‌ها (ناپدید شدن تیکت‌ها)
* جایگزین سبک برای `on_trade` وقتی فقط به شناسه‌های تیکت نیاز دارید
* ردگیری چرخهٔ عمر تیکت بدون واکشی دادهٔ کامل موقعیت
* ساخت سیستم‌های کارآمد تشخیص تغییر


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        به به‌روزرسانی‌های شناسه‌های تیکت موقعیت و سفارش معلق مشترک می‌شود.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: عکس لحظه‌ای تیکت‌ها.
        """
```

**پیام درخواست:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | بازهٔ نظرسنجی بر حسب میلی‌ثانیه              |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو استریم (اختیاری)          |

---

## ⬆️ خروجی - Async Generator

یک async generator برمی‌گرداند که اشیاء `OnPositionsAndPendingOrdersTicketsData` را yield می‌کند.

**فیلدهای OnPositionsAndPendingOrdersTicketsData:**

| فیلد                         | نوع                          | توضیح                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | فهرست شناسه‌های تیکت موقعیت‌های باز     |
| `pending_order_tickets`       | `repeated uint64`             | فهرست شناسه‌های تیکت سفارش‌های معلق     |
| `server_time`                 | `google.protobuf.Timestamp`   | مُهر زمانی سرور                     |
| `terminal_instance_guid_id`   | `str`                         | شناسهٔ نمونهٔ ترمینال         |


---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با مثال، ببینید:
**[OnPositionsAndPendingOrdersTickets - چگونه کار می‌کند](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای استریم `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی با اتصال مجدد خودکار از طریق `execute_stream_with_reconnect` دارند.
* **Async generator:** این متد یک async generator برمی‌گرداند - برای مصرف داده از `async for` استفاده کنید.
* **عکس‌های لحظه‌ای دوره‌ای:** هر به‌روزرسانی یک عکس لحظه‌ای کامل است (نه تغییرات افزایشی).
* **سبک:** فقط شناسه‌های تیکت را برمی‌گرداند - وقتی به دادهٔ کامل موقعیت/سفارش نیاز ندارید از این استفاده کنید.
* **تشخیص تغییر:** فهرست‌های تیکت را بین به‌روزرسانی‌ها مقایسه کنید تا موقعیت‌های جدید/بسته‌شده تشخیص داده شوند.
* **بازهٔ نظرسنجی:** بازه را بر اساس نیازتان انتخاب کنید - کوتاه‌تر = به‌روزرسانی‌های مکررتر.
* **کارآمد از نظر منابع:** بسیار سبک‌تر از `on_trade` یا `on_position_profit`.

---

## 🔗 نمونه‌های استفاده

### 1) پایش تغییرات تیکت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # هر ثانیه نظرسنجی کن
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # تشخیص موقعیت‌های جدید
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] موقعیت‌ها: {new_positions}")

            # تشخیص موقعیت‌های بسته‌شده
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] موقعیت‌ها: {closed_positions}")

            # تشخیص سفارش‌های معلق جدید
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] سفارش‌ها: {new_orders}")

            # تشخیص سفارش‌های معلق حذف‌شده
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] سفارش‌ها: {removed_orders}")

            # نمایش وضعیت کنونی
            print(f"[STATUS] موقعیت‌ها: {len(current_positions)}, "
                  f"سفارش‌ها: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("توقف پایشگر...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) هشدار بر تغییرات تعداد موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # هشدار بر تغییرات
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} موقعیت باز شد")
                print(f"   مجموع موقعیت‌ها: {current_count}")
                print(f"   تیکت‌ها: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} موقعیت بسته شد")
                print(f"   موقعیت‌های باقی‌مانده: {current_count}")
                print(f"   تیکت‌ها: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nتوقف هشدارها...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) ردگیری آمار موقعیت/سفارش

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # به‌روزرسانی بیشینهٔ تعدادها
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # شمارش بازشده/بسته‌شده
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # چاپ آمار
        print("\n" + "=" * 60)
        print("گزارش آمار تیکت")
        print("=" * 60)
        print(f"مدت:          {duration_seconds} ثانیه")
        print(f"به‌روزرسانی‌های دریافتی:  {stats['updates']}")
        print(f"بیشینهٔ موقعیت‌ها:     {stats['max_positions']}")
        print(f"بیشینهٔ سفارش‌ها:        {stats['max_orders']}")
        print(f"مجموع بازشده:      {stats['total_opened']}")
        print(f"مجموع بسته‌شده:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# ردگیری برای 5 دقیقه
asyncio.run(track_ticket_statistics(300))
```

### 4) محدودکنندهٔ تعداد موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] به حد موقعیت رسید!")
                print(f"   موقعیت‌های کنونی: {position_count}/{max_positions}")
                print(f"   تیکت‌ها: {list(update.position_tickets)}")
                print(f"   [BLOCK] موقعیت‌های جدید باید مسدود شوند\n")
            else:
                available = max_positions - position_count
                print(f"[OK] موقعیت‌ها: {position_count}/{max_positions} "
                      f"({available} جایگاه در دسترس)")

    except KeyboardInterrupt:
        print("\nتوقف محدودکننده...")

    finally:
        await account.channel.close()

# هشدار وقتی 5 موقعیت یا بیشتر باز است
asyncio.run(position_count_limiter(5))
```

### 5) ثبت‌کنندهٔ تغییرات تیکت در فایل

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # ثبت موقعیت‌های جدید
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] موقعیت باز شد: {ticket}")

                # ثبت موقعیت‌های بسته‌شده
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] موقعیت بسته شد: {ticket}")

                # ثبت سفارش‌های جدید
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] سفارش ایجاد شد: {ticket}")

                # ثبت سفارش‌های حذف‌شده
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] سفارش حذف شد: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nتوقف ثبت‌کننده...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) داشبورد سبک پایش موقعیت

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # پاک کردن صفحه
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"داشبورد پایش موقعیت")
            print("=" * 70)
            print(f"زمان اجرا:     {runtime}")
            print(f"زمان سرور: {server_time}")
            print(f"آخرین به‌روزرسانی: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nموقعیت‌های باز: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. تیکت #{ticket}")
            else:
                print("  (هیچ)")

            print(f"\nسفارش‌های معلق: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. تیکت #{ticket}")
            else:
                print("  (هیچ)")

            print("\n" + "=" * 70)
            print("برای توقف Ctrl+C را فشار دهید")

    except KeyboardInterrupt:
        print("\n\nتوقف داشبورد...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 همچنین ببینید

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - دریافت عکس لحظه‌ای تیکت (یک‌باره)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - دریافت دادهٔ کامل موقعیت (یک‌باره)
* [OnTrade](./on_trade.md) - استریم رویدادهای معاملاتی مفصل
* [OnPositionProfit](./on_position_profit.md) - استریم به‌روزرسانی‌های سود موقعیت
