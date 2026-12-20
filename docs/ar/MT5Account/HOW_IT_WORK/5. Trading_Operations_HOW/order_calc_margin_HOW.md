## `order_calc_margin` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة منخفضة المستوى `order_calc_margin()` **لتقدير حجم المركز المقبول بناءً على مستوى مخاطر محدد**.

مهم: **لا تُنفذ أي عملية تداول** في هذا المثال. تُستخدم الطريقة للحساب فقط، كآلة حاسبة لا كإجراء تداول.

الهدف الأساسي من المثال:

> تحديد حجم المركز الممكن فتحه دون تجاوز مستوى المخاطر المحدد للحساب.

---

## توقيع الطريقة

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

النقاط الأساسية:

* الطريقة غير متزامنة
* لا تفتح صفقات
* لا تحجز أموالًا
* لا تغير حالة الحساب
* تعيد قيمة الهامش المحسوبة فقط

---

## 🧩 مثال برمجي — تحديد حجم المركز حسب المخاطر

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """احسب حجم المركز بناءً على نسبة المخاطر"""

    # جلب ملخص معلومات الحساب
    summary = await account.account_summary()

    # الحد الأقصى المقبول للمخاطر بالقيمة النقدية
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"تحديد حجم المركز حسب المخاطر للرمز {symbol}:")
    print(f"  رصيد الحساب: ${summary.account_balance:,.2f}")
    print(f"  المخاطر: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # فحص عدة أحجام محتملة
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'الحجم':<10} {'الهامش':<15} {'% من الرصيد':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # سعر محسوب
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[مقبول]" if margin_percent <= risk_percent else "[تجاوز الحد]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب رصيد الحساب

```python
summary = await account.account_summary()
```

في هذه الخطوة:

* يُجلب رصيد الحساب الحالي
* يُستخدم أساسًا لحساب المخاطر

هذه بيانات مصدرية لا تتعلق بتنفيذ التداول.

---

### 2️⃣ تحويل نسبة المخاطر إلى قيمة نقدية

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

مثال:

* الرصيد = $10,000
* المخاطر = 2%
* المخاطر المقبولة = $200

هذا **منطق أعمال خاص بالمستخدم بالكامل** وليس جزءًا من API.

---

### 3️⃣ تكوين صفقة افتراضية

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

من المهم فهم ما يلي:

* **لا تُفتح الصفقة**
* تُستخدم المعلمات للحساب فقط
* يمكن أن تكون `open_price` قيمة افتراضية

يصف الطلب عملية *مخططًا لها* لا عملية حقيقية.

---

### 4️⃣ Calculating Required الهامش

```python
result = await account.order_calc_margin(request)
```

في هذه الخطوة:

* يحسب الخادم الهامش
* تؤخذ إعدادات الحساب والرمز ونوع الأمر في الحسبان
* يُعاد رقم واحد — `result.margin`

لا تتغير حالة الحساب أثناء العملية.

---

### 5️⃣ المقارنة بالمخاطر المقبولة

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

يقوم كود المستخدم هنا بما يلي:

* يقارن الهامش المحسوب بالمخاطر المقبولة
* يقرر ما إذا كان هذا الحجم مقبولًا

لا تشارك API في هذه الخطوة.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`order_calc_margin()`**:

* تحسب الهامش من جانب الخادم
* لا تفتح أي شيء
* لا تؤثر في الحساب

**User code**:

* تحدد المخاطر
* تختار الأحجام
* تفسر النتيجة
* تتخذ قرارات التداول

---

## الخلاصة

يوضح هذا المثال نمطًا آمنًا وصحيحًا:

> **تخطيط الصفقة ← حساب الهامش ← تقييم المخاطر ← اتخاذ القرار**

صُممت `order_calc_margin()` لمرحلة التخطيط تحديدًا، وينبغي استخدامها **قبل فتح الصفقة** لا بعده.

تتيح اتخاذ قرارات مدروسة دون تعريض حالة الحساب للمخاطر.
