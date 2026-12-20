# دریافت مجموع سود شناور (`get_total_profit`)

> **متد Sugar:** مجموع سود/زیان محقق‌نشده را در تمام موقعیت‌های باز برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_total_profit()`
* **مقدار بازگشتی:** مجموع P&L شناور به‌صورت float
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_total_profit(self) -> float
```

---

## 🔽 پارامترهای ورودی

هیچ‌کدام

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `float` | مجموع سود/زیان شناور به ارز حساب (مثبت = سود، منفی = زیان) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- سود/زیان تمام موقعیت‌های باز را جمع می‌کند
- مجموع P&L محقق‌نشده را برمی‌گرداند
- اگر موقعیتی نباشد 0.0 برمی‌گرداند
- به ارز حساب محاسبه می‌شود (USD، EUR و غیره)

**رفتارهای کلیدی:**

- تمام موقعیت‌های باز را دربرمی‌گیرد
- مثبت = مجموع سود
- منفی = مجموع زیان
- اگر موقعیتی نباشد 0.0 برمی‌گرداند (نه None)
- تنها P&L شناور (محقق‌نشده)

---

## ⚡ پشت صحنه

```
MT5Sugar.get_total_profit()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ تمام مقادیر pos.profit را جمع می‌کند
    ↓ مجموع را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. Sugar روی position_infos پیمایش می‌کند
3. pos.profit هر موقعیت را جمع می‌کند
4. مجموع کل را برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `get_total_profit()` استفاده کنید وقتی:**

- پایش عملکرد کلی حساب
- مدیریت ریسک (بستن همه اگر زیان خیلی زیاد باشد)
- ردیابی روزانه سود/زیان
- محدودیت‌های P&L در سطح حساب

**استفاده نکنید وقتی:**

- به سود نماد مشخص نیاز دارید (از `get_profit_by_symbol()` استفاده کنید)
- به سود محقق‌شده نیاز دارید (از متدهای تاریخچه استفاده کنید)
- به property سود شناور نیاز دارید (از `get_floating_profit()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی پایه P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت سود کل
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"سود کل: ${total:.2f}")
    elif total < 0:
        print(f"زیان کل: ${abs(total):.2f}")
    else:
        print("سربه‌سر یا بدون موقعیت")
```

### مثال ۲: حد ضرر برای تمام موقعیت‌ها

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # بستن همه اگر زیان از $100 فراتر رود

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L فعلی: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"به حداکثر زیان رسید (${total_profit:.2f})، بستن تمام موقعیت‌ها")
            closed = await sugar.close_all_positions()
            print(f"{closed} موقعیت بسته شد")
            break

        await asyncio.sleep(5)
```

### مثال ۳: هدف سود

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # باز کردن چند موقعیت
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"پایش برای سود کل ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"به هدف رسید: ${total:.2f}")

            # بستن همه و قفل کردن سود
            await sugar.close_all_positions()
            break

        print(f"فعلی: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## اشتباهات رایج

**اشتباه ۱: اشتباه گرفتن با property floating_profit**
```python
# هر دو کار یکسانی انجام می‌دهند، اما با نحو متفاوت
total1 = await sugar.get_total_profit()      # متد
total2 = await sugar.get_floating_profit()   # متد هم هست (Account_Properties)

# از get_floating_profit() گروه Account_Properties استفاده کنید
```

**اشتباه ۲: انتظار None به‌جای 0**
```python
# اگر موقعیتی نباشد 0.0 برمی‌گرداند، نه None
profit = await sugar.get_total_profit()

if profit:  # 0.0 مقدار falsy است، اما معتبر
    print("سود/زیان دارید")
```

**راه‌حل:** صریح مقایسه کنید
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("بدون P&L یا بدون موقعیت")
```

**اشتباه ۳: استفاده برای سود محقق‌شده**
```python
# خطا: get_total_profit() تنها موقعیت‌های باز را نشان می‌دهد
# سود موقعیت‌های بسته‌شده لحاظ نمی‌شود
profit = await sugar.get_total_profit()
# این تنها سود شناور (محقق‌نشده) است
```

**راه‌حل:** برای سود محقق‌شده از متدهای تاریخچه استفاده کنید
```python
# سود شناور (موقعیت‌های باز)
floating = await sugar.get_total_profit()

# سود محقق‌شده (بسته‌شده امروز)
# realized = await sugar.get_profit_today()

print(f"شناور: ${floating:.2f}")
# print(f"محقق‌شده: ${realized:.2f}")
```

---

## نکات حرفه‌ای

**نکته ۱: محاسبه درصد سود**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L شناور: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**نکته ۲: مقایسه با مارجین استفاده‌شده**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"بازده بر مارجین: {return_on_margin:+.2f}%")
```

**نکته ۳: ثبت تغییرات سود**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # ثبت اگر تغییر >= $1
            print(f"P&L تغییر کرد: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 همچنین ببینید

- [get_profit_by_symbol](get_profit_by_symbol.md) - سود برای نماد مشخص
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - همانند get_total_profit
- [get_open_positions](get_open_positions.md) - دریافت تمام موقعیت‌ها
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - بستن همه
