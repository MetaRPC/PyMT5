## symbol_info_session_trade — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان با استفاده از متد ناهمگام سطح‌پایین `symbol_info_session_trade()` تعیین کرد که **آیا معامله برای یک نماد در لحظه جاری مجاز است**.

برخلاف جلسات نرخ‌دهی، جلسات معاملاتی به پرسش دیگری پاسخ می‌دهند:

> *آیا می‌توانید همین حالا برای این نماد **معامله باز و بسته کنید**؟*

این یک بررسی ایمنی معمول است که پیش از ارسال سفارش‌ها استفاده می‌شود.

---

## امضای متد

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* `symbol` — نام نماد معاملاتی
* `day_of_week` — روز هفته‌ای که جلسه معاملاتی آن بررسی می‌شود
* `session_index` — شاخص جلسه معاملاتی در آن روز (شماره‌گذاری از `0`)
* این متد یک شیء با زمان شروع و پایان جلسه معاملاتی بازمی‌گرداند

---

## 🧩 نمونه کد — بررسی اینکه آیا معامله هم‌اکنون مجاز است

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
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

در این نمونه، متد برای بررسی **یک جلسه معاملاتی واحد** در لحظه جاری استفاده می‌شود.

---

## 🟢 توضیح مفصل

---

### 1️⃣ تعیین روز جاری هفته

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

در اینجا داده‌ها برای فراخوانی API آماده می‌شوند.

* `datetime.weekday()` عددی از `0` (دوشنبه) تا `6` (یکشنبه) بازمی‌گرداند
* enum با نام `DayOfWeek` در MT5 از این مقادیر استفاده می‌کند:

  * `0` — یکشنبه
  * `1` — دوشنبه
  * …

کد مقدار را به قالبی که متد `symbol_info_session_trade()` انتظار دارد تبدیل می‌کند.

---

### 2️⃣ درخواست جلسه معاملاتی

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

در این مرحله، یک فراخوانی ناهمگام انجام می‌شود.

متد به این پرسش پاسخ می‌دهد:

> *آیا برای این نماد در این روز جلسه معاملاتی با شاخص 0 وجود دارد؟*

اگر جلسه وجود داشته باشد:

* یک شیء با زمان شروع و پایان معامله بازگردانده می‌شود

اگر جلسه وجود نداشته باشد:

* سرور یک خطا بازمی‌گرداند
* کنترل به بلوک `except` منتقل می‌شود

---

### 3️⃣ تبدیل زمان جاری به قالب API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

زمان جلسه معاملاتی به صورت **تعداد ثانیه از ابتدای روز** بازگردانده می‌شود.

برای مقایسه درست زمان جاری با مرزهای جلسه، زمان جاری به همان قالب تبدیل می‌شود.

---

### 4️⃣ بررسی تطابق بازه زمانی

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

این بررسی کلیدی در نمونه است.

* اگر زمان جاری درون جلسه معاملاتی باشد
* معامله مجاز در نظر گرفته می‌شود

اگر زمان جاری خارج از بازه باشد — معامله بسته است.

---

### 5️⃣ مدیریت نبود جلسه معاملاتی

```python
except Exception:
    return False
```

اگر:

* جلسه معاملاتی وجود نداشته باشد
* روز غیرمعاملاتی باشد
* شاخص جلسه موجود نباشد

تابع `False` بازمی‌گرداند.

نبود جلسه معاملاتی یک وضعیت عادی در نظر گرفته می‌شود.

---

## خلاصه

در این نمونه، `symbol_info_session_trade()` برای بررسی اینکه آیا معامله برای نماد در لحظه جاری مجاز است استفاده می‌شود.

این متد مرزهای زمانی یک جلسه معاملاتی واحد را بازمی‌گرداند، در حالی که تمام منطق تعیین زمان جاری، مقایسه و تفسیر نتیجه در سمت کد کاربر انجام می‌شود.
