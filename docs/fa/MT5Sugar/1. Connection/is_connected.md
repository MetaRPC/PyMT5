# بررسی وضعیت اتصال (`is_connected`)

> **متد Sugar:** بررسی می‌کند که آیا اتصال gRPC به سرور MT5 فعال است.

**اطلاعات API:**

* **متد:** `sugar.is_connected()`
* **مقدار بازگشتی:** `True` در صورت اتصال، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)
* **نوع:** متد همگام (بدون async/await)

---

## امضای متد

```python
def is_connected(self) -> bool
```

---

## 🔽 پارامترهای ورودی

هیچ

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `bool` | `True` اگر کانال gRPC در حالت READY یا IDLE باشد، در غیر این صورت `False` |

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- وضعیت اتصال کانال gRPC را بررسی می‌کند
- برای حالت‌های READY یا IDLE مقدار True بازمی‌گرداند
- اگر کانال در دسترس نباشد یا در حالت error باشد False بازمی‌گرداند
- تلاش برای اتصال نمی‌کند (بررسی غیرمسدودکننده)

**رفتارهای کلیدی:**

- متد همگام (نیازی به await نیست)
- فراخوانی در هر زمان امن است (استثناها را می‌گیرد)
- وضعیت اتصال را تغییر نمی‌دهد
- در هر استثنا False بازمی‌گرداند

---

## ⚡ پشت‌صحنه

```
MT5Sugar.is_connected()
    ↓ دسترسی می‌یابد به
MT5Service.get_account()
    ↓ وضعیت کانال را بررسی می‌کند
grpc.Channel.get_state(try_to_connect=False)
    ↓ بازمی‌گرداند
ChannelConnectivity enum (READY/IDLE/...)
```

**زنجیره فراخوانی:**

1. Sugar به MT5Account زیرین از سرویس دسترسی می‌یابد
2. بررسی می‌کند که آیا حساب ویژگی channel دارد
3. channel.get_state() را با try_to_connect=False فراخوانی می‌کند
4. وضعیت را با READY یا IDLE مقایسه می‌کند
5. در صورت اتصال True و در غیر این صورت False بازمی‌گرداند
6. همه استثناها را می‌گیرد و False بازمی‌گرداند

**فایل‌های مرتبط:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## چه زمانی استفاده کنیم

**از `is_connected()` زمانی استفاده کنید که:**

- بررسی اتصال پیش از عملیات
- پیاده‌سازی پایش سلامت اتصال
- اعتبارسنجی وضعیت پیش از عملیات حیاتی
- ساخت منطق تلاش مجدد اتصال

**زمانی استفاده نکنید که:**

- می‌خواهید به سرور ping بزنید (از `ping()` استفاده کنید)
- نیاز به آزمون پاسخ‌دهی واقعی سرور دارید
- می‌خواهید اتصال برقرار کنید (از quick_connect() استفاده کنید)

---

## 🔗 مثال‌ها

### مثال 1: بررسی پایه اتصال

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# ساخت نمونه MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# بررسی اتصال (نیازی به await نیست - همگام)
if sugar.is_connected():
    print("متصل به سرور MT5")
else:
    print("متصل نیست")

# خروجی:
# متصل به سرور MT5
```

### مثال 2: عملیات شرطی

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ابتدا متصل شوید
    await sugar.quick_connect("FxPro-MT5 Demo")

    # بررسی پیش از عملیات
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"موجودی: ${balance}")
    else:
        print("دریافت موجودی ممکن نیست - متصل نیست")
```

### مثال 3: حلقه پایش اتصال

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # پایش اتصال هر 10 ثانیه
    while True:
        if sugar.is_connected():
            print("اتصال برقرار است")
        else:
            print("اتصال قطع شد - در حال اتصال مجدد...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## دام‌های رایج

**دام 1: اشتباه گرفتن با ping**
```python
# is_connected() فقط وضعیت کانال را بررسی می‌کند، نه سلامت سرور
if sugar.is_connected():
    # کانال باز است، اما ممکن است سرور پاسخ ندهد
    pass
```

**راه‌حل:** برای بررسی واقعی سلامت سرور از ping() استفاده کنید
```python
# بررسی وضعیت کانال
channel_ok = sugar.is_connected()

# بررسی پاسخ‌دهی سرور
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("کاملاً متصل و پاسخگو")
```

**دام 2: استفاده از await (این متد همگام است)**
```python
# خطا: is_connected() از نوع async نیست
connected = await sugar.is_connected()  # SyntaxError
```

**راه‌حل:** بدون await فراخوانی کنید
```python
# درست: فراخوانی همگام
connected = sugar.is_connected()
```

**دام 3: فرض اینکه False یعنی خرابی دائمی**
```python
if not sugar.is_connected():
    print("اتصال به‌طور دائم قطع شد")
    # لزوماً درست نیست - ممکن است فقط در حال مقداردهی اولیه باشد
```

**راه‌حل:** با منطق تلاش مجدد ترکیب کنید
```python
if not sugar.is_connected():
    print("متصل نیست - در حال تلاش برای اتصال")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## نکات حرفه‌ای

**نکته 1: بررسی سریع پیش از عملیات**
```python
# بررسی پیش از عملیات حیاتی
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ادامه عملیات
balance = await sugar.get_balance()
```

**نکته 2: استفاده در assertion برای اشکال‌زدایی**
```python
# اطمینان از اتصال در تست‌ها
assert sugar.is_connected(), "پیش از تست باید متصل باشد"

# اجرای عملیات تست
await sugar.buy_market(volume=0.01)
```

**نکته 3: ثبت log تغییرات وضعیت اتصال**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("اتصال بازیابی شد")
        else:
            print("اتصال قطع شد")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 همچنین ببینید

- [ping](ping.md) - آزمون پاسخ‌دهی سرور
- [quick_connect](quick_connect.md) - اتصال به کلاستر MT5