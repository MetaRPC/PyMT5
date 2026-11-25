# بث أحداث معاملات التداول

> **الطلب:** الاشتراك في أحداث معاملات التداول الفورية (سجل تدقيق تفصيلي).

**معلومات API:**

* **واجهة Python:** `MT5Account.on_trade_transaction(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.SubscriptionService`
* **تعريف Proto:** `OnTradeTransaction` (المعرّف في `mt5-term-api-subscriptions.proto`)

### RPC

* **الخدمة:** `mt5_term_api.SubscriptionService`
* **الطريقة:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **عميل المستوى المنخفض (المولّد):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        تُنتج:
            OnTradeTransactionData: بيانات معاملة التداول.
        """
```

**رسالة الطلب:**

```protobuf
message OnTradeTransactionRequest {
  // لا توجد معلمات — اشتراك في جميع معاملات التداول
}
```

## 💬 الخلاصة

* **ما هي؟** تدفق فوري لأحداث معاملات التداول التفصيلية (الأكثر شمولًا).
* **لماذا تحتاج إليها؟** لإنشاء سجل تدقيق كامل وتسجيل المعاملات بالتفصيل والتحقق من الصفقات.
* **تعتمد على الأحداث.** تُرسل التحديثات فور وقوع كل حدث معاملة.

---

## 🎯 الغرض

استخدمها من أجل:

* إنشاء سجلات تدقيق كاملة للصفقات
* تتبع دورة حياة المعاملات بالتفصيل
* مراقبة تغيرات حالة الأوامر بالتفصيل
* التحقق من تنفيذ الصفقات
* تصحيح أخطاء عمليات التداول
* تطبيق منطق يعتمد على المعاملات
* إنشاء سجلات تفصيلية للصفقات

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء البث (اختياري)                      |

---

## ⬆️ المخرجات — مولّد غير متزامن

تعيد مولّدًا غير متزامن ينتج كائنات `OnTradeTransactionData`.

**حقول `OnTradeTransactionData`:**

| الحقل                         | النوع                     | الوصف                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | نوع المعاملة                     |
| `trade_transaction`           | `MqlTradeTransaction`     | معلومات تفصيلية عن المعاملة     |
| `trade_request`               | `MqlTradeRequest`         | طلب التداول الأصلي               |
| `trade_result`                | `MqlTradeResult`          | نتيجة تنفيذ التداول               |
| `account_info`                | `OnEventAccountInfo`      | حالة الحساب الحالية                |
| `terminal_instance_guid_id`   | `str`                     | معرّف مثيل الطرفية         |

**تعداد نوع الأمر (`SUB_ENUM_ORDER_TYPE`):**

| الاسم                              | القيمة | الوصف                                  |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | أمر شراء بسعر السوق                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | أمر بيع بسعر السوق                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | أمر شراء محدد معلّق              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | أمر بيع محدد معلّق             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | أمر شراء بإيقاف معلّق               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | أمر بيع بإيقاف معلّق              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | أمر شراء بإيقاف وحدّ معلّق         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | أمر بيع بإيقاف وحدّ معلّق        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | الإغلاق بمركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**تعداد حالة الأمر (`SUB_ENUM_ORDER_STATE`):**

| الاسم                              | القيمة | الوصف                                  |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | تم التحقق من الأمر، لكنه لم يُقبل بعد  |
| `SUB_ORDER_STATE_PLACED`          | 1     | تم قبول الأمر                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | ألغى العميل الأمر             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | تم تنفيذ جزء من الأمر             |
| `SUB_ORDER_STATE_FILLED`          | 4     | تم تنفيذ الأمر بالكامل                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | رُفض الأمر                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | انتهت صلاحية الأمر                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | يجري تسجيل الأمر               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | يجري تعديل الأمر                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | يجري حذف الأمر                  |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**تعداد نوع الصفقة (`SUB_ENUM_DEAL_TYPE`):**

| الاسم                                      | القيمة | الوصف                                  |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | صفقة شراء                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | صفقة بيع                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | عملية رصيد                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | عملية إيداع ائتماني                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | رسوم إضافية                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | تصحيح                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | مكافأة                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | عمولة                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | عمولة يومية                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | عمولة شهرية                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | عمولة يومية للوكيل               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | عمولة شهرية للوكيل             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | فائدة                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | صفقة شراء ملغاة                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | صفقة بيع ملغاة                   |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**تعداد إدخال الصفقة (`SUB_ENUM_DEAL_ENTRY`):**

| الاسم                       | القيمة | الوصف                                  |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | دخول إلى مركز                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | خروج من مركز                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | عكس المركز                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | الإغلاق بمركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**تعداد سبب الصفقة (`SUB_ENUM_DEAL_REASON`):**

| الاسم                                  | القيمة | الوصف                                  |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | صفقة أُرسلت من الطرفية المكتبية    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | صفقة أُرسلت من تطبيق الهاتف المحمول          |
| `SUB_DEAL_REASON_WEB`                 | 2     | صفقة أُرسلت من الطرفية عبر الويب        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | صفقة أرسلها المستشار الخبير        |
| `SUB_DEAL_REASON_SL`                  | 4     | صفقة ناتجة عن تفعيل وقف الخسارة     |
| `SUB_DEAL_REASON_TP`                  | 5     | صفقة ناتجة عن تفعيل جني الربح   |
| `SUB_DEAL_REASON_SO`                  | 6     | صفقة ناتجة عن الإغلاق الإجباري                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | صفقة ناتجة عن الترحيل                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | صفقة ناتجة عن هامش التغير         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | صفقة ناتجة عن تجزئة                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | صفقة ناتجة عن إجراء مؤسسي         |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**تعداد نوع وقت الأمر (`SUB_ENUM_ORDER_TYPE_TIME`):**

| الاسم                           | القيمة | الوصف                                  |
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

**تعداد نوع تنفيذ الأمر (`SUB_ENUM_ORDER_TYPE_FILLING`):**

| الاسم                         | القيمة | الوصف                                  |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | التنفيذ بالكامل أو الإلغاء                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | التنفيذ الفوري أو الإلغاء                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | الإدراج في دفتر الأوامر أو الإلغاء                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**تعداد سبب الأمر (`SUB_ENUM_ORDER_REASON`):**

| الاسم                         | القيمة | الوصف                                  |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | أُرسل الأمر من الطرفية المكتبية   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | أُرسل الأمر من تطبيق الهاتف المحمول         |
| `SUB_ORDER_REASON_WEB`       | 3     | أُرسل الأمر من الطرفية عبر الويب       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | أرسل المستشار الخبير الأمر       |
| `SUB_ORDER_REASON_SL`        | 5     | تم تفعيل الأمر بوقف الخسارة         |
| `SUB_ORDER_REASON_TP`        | 6     | تم تفعيل الأمر بجني الربح       |
| `SUB_ORDER_REASON_SO`        | 7     | تم تفعيل الأمر بالإغلاق الإجباري          |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**تعداد نوع المركز (`SUB_ENUM_POSITION_TYPE`):**

| الاسم                       | القيمة | الوصف                                  |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | مركز شراء                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | مركز بيع                        |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**تعداد سبب المركز (`SUB_ENUM_POSITION_REASON`):**

| الاسم                           | القيمة | الوصف                                  |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | مركز من الطرفية المكتبية       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | مركز من تطبيق الهاتف المحمول             |
| `SUB_POSITION_REASON_WEB`      | 3     | مركز من الطرفية عبر الويب           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | مركز أنشأه المستشار الخبير         |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**حقول `MqlTradeTransaction` (قائمة جزئية):**

| الحقل                      | النوع    | الوصف                                     |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | رقم تذكرة الصفقة                       |
| `order_ticket`             | `uint64` | رقم تذكرة الأمر                      |
| `symbol`                   | `string` | رمز التداول                           |
| `type`                     | `enum`   | نوع المعاملة                         |
| `order_type`               | `enum`   | نوع الأمر (سوق، محدد، إيقاف، وما إلى ذلك)   |
| `order_state`              | `enum`   | حالة الأمر (بدأ، أُرسل، وما إلى ذلك)      |
| `deal_type`                | `enum`   | نوع الصفقة (شراء أو بيع)                    |
| `order_time_type`          | `enum`   | نوع مدة الأمر (GTC أو DAY وما إلى ذلك)         |
| `price`                    | `double` | السعر                                    |
| `price_stop_loss`          | `double` | سعر وقف الخسارة                          |
| `price_take_profit`        | `double` | سعر جني الربح                        |
| `volume`                   | `double` | الحجم                                    |
| `position_ticket`          | `uint64` | تذكرة المركز                          |

**حقول `MqlTradeRequest`:**

| الحقل         | النوع    | الوصف                                     |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | نوع عملية التداول                     |
| `magic`       | `uint64` | معرّف المستشار الخبير                        |
| `order`       | `uint64` | تذكرة الأمر                             |
| `symbol`      | `string` | رمز التداول                           |
| `volume`      | `double` | الحجم المطلوب                         |
| `price`       | `double` | السعر                                    |

**حقول `MqlTradeResult`:**

| الحقل                          | النوع    | الوصف                                     |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | رمز الإرجاع الداخلي                     |
| `trade_return_code`            | `uint32` | رمز إرجاع العملية                    |
| `deal_ticket`                  | `uint64` | تذكرة الصفقة                              |
| `order_ticket`                 | `uint64` | تذكرة الأمر                             |
| `deal_volume`                  | `double` | حجم الصفقة                              |
| `deal_price`                   | `double` | سعر الصفقة                               |
| `current_bid`                  | `double` | سعر العرض الحالي                        |
| `current_ask`                  | `double` | سعر الطلب الحالي                        |
| `broker_comment_to_operation`  | `string` | تعليق الوسيط                           |
| `terminal_dispatch_request_id` | `uint32` | معرّف طلب الطرفية                      |
| `return_code_external`         | `int32`  | رمز الإرجاع الخارجي (من الوسيط)            |

---


## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OnTradeTransaction - آلية العمل](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق البث في `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_stream_with_reconnect`.
* **مولّد غير متزامن:** تعيد الطريقة مولّدًا غير متزامن؛ استخدم `async for` لاستهلاك البيانات.
* **الأكثر تفصيلًا:** هذا أشمل تدفق للمعاملات، إذ يتضمن بيانات الطلب والنتيجة كاملة.
* **لا توجد معلمات:** تشترك تلقائيًا في جميع معاملات التداول.
* **تعتمد على الأحداث:** تصل التحديثات فور وقوع المعاملات، وليست دورية.
* **دورة حياة كاملة:** تتتبع إرسال الأمر وتعديله وتنفيذه وإلغاءه.
* **تشمل حالات الفشل:** تستقبل أحداث المعاملات الناجحة والفاشلة.
* **تستهلك موارد أكثر:** هذا أكثر التدفقات تفصيلًا؛ استخدم `on_trade` إذا لم تكن بحاجة إلى هذا القدر من التفاصيل.

---

## 🔗 أمثلة الاستخدام

### 1) مراقبة أساسية للمعاملات

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[حدث معاملة]")
            print(f"   النوع: {tx.type}")
            print(f"   الرمز: {tx.symbol}")
            print(f"   الأمر: #{tx.order_ticket}")
            print(f"   الصفقة: #{tx.deal_ticket}")
            print(f"   المركز: #{tx.position_ticket}")
            print(f"   السعر: {tx.price}")
            print(f"   الحجم: {tx.volume}")
            print(f"   حالة الأمر: {tx.order_state}")

            # عرض الطلب إذا كان متاحًا
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   الطلب:")
                print(f"     الرمز: {req.symbol}")
                print(f"     الحجم: {req.volume}")
                print(f"     السعر: {req.price}")

            # عرض النتيجة إذا كانت متاحة
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   النتيجة:")
                print(f"     رمز الإرجاع: {res.trade_return_code}")
                print(f"     التعليق: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف مراقبة المعاملات...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) سجل تدقيق كامل للمعاملات

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("الوقت,النوع,الرمز,الأمر,الصفقة,المركز,السعر,الحجم,الحالة\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # الكتابة في سجل التدقيق
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] تم تسجيل المعاملة: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف سجل التدقيق...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) تتبع دورة حياة الأمر

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # تتبع تغيرات حالة الأمر
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[دورة الحياة] الأمر رقم {tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. الحالة: {state['state']}, "
                          f"النوع: {state['type']}, "
                          f"السعر: {state['price']}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف متتبع دورة الحياة...")
        print(f"\nتم تتبع {len(order_states)} أمر")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) مراقبة المعاملات الفاشلة

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # التحقق من المعاملات الفاشلة
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[معاملة فاشلة رقم {failed_count}]")
                print(f"   رمز الإرجاع: {res.trade_return_code}")
                print(f"   التعليق: {res.broker_comment_to_operation}")
                print(f"   الرمز: {tx.symbol}")
                print(f"   الأمر: #{tx.order_ticket}")
                print(f"   الحجم المطلوب: {tx.volume}")
                print(f"   السعر: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   الطلب الأصلي:")
                    print(f"     الإجراء: {req.action}")
                    print(f"     الرمز: {req.symbol}")
                    print(f"     الحجم: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nجارٍ إيقاف المراقبة. إجمالي الفاشل: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) جمع إحصاءات المعاملات

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # التحقق من النجاح أو الفشل
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # طباعة الإحصاءات
        print("\n" + "=" * 70)
        print("تقرير إحصاءات المعاملات")
        print("=" * 70)
        print(f"إجمالي المعاملات:  {stats['total_transactions']:>6,}")
        print(f"ناجحة:          {stats['successful']:>6,}")
        print(f"فاشلة:              {stats['failed']:>6,}")

        print("\nBy النوع:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  النوع {tx_type}: {count:>6,}")

        print("\nBy الحالة:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  الحالة {state}: {count:>6,}")

        print("\nBy الرمز:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# جمع الإحصاءات لمدة 5 دقائق
asyncio.run(collect_transaction_stats(300))
```

### 6) سجل فوري للصفقات

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # إنشاء إدخال في السجل
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # إضافة معلومات النتيجة إذا كانت متاحة
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # إضافة رصيد الحساب
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # عرض الإدخال
            print(f"\n{'=' * 70}")
            print(f"إدخال السجل رقم {len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"الوقت:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"الرمز:     {entry['symbol']}")
            print(f"النوع:       {entry['type']}")
            print(f"الأمر:      #{entry['order_ticket']}")
            print(f"الصفقة:       #{entry['deal_ticket']}")
            print(f"المركز:   #{entry['position_ticket']}")
            print(f"السعر:      {entry['price']}")
            print(f"الحجم:     {entry['volume']}")
            print(f"وقف الخسارة:         {entry['sl']}")
            print(f"جني الربح:         {entry['tp']}")
            print(f"الحالة:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"الرصيد:    ${entry['balance']:.2f}")
                print(f"صافي القيمة:     ${entry['equity']:.2f}")

            # حفظ السجل دوريًا
            if len(journal_entries) % 10 == 0:
                print(f"\n[حُفظ] {len(journal_entries)} إدخالًا في السجل")

    except KeyboardInterrupt:
        print(f"\n\nجارٍ إيقاف السجل. إجمالي الإدخالات: {len(journal_entries)}")

        # تصدير السجل
        with open('trade_journal.txt', 'w') as f:
            f.write("سجل الصفقات\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  الوقت: {entry['timestamp']}\n")
                f.write(f"  الرمز: {entry['symbol']}\n")
                f.write(f"  الأمر: #{entry['order_ticket']}\n")
                f.write(f"  السعر: {entry['price']}\n")
                f.write("\n")

        print(f"تم تصدير السجل إلى trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 انظر أيضًا

* [OnTrade](./on_trade.md) — تدفق أبسط لأحداث التداول (أقل تفصيلًا)
* [OrderSend](../5.%20Trading_Operations/order_send.md) — إرسال أوامر التداول
* [OrderCheck](../5.%20Trading_Operations/order_check.md) — التحقق من الأمر قبل إرساله
* [OrderHistory](../3.%20Positions_Orders/order_history.md) — الحصول على سجل الأوامر
