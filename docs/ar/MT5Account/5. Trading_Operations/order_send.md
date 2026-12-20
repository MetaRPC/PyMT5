# إرسال أمر سوق أو أمر معلّق

> **الطلب:** إرسال أمر سوق أو أمر معلّق إلى خادم التداول.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_send(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradingHelper`
* **تعريف Proto:** `OrderSend` (المعرّف في `mt5-term-api-trading-helper.proto`)
* **التعدادات في هذه الطريقة:** تعدادان يضمان 13 ثابتًا (مدخلان)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.TradingHelper`
* **الطريقة:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **عميل المستوى المنخفض (المولّد):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** ترسل أوامر السوق أو الأوامر المعلّقة إلى خادم تداول MT5.
* **لماذا تحتاج إليها؟** هي الطريقة الأساسية لفتح المراكز وإرسال الأوامر المعلّقة.
* **رمز النجاح.** يشير رمز الإرجاع 10009 إلى نجاح العملية.

---

## 🎯 الغرض

استخدمها من أجل:

* فتح مراكز سوق (BUY أو SELL)
* إرسال أوامر معلّقة (LIMIT أو STOP أو STOP_LIMIT)
* تعيين مستويي وقف الخسارة وجني الربح
* تحديد وقت انتهاء صلاحية الأمر
* إضافة تعليقات للأوامر وأرقام سحرية

---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OrderSend - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        ترسل أمر سوق أو أمرًا معلّقًا إلى خادم التداول بطريقة غير متزامنة.

        تُرجع:
            OrderSendData: استجابة تتضمن بيانات تأكيد الصفقة أو الأمر.
        """
```

**رسالة الطلب:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // رمز التداول
  TMT5_ENUM_ORDER_TYPE operation = 2;            // نوع الأمر (BUY أو SELL أو BUY_LIMIT وما إلى ذلك)
  double volume = 3;                             // حجم الأمر باللوت
  double price = 4;                              // سعر الأمر (للأوامر المعلّقة)
  uint64 slippage = 5;                           // أقصى انزلاق سعري بالنقاط
  double stop_loss = 6;                          // سعر وقف الخسارة (اختياري)
  double take_profit = 7;                        // سعر جني الربح (اختياري)
  string comment = 8;                            // تعليق الأمر
  uint64 expert_id = 9;                          // معرّف المستشار الخبير (الرقم السحري)
  double stop_limit_price = 10;                  // سعر أمر الإيقاف المحدد (لأوامر STOP_LIMIT)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // نوع انتهاء الصلاحية (GTC أو DAY وما إلى ذلك)
  google.protobuf.Timestamp expiration_time = 12;       // وقت انتهاء الصلاحية
}
```

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | طلب الأمر (راجع الحقول أعلاه)                   |
| `deadline`           | `Optional[datetime]`           | المهلة الزمنية للعملية (اختياري)                 |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)                      |

---

## ⬆️ المخرجات

تعيد كائنًا من النوع `OrderSendData`.

**حقول `OrderSendData`:**

| الحقل                         | النوع     | الوصف                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | رمز الإرجاع (10009 يعني النجاح)        |
| `deal`                        | `uint32`  | رقم تذكرة الصفقة (لأوامر السوق)      |
| `order`                       | `uint32`  | رقم تذكرة الأمر (للأوامر المعلّقة)    |
| `volume`                      | `double`  | الحجم المنفذ                      |
| `price`                       | `double`  | سعر التنفيذ                      |
| `bid`                         | `double`  | سعر العرض الحالي                    |
| `ask`                         | `double`  | سعر الطلب الحالي                    |
| `comment`                     | `string`  | تعليق الوسيط                       |
| `request_id`                  | `uint32`  | معرّف الطلب                           |
| `ret_code_external`           | `uint64`  | رمز الإرجاع الخارجي                 |
| `returned_string_code`        | `string`  | رمز الإرجاع النصي                   |
| `returned_code_description`   | `string`  | وصف رمز الإرجاع           |

---

## 🧱 التعدادات المرتبطة (من proto)

### `TMT5_ENUM_ORDER_TYPE`

يُستخدم في `OrderSendRequest` لتحديد نوع الأمر.

| اسم الثابت                         | القيمة | الوصف                                  |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | أمر شراء بسعر السوق                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | أمر بيع بسعر السوق                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | أمر شراء محدد معلّق              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | أمر بيع محدد معلّق             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | أمر شراء بإيقاف معلّق               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | أمر بيع بإيقاف معلّق              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | أمر شراء بإيقاف وحدّ معلّق         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | أمر بيع بإيقاف وحدّ معلّق        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | الإغلاق بمركز معاكس           |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# الوصول إلى قيم التعداد
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

يُستخدم في `OrderSendRequest` لتحديد مدة صلاحية الأمر.

| اسم الثابت                       | القيمة | الوصف                                  |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | صالح حتى الإلغاء                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | صالح حتى نهاية يوم التداول الحالي        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | صالح حتى التاريخ المحدد             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | صالح حتى اليوم المحدد              |

**الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# الوصول إلى قيم التعداد
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_with_reconnect`.
* **رمز الإرجاع:** تحقّق دائمًا من أن `returned_code == 10009` للتأكد من نجاح العملية.
* **أوامر السوق والمعلّقة:** استخدم العملية 0 (BUY) أو 1 (SELL) لأوامر السوق، والرموز الأخرى للأوامر المعلّقة.
* **الانزلاق السعري:** اضبط قيمة مناسبة لأوامر السوق للسماح بحركة السعر.
* **الحجم:** يُحدّد الحجم باللوت (مثلًا 0.01 يساوي 0.01 لوت).
* **وقف الخسارة وجني الربح:** يمكن تعيينهما عند إرسال الأمر أو تعديلهما لاحقًا.
* **الرقم السحري:** استخدم `expert_id` للتعرّف على الأوامر الصادرة عن المستشار الخبير.
* **النتيجة (صفقة/أمر):** تعيد `order_send` الحقل `deal` (معرّف الصفقة) والحقل `order` (تذكرة الأمر المعلّق). لتعديل **المركز** الناتج أو إغلاقه، لا تستخدم `deal` كتذكرة للمركز؛ احصل على التذكرة من `opened_orders().position_infos`.
* **التحقق:** استخدم `order_check` قبل الإرسال للتحقق من صحة الأمر.

---

## 🔗 أمثلة الاستخدام

### 1) إرسال أمر BUY بسعر السوق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # إنشاء طلب BUY بسعر السوق
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots
            price=0,      # صفر لأوامر السوق
            slippage=20,  # أقصى انزلاق سعري 20 نقطة
            stop_loss=0,  # بدون وقف خسارة
            take_profit=0,  # بدون جني ربح
            comment="شراء بسعر السوق",
            expert_id=12345
        )

        # إرسال الأمر
        result = await account.order_send(request)

        # التحقق من النتيجة
        if result.returned_code == 10009:
            print(f"[نجاح] تم تنفيذ الأمر!")
            print(f"  الصفقة: رقم {result.deal}")
            print(f"  الحجم: {result.volume}")
            print(f"  السعر: {result.price}")
            print(f"  العرض: {result.bid}، الطلب: {result.ask}")
        else:
            print(f"[فشل] الرمز: {result.returned_code}")
            print(f"  الوصف: {result.returned_code_description}")
            print(f"  التعليق: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) إرسال أمر سوق مع وقف الخسارة وجني الربح

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # الحصول على السعر الحالي أولًا
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # حساب مستويي وقف الخسارة وجني الربح (50 نقطة)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # أقل بـ 50 نقطة
        tp_price = current_ask + (50 * pip_size)  # أعلى بـ 50 نقطة

        # إنشاء أمر BUY مع وقف الخسارة وجني الربح
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY مع وقف الخسارة وجني الربح",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم تنفيذ الأمر مع وقف الخسارة وجني الربح!")
            print(f"  الدخول: {result.price:.5f}")
            print(f"  وقف الخسارة: {sl_price:.5f}")
            print(f"  جني الربح: {tp_price:.5f}")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) إرسال أمر BUY LIMIT معلّق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # الحصول على السعر الحالي
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # إرسال BUY LIMIT على سعر أقل من الحالي بـ 20 نقطة
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # إنشاء أمر BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # لا يُستخدم مع الأوامر المعلّقة
            stop_loss=0,
            take_profit=0,
            comment="أمر BUY LIMIT",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم إرسال أمر BUY LIMIT!")
            print(f"  الأمر: رقم {result.order}")
            print(f"  السعر: {limit_price:.5f}")
            print(f"  السعر الحالي: {current_bid:.5f}")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) إرسال أمر BUY STOP مع تحديد وقت انتهاء الصلاحية

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # الحصول على السعر الحالي
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # إرسال BUY STOP على سعر أعلى من الحالي بـ 20 نقطة
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # تعيين وقت انتهاء الصلاحية بعد ساعة من الآن
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # إنشاء أمر BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP بصلاحية ساعة",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[نجاح] تم إرسال أمر BUY STOP!")
            print(f"  الأمر: رقم {result.order}")
            print(f"  السعر: {stop_price:.5f}")
            print(f"  ينتهي في: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[فشل] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) إرسال عدة أوامر مع معالجة الأخطاء

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "أمر EUR"),
        ("GBPUSD", 0.01, "أمر GBP"),
        ("USDJPY", 0.01, "أمر JPY"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[مقبول] {symbol}: الصفقة رقم {result.deal} بسعر {result.price}")
                else:
                    failed += 1
                    print(f"[فشل] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[خطأ] {symbol}: {e}")

        print(f"\n[الملخص] نجح: {successful}، فشل: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) إرسال أمر مع إعادة المحاولة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # ثانية

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="أمر مع إعادة المحاولة",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[المحاولة {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[نجاح] تم تنفيذ الأمر في المحاولة {attempt}!")
                print(f"  الصفقة: رقم {result.deal}")
                print(f"  السعر: {result.price}")
                break
            else:
                print(f"[فشل] الرمز: {result.returned_code}")
                print(f"  الوصف: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  ستتم إعادة المحاولة بعد {retry_delay} ثانية...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  تم بلوغ الحد الأقصى لعدد المحاولات. إيقاف المحاولة.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 انظر أيضًا

* [OrderCheck](./order_check.md) - التحقق من الأمر قبل إرساله
* [OrderModify](./order_modify.md) - تعديل الأوامر القائمة
* [OrderClose](./order_close.md) - إغلاق المراكز
* [OrderCalcMargin](./order_calc_margin.md) - حساب الهامش المطلوب
* [OrderCalcProfit](./order_calc_profit.md) - حساب الربح أو الخسارة المحتملة
