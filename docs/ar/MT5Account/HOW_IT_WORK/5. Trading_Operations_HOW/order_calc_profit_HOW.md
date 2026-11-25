## `order_calc_profit` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة منخفضة المستوى `order_calc_profit()` **لحساب الربح أو الخسارة المحتملين قبل تنفيذ الصفقة**.

مهم: **لا تُنفذ أي عملية تداول** في هذا المثال. تُستخدم الطريقة للحساب فقط، كآلة حاسبة لا كإجراء تداول.

الهدف الأساسي من المثال:

> حساب نسبة المخاطرة إلى العائد لتقييم جدوى الصفقة قبل فتح المركز.

---

## توقيع الطريقة

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

النقاط الأساسية:

* الطريقة غير متزامنة
* لا تفتح صفقات
* لا تحجز أموالًا
* لا تغير حالة الحساب
* تعيد قيمة الربح أو الخسارة المحسوبة فقط

---

## 🧩 مثال برمجي — حساب المخاطرة والعائد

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
        stop_loss = 1.09950  # وقف خسارة بمقدار 50 نقطة
        take_profit = 1.10100  # جني ربح بمقدار 100 نقطة

        # حساب الخسارة المحتملة (عند بلوغ وقف الخسارة)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # حساب الربح المحتمل (عند بلوغ جني الربح)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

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

---

## 🟢 شرح تفصيلي

---

### 1️⃣ الاتصال والإعداد

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

في هذه الخطوة:

* يُنشأ كائن MT5Account باستخدام بيانات الاتصال
* يُنشأ اتصال gRPC بمنصة MetaTrader 5
* يُحدد رمز الرسم البياني الأساسي للتهيئة

هذا إجراء الاتصال المعتاد المطلوب قبل تنفيذ أي عمليات.

---

### 2️⃣ تحديد معلمات الصفقة

```python
entry = 1.10000
stop_loss = 1.09950  # وقف خسارة بمقدار 50 نقطة
take_profit = 1.10100  # جني ربح بمقدار 100 نقطة
```

هنا:

* يُحدد سعر الدخول (سعر الفتح المخطط)
* يُحدد وقف الخسارة على بعد 50 نقطة أسفل سعر الدخول
* يُحدد جني الربح على بعد 100 نقطة أعلى سعر الدخول

هذه **قيم افتراضية** لأغراض التخطيط. لم تُفتح أي صفقة بعد.

---

### 3️⃣ حساب الخسارة المحتملة (المخاطرة)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

من المهم فهم ما يلي:

* **لا تُفتح الصفقة**
* نحسب ما سيحدث إذا تم بلوغ وقف الخسارة
* `open_price=entry` and `close_price=stop_loss` تحاكي أسوأ سيناريو محتمل
* `abs()` تُستخدم لأن الخسارة تُعاد بقيمة سالبة

يصف الطلب عملية *مخططًا لها* لا عملية حقيقية.

---

### 4️⃣ حساب الربح المحتمل (العائد)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

في هذه الخطوة:

* يحسب الخادم الربح عند بلوغ مستوى جني الربح
* معلمات الصفقة نفسها (الرمز والحجم ونوع الأمر)
* يختلف `close_price` فقط؛ إذ يمثل الآن مستوى جني الربح
* تكون النتيجة قيمة موجبة تمثل الربح المحتمل

لا تتغير حالة الحساب أثناء العملية.

---

### 5️⃣ حساب نسبة المخاطرة إلى العائد

```python
rr_ratio = reward / risk
```

يقوم كود المستخدم هنا بما يلي:

* يقسم العائد المحتمل على المخاطرة المحتملة
* يحسب نسبة المخاطرة إلى العائد
* مثال: إذا كان العائد 100 دولار والمخاطرة 50 دولارًا، فنسبة المخاطرة إلى العائد 2.0 (أي 1:2)

لا تشارك API في هذه الخطوة؛ فهذا منطق أعمال بحت.

---

### 6️⃣ عرض النتائج

```python
print(f"[تحليل المخاطرة والعائد]")
print(f"  الدخول: {entry}")
print(f"  وقف الخسارة: {stop_loss} (المخاطرة: ${risk:.2f})")
print(f"  جني الربح: {take_profit} (العائد: ${reward:.2f})")
print(f"  نسبة المخاطرة إلى العائد: 1:{rr_ratio:.2f}")
```

مثال على المخرجات:

```
[تحليل المخاطرة والعائد]
  الدخول: 1.1
  وقف الخسارة: 1.0995 (المخاطرة: $50.00)
  جني الربح: 1.101 (العائد: $100.00)
  نسبة المخاطرة إلى العائد: 1:2.00
```

يوضح ذلك للمتداول أنه مقابل كل دولار من المخاطرة، قد يحقق دولارين من العائد؛ أي نسبة مخاطرة إلى عائد مواتية تبلغ 1:2.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`order_calc_profit()`**:

* تحسب الربح من جانب الخادم
* تأخذ خصائص الرمز وحجم اللوت وحركة السعر في الحسبان
* لا تفتح أي شيء
* لا تؤثر في الحساب

**User code**:

* تحدد مستويات الدخول ووقف الخسارة وجني الربح
* تجري حسابين (للمخاطرة والعائد)
* تفسر النتيجة
* تتخذ قرارات التداول بناءً على نسبة المخاطرة إلى العائد

---

## الخلاصة

يوضح هذا المثال نمطًا احترافيًا للتداول:

> **تخطيط الصفقة ← حساب المخاطرة ← حساب العائد ← تقييم النسبة ← اتخاذ القرار**

صُممت `order_calc_profit()` لمرحلة التخطيط تحديدًا، وينبغي استخدامها **قبل فتح الصفقة** لا بعده.

تتيح اتخاذ قرارات مدروسة دون تعريض حالة الحساب للمخاطر.

**حالات الاستخدام الشائعة:**

* حساب نسبة المخاطرة إلى العائد قبل دخول الصفقة
* تحديد ما إذا كانت إعدادات الصفقة تستوفي قواعد التداول (مثل حد أدنى لنسبة 1:2)
* حساب قيمة النقطة لأحجام لوت مختلفة
* مقارنة الربحية بين الرموز المختلفة
* تخطيط استراتيجيات الخروج بناءً على الربح أو الخسارة المتوقعة
