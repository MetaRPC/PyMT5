## `symbol_params_many` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_params_many()` لجلب **معلمات جميع الرموز** باستخدام التحميل المُقسّم إلى صفحات.

صُممت `symbol_params_many()` لجلب معلومات عدة رموز دفعة واحدة. ونظرًا إلى احتمال كبر عدد الرموز، تستخدم API **تقسيم النتائج إلى صفحات**.

---

## توقيع الطريقة

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* تُمرر معلمات الطلب ضمن كائن `SymbolParamsManyRequest`
* تُحدد إعدادات تقسيم الصفحات ضمن الطلب
* تعيد الطريقة صفحة واحدة من البيانات في كل استدعاء

---

## 🧩 مثال برمجي — المرور على جميع الصفحات

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"الصفحة {page_number}: تم جلب {len(data.symbol_infos)} رمزًا")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"إجمالي الرموز التي تم جلبها: {len(all_symbols)}")
    return all_symbols
```

في هذا المثال، تُستخدم `symbol_params_many()` داخل حلقة لجلب جميع الصفحات بالتتابع.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ تهيئة معلمات تقسيم الصفحات

```python
page_number = 0
items_per_page = 100
```

* `page_number` يحدد رقم الصفحة (يبدأ الترقيم من `0`)
* `items_per_page` يحدد الحد الأقصى لعدد الرموز في الصفحة

يختار المستخدم حجم الصفحة وفقًا للتوازن بين السرعة وحجم البيانات.

---

### 2️⃣ إنشاء الطلب

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

في كل خطوة من الحلقة:

* يُنشأ كائن طلب جديد
* تُضبط فيه معلمات الصفحة الحالية

لا تخزن الطريقة حالة تقسيم الصفحات؛ إذ تقع إدارة الصفحات بالكامل ضمن كود المستخدم.

---

### 3️⃣ جلب صفحة واحدة من البيانات

```python
data = await account.symbol_params_many(request)
```

At this step:

* يُنفذ استدعاء واحد غير متزامن
* يعيد الخادم صفحة واحدة من الرموز
* تتضمن الاستجابة:

  * قائمة معلمات الرموز للصفحة الحالية
  * العدد الإجمالي للرموز (`symbols_total`)

---

### 4️⃣ تجميع النتائج

```python
all_symbols.extend(data.symbol_infos)
```

تُضاف البيانات المسترجعة إلى القائمة الإجمالية.

لا تجمع API الصفحات تلقائيًا؛ بل ينفذ كود المستخدم ذلك يدويًا.

---

### 5️⃣ شروط الخروج من الحلقة

```python
if len(all_symbols) >= data.symbols_total:
    break
```

تنتهي الحلقة عندما:

* يصل عدد الرموز المجموعة إلى العدد الإجمالي

---

```python
if len(data.symbol_infos) == 0:
    break
```

فحص أمان إضافي:

* إذا أعاد الخادم صفحة فارغة
* لا فائدة من إرسال طلبات إضافية

---

### 6️⃣ الانتقال إلى الصفحة التالية

```python
page_number += 1
```

بعد معالجة الصفحة الحالية، يزداد الرقم وتتابع الحلقة عملها.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbol_params_many()`**:

* تعيد صفحة واحدة من معلمات الرموز
* تبلغ عن العدد الإجمالي للرموز
* لا تدير تقسيم الصفحات
* لا تجمع البيانات

**`get_all_symbols()`**:

* تدير أرقام الصفحات
* تجمع النتائج
* تحدد شروط الإنهاء
* تكوّن القائمة النهائية

---

## الخلاصة

يوضح هذا المثال النمط المعتاد للعمل مع الطرق منخفضة المستوى التي تقسم النتائج إلى صفحات:

> **طلب صفحة ← معالجة البيانات ← التحقق من الشروط ← طلب الصفحة التالية**

تتيح `symbol_params_many()` الوصول إلى البيانات صفحةً صفحة، بينما ينفذ كود المستخدم منطق المرور على الصفحات وتجميعها بالكامل.
