# بث تذاكر المراكز والأوامر المعلّقة

> **الطلب:** الاشتراك في تحديثات دورية لمعرّفات تذاكر المراكز والأوامر المعلّقة.

**معلومات API:**

* **واجهة Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.SubscriptionService`
* **تعريف Proto:** `OnPositionsAndPendingOrdersTickets` (المعرّف في `mt5-term-api-subscriptions.proto`)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.SubscriptionService`
* **الطريقة:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **عميل المستوى المنخفض (المولّد):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** تدفق دوري لمعرّفات تذاكر المراكز المفتوحة والأوامر المعلّقة.
* **لماذا تحتاج إليها؟** لمراقبة المراكز والأوامر بخفة واكتشاف التغييرات دون جلب بياناتها كاملة.
* **تحديثات دورية.** تُرسل لقطة عند الفاصل المحدد (مثلًا كل 1000 مللي ثانية).

---

## 🎯 الغرض

استخدمها من أجل:

* مراقبة التغيرات في عدد المراكز والأوامر
* اكتشاف فتح مراكز جديدة (ظهور تذاكر جديدة)
* اكتشاف إغلاق المراكز (اختفاء التذاكر)
* استخدام بديل خفيف لـ `on_trade` عندما تحتاج إلى معرّفات التذاكر فقط
* تتبع دورة حياة التذاكر دون جلب بيانات المراكز كاملة
* إنشاء أنظمة فعّالة لاكتشاف التغييرات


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
        تشترك في تحديثات معرّفات تذاكر المراكز والأوامر المعلّقة.

        تُنتج:
            OnPositionsAndPendingOrdersTicketsData: لقطة للتذاكر.
        """
```

**رسالة الطلب:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // الفاصل الزمني للاستطلاع بالمللي ثانية
}
```

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | الفاصل الزمني للاستطلاع بالمللي ثانية           |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء البث (اختياري)                      |

---

## ⬆️ المخرجات — مولّد غير متزامن

تعيد مولّدًا غير متزامن ينتج كائنات `OnPositionsAndPendingOrdersTicketsData`.

**حقول `OnPositionsAndPendingOrdersTicketsData`:**

| الحقل                         | النوع                         | الوصف                                 |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | قائمة بمعرّفات تذاكر المراكز المفتوحة  |
| `pending_order_tickets`       | `repeated uint64`             | قائمة بمعرّفات تذاكر الأوامر المعلّقة  |
| `server_time`                 | `google.protobuf.Timestamp`   | الطابع الزمني للخادم                   |
| `terminal_instance_guid_id`   | `str`                         | معرّف مثيل الطرفية                    |


---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OnPositionsAndPendingOrdersTickets - آلية العمل](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق البث في `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_stream_with_reconnect`.
* **مولّد غير متزامن:** تعيد الطريقة مولّدًا غير متزامن؛ استخدم `async for` لاستهلاك البيانات.
* **لقطات دورية:** كل تحديث لقطة كاملة، وليس مجموعة تغييرات تدريجية.
* **خفيفة:** تعيد معرّفات التذاكر فقط؛ استخدمها عندما لا تحتاج إلى بيانات المراكز أو الأوامر كاملة.
* **اكتشاف التغييرات:** قارن قوائم التذاكر بين التحديثات لاكتشاف المراكز الجديدة أو المغلقة.
* **فاصل الاستطلاع:** اختر الفاصل وفق احتياجاتك؛ الفاصل الأقصر يعني تحديثات أكثر تكرارًا.
* **كفاءة الموارد:** أخف بكثير من `on_trade` أو `on_position_profit`.

---

## 🔗 أمثلة الاستخدام

### 1) مراقبة تغييرات التذاكر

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
        # الاستطلاع كل ثانية
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # اكتشاف المراكز الجديدة
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[جديد] المراكز: {new_positions}")

            # اكتشاف المراكز المغلقة
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[أُغلق] المراكز: {closed_positions}")

            # اكتشاف الأوامر المعلّقة الجديدة
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[جديد] الأوامر: {new_orders}")

            # اكتشاف الأوامر المعلّقة المحذوفة
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[أُزيل] الأوامر: {removed_orders}")

            # عرض الحالة الحالية
            print(f"[الحالة] المراكز: {len(current_positions)}، "
                  f"الأوامر: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("جارٍ إيقاف المراقبة...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) التنبيه عند تغير عدد المراكز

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

            # التنبيه عند حدوث تغييرات
            if current_count > prev_count:
                print(f"\n[تنبيه] تم فتح {current_count - prev_count} مركز")
                print(f"   إجمالي المراكز: {current_count}")
                print(f"   التذاكر: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[تنبيه] تم إغلاق {prev_count - current_count} مركز")
                print(f"   المراكز المتبقية: {current_count}")
                print(f"   التذاكر: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف التنبيهات...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) تتبع إحصاءات المراكز والأوامر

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

            # تحديث أعداد المراكز والأوامر القصوى
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # حساب المراكز المفتوحة والمغلقة
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # طباعة الإحصاءات
        print("\n" + "=" * 60)
        print("تقرير إحصاءات التذاكر")
        print("=" * 60)
        print(f"المدة:          {duration_seconds} ثانية")
        print(f"التحديثات المستلمة:  {stats['updates']}")
        print(f"أقصى عدد للمراكز:  {stats['max_positions']}")
        print(f"أقصى عدد للأوامر:   {stats['max_orders']}")
        print(f"إجمالي ما فُتح:     {stats['total_opened']}")
        print(f"إجمالي ما أُغلق:    {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# تتبع التغييرات لمدة 5 دقائق
asyncio.run(track_ticket_statistics(300))
```

### 4) الحد من عدد المراكز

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
                print(f"\n[تحذير] تم بلوغ حد المراكز!")
                print(f"   المراكز الحالية: {position_count}/{max_positions}")
                print(f"   التذاكر: {list(update.position_tickets)}")
                print(f"   [حظر] يجب منع فتح مراكز جديدة\n")
            else:
                available = max_positions - position_count
                print(f"[مقبول] المراكز: {position_count}/{max_positions} "
                      f"(الخانات المتاحة: {available})")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف المحدِّد...")

    finally:
        await account.channel.close()

# التنبيه عند فتح 5 مراكز أو أكثر
asyncio.run(position_count_limiter(5))
```

### 5) تسجيل تغييرات التذاكر في ملف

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
            logfile.write("الوقت,الحدث,التذكرة\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # تسجيل المراكز الجديدة
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] تم فتح المركز: {ticket}")

                # تسجيل المراكز المغلقة
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] تم إغلاق المركز: {ticket}")

                # تسجيل الأوامر الجديدة
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] تم إنشاء الأمر: {ticket}")

                # تسجيل الأوامر المحذوفة
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},حذف_أمر,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] تم حذف الأمر: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف المسجّل...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) لوحة خفيفة لمراقبة المراكز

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
            # مسح الشاشة
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"لوحة مراقبة المراكز")
            print("=" * 70)
            print(f"مدة التشغيل: {runtime}")
            print(f"وقت الخادم: {server_time}")
            print(f"آخر تحديث: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nالمراكز المفتوحة: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. التذكرة رقم {ticket}")
            else:
                print("  (لا يوجد)")

            print(f"\nالأوامر المعلّقة: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. التذكرة رقم {ticket}")
            else:
                print("  (لا يوجد)")

            print("\n" + "=" * 70)
            print("اضغط Ctrl+C للإيقاف")

    except KeyboardInterrupt:
        print("\n\nجارٍ إيقاف لوحة المراقبة...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 انظر أيضًا

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) — الحصول على لقطة للتذاكر (مرة واحدة)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — الحصول على بيانات المراكز كاملة (مرة واحدة)
* [OnTrade](./on_trade.md) — بث أحداث التداول التفصيلية
* [OnPositionProfit](./on_position_profit.md) — بث تحديثات أرباح المراكز
