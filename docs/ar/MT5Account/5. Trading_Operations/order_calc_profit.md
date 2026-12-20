# حساب الربح أو الخسارة المحتملة

> **الطلب:** حساب الربح أو الخسارة المحتملة لعملية تداول مخططة.

**معلومات API:**

* **واجهة Python:** `MT5Account.order_calc_profit(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.TradeFunctions`
* **تعريف Proto:** `OrderCalcProfit` (المعرّف في `mt5-term-api-trade-functions.proto`)
* **التعدادات في هذه الطريقة:** تعداد واحد يضم 9 ثوابت (مدخل واحد)

### RPC

* **الخدمة:** `mt5_term_api.TradeFunctions`
* **الطريقة:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **عميل المستوى المنخفض (المولّد):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** تحسب الربح أو الخسارة المحتملة للصفقة من دون تنفيذها.
* **لماذا تحتاج إليها؟** لتخطيط الصفقات وحساب نسبة المخاطرة إلى العائد وتحديد حجم المركز.
* **عملة الحساب.** تعيد النتيجة بعملة حسابك (USD أو EUR وما إلى ذلك).

---

## 🎯 الغرض

استخدمها من أجل:

* حساب الربح أو الخسارة قبل فتح الصفقة
* تحديد نسبة المخاطرة إلى العائد
* تخطيط استراتيجيات الخروج
* مقارنة الربحية بين الرموز
* حساب قيمة النقطة لأحجام لوت مختلفة
* تقدير الربح أو الخسارة للمحفظة

---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OrderCalcProfit - آلية العمل](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        تحسب الربح أو الخسارة المحتملة لعملية تداول مخططة.

        تُرجع:
            OrderCalcProfitData: الربح أو الخسارة المحتملة بعملة الحساب.
        """
```

**رسالة الطلب:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // نوع الأمر
  string symbol = 2;                  // اسم الرمز
  double volume = 3;                  // حجم التداول باللوت
  double open_price = 4;              // سعر الدخول
  double close_price = 5;             // سعر الخروج
}
```

---

## 🔽 المدخلات

| المعامل             | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | طلب حساب الربح                                   |
| `deadline`           | `Optional[datetime]`           | المهلة الزمنية للعملية (اختياري)                |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء الطلب (اختياري)                      |

**حقول `OrderCalcProfitRequest`:**

| الحقل         | النوع                | الوصف                                 |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | نوع الأمر (تعداد)                   |
| `symbol`      | `string`             | اسم الرمز (مثل "EURUSD")              |
| `volume`      | `double`             | حجم التداول باللوت                    |
| `open_price`  | `double`             | سعر الدخول                             |
| `close_price` | `double`             | سعر الخروج                             |

---

## ⬆️ المخرجات

تعيد كائنًا من النوع `OrderCalcProfitData`.

**حقول `OrderCalcProfitData`:**

| الحقل    | النوع    | الوصف                                           |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | الربح أو الخسارة بعملة الحساب (القيمة السالبة تعني خسارة) |

---

## 🧱 التعدادات المرتبطة (من proto)

### `ENUM_ORDER_TYPE_TF`

يُستخدم في `OrderCalcProfitRequest` لتحديد نوع الأمر.

| اسم الثابت                | القيمة | الوصف                                  |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | أمر شراء بسعر السوق                   |
| `ORDER_TYPE_TF_SELL`        | 1     | أمر بيع بسعر السوق                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | أمر شراء محدد معلّق                   |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | أمر بيع محدد معلّق                    |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | أمر شراء بإيقاف معلّق                 |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | أمر بيع بإيقاف معلّق                  |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | أمر شراء بإيقاف وحدّ معلّق           |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | أمر بيع بإيقاف وحدّ معلّق            |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | الإغلاق بمركز معاكس                   |

**طريقة الاستخدام:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# الوصول إلى قيم التعداد
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_with_reconnect`.
* **رمز الإرجاع:** تحقّق من أن `returned_code == 0` للدلالة على النجاح (تستخدم طرق التحقق القيمة 0 وليس 10009).
* **الإشارة الموجبة والسالبة:** القيمة الموجبة تعني ربحًا، والسالبة تعني خسارة.
* **عملة الحساب:** تُعرض النتيجة دائمًا بعملة الحساب (USD أو EUR وما إلى ذلك).
* **لا يشمل السبريد:** يُحسب الربح النظري، وقد يختلف الربح الفعلي بسبب السبريد والعمولات.
* **للتخطيط:** مفيد لحساب المخاطرة والعائد قبل الدخول في الصفقات.
* **قيمة النقطة:** احسب قيمة النقطة الواحدة لحجم اللوت الذي تستخدمه.

---

## 🔗 أمثلة الاستخدام

### 1) حساب الربح لصفقة BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # حساب الربح لصفقة BUY بحجم 0.10 lots على EURUSD
        # الدخول: 1.10000، الخروج: 1.10100 (ربح 10 نقاط)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[حساب الربح]")
        print(f"  الدخول: 1.10000")
        print(f"  الخروج: 1.10100")
        print(f"  الحجم: 0.10 lots")
        print(f"  الربح: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) حساب الخسارة لصفقة SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # حساب الخسارة لصفقة SELL بحجم 0.01 lots على EURUSD
        # الدخول: 1.10000، الخروج: 1.10050 (خسارة 5 نقاط)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # تحرك السعر عكس اتجاه الصفقة
        )

        result = await account.order_calc_profit(request)

        print(f"[حساب الخسارة]")
        print(f"  الدخول: 1.10000")
        print(f"  الخروج: 1.10050")
        print(f"  الحجم: 0.01 lots")
        print(f"  الخسارة: ${result.profit:.2f}")  # ستكون القيمة سالبة

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) حساب نسبة المخاطرة إلى العائد

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # وقف الخسارة عند 5 نقاط
        take_profit = 1.10100  # جني الربح عند 10 نقاط

        # حساب الخسارة المحتملة عند بلوغ وقف الخسارة
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # حساب الربح المحتمل عند بلوغ جني الربح
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[تحذير] المخاطرة المحسوبة تساوي صفرًا؛ لا يمكن حساب نسبة المخاطرة إلى العائد.")
            return

        rr_ratio = reward / risk

        print(f"[تحليل المخاطرة والعائد]")
        print(f"  الدخول: {entry}")
        print(f"  وقف الخسارة: {stop_loss} (المخاطرة: ${risk:.2f})")
        print(f"  جني الربح: {take_profit} (العائد: ${reward:.2f})")
        print(f"  نسبة المخاطرة إلى العائد: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) حساب قيمة النقطة

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # حساب قيمة نقطة واحدة لحجم 0.10 lots على EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # حركة بمقدار نقطة واحدة
        )

        result = await account.order_calc_profit(request)

        print(f"[حساب قيمة النقطة]")
        print(f"  الرمز: EURUSD")
        print(f"  الحجم: 0.10 lots")
        print(f"  قيمة النقطة = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) مقارنة الربحية بين الرموز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[مقارنة الربحية]")
        print("حركة متساوية (10 نقاط) وحجم lots متساوٍ (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) تحديد حجم المركز وفق المخاطر

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # الحد الأقصى للمخاطرة 100 دولار
        entry = 1.10000
        stop_loss = 1.09950  # وقف الخسارة عند 5 نقاط

        # اختبار أحجام lots مختلفة لاختيار الحجم المناسب
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"الحجم: {volume} lots -> المخاطرة: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[تحذير] حتى الحد الأدنى للحجم يتجاوز أقصى مخاطرة مسموح بها وهي ${max_risk}")
        else:
            print(f"\n[توصية] استخدم {recommended_size} lots بحد أقصى للمخاطرة قدره ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 انظر أيضًا

* [OrderCalcMargin](./order_calc_margin.md) - حساب الهامش المطلوب
* [OrderCheck](./order_check.md) - التحقق من الأمر قبل إرساله
* [OrderSend](./order_send.md) - إرسال أوامر السوق أو الأوامر المعلقة
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - الحصول على الأسعار الحالية
