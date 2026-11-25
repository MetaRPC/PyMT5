# بث أحداث التداول

> **الطلب:** اشترك في جميع أحداث التداول المتعلقة بالأوامر والصفقات والمراكز.

**معلومات API:**

* **واجهة Python:** `MT5Account.on_trade(...)` (مُعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.SubscriptionService`
* **تعريف Proto:** `OnTrade` (مُعرّف في `mt5-term-api-subscriptions.proto`)

### RPC

* **الخدمة:** `mt5_term_api.SubscriptionService`
* **الطريقة:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **العميل منخفض المستوى (المولّد):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        يشترك في جميع أحداث التداول المتعلقة بالأوامر والصفقات والمراكز.

        Yields:
            OnTradeData: بيانات حدث التداول.
        """
```

**رسالة الطلب:**

```protobuf
message OnTradeRequest {
  // لا توجد معاملات؛ يشترك في جميع أحداث التداول
}
```

## 💬 الخلاصة

* **ما هي؟** تدفق فوري لجميع أنشطة التداول على الحساب.
* **لماذا تحتاجها؟** لمراقبة الصفقات واكتشاف تغييرات المراكز وتتبع تنفيذ الأوامر.
* **تعتمد على الأحداث.** تُرسل التحديثات فور وقوع أحداث التداول.

---

## 🎯 الغرض

استخدمها من أجل:

* مراقبة جميع أنشطة التداول فور حدوثها
* اكتشاف فتح المراكز أو إغلاقها
* تتبع دورة حياة الأوامر المعلّقة
* إنشاء أنظمة لتسجيل أحداث التداول
* تنفيذ إشعارات التداول
* مزامنة الحالة المحلية مع MT5


---

## 🔽 المدخلات

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء تدفق البيانات (اختياري)          |

---

## ⬆️ المخرجات - مولّد غير متزامن

تُعيد مولّدًا غير متزامن ينتج كائنات `OnTradeData`.

**حقول `OnTradeData`:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | نوع الحدث                           |
| `event_data`                  | `OnTradeEventData`        | تفاصيل الحدث           |
| `account_info`                | `OnEventAccountInfo`      | حالة الحساب الحالية                |
| `terminal_instance_guid_id`   | `str`                     | معرّف نسخة المنصة         |

**حقول `OnTradeEventData` (جميعها قوائم متكررة):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | أوامر معلّقة جديدة أُنشئت           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | أوامر معلّقة أُزيلت               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| أوامر تغيّرت حالتها            |
| `new_positions`               | `repeated OnTradePositionInfo`    | مراكز جديدة فُتحت                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | مراكز أُغلقت                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | مراكز عُدّلت                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| أوامر جديدة في السجل التاريخي                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| أوامر تاريخية أُزيلت            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| أوامر تاريخية عُدّلت          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | صفقات جديدة في السجل التاريخي                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | صفقات أُزيلت من السجل التاريخي           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| صفقات عُدّلت في السجل التاريخي            |

**البنية واستخدامات التعدادات:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - نوع مجموعة الأحداث
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**تعداد نوع مجموعة الأحداث (`MT5_SUB_ENUM_EVENT_GROUP_TYPE`):**

يُستخدم في الحقل `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | حدث ربح الأمر                   |
| `OrderUpdate`  | 1     | حدث تحديث الأمر                   |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**التعدادات المستخدمة في البنى المتداخلة:**

تستخدم أنواع الرسائل المتداخلة داخل `OnTradeEventData` التعدادات التالية:

| البنية المتداخلة              | الحقول المستخدمة                                    | التعدادات المستخدمة                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**تعداد نوع المركز (`SUB_ENUM_POSITION_TYPE`):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | مركز شراء                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | مركز بيع                        |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**تعداد سبب المركز (`SUB_ENUM_POSITION_REASON`):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | مركز فُتح من منصة سطح المكتب|
| `SUB_POSITION_REASON_MOBILE`   | 1     | مركز فُتح من تطبيق الهاتف المحمول      |
| `SUB_POSITION_REASON_WEB`      | 2     | مركز فُتح من منصة الويب    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | مركز فُتح بواسطة المستشار الخبير    |
| `SUB_POSITION_REASON_SL`       | 4     | مركز أُغلق بوقف الخسارة         |
| `SUB_POSITION_REASON_TP`       | 5     | مركز أُغلق بجني الربح       |
| `SUB_POSITION_REASON_SO`       | 6     | مركز أُغلق بسبب الإيقاف الإجباري          |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**تعداد نوع الأمر (`SUB_ENUM_ORDER_TYPE`):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | أمر شراء بسعر السوق                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | أمر بيع بسعر السوق                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | أمر شراء معلّق من نوع حد              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | أمر بيع معلّق من نوع حد             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | أمر شراء معلّق من نوع إيقاف               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | أمر بيع معلّق من نوع إيقاف              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | أمر شراء معلّق من نوع إيقاف-حد         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | أمر بيع معلّق من نوع إيقاف-حد        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | إغلاق مقابل مركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**تعداد حالة الأمر (`SUB_ENUM_ORDER_STATE`):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | تم فحص الأمر لكن لم يُقبل بعد  |
| `SUB_ORDER_STATE_PLACED`          | 1     | تم قبول الأمر                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | ألغى العميل الأمر             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | نُفّذ الأمر جزئيًا             |
| `SUB_ORDER_STATE_FILLED`          | 4     | نُفّذ الأمر بالكامل                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | رُفض الأمر                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | انتهت صلاحية الأمر                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | جارٍ تسجيل الأمر               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | جارٍ تعديل الأمر                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | جارٍ حذف الأمر                  |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**تعداد نوع الصفقة (`SUB_ENUM_DEAL_TYPE`):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy deal                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | صفقة بيع                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | عملية رصيد                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | عملية ائتمان                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | رسوم إضافية                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | تصحيح                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | مكافأة                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | عمولة                           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**تعداد مدة صلاحية الأمر (`SUB_ENUM_ORDER_TYPE_TIME`):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | صالح حتى الإلغاء                     |
| `SUB_ORDER_TIME_DAY`           | 1     | صالح حتى نهاية يوم التداول الحالي        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | صالح حتى التاريخ المحدد             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | صالح حتى اليوم المحدد              |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**تعداد سياسة تنفيذ الأمر (`SUB_ENUM_ORDER_TYPE_FILLING`):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | تنفيذ كامل أو إلغاء                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | تنفيذ فوري أو إلغاء المتبقي                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | إدراج في دفتر الأوامر أو إلغاء                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | إبقاء الأمر                               |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**تعداد سبب الأمر (`SUB_ENUM_ORDER_REASON`):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | أُرسل الأمر من منصة سطح المكتب   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | أُرسل الأمر من تطبيق الهاتف المحمول         |
| `SUB_ORDER_REASON_WEB`       | 3     | أُرسل الأمر من منصة الويب       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | أُرسل الأمر بواسطة المستشار الخبير       |
| `SUB_ORDER_REASON_SL`        | 5     | فُعّل الأمر بسبب وقف الخسارة         |
| `SUB_ORDER_REASON_TP`        | 6     | فُعّل الأمر بسبب جني الربح       |
| `SUB_ORDER_REASON_SO`        | 7     | فُعّل الأمر بسبب الإيقاف الإجباري          |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**تعداد اتجاه الصفقة (`SUB_ENUM_DEAL_ENTRY`):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | دخول إلى السوق                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | خروج من السوق                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Reverse                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | إغلاق مقابل مركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**تعداد سبب الصفقة (`SUB_ENUM_DEAL_REASON`):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | صفقة نُفذت من منصة سطح المكتب           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | صفقة نُفذت من تطبيق الهاتف المحمول                 |
| `SUB_DEAL_REASON_WEB`                | 2     | صفقة نُفذت من منصة الويب               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | صفقة نفذها المستشار الخبير               |
| `SUB_DEAL_REASON_SL`                 | 4     | صفقة بسبب وقف الخسارة                    |
| `SUB_DEAL_REASON_TP`                 | 5     | صفقة بسبب جني الربح                  |
| `SUB_DEAL_REASON_SO`                 | 6     | صفقة بسبب الإيقاف الإجباري                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | صفقة بسبب ترحيل المركز                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | صفقة بسبب هامش التغير             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | صفقة بسبب تجزئة الأداة المالية                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | صفقة بسبب إجراء مؤسسي             |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[شرح عمل OnTrade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال التلقائي:** تتضمن جميع طرق البث في `MT5Account` حماية مدمجة من أخطاء gRPC المؤقتة، مع إعادة الاتصال تلقائيًا عبر `execute_stream_with_reconnect`.
* **المولّد غير المتزامن:** تعيد الطريقة مولّدًا غير متزامن؛ استخدم `async for` لاستهلاك البيانات.
* **لا توجد معاملات:** يشترك هذا التدفق تلقائيًا في جميع أحداث التداول.
* **شامل:** يتتبع الأوامر والمراكز والصفقات، الحالية والتاريخية.
* **يعتمد على الأحداث:** تصل التحديثات فور وقوع الأحداث، وليس على فترات دورية.
* **قوائم متعددة:** قد يتضمن كل تحديث أنواعًا متعددة من الأحداث في الوقت نفسه.
* **إدارة الموارد:** ألغِ التدفقات بعد الانتهاء لتحرير الموارد.

---

## 🔗 أمثلة الاستخدام

### 1) مراقبة جميع أحداث التداول

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # المراكز الجديدة
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[مركز جديد] #{pos.index}")

            # المراكز المغلقة
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[مركز مغلق] #{pos.index}")

            # المراكز المعدّلة
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[مركز معدّل] #{pos.index}")

            # الأوامر المعلّقة الجديدة
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[أمر جديد] #{order.index}")

            # الأوامر المعلّقة المحذوفة
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[أمر محذوف] #{order.index}")

            # معلومات الحساب
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[الحساب] الرصيد: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("جارٍ إيقاف مراقبة التداول...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) تسجيل أحداث التداول

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # تسجيل المراكز الجديدة
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] مركز جديد | الرقم: {pos.index}")

            # تسجيل المراكز المغلقة
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] مركز مغلق | الرقم: {pos.index}")

            # تسجيل المراكز المعدّلة
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] مركز معدّل | الرقم: {pos.index}")

            # تسجيل الأوامر المعلّقة الجديدة
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] أمر جديد | الرقم: {order.index}")

            # تسجيل تغييرات حالة الأمر
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] تغيير حالة الأمر | الرقم: {order.index}")

            # تسجيل الصفقات الجديدة
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] صفقة جديدة | الرقم: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- إجمالي الأحداث المسجلة: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nجارٍ إيقاف المسجل. إجمالي الأحداث: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) تتبع فتح المراكز وإغلاقها

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # تتبع المراكز الجديدة
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[فُتح] المركز رقم {pos.index}")
                print(f"   النشطة: {len(active_positions)}, "
                      f"إجمالي المراكز المفتوحة: {total_opened}")

            # تتبع المراكز المغلقة
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[أُغلق] المركز رقم {pos.index}")
                print(f"   النشطة: {len(active_positions)}, "
                      f"إجمالي المراكز المغلقة: {total_closed}")

            # عرض الحالة الحالية
            if event.new_positions or event.disappeared_positions:
                print(f"\n[الإحصاءات] الحالة الحالية:")
                print(f"   المراكز النشطة: {len(active_positions)}")
                print(f"   إجمالي المراكز المفتوحة: {total_opened}")
                print(f"   إجمالي المراكز المغلقة: {total_closed}")
                print(f"   نسبة الصفقات الرابحة: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف أداة التتبع...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) إشعارات التداول الفورية

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # الإشعار عند فتح مراكز جديدة
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[إشعار] {count} مركزًا جديدًا فُتح")

                if trade_data.account_info:
                    print(f"   الرصيد الحالي: ${trade_data.account_info.balance:.2f}")
                    print(f"   حقوق الملكية الحالية: ${trade_data.account_info.equity:.2f}")

            # الإشعار عند إغلاق المراكز
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[إشعار] {count} مركزًا أُغلق")

                if trade_data.account_info:
                    print(f"   الرصيد الحالي: ${trade_data.account_info.balance:.2f}")
                    print(f"   إجمالي الربح: ${trade_data.account_info.profit:.2f}")

            # الإشعار عند إنشاء أوامر معلّقة
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[إشعار] {count} أمرًا معلّقًا أُنشئ")

            # الإشعار عند تنفيذ الأمر
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[إشعار] {count} أمرًا معلّقًا نُفذ/أُلغي")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف الإشعارات...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) جمع إحصاءات التداول

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # طباعة الإحصاءات النهائية
        print("\n" + "=" * 60)
        print("تقرير إحصاءات التداول")
        print("=" * 60)
        print(f"المراكز المفتوحة:     {stats['positions_opened']:>6,}")
        print(f"مراكز أُغلقت:     {stats['positions_closed']:>6,}")
        print(f"مراكز عُدّلت:   {stats['positions_modified']:>6,}")
        print(f"الأوامر المنشأة:       {stats['orders_created']:>6,}")
        print(f"الأوامر المحذوفة:       {stats['orders_removed']:>6,}")
        print(f"الصفقات المنفذة:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# جمع الإحصاءات لمدة 5 دقائق
asyncio.run(collect_trade_statistics(300))
```

### 6) مزامنة التداول فور حدوثه

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}# الرقم -> بيانات المركز
        self.orders = {}   # الرقم -> بيانات الأمر

    async def sync_trades(self, account):
        """مزامنة الحالة المحلية مع MT5 account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # مزامنة المراكز
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[مزامنة] أُضيف المركز رقم {pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[مزامنة] أُزيل المركز رقم {pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # تحديث بيانات المركز
                    print(f"[مزامنة] عُدّل المركز رقم {pos.index}")

            # مزامنة الأوامر
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[مزامنة] أُضيف الأمر رقم {order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[مزامنة] أُزيل الأمر رقم {order.index}")

            # عرض الحالة الحالية
            print(f"\n[الحالة] الحالة المحلية: {len(self.positions)} مركزًا، "
                  f"{len(self.orders)} orders\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nجارٍ إيقاف أداة المزامنة...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 انظر أيضًا

* [OnTradeTransaction](./on_trade_transaction.md) - أحداث معاملات أكثر تفصيلًا
* [OnPositionProfit](./on_position_profit.md) - بث تحديثات أرباح المراكز
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Get current positions snapshot
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Get historical orders
