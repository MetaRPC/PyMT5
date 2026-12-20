# دریافت تمام موقعیت‌های باز (`get_open_positions`)

> **متد Sugar:** فهرست تمام موقعیت‌های باز فعلی را برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_open_positions()`
* **مقدار بازگشتی:** فهرستی از شیءهای موقعیت
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_open_positions(self)
```

---

## 🔽 پارامترهای ورودی

هیچ‌کدام

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `list[PositionInfo]` | فهرست تمام موقعیت‌های باز (فهرست خالی اگر هیچ‌کدام نباشد) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- تمام موقعیت‌های باز فعلی را از ترمینال واکشی می‌کند
- به‌صورت فهرست پایتون برمی‌گرداند
- هر موقعیت شامل اطلاعات کامل است (تیکت، نماد، حجم، سود و غیره)
- اگر موقعیتی باز نباشد فهرست خالی برمی‌گرداند

**رفتارهای کلیدی:**

- شیءهای واقعی موقعیت را برمی‌گرداند (نه خلاصه)
- فهرست ممکن است خالی باشد (بدون موقعیت)
- هر موقعیت دارای این‌هاست: ticket، symbol، type، volume، price_open، profit، sl، tp و غیره
- بر پایه حالت مرتب‌سازی پیش‌فرض (0) مرتب شده

---

## ⚡ پشت صحنه

```
MT5Sugar.get_open_positions()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ فراخوانی
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ ترمینال MT5
    ↓ فهرست position_infos را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را با sort_mode=0 فراخوانی می‌کند
2. Service به Account.opened_orders() ارجاع می‌دهد
3. Account درخواست gRPC را به ترمینال می‌فرستد
4. ترمینال تمام موقعیت‌های باز را برمی‌گرداند
5. Sugar آن را از position_infos به فهرست پایتون تبدیل می‌کند
6. فهرست را برمی‌گرداند (ممکن است خالی باشد)

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## زمان استفاده

**از `get_open_positions()` استفاده کنید وقتی:**

- لازم است روی تمام موقعیت‌ها پیمایش کنید
- بررسی جزئیات موقعیت
- ساختن فیلترهای سفارشی موقعیت
- پایش تمام معاملات فعال

**استفاده نکنید وقتی:**

- تنها به تعداد موقعیت‌ها نیاز دارید (از `count_open_positions()` استفاده کنید)
- تنها وجود موقعیت‌ها را بررسی می‌کنید (از `has_open_position()` استفاده کنید)
- تنها به موقعیت مشخصی نیاز دارید (از `get_position_by_ticket()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: فهرست کردن تمام موقعیت‌ها

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت تمام موقعیت‌ها
    positions = await sugar.get_open_positions()

    if not positions:
        print("هیچ موقعیت بازی وجود ندارد")
    else:
        print(f"موقعیت‌های باز: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"سود: ${pos.profit:.2f}")

# خروجی:
# موقعیت‌های باز: 3
# #123456: EURUSD 0.1 lots, سود: $12.50
# #123457: GBPUSD 0.05 lots, سود: -$5.30
# #123458: USDJPY 0.2 lots, سود: $25.80
```

### مثال ۲: محاسبه آمار

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # محاسبه آمار
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"مجموع موقعیت‌ها: {len(positions)}")
        print(f"مجموع حجم: {total_volume} lots")
        print(f"مجموع سود: ${total_profit:.2f}")
        print(f"سودده: {profitable}, زیان‌ده: {losing}")
```

### مثال ۳: بستن تمام موقعیت‌های سودده

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} با سود ${pos.profit:.2f} بسته شد")

    print(f"{closed_count} موقعیت سودده بسته شد")
```

---

## اشتباهات رایج

**اشتباه ۱: فرض اینکه فهرست موقعیت‌ها هرگز خالی نیست**
```python
# خطا: اگر موقعیتی نباشد از کار می‌افتد
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError اگر خالی باشد
```

**راه‌حل:** همیشه بررسی کنید که فهرست خالی است یا نه
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("هیچ موقعیتی باز نیست")
```

**اشتباه ۲: تغییر دادن هنگام پیمایش**
```python
# خطا: تغییر فهرست هنگام پیمایش
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # فهرست ممکن است در طول پیمایش تغییر کند
```

**راه‌حل:** روی یک کپی پیمایش کنید یا ابتدا تیکت‌ها را جمع کنید
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**اشتباه ۳: مدیریت نکردن انواع موقعیت**
```python
# رفتار با تمام موقعیت‌ها به‌عنوان BUY
for pos in positions:
    # pos.type ممکن است SELL باشد!
    pass
```

**راه‌حل:** نوع موقعیت را بررسی کنید
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"موقعیت BUY: {pos.symbol}")
    else:  # SELL
        print(f"موقعیت SELL: {pos.symbol}")
```

---

## نکات حرفه‌ای

**نکته ۱: فیلتر بر پایه چند معیار**
```python
positions = await sugar.get_open_positions()

# دریافت موقعیت‌های بزرگ سودده EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"{len(eur_profitable)} موقعیت بزرگ سودده EUR یافت شد")
```

**نکته ۲: گروه‌بندی بر پایه نماد**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# گروه‌بندی موقعیت‌ها بر پایه نماد
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} موقعیت, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**نکته ۳: مرتب‌سازی بر پایه سود**

```python
positions = await sugar.get_open_positions()

# مرتب‌سازی بر پایه سود (نزولی)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("بهترین عملکردها:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 همچنین ببینید

- [get_position_by_ticket](get_position_by_ticket.md) - دریافت موقعیت مشخص
- [get_positions_by_symbol](get_positions_by_symbol.md) - فیلتر بر پایه نماد
- [count_open_positions](count_open_positions.md) - دریافت تعداد موقعیت‌ها
- [has_open_position](has_open_position.md) - بررسی وجود موقعیت‌ها
