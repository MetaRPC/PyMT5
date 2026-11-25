## `symbol_info_session_trade` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية تحديد **ما إذا كان التداول مسموحًا لرمز في الوقت الحالي** باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_session_trade()`.

على خلاف جلسات التسعير، تجيب جلسات التداول عن سؤال مختلف:

> *هل يمكنك **فتح الصفقات وإغلاقها** لهذا الرمز الآن؟*

هذا فحص أمان شائع يُجرى قبل إرسال الأوامر.

---

## توقيع الطريقة

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `symbol` — trading symbol name
* `day_of_week` — day of week for which to check the trading session
* `session_index` — trading session index within the day (numbered from `0`)
* تعيد الطريقة كائنًا يحتوي على وقت بداية جلسة التداول ونهايتها

---

## 🧩 مثال برمجي — التحقق من السماح بالتداول الآن

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # الأحد
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

في هذا المثال، تُستخدم الطريقة للتحقق من **جلسة تداول واحدة** في الوقت الحالي.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ تحديد يوم الأسبوع الحالي

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

تُجهز هنا البيانات اللازمة لاستدعاء API.

* تعيد `datetime.weekday()` رقمًا من `0` (الاثنين) إلى `6` (الأحد)
* يستخدم تعداد `DayOfWeek` في MT5 القيم التالية:

  * `0` — الأحد
  * `1` — الاثنين
  * …

يحوّل الكود القيمة إلى التنسيق الذي تتوقعه طريقة `symbol_info_session_trade()`.

---

### 2️⃣ طلب جلسة تداول

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

يُنفذ في هذه الخطوة استدعاء واحد غير متزامن.

The method answers the question:

> *هل توجد جلسة تداول ذات فهرس 0 لهذا الرمز في هذا اليوم؟*

إذا كانت الجلسة موجودة:

* يُعاد كائن يحتوي على وقت بداية التداول ونهايته

إذا لم توجد الجلسة:

* يعيد الخادم خطأً
* ينتقل التنفيذ إلى كتلة `except`

---

### 3️⃣ تحويل الوقت الحالي إلى تنسيق API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

يُعاد وقت جلسة التداول على هيئة **عدد الثواني منذ بداية اليوم**.

لمقارنة الوقت الحالي بحدود الجلسة بصورة صحيحة، يُحوّل إلى التنسيق نفسه.

---

### 4️⃣ التحقق من وقوع الوقت ضمن الفترة

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

هذا هو الفحص الأساسي في المثال.

* إذا كان الوقت الحالي ضمن جلسة التداول
* يُعد التداول مسموحًا

إذا وقع الوقت الحالي خارج الفترة، يكون التداول مغلقًا.

---

### 5️⃣ التعامل مع غياب جلسة التداول

```python
except Exception:
    return False
```

إذا:

* لم توجد جلسة تداول
* كان اليوم غير مخصص للتداول
* لم يتوفر فهرس الجلسة

تعيد الدالة `False`.

يُعد غياب جلسة التداول حالة طبيعية.

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_session_trade()` للتحقق مما إذا كان التداول مسموحًا للرمز في الوقت الحالي.

تعيد الطريقة حدود الوقت لجلسة تداول واحدة، بينما يجري كود المستخدم منطق تحديد الوقت الحالي ومقارنته وتفسير النتيجة بالكامل.
