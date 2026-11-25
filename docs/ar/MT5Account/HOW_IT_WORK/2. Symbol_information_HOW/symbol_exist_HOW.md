## `symbol_exist` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية التحقق **من وجود رمز تداول في المنصة** باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_exist()`.

تُستخدم الطريقة للتحقق الأساسي من بيانات الإدخال: قبل الاشتراك أو التداول أو تحميل معلمات الرمز.

تجيب الطريقة عن سؤال واحد فقط:

> *Is a symbol with this name known to the terminal?*

---

## توقيع الطريقة

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* `symbol` — symbol name as a string (e.g., `"EURUSD"`)
* `deadline` and `cancellation_event` control execution time
* تعيد الطريقة كائنًا يتضمن معلومات عن وجود الرمز

---

## 🧩 مثال برمجي — التحقق من عدة رموز

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[موجود]" if exists else "[غير موجود]"
        print(f"{status} {symbol}: {'موجود' if exists else 'غير موجود'}")

    return results
```

في هذا المثال، تُستخدم `symbol_exist()` للتحقق من قائمة رموز بالتتابع.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ المرور على قائمة الرموز

```python
for symbol in symbols:
```

تمر الدالة على قائمة من النصوص، يمثل كل منها اسم رمز تداول.

تُجرى عمليات التحقق **بالتتابع**، لكل رمز على حدة.

---

### 2️⃣ التحقق من وجود الرمز

```python
data = await account.symbol_exist(symbol=symbol)
```

يُنفذ في هذه الخطوة استدعاء واحد غير متزامن.

* يُمرر اسم الرمز إلى الطريقة
* تتحقق المنصة مما إذا كان الرمز معروفًا لديها
* تُعاد النتيجة في كائن استجابة

لا ترفع الطريقة خطأً عند عدم العثور على الرمز — this information is returned in the response data.

---

### 3️⃣ استخراج نتيجة التحقق

```python
results[symbol] = data.exists
```

يحتوي كائن الاستجابة على الحقل `exists`.

* `True` — الرمز موجود
* `False` — لم يُعثر على الرمز

تُحفظ هذه المعلومة وحدها في القاموس دون معلومات إضافية عن الرمز.

---

### 4️⃣ معالجة النتائج

```python
for symbol, exists in results.items():
```

بعد اكتمال عمليات التحقق كلها، تُعالج النتائج على حدة.

يتيح ذلك:

* جمع البيانات أولًا
* ثم اتخاذ القرارات أو عرض المعلومات

---

### 5️⃣ عرض المعلومات

```python
status = "[موجود]" if exists else "[غير موجود]"
print(f"{status} {symbol}: {'موجود' if exists else 'غير موجود'}")
```

يُستخدم هنا منطق التطبيق المعتاد:

* تُنشأ حالة سهلة القراءة
* يُعرض اسم الرمز ونتيجة التحقق

لا يؤثر هذا الكود في عملية التحقق نفسها — it's only for convenience.

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_exist()` للتحقق ببساطة من صحة أسماء الرموز.

تُستدعى الطريقة لكل رمز على حدة وتعيد معلومات عن وجوده، بينما تبقى معالجة النتائج بالكامل ضمن الكود المستدعي.
