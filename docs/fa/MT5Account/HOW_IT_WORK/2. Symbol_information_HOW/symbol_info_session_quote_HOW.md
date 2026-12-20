## symbol_info_session_quote — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان **جلسات نرخ‌دهی (quote sessions)** یک نماد معاملاتی را با استفاده از متد ناهمگام سطح‌پایین `symbol_info_session_quote()` بازیابی کرد.

این متد برای تعیین اینکه **ترمینال در چه ساعاتی نرخ‌ها را منتشر می‌کند** برای یک نماد مشخص در یک روز خاص از هفته استفاده می‌شود.

مهم:

* این موضوع به *نرخ‌ها* مربوط است، نه به امکان معامله
* جلسات ممکن است بر اساس روز هفته متفاوت باشند
* یک روز واحد می‌تواند چند جلسه داشته باشد

---

## امضای متد

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و باید با `await` فراخوانی شود
* `symbol` — نام نماد معاملاتی (برای مثال `"EURUSD"`)
* `day_of_week` — روز مشخصی از هفته
* `session_index` — شاخص جلسه در آن روز (شماره‌گذاری از `0` آغاز می‌شود)
* این متد یک شیء با زمان شروع و پایان جلسه بازمی‌گرداند

---

## 🧩 نمونه کد — دریافت همه جلسات نرخ‌دهی هفتگی

```python
days = {
    market_info_pb2.SUNDAY: "یکشنبه",
    market_info_pb2.MONDAY: "دوشنبه",
    market_info_pb2.TUESDAY: "سه‌شنبه",
    market_info_pb2.WEDNESDAY: "چهارشنبه",
    market_info_pb2.THURSDAY: "پنجشنبه",
    market_info_pb2.FRIDAY: "جمعه",
    market_info_pb2.SATURDAY: "شنبه"
}

print("جلسات نرخ EURUSD:")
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
        print(f"  {day_name:10s} بدون جلسه")
```

در این نمونه، **اولین جلسه نرخ‌دهی (`session_index = 0`)** برای هر روز هفته درخواست می‌شود.

---

## 🟢 توضیح مفصل

---

### 1️⃣ پیمایش روزهای هفته

```python
for day_enum, day_name in days.items():
```

کد به صورت متوالی همه روزهای هفته را پیمایش می‌کند.

* `day_enum` هنگام فراخوانی API استفاده می‌شود
* `day_name` تنها برای خروجی قالب‌بندی‌شده استفاده می‌شود

هر روز به صورت مستقل پردازش می‌شود.

---

### 2️⃣ درخواست جلسه نرخ‌دهی

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

در این مرحله، یک فراخوانی ناهمگام اجرا می‌شود.

متد به این پرسش پاسخ می‌دهد:

> *آیا برای این نماد در این روز جلسه نرخ‌دهی با شاخص 0 وجود دارد؟*

اگر جلسه وجود داشته باشد:

* یک شیء با زمان شروع و پایان بازگردانده می‌شود

اگر جلسه‌ای وجود نداشته باشد:

* سرور یک خطا بازمی‌گرداند
* کنترل به `except` منتقل می‌شود

---

### 3️⃣ قالب زمان جلسه

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

زمان شروع و پایان جلسه به صورت **تعداد ثانیه از ابتدای روز** بازگردانده می‌شود.

تبدیل به قالب `HH:MM` به طور کامل در سمت کد کاربر انجام می‌شود.

API تنها مقادیر زمانی خام را بازمی‌گرداند.

---

### 4️⃣ نمایش اطلاعات جلسه

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

اگر جلسه وجود داشته باشد:

* روز هفته نمایش داده می‌شود
* بازه نرخ‌دهی نمایش داده می‌شود

این صرفاً یک نمایش بصری از داده‌هاست.

---

### 5️⃣ مدیریت نبود جلسه

```python
except Exception:
    print(f"  {day_name:10s} بدون جلسه")
```

اگر برای روز مشخص جلسه نرخ‌دهی با شاخص `0` وجود نداشته باشد:

* استثنا گرفته می‌شود
* پیام `No session` نمایش داده می‌شود

نبود جلسه یک وضعیت عادی در نظر گرفته می‌شود.

---

## خلاصه

در این نمونه، `symbol_info_session_quote()` برای بازیابی اطلاعات درباره جلسات نرخ‌دهی یک نماد معاملاتی استفاده می‌شود.

این متد زمان شروع و پایان یک جلسه را برای روز هفته و شاخص مشخص‌شده بازمی‌گرداند و تمام منطق پیمایش روزها، قالب‌بندی زمان و مدیریت جلسات ناموجود در سمت کد کاربر باقی می‌ماند.
