## `symbol_info_session_quote` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **جلسات التسعير** لرمز تداول باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_session_quote()`.

تُستخدم الطريقة لتحديد **الساعات التي تنشر فيها المنصة أسعار** رمز معين في يوم محدد من الأسبوع.

مهم:

* يتعلق ذلك *بالتسعير* لا بإمكانية التداول
* قد تختلف الجلسات حسب يوم الأسبوع
* قد يتضمن اليوم الواحد عدة جلسات

---

## توقيع الطريقة

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* `symbol` — trading symbol name (e.g., `"EURUSD"`)
* `day_of_week` — specific day of the week
* `session_index` — session index within the day (numbering starts from `0`)
* تعيد الطريقة كائنًا يحتوي على وقت بداية الجلسة ونهايتها

---

## 🧩 مثال برمجي — جلب جميع جلسات التسعير الأسبوعية

```python
days = {
    market_info_pb2.SUNDAY: "الأحد",
    market_info_pb2.MONDAY: "الاثنين",
    market_info_pb2.TUESDAY: "الثلاثاء",
    market_info_pb2.WEDNESDAY: "الأربعاء",
    market_info_pb2.THURSDAY: "الخميس",
    market_info_pb2.FRIDAY: "الجمعة",
    market_info_pb2.SATURDAY: "السبت"
}

print("جلسات تسعير EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} لا توجد جلسة")
```

في هذا المثال، يُطلب **أول جلسة تسعير (`session_index = 0`)** لكل يوم من أيام الأسبوع.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ المرور على أيام الأسبوع

```python
for day_enum, day_name in days.items():
```

يمر الكود بالتتابع على جميع أيام الأسبوع.

* يُستخدم `day_enum` عند استدعاء API
* يُستخدم `day_name` لعرض النص المنسق فقط

تُعالج الأيام كلٌّ على حدة.

---

### 2️⃣ طلب جلسة تسعير

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

يُنفذ في هذه الخطوة استدعاء واحد غير متزامن.

The method answers the question:

> *هل توجد جلسة تسعير ذات فهرس 0 لهذا الرمز في هذا اليوم؟*

إذا كانت الجلسة موجودة:

* يُعاد كائن يحتوي على وقت البداية والنهاية

إذا لم توجد جلسة:

* يعيد الخادم خطأً
* ينتقل التنفيذ إلى `except`

---

### 3️⃣ تنسيق وقت الجلسة

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

يُعاد وقت بداية الجلسة ونهايتها على هيئة **عدد الثواني منذ بداية اليوم**.

يُحوّل الوقت إلى تنسيق `HH:MM` بالكامل ضمن كود المستخدم.

تعيد API قيم الوقت الخام فقط.

---

### 4️⃣ عرض معلومات الجلسة

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

إذا كانت الجلسة موجودة:

* يُعرض يوم الأسبوع
* تُعرض فترة التسعير

هذا مجرد تمثيل مرئي للبيانات.

---

### 5️⃣ التعامل مع غياب الجلسة

```python
except Exception:
    print(f"  {day_name:10s} لا توجد جلسة")
```

إذا لم توجد جلسة تسعير ذات فهرس `0` في اليوم المحدد:

* يُلتقط الاستثناء
* Message `لا توجد جلسة` is displayed

يُعد غياب الجلسة حالة طبيعية.

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_session_quote()` لجلب معلومات جلسات التسعير لرمز تداول.

تعيد الطريقة وقت البداية والنهاية لجلسة واحدة في يوم الأسبوع والفهرس المحددين، بينما يبقى منطق المرور على الأيام وتنسيق الوقت ومعالجة الجلسات غير الموجودة ضمن كود المستخدم.
