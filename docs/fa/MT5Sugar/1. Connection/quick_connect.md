# اتصال سریع به کلاستر MT5 (`quick_connect`)

> **متد Sugar:** ساده‌ترین راه اتصال به سرور MT5 با نام کلاستر.

**اطلاعات API:**

* **متد:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **مقدار بازگشتی:** None (در صورت خرابی استثنا پرتاب می‌کند)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | بله | - | شناسه کلاستر MT5 (مثلاً "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | خیر | `30` | ثانیه‌هایی برای انتظار تا آماده شدن ترمینال |
| `**kwargs` | - | خیر | - | رزرو‌شده برای گزینه‌های اتصال سازگار با آینده |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `None` | در صورت موفقیت چیزی بازنمی‌گرداند، در صورت خرابی استثنا پرتاب می‌کند |

**پرتاب می‌کند:**

- `RuntimeError` اگر اعتبارنامه‌ها در MT5Account قابل‌دسترسی نباشند
- `Exception` اگر اتصال به کلاستر ناموفق باشد

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- با استفاده از نام کلاستر به سرور MT5 متصل می‌شود
- از اعتبارنامه‌های MT5Account استفاده می‌کند
- اتصال را با ترمینال اعتبارسنجی می‌کند
- تا 30 ثانیه برای آماده شدن ترمینال منتظر می‌ماند
- GUID نشست را از سرور به‌روزرسانی می‌کند

**رفتارهای کلیدی:**

- ساده‌ترین متد اتصال (فقط نام کلاستر)
- به‌صورت داخلی از connect_by_server_name استفاده می‌کند
- تا آماده شدن ترمینال یا تایم‌اوت مسدود می‌شود
- عالی برای اتصال مجدد یا تعویض حساب‌ها

---

## ⚡ پشت‌صحنه

```
MT5Sugar.quick_connect()
    ↓ اعتبارنامه‌ها را اعتبارسنجی می‌کند
    ↓ فراخوانی می‌کند
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ ترمینال MT5
    ↓ منتظر آماده شدن ترمینال می‌ماند (تایم‌اوت 30 ثانیه)
    ↓ GUID نشست را به‌روزرسانی می‌کند
```

**زنجیره فراخوانی:**

1. Sugar به MT5Account زیرین دسترسی می‌یابد
2. وجود ویژگی‌های user و password را اعتبارسنجی می‌کند
3. Account.connect_by_server_name() را با نام کلاستر فراخوانی می‌کند
4. Account درخواست gRPC با نام ConnectEx را به ترمینال ارسال می‌کند
5. ترمینال اعتبارنامه‌ها را اعتبارسنجی و متصل می‌شود
6. برای terminal_is_alive با تایم‌اوت 30 ثانیه منتظر می‌ماند
7. GUID نشست را از پاسخ سرور به‌روزرسانی می‌کند
8. در صورت موفقیت بازمی‌گردد یا استثنا پرتاب می‌کند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## چه زمانی استفاده کنیم

**از `quick_connect()` زمانی استفاده کنید که:**

- اولین اتصال به سرور MT5
- اتصال مجدد پس از قطع اتصال
- تعویض بین کلاسترهای demo/live
- اتصال ساده بدون راه‌اندازی پیچیده

**زمانی استفاده نکنید که:**

- نیاز به پارامترهای اتصال سفارشی دارید
- نام کلاستر را نمی‌دانید
- اتصال غیرمسدودکننده می‌خواهید

---

## 🔗 مثال‌ها

### مثال 1: اتصال پایه

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # ساخت حساب با اعتبارنامه‌ها
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # اتصال به کلاستر demo در FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("با موفقیت متصل شد")

    # بررسی اتصال
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"موجودی: ${balance}")
```

### مثال 2: اتصال با تایم‌اوت سفارشی

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # تا 60 ثانیه برای آماده شدن ترمینال فرصت دهید
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("متصل شد")
```

### مثال 3: اتصال مجدد خودکار در صورت خرابی

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"تلاش اتصال {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("با موفقیت متصل شد")
            break

        except Exception as e:
            print(f"تلاش {attempt} ناموفق بود: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 ثانیه
                print(f"تلاش مجدد ظرف {wait_time} ثانیه...")
                await asyncio.sleep(wait_time)
            else:
                print("همه تلاش‌های اتصال ناموفق بود")
                raise

    # تأیید اتصال
    if await sugar.ping():
        print("سرور پاسخگو است")
```

---

## دام‌های رایج

**دام 1: نام کلاستر اشتباه**
```python
# خطا: نام کلاستر وجود ندارد یا غلط تایپی
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # خط تیره اشتباه
except Exception as e:
    print(e)  # اتصال ناموفق بود
```

**راه‌حل:** از نام دقیق کلاستر کارگزار استفاده کنید
```python
# نام کلاستر را از مستندات کارگزار خود دریافت کنید
await sugar.quick_connect("FxPro-MT5 Demo")  # درست
```

**دام 2: تنظیم‌نشدن اعتبارنامه‌ها**
```python
# خطا: MT5Account بدون اعتبارنامه‌ها ساخته شد
account = MT5Account(id_=uuid4())  # بدون user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "اتصال ممکن نیست: اعتبارنامه‌ها قابل‌دسترسی نیستند"
```

**راه‌حل:** همیشه از create() با اعتبارنامه‌ها استفاده کنید
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**دام 3: مدیریت نکردن خرابی اتصال**

```python
# بدون مدیریت error
await sugar.quick_connect("FxPro-MT5 Demo")
# در صورت خرابی، برنامه از کار می‌افتد
```

**راه‌حل:** در try-except بپیچید
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("متصل شد")
except Exception as e:
    print(f"اتصال ناموفق بود: {e}")
    # به‌درستی مدیریت کنید
```

---

## نکات حرفه‌ای

**نکته 1: نام کلاستر را در config ذخیره کنید**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**نکته 2: پس از اتصال، اتصال را تأیید کنید**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# تأیید هر دو کانال و سرور
assert sugar.is_connected(), "کانال متصل نیست"
assert await sugar.ping(), "سرور پاسخ نمی‌دهد"

print("کاملاً متصل و تأیید شد")
```

**نکته 3: تعویض بین demo و live**
```python
# اتصال به demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("معامله روی DEMO")

# بعداً: تعویض به live (در صورت استفاده از حساب دیگر)
# توجه: باید MT5Account جدید با اعتبارنامه‌های live ساخته شود
# quick_connect() از اعتبارنامه‌های موجود استفاده می‌کند
```

**نکته 4: از context برای پاکسازی خودکار استفاده کنید**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # انجام عملیات معاملاتی
        balance = await sugar.get_balance()
        print(f"موجودی: ${balance}")

    finally:
        # در صورت نیاز پاکسازی کنید
        print("نشست پایان یافت")
```

---

## 📚 همچنین ببینید

- [is_connected](is_connected.md) - بررسی وضعیت اتصال
- [ping](ping.md) - آزمون پاسخ‌دهی سرور