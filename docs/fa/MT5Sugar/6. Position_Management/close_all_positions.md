# بستن همه موقعیت‌ها (`close_all_positions`)

> **متد Sugar:** همه موقعیت‌های باز را می‌بندد، به‌صورت اختیاری فیلترشده بر اساس نماد.

**اطلاعات API:**

* **متد:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **مقدار بازگشتی:** تعداد موقعیت‌های بسته‌شده (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | در صورت مشخص‌شدن، فقط موقعیت‌های این نماد بسته می‌شوند |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `int` | تعداد موقعیت‌هایی که با موفقیت بسته شدند |

---

## 🏛️ اصول

**چه کاری انجام می‌دهد:**

- همه موقعیت‌های باز را از ترمینال واکشی می‌کند
- هر موقعیت را یکی‌یکی می‌بندد
- به‌صورت اختیاری بر اساس نماد فیلتر می‌کند
- حتی اگر برخی ناموفق باشند به بستن ادامه می‌دهد

**رفتارهای کلیدی:**

- تعداد موقعیت‌هایی که با موفقیت بسته شدند را بازمی‌گرداند
- در صورت ارائه، بر اساس نماد فیلتر می‌کند
- در صورت شکست‌های تکی ادامه می‌دهد (error ثبت می‌شود)
- برای فهرست خالی موقعیت‌ها امن است (۰ بازمی‌گرداند)

---

## ⚡ پشت پرده

```
MT5Sugar.close_all_positions()
    ↓ همه موقعیت‌ها را واکشی می‌کند
MT5Service.get_opened_orders()
    ↓ پیمایش و بستن هر کدام
MT5Sugar.close_position() (برای هر کدام)
    ↓ فراخوانی
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را برای واکشی همه موقعیت‌ها فراخوانی می‌کند
2. Sugar فهرست position_infos را پیمایش می‌کند
3. اگر فیلتر نماد ارائه شده باشد، موقعیت‌هایی که با نماد مطابقت ندارند را رد می‌کند
4. برای هر موقعیت، به‌صورت داخلی close_position() را فراخوانی می‌کند
5. بستن‌های موفق را می‌شمارد (جایی که close_position مقدار True بازگرداند)
6. حتی اگر بستن‌های تکی ناموفق باشند ادامه می‌دهد (error ثبت می‌شود)
7. تعداد کل بستن‌های موفق را بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- بستن داخلی: `src/pymt5/mt5_sugar.py:1141`

---

## چه زمانی استفاده شود

**از `close_all_positions()` استفاده کنید وقتی:**

- پاک‌سازی پایان روز/جلسه معاملاتی
- خروج اضطراری از همه موقعیت‌ها
- بازنشانی یا راه‌اندازی مجدد استراتژی
- مدیریت ریسک در سطح کل حساب

**استفاده نکنید وقتی:**

- می‌خواهید موقعیت خاصی را ببندید (از `close_position()` استفاده کنید)
- به بستن جزئی نیاز دارید (از `close_position_partial()` استفاده کنید)
- می‌خواهید برخی موقعیت‌ها باز بمانند

---

## 🔗 نمونه‌ها

### نمونه ۱: بستن همه موقعیت‌ها (بدون فیلتر)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن چند موقعیت
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"موقعیت‌های بازشده: #{ticket1}, #{ticket2}, #{ticket3}")

    # بستن همه موقعیت‌ها
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count} موقعیت بسته شد")

# خروجی:
# موقعیت‌های بازشده: #123456, #123457, #123458
# 3 موقعیت بسته شد
```

### نمونه ۲: بستن موقعیت‌های یک نماد خاص

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت‌ها روی نمادهای مختلف
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # بستن فقط موقعیت‌های EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"{eurusd_closed} موقعیت EURUSD بسته شد")
    print("موقعیت GBPUSD همچنان باز است")

# خروجی:
# 2 موقعیت EURUSD بسته شد
# موقعیت GBPUSD همچنان باز است
```

### نمونه ۳: پاک‌سازی پایان روز

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # منطق معاملاتی در طول روز...
    # (باز کردن موقعیت‌ها، نظارت و غیره)

    # ساعت ۵ بعدازظهر، همه موقعیت‌ها را ببند
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("پایان روز - بستن همه موقعیت‌ها")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count} موقعیت بسته شد")

            # نمایش موجودی نهایی
            balance = await sugar.get_balance()
            print(f"موجودی نهایی: ${balance}")

            break

        await asyncio.sleep(60)  # هر دقیقه بررسی کن
```

---

## دام‌های رایج

**دام ۱: انتظار بسته‌شدن همه موقعیت‌ها**
```python
# ممکن است بستن برخی موقعیت‌ها ناموفق باشد
closed = await sugar.close_all_positions()

# اگر 5 موقعیت داشتید، closed ممکن است 4 یا 3 باشد
# (برخی ممکن است به‌دلیل شرایط بازار و غیره ناموفق باشند)
```

**راه‌حل:** مقدار بازگشتی را بررسی و تأیید کنید
```python
# گرفتن تعداد پیش از بستن
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# بستن همه
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"هشدار: فقط {closed_count}/{initial_count} بسته شد")
    # تلاش مجدد یا بررسی
```

**دام ۲: بستن موقعیت‌ها همراه با سفارش‌های معلق**
```python
# close_all_positions() فقط موقعیت‌ها را می‌بندد، نه سفارش‌های معلق را
await sugar.buy_limit(price=1.0840)  # سفارش معلق
await sugar.buy_market()              # موقعیت باز

closed = await sugar.close_all_positions()  # فقط موقعیت را می‌بندد
# سفارش معلق همچنان فعال است!
```

**راه‌حل:** سفارش‌های معلق را جداگانه لغو کنید
```python
# بستن موقعیت‌ها
await sugar.close_all_positions()

# نکته: close_all_positions() فقط موقعیت‌های باز را می‌بندد؛ سفارش‌های معلق
# تحت تأثیر قرار نمی‌گیرند و باید از طریق لایه service/account لغو شوند.
```

**دام ۳: مدیریت‌نکردن شکست‌های جزئی**
```python
# اگر 1 از 5 ناموفق باشد، ممکن است متوجه نشوید
closed = await sugar.close_all_positions()
# بی‌صدا ادامه می‌دهد، 4 به‌جای 5 بازمی‌گرداند
```

**راه‌حل:** ثبت و بررسی کنید
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"بستن {initial - closed} موقعیت ناموفق بود")

    # بررسی اینکه کدام موقعیت‌ها باقی مانده‌اند
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"موقعیت #{pos.ticket} همچنان باز است")
```

---

## نکات حرفه‌ای

**نکته ۱: گرفتن سود کل پیش از بستن**
```python
# بررسی سود/زیان کل پیش از بستن همه
total_profit = await sugar.get_floating_profit()

print(f"P&L کل: ${total_profit:.2f}")

# بستن همه موقعیت‌ها
closed = await sugar.close_all_positions()

print(f"{closed} موقعیت با ${total_profit:.2f} P&L بسته شد")
```

**نکته ۲: بستن نماد به نماد به‌صورت ترتیبی**
```python
# برای کنترل بهتر، موقعیت‌ها را نماد به نماد ببندید
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count} موقعیت بسته شد")
    total_closed += count

print(f"کل بسته‌شده: {total_closed}")
```

**نکته ۳: تلاش مجدد در شکست جزئی**
```python
# تلاش مجدد برای بستن موقعیت‌های باقی‌مانده
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("همه موقعیت‌ها بسته شدند")
        break

    print(f"تلاش {attempt + 1}: بستن {remaining} موقعیت")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("همه موقعیت‌ها بسته شدند")
        break

    await asyncio.sleep(2)  # پیش از تلاش مجدد صبر کن
```

---

## 📚 همچنین ببینید

- [close_position](close_position.md) - بستن موقعیت خاص بر اساس شماره تیکت
- [close_position_partial](close_position_partial.md) - بستن جزئی موقعیت
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - گرفتن کل سود تحقق‌نیافته
