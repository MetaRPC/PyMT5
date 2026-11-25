## `symbols_total` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbols_total()` لجلب **عدد رموز التداول** وحساب نسبة استخدامها في نافذة مراقبة السوق.

تعيد `symbols_total()` قيمة رقمية فقط، وهي العدد الإجمالي للرموز. وتُجرى التحليلات والتفسيرات ضمن كود المستخدم.

---

## توقيع الطريقة

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `selected_only=True` — احتساب رموز نافذة مراقبة السوق فقط
* `selected_only=False` — احتساب جميع الرموز المتاحة على الخادم
* تعيد الطريقة كائنًا يحتوي على القيمة الرقمية `total`

---

## 🧩 مثال برمجي — حساب استخدام نافذة مراقبة السوق

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"استخدام نافذة مراقبة السوق:")
    print(f"  المستخدم {used} من أصل {total} رمزًا ({usage_pct:.1f}%)")

    return result
```

في هذا المثال، تُستدعى الطريقة مرتين بمعاملات مختلفة لمقارنة العدد الإجمالي للرموز بعدد الرموز المضافة إلى نافذة مراقبة السوق.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب العدد الإجمالي للرموز

```python
all_data = await account.symbols_total(selected_only=False)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يعيد الخادم عدد جميع الرموز المتاحة على المنصة
* تتوفر القيمة في الحقل `all_data.total`

---

### 2️⃣ جلب عدد رموز نافذة مراقبة السوق

```python
mw_data = await account.symbols_total(selected_only=True)
```

تُستخدم الطريقة مجددًا هنا، ولكن لمجموعة مختلفة من البيانات:

* يُحتسب فقط عدد الرموز المضافة إلى نافذة مراقبة السوق
* تُعاد النتيجة أيضًا في الحقل `mw_data.total`

---

### 3️⃣ استخراج القيم الرقمية

```python
total = all_data.total
used = mw_data.total
```

في هذه المرحلة:

* لا تُستخدم API بعد ذلك
* تبدأ معالجة الأرقام المعتادة في Python

---

### 4️⃣ حساب نسبة الاستخدام

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

كود المستخدم:

* يمنع القسمة على صفر
* يحسب نسبة الرموز المضافة إلى نافذة مراقبة السوق

---

### 5️⃣ تكوين النتيجة

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

تعيد `symbols_total()` رقمًا فقط، بينما يُنشأ هيكل النتيجة بالكامل من جانب المستخدم.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbols_total()`**:

* تعيد عدد الرموز
* لا تقارن القيم
* لا تحسب النسب المئوية
* لا تستخلص النتائج

**`calculate_mw_usage()`**:

* تستدعي الطريقة بمعاملات مختلفة
* تقارن النتائج
* تجري الحسابات
* تكوّن الإحصاءات

---

## الخلاصة

يوضح هذا المثال نمطًا بسيطًا لكنه مهم للعمل مع API منخفضة المستوى:

> **جلب القيم الرقمية ← إجراء الحساب ← تفسير النتيجة**

توفر `symbols_total()` البيانات الأساسية، بينما تبقى التحليلات والاستنتاجات بالكامل ضمن كود المستخدم.
