# دریافت موقعیت بر پایه تیکت (`get_position_by_ticket`)

> **متد Sugar:** موقعیت مشخص را بر پایه شماره تیکت برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_position_by_ticket(ticket)`
* **مقدار بازگشتی:** شیء موقعیت یا `None` اگر یافت نشود
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت برای یافتن |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `PositionInfo \| None` | شیء موقعیت اگر یافت شود، `None` اگر یافت نشود |

---

## 🏛️ ملزومات

**چه می‌کند:**

- موقعیت با شماره تیکت مشخص را جست‌وجو می‌کند
- اگر یافت شود اطلاعات کامل موقعیت را برمی‌گرداند
- اگر موقعیت یافت نشود `None` برمی‌گرداند
- در میان تمام موقعیت‌های باز جست‌وجو می‌کند

**رفتارهای کلیدی:**

- اگر یافت نشود None برمی‌گرداند (نه استثنا)
- تنها موقعیت‌های باز را جست‌وجو می‌کند (نه بسته‌شده)
- اولین تطبیق را برمی‌گرداند (تیکت‌ها یکتا هستند)
- شیء کامل موقعیت با تمام فیلدها

---

## ⚡ پشت صحنه

```
MT5Sugar.get_position_by_ticket()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ روی position_infos پیمایش می‌کند
    ↓ تیکت را تطبیق می‌دهد
    ↓ موقعیت یا None را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. Sugar روی فهرست position_infos پیمایش می‌کند
3. هر pos.ticket را با تیکت هدف مقایسه می‌کند
4. در صورت تطبیق شیء موقعیت را برمی‌گرداند
5. اگر تطبیقی یافت نشود None برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `get_position_by_ticket()` استفاده کنید وقتی:**

- به جزئیات موقعیت مشخصی نیاز دارید
- شماره تیکت را از عملیات پیشین دارید
- بررسی اینکه آیا موقعیت مشخص هنوز باز است
- پایش یک معامله مشخص

**استفاده نکنید وقتی:**

- به تمام موقعیت‌ها نیاز دارید (از `get_open_positions()` استفاده کنید)
- تنها وجود را بررسی می‌کنید (از `has_open_position()` استفاده کنید)
- به موقعیت‌ها بر پایه نماد نیاز دارید (از `get_positions_by_symbol()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی وضعیت موقعیت

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # باز کردن موقعیت
    ticket = await sugar.buy_market(volume=0.1)
    print(f"موقعیت #{ticket} باز شد")

    # بعداً: دریافت جزئیات موقعیت
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"موقعیت یافت شد:")
        print(f"  نماد: {position.symbol}")
        print(f"  حجم: {position.volume}")
        print(f"  سود: ${position.profit:.2f}")
    else:
        print(f"موقعیت #{ticket} یافت نشد (از قبل بسته شده؟)")
```

### مثال ۲: پایش موقعیت تا رسیدن به هدف

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # باز کردن موقعیت
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"پایش موقعیت #{ticket} تا سود ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("موقعیت بسته شد (SL/TP اصابت کرد یا دستی بسته شد)")
            break

        print(f"سود فعلی: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("به هدف رسید، در حال بستن موقعیت")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### مثال ۳: تأیید چند موقعیت

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # باز کردن چند موقعیت
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # بعداً: تأیید اینکه همه هنوز باز هستند
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"هنوز باز: {len(still_open)}")
    print(f"بسته‌شده: {len(closed)}")
```

---

## اشتباهات رایج

**اشتباه ۱: بررسی نکردن None**
```python
# خطا: اگر موقعیت بسته شده باشد از کار می‌افتد
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError اگر None باشد
```

**راه‌حل:** همیشه None را بررسی کنید
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("موقعیت یافت نشد")
```

**اشتباه ۲: استفاده از تیکت نادرست**
```python
# تیکت از ثبت سفارش (سفارش معلق)
order_ticket = await sugar.buy_limit(price=1.0840)

# خطا: تیکت سفارش معلق != تیکت موقعیت
position = await sugar.get_position_by_ticket(order_ticket)
# تا پر شدن سفارش None برمی‌گرداند
```

**راه‌حل:** میان تیکت سفارش و تیکت موقعیت تمایز قائل شوید
```python
# وقتی سفارش limit پر می‌شود، با تیکت یکسان به موقعیت تبدیل می‌شود
order_ticket = await sugar.buy_limit(price=1.0840)

# منتظر پر شدن سفارش بمانید...
# سپس به موقعیت تبدیل می‌شود
position = await sugar.get_position_by_ticket(order_ticket)
```

**اشتباه ۳: فراخوانی‌های مکرر در حلقه تنگ**
```python
# ناکارآمد: واکشی مکرر تمام موقعیت‌ها
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # در هر تکرار تمام موقعیت‌ها را واکشی می‌کند
    await asyncio.sleep(0.1)  # 10 بار در ثانیه!
```

**راه‌حل:** از بازه نظرسنجی منطقی استفاده کنید
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # هر 5 ثانیه یک‌بار
```

---

## نکات حرفه‌ای

**نکته ۱: کش کردن داده موقعیت**

```python
# پرهیز از جست‌وجوهای مکرر
position = await sugar.get_position_by_ticket(ticket)

if position:
    # استفاده از داده کش‌شده برای چند عملیات
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**نکته ۲: ردیابی موقعیت در طول عملیات**
```python
# باز کردن و ردیابی موقعیت
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# پس از مدتی
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"{pips_moved:.1f} pips از ورود حرکت کرد")
```

**نکته ۳: بررسی دسته‌ای چند تیکت**

```python
async def check_tickets(sugar, tickets):
    """بررسی کارآمد چند تیکت."""
    # دریافت تمام موقعیت‌ها به‌یکباره
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # فیلتر در حافظه
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# استفاده
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(positions)} از {len(tickets)} موقعیت یافت شد")
```

---

## 📚 همچنین ببینید

- [get_open_positions](get_open_positions.md) - دریافت تمام موقعیت‌ها
- [get_positions_by_symbol](get_positions_by_symbol.md) - فیلتر بر پایه نماد
- [has_open_position](has_open_position.md) - بررسی وجود موقعیت‌ها
- [close_position](../6.%20Position_Management/close_position.md) - بستن موقعیت
