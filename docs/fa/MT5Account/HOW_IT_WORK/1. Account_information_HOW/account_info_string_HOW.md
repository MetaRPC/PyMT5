## account_info_string — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان یک **ویژگی رشته‌ای حساب معاملاتی** را با استفاده از متد ناهمگام سطح‌پایین `account_info_string()` بازیابی کرد.

این متد برای درخواست مقادیری استفاده می‌شود که در MetaTrader به صورت رشته نمایش داده می‌شوند: نام سرور، نام حساب، ارز سپرده و دیگر پارامترهای متنی.

این متد **یک درخواست** اجرا می‌کند و **یک مقدار رشته‌ای (`str`)** بازمی‌گرداند.

---

## امضای متد

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

نکات کلیدی:

* این متد ناهمگام است و باید با `await` فراخوانی شود
* `property_id` مشخص می‌کند **کدام ویژگی رشته‌ای** درخواست شود
* `deadline` و `cancellation_event` زمان اجرا را کنترل می‌کنند
* نتیجه به صورت یک رشته معمولی پایتون (`str`) بازگردانده می‌شود

---

## 🧩 نمونه کد — تأیید اتصال به سرور

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] متصل به {server}، سرور مورد انتظار {expected_server}")
        return False

    print(f"[OK] تأیید شد: متصل به {server}")
    return True
```

در این نمونه، `account_info_string()` برای بازیابی نام سرور و سپس تأیید اینکه حساب به محیط معاملاتی مورد انتظار متصل است استفاده می‌شود.

---

## 🟢 توضیح مفصل

---

### 1️⃣ درخواست یک ویژگی رشته‌ای

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

در این مرحله، یک ویژگی رشته‌ای واحد حساب درخواست می‌شود.

* `ACCOUNT_SERVER` مشخص می‌کند **کدام مقدار بازیابی شود**
* متد به صورت ناهمگام منتظر پاسخ می‌ماند
* نتیجه یک رشته معمولی پایتون است

آنچه در اینجا رخ نمی‌دهد:

* هیچ اعتبارسنجی‌ای روی محتوای رشته
* هیچ نرمال‌سازی حروف کوچک و بزرگ
* هیچ تفسیری از مقدار

متد صرفاً مقدار متنی دریافت‌شده از ترمینال را بازمی‌گرداند.

---

### 2️⃣ کار با رشته بازیابی‌شده

```python
if server.lower() != expected_server.lower():
```

پس از دریافت مقدار، منطق برنامه کاربر آغاز می‌شود.

در این نمونه:

* `server` — نام واقعی سرور دریافت‌شده از ترمینال
* `expected_server` — نام سروری که کاربر یا استراتژی انتظار دارد

هر دو مقدار به حروف کوچک تبدیل می‌شوند تا مقایسه نسبت به حروف کوچک و بزرگ بی‌تفاوت باشد.

---

### 3️⃣ واکنش به نتیجه تأیید

```python
print(f"[WARNING] متصل به {server}، سرور مورد انتظار {expected_server}")
return False
```

اگر سرور مطابقت نداشته باشد:

* یک هشدار چاپ می‌شود
* تابع `False` بازمی‌گرداند

این یک تصمیم عمدی در کد برنامه است. خود متد `account_info_string()`:

* نمی‌داند کدام سرور درست در نظر گرفته می‌شود
* هیچ تصمیمی درباره اعتبار اتصال نمی‌گیرد

---

```python
print(f"[OK] تأیید شد: متصل به {server}")
return True
```

اگر سرور مطابقت داشته باشد:

* یک تأیید چاپ می‌شود
* تابع `True` بازمی‌گرداند

---

## خلاصه

در این نمونه، `account_info_string()` به عنوان یک منبع ساده از پارامترهای رشته‌ای حساب استفاده می‌شود.

این متد یک مقدار رشته‌ای بازمی‌گرداند، در حالی که تمام منطق تأیید و واکنش به نتیجه کاملاً در کد فراخوان قرار دارد.
