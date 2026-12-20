# دریافت سود بر پایه نماد (`get_profit_by_symbol`)

> **متد Sugar:** مجموع سود/زیان محقق‌نشده را برای یک نماد مشخص برمی‌گرداند.

**اطلاعات API:**

* **متد:** `sugar.get_profit_by_symbol(symbol)`
* **مقدار بازگشتی:** مجموع P&L شناور نماد به‌صورت float
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | مجموع P&L شناور نماد به ارز حساب (مثبت = سود، منفی = زیان) |

---

## 🏛️ ملزومات

**چه می‌کند:**

- سود/زیان تمام موقعیت‌های نماد مشخص‌شده را جمع می‌کند
- مجموع P&L محقق‌نشده آن نماد را برمی‌گرداند
- اگر موقعیتی برای نماد نباشد 0.0 برمی‌گرداند
- به ارز حساب محاسبه می‌شود

**رفتارهای کلیدی:**

- تطبیق نماد به بزرگی و کوچکی حروف حساس است
- هم موقعیت‌های BUY و هم SELL را دربرمی‌گیرد
- اگر موقعیت منطبقی نباشد 0.0 برمی‌گرداند
- تنها P&L شناور (محقق‌نشده)

---

## ⚡ پشت صحنه

```
MT5Sugar.get_profit_by_symbol()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ بر پایه نماد فیلتر می‌کند
    ↓ pos.profit را جایی که pos.symbol == symbol جمع می‌کند
    ↓ مجموع را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. Sugar موقعیت‌های position_infos را بر پایه نماد فیلتر می‌کند
3. pos.profit موقعیت‌های منطبق را جمع می‌کند
4. مجموع را برمی‌گرداند (0.0 اگر تطبیقی نباشد)

**فایل‌های مرتبط:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `get_profit_by_symbol()` استفاده کنید وقتی:**

- پایش عملکرد مخصوص نماد
- مدیریت ریسک بر پایه نماد
- مقایسه سودآوری میان نمادها
- استراتژی‌های متمرکز بر نماد

**استفاده نکنید وقتی:**

- به سود کل تمام نمادها نیاز دارید (از `get_total_profit()` استفاده کنید)
- به سود موقعیت مشخص نیاز دارید (از position.profit استفاده کنید)
- به سود محقق‌شده نیاز دارید (از متدهای تاریخچه استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: P&L پایه نماد

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # دریافت سود برای EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"سود EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"زیان EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD سربه‌سر یا بدون موقعیت")
```

### مثال ۲: مقایسه عملکرد نمادها

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("عملکرد نمادها:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "سود" if profit > 0 else "زیان"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: بدون موقعیت")
```

### مثال ۳: حد ضرر مخصوص نماد

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # بستن EURUSD اگر زیان از $50 فراتر رود

    # باز کردن موقعیت‌های EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"پایش {symbol} برای حداکثر زیان ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"به حداکثر زیان رسید، بستن تمام موقعیت‌های {symbol}")

            # بستن تمام موقعیت‌های نماد
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} موقعیت {symbol} بسته شد")
            break

        await asyncio.sleep(5)
```

---

## اشتباهات رایج

**اشتباه ۱: نماد حساس به بزرگی و کوچکی حروف**
```python
# خطا: بزرگی و کوچکی حروف نماد اهمیت دارد
profit = await sugar.get_profit_by_symbol("eurusd")
# اگر موقعیت‌ها "EURUSD" باشند 0.0 برمی‌گرداند
```

**راه‌حل:** از نمادهای با حروف بزرگ استفاده کنید
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**اشتباه ۲: انتظار None به‌جای 0**
```python
# اگر موقعیتی نباشد 0.0 برمی‌گرداند، نه None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 مقدار falsy است
    print("سود/زیان دارید")
```

**راه‌حل:** صریح مقایسه کنید
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD خنثی یا بدون موقعیت")
```

**اشتباه ۳: بررسی نکردن وجود موقعیت‌ها**
```python
# دریافت سود برای نماد بدون موقعیت
profit = await sugar.get_profit_by_symbol("XAUUSD")
# مقدار 0.0 برمی‌گرداند، نمی‌توان میان این دو تمایز گذاشت:
# 1. بدون موقعیت
# 2. موقعیت‌های سربه‌سر
```

**راه‌حل:** ابتدا تعداد موقعیت‌ها را بررسی کنید
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} موقعیت: ${profit:.2f}")
else:
    print("هیچ موقعیت XAUUSD وجود ندارد")
```

---

## نکات حرفه‌ای

**نکته ۱: یافتن نماد با بهترین/بدترین عملکرد**
```python
# دریافت تمام نمادهای معامله‌شده
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# یافتن بهترین عملکرد
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"بهترین: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"بدترین: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**نکته ۲: قرارگیری در معرض ریسک نماد همراه با P&L**
```python
async def symbol_exposure(sugar, symbol):
    """دریافت اطلاعات کامل قرارگیری نماد در معرض ریسک."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# استفاده
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} موقعیت, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**نکته ۳: بستن نماد در صورت زیان‌دهی**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """بستن موقعیت‌های نمادهایی که زیان > آستانه دارند."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} موقعیت {symbol} بسته شد (زیان: ${profit:.2f})")
```

---

## 📚 همچنین ببینید

- [get_total_profit](get_total_profit.md) - سود کل تمام نمادها
- [get_positions_by_symbol](get_positions_by_symbol.md) - دریافت موقعیت‌های نماد
- [count_open_positions](count_open_positions.md) - شمارش بر پایه نماد
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - بستن همه برای یک نماد
