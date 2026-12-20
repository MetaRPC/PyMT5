# دریافت موقعیت‌ها بر پایه نماد (`get_positions_by_symbol`)

> **متد Sugar:** تمام موقعیت‌های یک نماد مشخص را برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_positions_by_symbol(symbol)`
* **مقدار بازگشتی:** فهرست موقعیت‌های نماد (ممکن است خالی باشد)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `list[PositionInfo]` | فهرست موقعیت‌های نماد (فهرست خالی اگر هیچ‌کدام نباشد) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- تمام موقعیت‌های باز را بر پایه نماد فیلتر می‌کند
- فهرستی از موقعیت‌های منطبق را برمی‌گرداند
- اگر تطبیقی نباشد فهرست خالی برمی‌گرداند
- تطبیق نماد به بزرگی و کوچکی حروف حساس است

**رفتارهای کلیدی:**

- فهرست برمی‌گرداند (ممکن است خالی باشد)
- تطبیق دقیق نماد لازم است
- هم موقعیت‌های BUY و هم SELL را دربرمی‌گیرد
- چند موقعیت برای یک نماد پشتیبانی می‌شود

---

## ⚡ پشت صحنه

```
MT5Sugar.get_positions_by_symbol()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ position_infos را فیلتر می‌کند
    ↓ pos.symbol == symbol
    ↓ فهرست فیلترشده را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. Sugar موقعیت‌های position_infos را بر پایه نماد فیلتر می‌کند
3. فهرستی از موقعیت‌های منطبق را برمی‌گرداند
4. اگر تطبیقی نباشد فهرست خالی برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `get_positions_by_symbol()` استفاده کنید وقتی:**

- مدیریت موقعیت‌های یک نماد مشخص
- محاسبه میزان قرارگیری در معرض ریسک مخصوص نماد
- بستن تمام موقعیت‌های یک نماد
- استراتژی‌های متمرکز بر نماد

**استفاده نکنید وقتی:**

- به تمام موقعیت‌ها نیاز دارید (از `get_open_positions()` استفاده کنید)
- تنها به تعداد نیاز دارید (از `count_open_positions(symbol)` استفاده کنید)
- تنها وجود را بررسی می‌کنید (از `has_open_position(symbol)` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: دریافت موقعیت‌های EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت تمام موقعیت‌های EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("هیچ موقعیت EURUSD وجود ندارد")
    else:
        print(f"موقعیت‌های EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# خروجی:
# موقعیت‌های EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### مثال ۲: بستن تمام موقعیت‌های یک نماد

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # دریافت تمام موقعیت‌های GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"در حال بستن {len(positions)} موقعیت {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} بسته شد")

    print(f"{closed}/{len(positions)} موقعیت بسته شد")
```

### مثال ۳: تحلیل قرارگیری در معرض ریسک نماد

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # محاسبه قرارگیری خالص در معرض ریسک
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # محاسبه P&L
        total_profit = sum(p.profit for p in positions)

        print(f"قرارگیری {symbol} در معرض ریسک:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## اشتباهات رایج

**اشتباه ۱: حساسیت به بزرگی و کوچکی حروف**
```python
# خطا: بزرگی و کوچکی حروف نماد اهمیت دارد
positions = await sugar.get_positions_by_symbol("eurusd")
# اگر موقعیت‌ها "EURUSD" باشند [] برمی‌گرداند
```

**راه‌حل:** از نام نمادها با حروف بزرگ استفاده کنید
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# یا
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**اشتباه ۲: فرض اینکه فهرست هرگز خالی نیست**
```python
# خطا: اگر موقعیتی نباشد از کار می‌افتد
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError اگر خالی باشد
```

**راه‌حل:** بررسی کنید که فهرست خالی است یا نه
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("هیچ موقعیت EURUSD وجود ندارد")
```

**اشتباه ۳: تغییر دادن هنگام پیمایش**
```python
# خطا: بستن موقعیت‌ها هنگام پیمایش
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # فهرست در طول پیمایش به‌روز نمی‌شود
```

**راه‌حل:** ابتدا تیکت‌ها را جمع کنید
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## نکات حرفه‌ای

**نکته ۱: محاسبه موقعیت خالص**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# محاسبه قرارگیری خالص در معرض ریسک (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"خالص LONG: {net} lots")
elif net < 0:
    print(f"خالص SHORT: {abs(net)} lots")
else:
    print("خنثی (هج‌شده)")
```

**نکته ۲: یافتن بزرگ‌ترین موقعیت**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"بزرگ‌ترین موقعیت: #{largest.ticket} ({largest.volume} lots)")
```

**نکته ۳: بررسی تمام نمادها به‌یکباره**
```python
async def analyze_all_symbols(sugar):
    """تحلیل قرارگیری در معرض ریسک برای تمام نمادهای معامله‌شده."""
    all_positions = await sugar.get_open_positions()

    # گروه‌بندی بر پایه نماد
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} موقعیت, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 همچنین ببینید

- [get_open_positions](get_open_positions.md) - دریافت تمام موقعیت‌ها
- [get_position_by_ticket](get_position_by_ticket.md) - دریافت موقعیت مشخص
- [count_open_positions](count_open_positions.md) - شمارش بر پایه نماد
- [get_profit_by_symbol](get_profit_by_symbol.md) - سود نماد
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - بستن همه برای یک نماد
