# شمارش موقعیت‌های باز (`count_open_positions`)

> **متد Sugar:** تعداد موقعیت‌های باز را برمی‌گرداند (در صورت تمایل بر پایه نماد فیلتر می‌شود).

**اطلاعات API:**

* **متد:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **مقدار بازگشتی:** تعداد موقعیت‌ها به‌صورت عدد صحیح
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | فیلتر بر پایه نماد (None = شمارش همه) |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `int` | تعداد موقعیت‌های باز (0 اگر هیچ‌کدام نباشد) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- موقعیت‌های باز را می‌شمارد
- در صورت تمایل بر پایه نماد فیلتر می‌کند
- شمارش را به‌صورت عدد صحیح برمی‌گرداند
- اگر موقعیتی نباشد 0 برمی‌گرداند

**رفتارهای کلیدی:**

- بدون نماد: تمام موقعیت‌ها را می‌شمارد
- با نماد: تنها همان نماد را می‌شمارد
- تطبیق نماد به بزرگی و کوچکی حروف حساس است
- همیشه عدد صحیح برمی‌گرداند (هرگز None)

---

## ⚡ پشت صحنه

```
MT5Sugar.count_open_positions()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) را می‌شمارد
    ↓ یا sum(1 for pos if pos.symbol == symbol)
    ↓ شمارش را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. اگر نماد نباشد: len(position_infos) را برمی‌گرداند
3. اگر نماد ارائه شود: موقعیت‌های منطبق را می‌شمارد
4. شمارش را به‌صورت عدد صحیح برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `count_open_positions()` استفاده کنید وقتی:**

- به تعداد موقعیت‌ها نیاز دارید
- محدود کردن حداکثر موقعیت‌ها
- پایش تعداد موقعیت‌ها
- آمار و گزارش‌گیری

**استفاده نکنید وقتی:**

- تنها وجود را بررسی می‌کنید (از `has_open_position()` استفاده کنید)
- به جزئیات موقعیت نیاز دارید (از `get_open_positions()` استفاده کنید)
- به موقعیت مشخصی نیاز دارید (از `get_position_by_ticket()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: شمارش پایه موقعیت‌ها

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # شمارش تمام موقعیت‌ها
    total = await sugar.count_open_positions()
    print(f"مجموع موقعیت‌های باز: {total}")

    # شمارش بر پایه نماد
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### مثال ۲: محدود کردن حداکثر موقعیت‌ها

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # بررسی پیش از باز کردن
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"موقعیت #{ticket} باز شد ({current_count + 1}/{max_positions})")
    else:
        print(f"به حداکثر موقعیت‌ها رسیدید ({max_positions})")
```

### مثال ۳: محدودیت‌های مخصوص نماد

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # شمارش موقعیت‌های EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"موقعیت {symbol} باز شد ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"به حداکثر موقعیت‌های {symbol} رسیدید")
```

---

## اشتباهات رایج

**اشتباه ۱: نماد حساس به بزرگی و کوچکی حروف**
```python
# خطا: بزرگی و کوچکی حروف نماد اهمیت دارد
count = await sugar.count_open_positions("eurusd")
# اگر موقعیت‌ها "EURUSD" باشند 0 برمی‌گرداند
```

**راه‌حل:** از نمادهای با حروف بزرگ استفاده کنید
```python
count = await sugar.count_open_positions("EURUSD")
```

**اشتباه ۲: انتظار None به‌جای 0**
```python
# count_open_positions مقدار 0 برمی‌گرداند، نه None
count = await sugar.count_open_positions()

if count:  # این کار می‌کند (0 مقدار falsy است)
    print("موقعیت دارید")
```

**راه‌حل:** صریح مقایسه کنید یا از صدق منطقی استفاده کنید
```python
# هر دو کار می‌کنند
if count > 0:
    print("موقعیت دارید")

if count:
    print("موقعیت دارید")
```

**اشتباه ۳: کش نکردن شمارش**
```python
# ناکارآمد: شمارش مکرر در حلقه
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # در هر تکرار تمام موقعیت‌ها را واکشی می‌کند
        pass
```

**راه‌حل:** اگر چند بار بررسی می‌کنید شمارش را کش کنید
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # استفاده از مقدار کش‌شده
        pass
```

---

## نکات حرفه‌ای

**نکته ۱: بررسی ظرفیت موقعیت**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """دریافت اینکه چند موقعیت دیگر می‌توان باز کرد."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# استفاده
remaining = await get_remaining_capacity(sugar)
print(f"می‌توانید {remaining} موقعیت دیگر باز کنید")
```

**نکته ۲: تحلیل توزیع نمادها**
```python
# تحلیل توزیع موقعیت‌ها بین نمادها
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} موقعیت")
```

**نکته ۳: صبر تا رسیدن شمارش به هدف**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """صبر تا رسیدن تعداد موقعیت‌ها به مقدار موردانتظار."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"به {current} موقعیت رسید")
            break

        print(f"در انتظار... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 همچنین ببینید

- [has_open_position](has_open_position.md) - بررسی وجود موقعیت‌ها
- [get_open_positions](get_open_positions.md) - دریافت تمام موقعیت‌ها
- [get_positions_by_symbol](get_positions_by_symbol.md) - دریافت موقعیت‌های یک نماد
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - بستن همه
