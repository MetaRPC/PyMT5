## `symbol_info_string` — آلية العمل (`SYMBOL_PATH`)

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_string()` لجلب خاصية نصية للرمز وتحليلها على مستوى كود التطبيق.

يستخدم المثال الخاصية `SYMBOL_PATH` التي تصف موضع الرمز ضمن التسلسل الهرمي لنافذة مراقبة السوق في منصة MetaTrader.

---

## توقيع الطريقة

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `symbol` — trading symbol name
* `property` specifies which string property of the symbol to retrieve
* تعيد الطريقة كائنًا يحتوي على قيمة الخاصية النصية

---

## 🧩 مثال برمجي — جلب مسار الرمز وتحليله

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"مسار الرمز: {path}")
print(f"التسلسل الهرمي: {' > '.join(folders)}")
```

في هذا المثال، تُستخدم `symbol_info_string()` لجلب مسار الرمز، ثم يُحلل النص إلى مستويات منفصلة.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ طلب خاصية نصية للرمز

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يُمرر اسم الرمز ونوع الخاصية النصية إلى المنصة
* يُعاد كائن استجابة

لا تفسر الطريقة القيمة بنفسها؛ بل تعيد النص المرتبط بالرمز فقط.

---

### 2️⃣ استخراج القيمة

```python
path = result.value
```

Here:

* `result.value` — نص عادي في Python
* مثال على القيمة:

```
Forex\\Majors\\EURUSD
```

بعد هذا السطر ينتهي عمل API، ويُستخدم محليًا ما تبقى من القيمة فقط.

---

### 3️⃣ تحليل النص إلى مستويات

```python
folders = path.split("\\")
```

الفاصل بين المستويات هو المحرف `\\`.

تكون النتيجة قائمة من النصوص:

```python
["Forex", "Majors", "EURUSD"]
```

يجري تحليل النص بالكامل ضمن كود المستخدم.

---

### 4️⃣ تمثيل سهل القراءة

```python
print(f"التسلسل الهرمي: {' > '.join(folders)}")
```

لا تتعلق هذه الخطوة بواجهة API.

تُستخدم هذه الخطوة فقط من أجل:

* عرض التسلسل الهرمي بصريًا
* تصحيح الأخطاء
* العرض في الواجهة

---

## معنى SYMBOL_PATH

`SYMBOL_PATH` هي وصف نصي **لموضع الرمز في شجرة مراقبة السوق** بمنصة MetaTrader.

يمثل العنصر الأخير من المسار الرمز نفسه دائمًا، أما العناصر السابقة فتمثل المجموعات التي يظهر ضمنها.

For example:

```
Forex\\Majors\\EURUSD
```

يعني ذلك:

> يقع الرمز `EURUSD` ضمن مجموعة `Majors` الموجودة داخل مجموعة `Forex`

---

## ملاحظة مهمة

بنية `SYMBOL_PATH`:

* غير موحدة وفق معيار ثابت
* قد تختلف بين الوسطاء
* قد يختلف عمقها

لذلك ينبغي اعتبار المسار **بيانات وصفية للتعريف** وليس تنسيقًا ثابتًا.

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_string()` لجلب خاصية نصية للرمز وتحليلها في كود التطبيق.

تعيد الطريقة النص دون تفسير، بينما تقع مسؤولية تحليله واستخدامه بالكامل على المستخدم.
