# التحقق من صلاحية الأمر

> **الطلب:** التحقق مما إذا كان يمكن تنفيذ طلب التداول في ظروف السوق الحالية.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_check(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradeFunctions`
* **تعريف Proto:** `OrderCheck` (المعرّف في `mt5-term-api-trade-functions.proto`)
* **التعدادات في هذه الطريقة:** 4 تعدادات تضم 23 ثابتًا (4 مدخلات)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.TradeFunctions`
* **الطريقة:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **عميل المستوى المنخفض (المولّد):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** تتحقق من طلبات التداول قبل تنفيذها.
* **لماذا تحتاج إليها؟** للتحقق من كفاية الهامش في الحساب وصحة معلمات الأمر.
* **استخدمها قبل الإرسال.** تحقّق دائمًا من الأوامر قبل إرسالها لتجنب رفضها.

---

## 🎯 الغرض

استخدمها من أجل:

* التحقق من كفاية الهامش قبل فتح المراكز
* التحقق من معلمات الأمر (السعر والحجم ووقف الخسارة وجني الربح)
* التحقق من قيود الوسيط
* حساب متطلبات الهامش
* تقدير التغيرات في الرصيد وصافي قيمة الحساب
* تجنب رفض الأوامر


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        تتحقق مما إذا كان من الممكن تنفيذ طلب التداول بنجاح.

        تُرجع:
            OrderCheckData: نتيجة التحقق من طلب التداول.
        """
```

**رسالة الطلب:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // طلب التداول المراد التحقق منه
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // نوع عملية التداول
  uint64 expert_advisor_magic_number = 2;      // معرّف المستشار الخبير
  uint64 order = 3;                            // رقم تذكرة الأمر
  string symbol = 4;                           // اسم الرمز
  double volume = 5;                           // الحجم باللوت
  double price = 6;                            // السعر
  double stop_limit = 7;                       // سعر أمر الإيقاف المحدد
  double stop_loss = 8;                        // سعر وقف الخسارة
  double take_profit = 9;                      // سعر جني الربح
  uint64 deviation = 10;                       // أقصى انحراف عن السعر
  ENUM_ORDER_TYPE_TF order_type = 11;          // نوع الأمر
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // وضع التنفيذ
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // مدة صلاحية الأمر
  google.protobuf.Timestamp expiration = 14;   // وقت انتهاء الصلاحية
  string comment = 15;                         // تعليق
  uint64 position = 16;                        // رقم تذكرة المركز
  uint64 position_by = 17;                     // رقم تذكرة المركز المقابل
  google.protobuf.Timestamp expiration_utc = 18;  // وقت انتهاء الصلاحية (UTC)
}
```

---

## 🔽 المدخلات

| المعامل             | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | طلب التداول المراد التحقق منه                     |
| `deadline`           | `Optional[datetime]`           | المهلة الزمنية للعملية (اختياري)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)        |

---

## ⬆️ المخرجات

تعيد كائنًا من النوع `OrderCheckData` يتضمن نتائج التحقق.

**حقول `OrderCheckData`:**

| الحقل                    | النوع                         | الوصف                                 |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | بنية نتيجة التحقق          |

**حقول `MrpcMqlTradeCheckResult`:**

| الحقل                | النوع     | الوصف                                 |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | رمز الإرجاع (0 يعني النجاح)            |
| `balance_after_deal` | `double`  | الرصيد بعد تنفيذ الأمر        |
| `equity_after_deal`  | `double`  | صافي قيمة الحساب بعد تنفيذ الأمر         |
| `profit`             | `double`  | الربح أو الخسارة المقدّرة                |
| `margin`             | `double`  | الهامش المطلوب                      |
| `free_margin`        | `double`  | الهامش الحر بعد الأمر              |
| `margin_level`       | `double`  | مستوى الهامش كنسبة مئوية              |
| `comment`            | `string`  | التعليق أو وصف الخطأ         |

---

## 🧱 التعدادات المرتبطة (من proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

يُستخدم في `MrpcMqlTradeRequest` لتحديد نوع عملية التداول.

| اسم الثابت               | القيمة | الوصف                                  |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | إرسال أمر سوق                   |
| `TRADE_ACTION_PENDING`  | 1     | إرسال أمر معلّق                  |
| `TRADE_ACTION_SLTP`     | 2     | تعديل وقف الخسارة وجني الربح                         |
| `TRADE_ACTION_MODIFY`   | 3     | تعديل الأمر                         |
| `TRADE_ACTION_REMOVE`   | 4     | حذف الأمر                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | الإغلاق بمركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

يُستخدم في `MrpcMqlTradeRequest` لتحديد نوع الأمر.

| اسم الثابت                  | القيمة | الوصف                                  |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | أمر شراء بسعر السوق                     |
| `ORDER_TYPE_TF_SELL`           | 1     | أمر بيع بسعر السوق                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | أمر شراء محدد معلّق              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | أمر بيع محدد معلّق             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | أمر شراء بإيقاف معلّق               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | أمر بيع بإيقاف معلّق              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | أمر شراء بإيقاف وحدّ معلّق         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | أمر بيع بإيقاف وحدّ معلّق        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | الإغلاق بمركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

يُستخدم في `MrpcMqlTradeRequest` لتحديد وضع تنفيذ الأمر.

| اسم الثابت               | القيمة | الوصف                                  |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | التنفيذ بالكامل أو الإلغاء                         |
| `ORDER_FILLING_IOC`     | 1     | التنفيذ الفوري أو الإلغاء                  |
| `ORDER_FILLING_RETURN`  | 2     | تنفيذ الحجم المتاح وترك الباقي في النظام                         |
| `ORDER_FILLING_BOC`     | 3     | الإدراج في دفتر الأوامر أو الإلغاء                       |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

يُستخدم في `MrpcMqlTradeRequest` لتحديد مدة صلاحية الأمر.

| اسم الثابت                  | القيمة | الوصف                                  |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | صالح حتى الإلغاء                  |
| `ORDER_TIME_DAY`           | 1     | صالح حتى نهاية يوم التداول الحالي        |
| `ORDER_TIME_SPECIFIED`     | 2     | صالح حتى التاريخ والوقت المحددين             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | صالح حتى اليوم المحدد              |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OrderCheck - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_with_reconnect`.
* **لا تنفّذ الأمر:** تتحقق هذه الطريقة من الأمر فقط ولا تنفّذه.
* **بنية متداخلة:** يستخدم الطلب `OrderCheckRequest` الذي يحتوي على `MrpcMqlTradeRequest`.
* **التحقق من الهامش:** تعيد الطريقة الهامش المطلوب والهامش الحر بعد تنفيذ الأمر.
* **رمز الإرجاع:** تحقّق من الحقل `returned_code` (القيمة 0 تعني النجاح).
* **أفضل الممارسات:** تحقّق دائمًا قبل الإرسال، خصوصًا عند استخدام أحجام كبيرة.
* **التحقق لا يضمن التنفيذ:** نجاح التحقق لا يضمن تنفيذ الأمر؛ فقد تتغير ظروف السوق (السعر والسبريد والهامش) قبل استدعاء `order_send`.

---

## 🔗 أمثلة الاستخدام

### 1) التحقق الأساسي من الأمر

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # إنشاء طلب للتحقق من الأمر
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "التحقق من الأمر"

        # التحقق من صلاحية الأمر
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 تعني أن الأمر صالح
            print(f"[صالح] يمكن تنفيذ الأمر!")
            print(f"  الهامش المطلوب: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  الهامش الحر بعد التنفيذ: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  الرصيد بعد التنفيذ: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[غير صالح] لا يمكن تنفيذ الأمر!")
            print(f"  الرمز: {result.mql_trade_check_result.returned_code}")
            print(f"  التعليق: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) نمط التحقق ثم الإرسال

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # إنشاء طلب للتحقق من الأمر
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "تم التحقق من الأمر"

        # أولًا، تحقّق من الأمر
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[نجح التحقق] الأمر صالح")
            print(f"  الهامش: ${check_result.mql_trade_check_result.margin:.2f}")

            # أرسل الآن الأمر كأمر سوق.
            # بنية OrderSendRequest مسطحة ولا تحتوي على mql_trade_request وتتبع trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="تم التحقق من الأمر",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[نجاح] تم تنفيذ الأمر!")
                print(f"  الصفقة: رقم {send_result.deal}")
                print(f"  السعر: {send_result.price}")
            else:
                print(f"[فشل] {send_result.returned_code_description}")
        else:
            print(f"[فشل التحقق] لا يمكن إرسال الأمر")
            print(f"  السبب: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) التحقق من أحجام متعددة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("التحقق من أحجام EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[مقبول] {volume:>6.2f} lots - "
                      f"الهامش: ${result.mql_trade_check_result.margin:>10,.2f}، "
                      f"المتاح: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[فشل] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) العثور على الحد الأقصى للحجم

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # البحث الثنائي عن الحد الأقصى للحجم
        current = 0.01

        while current <= 10.0:  # التحقق حتى 10 lots كحد أقصى
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[النتيجة] الحد الأقصى للحجم: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) حساب نسبة استخدام الهامش

> **ملاحظة:** الهامش المطلوب ليس أقصى خسارة محتملة للصفقة. يوضح هذا المثال **استخدام الهامش** لا المخاطرة؛ ولحساب المخاطرة الفعلية (الخسارة حتى وقف الخسارة)، استخدم `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # الحصول على الرصيد الحالي
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # التحقق من الأمر
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[استخدام الهامش]")
            print(f"  الحجم: {volume:.2f} lots")
            print(f"  الرصيد الحالي: ${current_balance:,.2f}")
            print(f"  الهامش المطلوب: ${margin_required:,.2f}")
            print(f"  نسبة استخدام الهامش: {margin_use_percent:.2f}% من الرصيد")
            print(f"  الهامش الحر بعد التنفيذ: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[خطأ] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) التحقق من الأمر قبل التداول الآلي

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """التحقق من الأمر قبل تنفيذه"""

        # التحقق من الأمر
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # التحقق من الحد الأدنى للهامش الحر (مثلًا 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'الهامش الحر غير كافٍ (أقل من 30%)'
            }

        # تنفيذ الأمر. بنية OrderSendRequest مسطحة (دون mql_trade_request) وتتبع
        # trading_helper؛ انقل الحقول التي تم التحقق منها (أنواع أوامر TF وTMT5
        # لها القيم الرقمية نفسها، لذا فإن تعيين order_type إلى operation آمن.
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # إنشاء طلب التداول
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[نجاح] الصفقة رقم: #{result['deal']}، السعر: {result['price']}")
        else:
            print(f"[فشل] المرحلة: {result['stage']}, الخطأ: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 انظر أيضًا

* [OrderSend](./order_send.md) - إرسال الأوامر بعد التحقق
* [OrderCalcMargin](./order_calc_margin.md) - حساب الهامش فقط
* [OrderCalcProfit](./order_calc_profit.md) - حساب الربح أو الخسارة المحتملة
* [AccountSummary](../1.%20Account_Information/account_summary.md) - الحصول على رصيد الحساب والهامش
