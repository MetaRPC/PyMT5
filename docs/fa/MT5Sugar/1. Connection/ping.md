# Ping به سرور MT5 (`ping`)

> **متد Sugar:** پاسخ‌دهی سرور را با یک درخواست سبک آزمون می‌کند.

**اطلاعات API:**

* **متد:** `sugar.ping(timeout: float = 5.0)`
* **مقدار بازگشتی:** `True` اگر سرور پاسخ دهد، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | خیر | `5.0` | تایم‌اوت بر حسب ثانیه برای تلاش ping |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `bool` | `True` اگر سرور در بازه تایم‌اوت پاسخ دهد، در غیر این صورت `False` |

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- یک درخواست سبک به سرور MT5 ارسال می‌کند
- در بازه تایم‌اوت منتظر پاسخ می‌ماند
- سلامت واقعی سرور را آزمون می‌کند (نه فقط وضعیت کانال)
- در تایم‌اوت یا هر error مقدار False بازمی‌گرداند

**رفتارهای کلیدی:**

- از get_symbols_total() به‌عنوان درخواست ping استفاده می‌کند
- تایم‌اوت پیش‌فرض 5 ثانیه
- TimeoutError و همه استثناها را می‌گیرد
- هیچ وضعیتی را تغییر نمی‌دهد

---

## ⚡ پشت‌صحنه

```
MT5Sugar.ping()
    ↓ با asyncio.timeout دربر می‌گیرد
MT5Service.get_symbols_total(selected_only=True)
    ↓ فراخوانی می‌کند
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar درخواست را با زمینه asyncio.timeout دربر می‌گیرد
2. Service.get_symbols_total() را با selected_only=True فراخوانی می‌کند
3. Service به Account.symbols_total() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال ارسال می‌کند
5. اگر پاسخ در بازه تایم‌اوت برسد، True بازمی‌گرداند
6. اگر تایم‌اوت یا استثنا رخ دهد، False بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## چه زمانی استفاده کنیم

**از `ping()` زمانی استفاده کنید که:**

- آزمون پاسخ‌دهی واقعی سرور
- اعتبارسنجی اتصال پس از تایم‌اوت
- بررسی سلامت در سیستم‌های پایش
- پیش از عملیات حیاتی

**زمانی استفاده نکنید که:**

- فقط به وضعیت کانال نیاز دارید (از `is_connected()` استفاده کنید)
- در حال انجام عملیات واقعی هستید (نیازی به ping اول نیست)
- بررسی‌های پرتکرار (سربار بیش از حد)

---

## 🔗 مثال‌ها

### مثال 1: Ping پایه به سرور

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # پینگ سرور
    responsive = await sugar.ping()

    if responsive:
        print("سرور پاسخگو است")
    else:
        print("سرور پاسخ نمی‌دهد")

# خروجی:
# سرور پاسخگو است
```

### مثال 2: Ping با تایم‌اوت سفارشی

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # پینگ سریع با تایم‌اوت 2 ثانیه
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("سرور ظرف 2 ثانیه پاسخ داد")
    else:
        print("سرور کند یا بی‌پاسخ است")
```

### مثال 3: پایشگر سلامت اتصال

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # بررسی هر دو کانال و سرور
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("سلامت: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"سلامت: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("در حال اتصال مجدد...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## دام‌های رایج

**دام 1: استفاده برای هر عملیات**
```python
# بد: پینگ زدن پیش از هر عملیات
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # سربار بیش از حد!
```

**راه‌حل:** به‌صورت دوره‌ای ping بزنید، نه پیش از هر عملیات
```python
# یک بار در ابتدا پینگ بزنید
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# سپس عملیات را بدون پینگ انجام دهید
for _ in range(100):
    balance = await sugar.get_balance()
```

**دام 2: تایم‌اوت بیش از حد کوتاه**
```python
# خطا: تایم‌اوت 0.1 ثانیه خیلی کوتاه است
responsive = await sugar.ping(timeout=0.1)
# حتی با اتصال خوب هم ممکن است ناموفق شود
```

**راه‌حل:** از تایم‌اوت معقول استفاده کنید (2 تا 5 ثانیه)
```python
# زمان کافی برای رفت‌وبرگشت شبکه بدهید
responsive = await sugar.ping(timeout=3.0)
```

**دام 3: مدیریت نکردن نتیجه False**
```python
# هیچ اقدامی هنگام شکست ping انجام نمی‌شود
if not await sugar.ping():
    pass  # حالا چه؟
```

**راه‌حل:** منطق بازیابی پیاده‌سازی کنید
```python
if not await sugar.ping():
    print("Ping ناموفق بود - در حال تلاش برای اتصال مجدد")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"اتصال مجدد ناموفق بود: {e}")
```

---

## نکات حرفه‌ای

**نکته 1: برای بررسی کامل با is_connected ترکیب کنید**

```python
# بررسی کامل اتصال
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # بررسی سریع کانال
    server_ok = await sugar.ping()     # آزمون واقعی سرور

    return channel_ok and server_ok

# پیش از عملیات حیاتی استفاده کنید
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**نکته 2: از تایم‌اوت‌های تدریجی استفاده کنید**
```python
# ابتدا پینگ سریع، سپس طولانی‌تر امتحان کنید
async def smart_ping(sugar):
    # تلاش سریع (1 ثانیه)
    if await sugar.ping(timeout=1.0):
        return True

    # تلاش کندتر (5 ثانیه)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**نکته 3: ثبت log تأخیر ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # میلی‌ثانیه

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: تایم‌اوت")

    return responsive
```

---

## 📚 همچنین ببینید

- [is_connected](is_connected.md) - بررسی وضعیت کانال
- [quick_connect](quick_connect.md) - اتصال به کلاستر MT5