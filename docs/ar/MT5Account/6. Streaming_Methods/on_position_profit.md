# بث تحديثات أرباح وخسائر المراكز

> **الطلب:** الاشتراك في تحديثات الربح والخسارة الفورية للمراكز المفتوحة.

**معلومات API:**

* **واجهة Python:** `MT5Account.on_position_profit(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.SubscriptionService`
* **تعريف Proto:** `OnPositionProfit` (المعرّف في `mt5-term-api-subscriptions.proto`)

### RPC

* **الخدمة:** `mt5_term_api.SubscriptionService`
* **الطريقة:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **عميل المستوى المنخفض (المولّد):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** تدفق دوري لتحديثات الربح والخسارة للمراكز.
* **لماذا تحتاج إليها؟** لمراقبة الربح والخسارة وتطبيق منطق وقف الخسارة وتتبع أداء الحساب.
* **تحديثات دورية.** تُرسل التحديثات وفق الفاصل المحدد (مثلًا كل 500 مللي ثانية).

---

## 🎯 الغرض

استخدمها من أجل:

* مراقبة الربح والخسارة الفوريين للمراكز المفتوحة
* تطبيق منطق ديناميكي لوقف الخسارة وجني الربح
* تتبع أداء الحساب في الوقت الفعلي
* إعداد تنبيهات للربح والخسارة
* إنشاء لوحات متابعة فورية للربح والخسارة
* اكتشاف تغييرات المراكز فورًا

---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OnPositionProfit - آلية العمل](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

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
        Subscribes to real-time profit updates for open positions.

        تُنتج:
            OnPositionProfitData: بيانات تحديث الأرباح.
        """
```

**رسالة الطلب:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // الفاصل الزمني للاستطلاع بالمللي ثانية
  bool ignore_empty_data = 2;           // تخطي الإطارات التي لا تتضمن تغييرات (القيمة الافتراضية: true)
}
```

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | الفاصل الزمني لاستطلاع الخادم بالمللي ثانية   |
| `ignore_empty`       | `bool`                         | تخطي الإطارات التي لا تتضمن تغييرات (الافتراضي: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء البث (اختياري)          |

---

## ⬆️ المخرجات — مولّد غير متزامن

تعيد مولّدًا غير متزامن ينتج كائنات `OnPositionProfitData`.

**حقول `OnPositionProfitData`:**

| الحقل                         | النوع                                  | الوصف                                 |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | نوع التحديث                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| المراكز المفتوحة حديثًا               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| المراكز التي تغير ربحها أو خسارتها        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| المراكز المغلقة                     |
| `account_info`                | `OnEventAccountInfo`                   | معلومات الحساب الحالية          |
| `terminal_instance_guid_id`   | `str`                                  | معرّف مثيل الطرفية         |

**حقول `OnPositionProfitPositionInfo`:**

| الحقل             | النوع    | الوصف                                     |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | ترتيب المركز في القائمة               |
| `ticket`          | `uint64` | رقم تذكرة المركز                   |
| `profit`          | `double` | الربح أو الخسارة الحاليان                      |
| `position_symbol` | `string` | رمز التداول                           |

**حقول `OnEventAccountInfo`:**

| الحقل             | النوع    | الوصف                                     |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | رصيد الحساب                          |
| `equity`          | `double` | صافي قيمة الحساب                           |
| `profit`          | `double` | إجمالي الربح                             |
| `margin`          | `double` | الهامش المستخدم                              |
| `margin_free`     | `double` | الهامش الحر                              |

**تعداد نوع المركز (`SUB_ENUM_POSITION_TYPE`):**

| الاسم                      | القيمة | الوصف                                  |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | مركز شراء (طويل)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | مركز بيع (قصير)                |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# الوصول إلى قيم التعداد
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق البث في `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_stream_with_reconnect`.
* **مولّد غير متزامن:** تعيد الطريقة مولّدًا غير متزامن؛ استخدم `async for` لاستهلاك البيانات.
* **فاصل الاستطلاع:** اختر الفاصل وفق احتياجاتك؛ الفواصل الأقصر تعني تحديثات أكثر تكرارًا وحملًا أعلى.
* **تجاهل التحديثات الفارغة:** عيّن `ignore_empty=True` لتخطي التحديثات عند عدم حدوث تغيير (موصى به).
* **ثلاث قوائم:** يتضمن كل تحديث `new_positions` و`updated_positions` و`deleted_positions`.
* **معلومات الحساب:** يتضمن كل تحديث رصيد الحساب الحالي وصافي قيمته وهامشه.
* **إدارة الموارد:** ألغِ التدفقات دائمًا عند الانتهاء لتحرير الموارد.

---

## 🔗 أمثلة الاستخدام

### 1) مراقبة ربح وخسارة جميع المراكز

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
        # الاستطلاع كل 500 مللي ثانية مع تخطي التحديثات الفارغة
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # المراكز الجديدة
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[جديد] المركز رقم {pos.ticket} ({pos.position_symbol}): "
                          f"الربح/الخسارة={pos.profit:.2f}")

            # المراكز المحدّثة (تغير الربح أو الخسارة)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[تحديث] المركز رقم {pos.ticket} ({pos.position_symbol}): "
                          f"الربح/الخسارة={pos.profit:.2f}")

            # المراكز المغلقة
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[مغلق] المركز رقم {pos.ticket} ({pos.position_symbol}): "
                          f"Final الربح/الخسارة={pos.profit:.2f}")

            # ملخص الحساب
            if update.account_info:
                acc = update.account_info
                print(f"[الحساب] الرصيد={acc.balance:.2f}, "
                      f"صافي القيمة={acc.equity:.2f}، الربح={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("جارٍ إيقاف التدفق...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) لوحة فورية لإجمالي الربح والخسارة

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

    # تتبع جميع المراكز
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # إضافة المراكز الجديدة
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # تحديث المراكز الحالية
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # إزالة المراكز المغلقة
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # حساب إجمالي الربح والخسارة
            total_profit = sum(profit for _, profit in positions.values())

            # عرض لوحة المتابعة
            print("\033[2J\033[H")  # مسح الشاشة
            print("=" * 60)
            print(f"لوحة الربح والخسارة الفورية")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"الرصيد:       ${acc.balance:,.2f}")
                print(f"صافي القيمة: ${acc.equity:,.2f}")
                print(f"الهامش:      ${acc.margin:,.2f}")
                print(f"الهامش الحر: ${acc.free_margin:,.2f}")
                print(f"الربح:       ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nالمراكز المفتوحة: {len(positions)}")
            print(f"إجمالي الربح/الخسارة: ${total_profit:,.2f}\n")

            # عرض تفاصيل المراكز
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف لوحة المتابعة...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) تنفيذ آلي لجني الربح عند بلوغ الهدف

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
            # التحقق من بلوغ هدف الربح للمراكز المحدّثة
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[الهدف] بلغ ربح المركز رقم {pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # إغلاق المركز
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # إغلاق الكل
                        deviation=20,
                        comment="جني ربح آلي"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # نجاح
                        print(f"[نجاح] تم إغلاق المركز رقم {pos.ticket}")
                    else:
                        print(f"[فشل] تعذر إغلاق المركز رقم {pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف جني الربح الآلي...")

    finally:
        await account.channel.close()

# إغلاق المركزs when they reach $100 profit
asyncio.run(auto_take_profit(100.0))
```

### 4) الحماية من تجاوز حد الخسارة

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
            # التحقق من الخسائر المفرطة
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[تحذير] تجاوزت خسارة المركز رقم {pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # إغلاق طارئ
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # السماح بانزلاق سعري أكبر في حالة الطوارئ
                        comment="إيقاف طارئ"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[طوارئ] تم إغلاق المركز رقم {pos.ticket}")
                    else:
                        print(f"[فشل] تعذر الإغلاق: {result.error.description}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف الحماية من الخسائر...")

    finally:
        await account.channel.close()

# إغلاق المركزs when they lose more than $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) تتبع إحصاءات الربح والخسارة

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

    # تخزين الإحصاءات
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

            # إضافة المراكز الجديدة
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # تحديث الإحصاءات
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # تحديد المراكز المحذوفة
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # طباعة الإحصاءات
        print("\n" + "=" * 70)
        print("تقرير إحصاءات الربح والخسارة")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nالمركز رقم {ticket} ({s['symbol']}) - {status}")
            print(f"  أقصى ربح:        ${s['max_profit']:>10,.2f}")
            print(f"  أقصى خسارة:      ${s['max_loss']:>10,.2f}")
            print(f"  التحديثات:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  الربح/الخسارة النهائية: ${s['final_profit']:>10,.2f}")
            else:
                print(f"  الربح/الخسارة الحالية: ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# تتبع الإحصاءات لمدة 5 دقائق
asyncio.run(track_pnl_stats(300))
```

### 6) تنبيه عند بلوغ إجمالي ربح الحساب الهدف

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

                # التحقق من بلوغ الهدف
                if total_profit >= target and not alerted:
                    print(f"\n[تم بلوغ الهدف]")
                    print(f"إجمالي ربح الحساب: ${total_profit:.2f}")
                    print(f"الرصيد: ${update.account_info.balance:.2f}")
                    print(f"صافي قيمة الحساب: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # عرض التقدم
                progress = (total_profit / target) * 100
                print(f"\rالربح: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% من الهدف)", end="")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف التنبيه...")

    finally:
        await account.channel.close()

# التنبيه عند وصول إجمالي الربح إلى 500 دولار
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 انظر أيضًا

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - الحصول على تفاصيل المراكز كاملة (لقطة)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - إغلاق المراكز
* [OnSymbolTick](./on_symbol_tick.md) - بث تحديثات الأسعار
* [AccountSummary](../1.%20Account_Information/account_summary.md) - الحصول على معلومات الحساب (لقطة)
