## account_info_integer — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان **ویژگی‌های عدد صحیح حساب** را با استفاده از متد ناهمگام سطح‌پایین `account_info_integer()` بازیابی کرد.

این متد برای درخواست مقادیری استفاده می‌شود که در MetaTrader به صورت عدد صحیح نمایش داده می‌شوند: اینکه آیا معامله مجاز است، اندازه اهرم، لاگین حساب، حالت معاملاتی و دیگر پرچم‌ها یا پارامترها.

برخلاف `account_info_double()`، این متد همیشه یک **عدد صحیح (`int`)** بازمی‌گرداند.

---

## امضای متد

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**نکات کلیدی:**

* این متد ناهمگام است و با `await` فراخوانی می‌شود.
* `property_id` مشخص می‌کند **کدام ویژگی عدد صحیح** حساب درخواست شود.
* `deadline` و `cancellation_event` زمان اجرای فراخوانی را کنترل می‌کنند.
* نتیجه به صورت یک `int` معمولی پایتون بازگردانده می‌شود.

---

## 🧩 نمونه کد — اعتبارسنجی اولیه حساب پیش از معامله

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # بررسی: آیا معامله در حساب مجاز است
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] معامله در این حساب غیرفعال است")
        return False

    # بررسی: آیا اهرم به‌درستی پیکربندی شده است
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] تنظیم اهرم نامعتبر است")
        return False

    print(f"[OK] حساب آماده معامله است (اهرم: 1:{leverage})")
    return True
```

در این نمونه، `account_info_integer()` به عنوان منبع **پرچم‌ها و پارامترهایی** استفاده می‌شود که برای اعتبارسنجی پایه آمادگی حساب برای معامله لازم‌اند.

---

## 🟢 توضیح مفصل

---

### 1️⃣ بررسی مجوز معامله

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

در اینجا درخواستی برای یک ویژگی عدد صحیح واحد حساب انجام می‌شود — پرچمی که نشان می‌دهد آیا معامله مجاز است.

* متد یک فراخوانی ناهمگام انجام می‌دهد
* مقدار بازگشتی یک عدد صحیح (`int`) است

در عمل، این مقدار به عنوان یک پرچم بولی استفاده می‌شود:

* `0` — معامله غیرفعال است
* مقدار غیرصفر — معامله مجاز است

خود متد این مقدار را **تفسیر نمی‌کند** — تنها یک عدد بازمی‌گرداند.

---

### 2️⃣ استفاده از مقدار در منطق برنامه

```python
if not trade_allowed:
    print("[ERROR] معامله در این حساب غیرفعال است")
    return False
```

در این مرحله، منطق معمول کاربر آغاز می‌شود:

* مقدار دریافت‌شده از `account_info_integer()` در یک شرط استفاده می‌شود
* هنگامی که معامله غیرفعال است، اجرای تابع پایان می‌یابد

این تصمیم کاملاً **خارج از مسئولیت API سطح‌پایین** است.

---

### 3️⃣ بررسی اهرم

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

در اینجا فراخوانی دومی به همان متد انجام می‌شود، اما با `property_id` متفاوت.

مهم:

* هر فراخوانی **دقیقاً یک ویژگی** را درخواست می‌کند
* متد مقادیر را کَش نمی‌کند
* هر مقدار به صورت مستقل بازیابی می‌شود

---

### 4️⃣ اعمال بررسی

```python
if leverage < 1:
    print("[ERROR] تنظیم اهرم نامعتبر است")
    return False
```

مقدار دریافت‌شده مستقیماً استفاده می‌شود:

* با آستانه مورد انتظار مقایسه می‌شود
* هنگامی که مقدار نادرست است، اجرا متوقف می‌شود

مانند مورد قبلی:

* متد نمی‌داند کدام اهرم قابل قبول در نظر گرفته می‌شود
* تفسیر مقدار بر عهده کد فراخوان است

---

## خلاصه

در این نمونه، `account_info_integer()` به عنوان یک منبع ساده از پارامترهای عدد صحیح حساب استفاده می‌شود.

این متد چندین بار با `property_id` متفاوت فراخوانی می‌شود و تمام منطق تصمیم‌گیری بر پایه مقادیر بازگشتی ساخته می‌شود.

این رویکرد امکان موارد زیر را فراهم می‌کند:

* جداسازی بازیابی داده از تفسیر
* استفاده مجدد از API سطح‌پایین در استراتژی‌های مختلف
* کنترل صریح رفتار منطق معاملاتی
