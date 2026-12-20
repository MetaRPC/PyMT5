## `order_check` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة منخفضة المستوى `order_check()` **للتحقق من إمكانية تنفيذ طلب التداول** قبل إرساله فعليًا إلى الخادم.

تُستخدم الطريقة في مرحلة *التحقق قبل التداول* وتجيب عن سؤال أساسي:

> "هل سيقبل الخادم هذه الصفقة الآن في ظل الظروف الحالية؟"

مهم: **لا تفتح** `order_check()` صفقةً ولا **تغير حالة الحساب**. فهي مخصصة للتحقق فقط.

---

## توقيع الطريقة

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

النقاط الأساسية:

* الطريقة غير متزامنة
* تقبل طلب تداول شبه مكتمل
* تجري التحقق من جانب الخادم
* لا تنشئ أمرًا ولا تحجز أموالًا

---

## 🧩 مثال برمجي — فحص أحجام متعددة

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("فحص أحجام الشراء لزوج EURUSD:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[مقبول] {volume:>6.2f} lots - "
                f"الهامش: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"الهامش الحر: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[مرفوض] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ المرور على الأحجام المحتملة

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

يقوم كود المستخدم هنا بما يلي:

* يحدد أحجام المراكز المحتملة
* لا يعرف مسبقًا أيها مقبول
* يستخدم `order_check()` أداةً للتحقق

---

### 2️⃣ تكوين طلب التداول

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

مهم:

* تطابق بنية الطلب أمرًا حقيقيًا
* تُضبط جميع المعلمات المهمة للغاية
* هذه صفقة *مخطط لها* وليست فعلية

---

### 3️⃣ التحقق من الأمر على جانب الخادم

```python
result = await account.order_check(request)
```

يتحقق الخادم في هذه المرحلة مما يلي:

* صحة المعلمات
* كفاية الأموال
* قيود التداول لدى الوسيط
* ظروف السوق الحالية
* إمكانية التنفيذ (سياسة التعبئة والانحراف)

لا تحدث أي تغييرات في حالة الحساب.

---

### 4️⃣ تحليل نتيجة التحقق

```python
result.mql_trade_check_result.returned_code
```

التفسير:

* `0` — يمكن تنفيذ الأمر
* أي قيمة غير صفرية — سيُرفض الأمر

تُعاد أيضًا المعلومات التالية:

* الهامش المحسوب
* الهامش الحر بعد الصفقة
* تعليق نصي يوضح سبب الرفض

---

### 5️⃣ تحديد نطاق الحجم المقبول

من خلال المرور على الأحجام، يقوم كود المستخدم بما يلي:

* يجد أكبر حجم مقبول
* يحدد الحجم الذي يبدأ عنده الرفض
* يعرف السبب الدقيق للقيود

هذه هي المرحلة الأخيرة قبل التداول الفعلي.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`order_check()`**:

* تتحقق من طلب التداول على الخادم
* تعيد نتيجة التحقق التقنية
* لا تتخذ قرارات التداول

**User code**:

* تكوّن معلمات التداول
* تمر على الأحجام
* تفسر النتيجة
* تقرر ما إذا كان ينبغي إرسال الأمر

---

## الخلاصة

يوضح هذا المثال آخر خطوة آمنة قبل التداول:

> **التحقق من إمكانية التنفيذ ← تحليل النتيجة ← اتخاذ القرار**

صُممت `order_check()` للتحقق الصارم قبل التداول، وينبغي استخدامها **قبل `order_send()`**، خصوصًا عند اختيار الحجم ديناميكيًا وفي التداول الآلي.
