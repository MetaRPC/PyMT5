## `symbol_select` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_select()` **لإدارة محتوى نافذة مراقبة السوق** وإضافة الرموز أو إزالتها.

ينفذ المثال مهمة عملية: حذف جميع الرموز من نافذة مراقبة السوق باستثناء قائمة محددة مسبقًا.

---

## توقيع الطريقة

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `symbol` — اسم الرمز المستخدم في التداول
* `select=True` تضيف الرمز إلى نافذة مراقبة السوق
* `select=False` تزيل الرمز من نافذة مراقبة السوق
* تعيد الطريقة نتيجة العملية

---

## 🧩 مثال برمجي — تنظيف نافذة مراقبة السوق

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"تمت الإزالة: {symbol}")

    print(f"تمت إزالة {len(removed)} رمزًا من نافذة مراقبة السوق")
    return removed
```

يوضح هذا المثال استخدام `symbol_select()` لإدارة قائمة الرموز المعروضة.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب عدد الرموز المحددة

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

في هذه الخطوة:

* يُطلب عدد الرموز في نافذة مراقبة السوق
* تُستخدم هذه القيمة حدًا للمرور على العناصر

---

### 2️⃣ المرور على الرموز حسب الفهرس

```python
for i in range(total):
```

يمر الكود بالتتابع على جميع الرموز المضافة حاليًا إلى نافذة مراقبة السوق.

---

### 3️⃣ جلب اسم الرمز

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

في هذه الخطوة:

* يُجلب اسم الرمز حسب الفهرس
* يُستخدم الاسم لاتخاذ قرار الإزالة

---

### 4️⃣ إزالة رمز من نافذة مراقبة السوق

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

إذا لم يكن الرمز ضمن قائمة `keep_symbols`:

* تُستدعى `symbol_select()` مع `select=False`
* يُرسل أمر إلى المنصة لإزالة الرمز من نافذة مراقبة السوق

---

### 5️⃣ التحقق من نتيجة العملية

```python
if data.success:
```

تعيد الطريقة كائنًا يحتوي على علم `success`:

* `True` — اكتملت العملية بنجاح
* `False` — لم تكتمل العملية

يحدد كود المستخدم كيفية تفسير النتيجة.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbol_select()`**:

* تضيف رمزًا إلى نافذة مراقبة السوق أو تزيله
* تنفذ عملية محددة واحدة
* تعيد نتيجة العملية

**`cleanup_market_watch()`**:

* تحدد الرموز التي ينبغي الإبقاء عليها
* تدير المرور على القائمة
* تتخذ قرار الإزالة
* تجمع النتائج

---

## الخلاصة

يوضح هذا المثال نمط إدارة الحالة باستخدام API منخفضة المستوى:

> **جلب الحالة الحالية ← اتخاذ القرار ← تغيير الحالة ← التحقق من النتيجة**

تنفذ `symbol_select()` عملية ذرية لإضافة رمز أو إزالته، بينما يُنفذ منطق إدارة نافذة مراقبة السوق بالكامل ضمن كود المستخدم.
