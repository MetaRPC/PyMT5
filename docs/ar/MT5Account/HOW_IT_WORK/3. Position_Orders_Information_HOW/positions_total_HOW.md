## `positions_total` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `positions_total()` لجلب **العدد الحالي للمراكز المفتوحة** في الحساب ومقارنته بقيمة مستهدفة.

هذا سيناريو شائع لإدارة المخاطر والتحكم في حالة التداول:

* تحديد الحد الأقصى لعدد المراكز
* الحفاظ على عدد محدد من الصفقات
* التحكم في الحمل على الحساب

تُستخدم الطريقة كمصدر للحالة الفعلية فقط.

---

## توقيع الطريقة

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* لا تقبل مرشحات أو معلمات
* تعيد **عدد المراكز المفتوحة فقط**
* لا تجري فحوصًا أو مقارنات

---

## 🧩 مثال برمجي — مقارنة عدد المراكز بالقيمة المستهدفة

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[موافق] عند العدد المستهدف تمامًا: {current} مراكز")
    elif difference > 0:
        print(f"[معلومات] {abs(difference)} أعلى من الهدف ({current}/{target_positions})")
    else:
        print(f"[معلومات] {abs(difference)} أقل من الهدف ({current}/{target_positions})")

    return result
```

يوضح هذا المثال فحصًا عمليًا لحالة التداول مقارنةً بحد محدد.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب العدد الحالي للمراكز

```python
data = await account.positions_total()
current = data.total_positions
```

في هذه الخطوة:

* يُنفذ طلب واحد غير متزامن
* يعيد الخادم عدد **المراكز المفتوحة**
* لا تُرسل معلومات إضافية

تعيد الطريقة الحالة الحالية لا السجل التاريخي.

---

### 2️⃣ المقارنة بالقيمة المستهدفة

```python
difference = current - target_positions
```

يبدأ منطق المستخدم هنا:

* يُحسب الفرق عن القيمة المستهدفة
* تعني القيمة الموجبة تجاوز الحد
* تعني القيمة السالبة أن عدد المراكز أقل من المطلوب

---

### 3️⃣ تحديد الحالة

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

يحدد المستخدم الحالة بالكامل:

* `exact` — العدد الحالي يطابق الهدف
* `above` — عدد مراكز أكبر من المطلوب
* `below` — عدد مراكز أقل من المطلوب

لا تفسر API النتيجة.

---

### 4️⃣ الاستجابة للنتيجة

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

في هذه الخطوة:

* يُتخذ قرار
* يُسجل الحدث
* يمكن تنفيذ منطق التداول هنا عند الحاجة (إغلاق المراكز أو فتحها)

---

### 5️⃣ إعادة النتيجة المجمعة

```python
return result
```

تعيد الدالة بنية تتضمن الحالة بعد تفسيرها.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`positions_total()`**:

* تعيد عدد المراكز المفتوحة فقط
* لا تعرف معنى «الهدف» أو «الحد»
* لا تتخذ قرارات

**User code**:

* تحدد القيمة المستهدفة
* تقارن الحالة الحالية بالهدف
* تفسر النتيجة
* تتخذ إجراءات لاحقة

---

## الخلاصة

يوضح هذا المثال نمطًا بسيطًا لكنه مهم للتحكم في الحالة:

> **جلب القيمة الحالية ← مقارنتها بالهدف ← اتخاذ القرار**

توفر `positions_total()` الحالة الفعلية للحساب، بينما ينفذ المستخدم منطق التحكم والإدارة بالكامل.
