## `symbol_info_integer` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **خصائص صحيحة لرمز تداول** باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_integer()`.

تُستخدم الطريقة لقراءة معلمات الرمز التي تمثلها MetaTrader كأعداد صحيحة، مثل عدد المنازل العشرية وفرق السعر وأنماط التداول وغيرها من الخصائص الرقمية.

يطلب كل استدعاء للطريقة **خاصية صحيحة واحدة محددة لرمز واحد**.

---

## توقيع الطريقة

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* `symbol` — trading symbol name (e.g., `"EURUSD"`)
* `property` specifies **which integer property of the symbol** to retrieve
* `deadline` and `cancellation_event` control execution time
* تعيد الطريقة كائنًا يحتوي على قيمة الخاصية الصحيحة

---

## 🧩 مثال برمجي — جلب عدد المنازل العشرية وفرق السعر

```python
# جلب عدد المنازل العشرية
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"عدد المنازل العشرية: {result.value}")

# جلب فرق السعر بالنقاط
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"فرق السعر: {spread_result.value} نقطة")
```

في هذا المثال، تُستخدم `symbol_info_integer()` لجلب معلمات تؤثر مباشرةً في حساب الأسعار وظروف تداول الرمز.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ طلب عدد المنازل العشرية

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

يُنفذ في هذه الخطوة استدعاء واحد غير متزامن.

* يُمرر اسم الرمز إلى الطريقة
* تحدد الوسيطة الثانية نوع الخاصية الصحيحة (`SYMBOL_DIGITS`)
* تعيد المنصة كائن استجابة يتضمن النتيجة

توجد القيمة الرقمية نفسها في الحقل `result.value`.

---

### 2️⃣ استخدام القيمة المسترجعة

```python
print(f"عدد المنازل العشرية: {result.value}")
```

* `result.value` — عدد المنازل العشرية
* نوع القيمة — `int`
* يمكن استخدام القيمة مباشرةً في حسابات الأسعار

لا تحدث استدعاءات API إضافية في هذه المرحلة.

---

### 3️⃣ طلب فرق السعر

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

تُستدعى الطريقة مجددًا للرمز نفسه، ولكن بخاصية مختلفة.

مهم:

* يجلب كل استدعاء **خاصية واحدة فقط**
* لا تُخزن القيم مؤقتًا تلقائيًا
* يُطلب كل حقل باستدعاء مستقل

---

### 4️⃣ التعامل مع قيمة فرق السعر

```python
print(f"فرق السعر: {spread_result.value} نقطة")
```

* `spread_result.value` — فرق السعر بالنقاط
* القيمة عدد صحيح
* تُستخدم مباشرةً دون تحويل

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_integer()` مصدرًا لمعلمات صحيحة لرمز التداول.

تُستدعى الطريقة بصورة منفصلة لكل خاصية مطلوبة، بينما يبقى منطق استخدام القيم المسترجعة ضمن الكود المستدعي.
