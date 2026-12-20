# بررسی وجود موقعیت‌ها (`has_open_position`)

> **متد Sugar:** بررسی سریع اینکه آیا موقعیتی باز است (در صورت تمایل بر پایه نماد فیلتر می‌شود).

**اطلاعات API:**

* **متد:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **مقدار بازگشتی:** `True` اگر موقعیتی وجود داشته باشد، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | فیلتر بر پایه نماد (None = بررسی هر نماد) |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `bool` | `True` اگر موقعیتی وجود داشته باشد (منطبق با فیلتر)، در غیر این صورت `False` |

---

## 🏛️ ملزومات

**چه می‌کند:**

- بررسی می‌کند که آیا موقعیت بازی وجود دارد
- در صورت تمایل بر پایه نماد فیلتر می‌کند
- مقدار بولی (True/False) برمی‌گرداند
- بررسی کارآمد بدون دریافت جزئیات کامل

**رفتارهای کلیدی:**

- بدون نماد: هر موقعیت باز را بررسی می‌کند
- با نماد: تنها موقعیت‌های همان نماد را بررسی می‌کند
- تطبیق نماد به بزرگی و کوچکی حروف حساس است
- اگر موقعیتی نباشد False برمی‌گرداند

---

## ⚡ پشت صحنه

```
MT5Sugar.has_open_position()
    ↓ فراخوانی
MT5Service.get_opened_orders(sort_mode=0)
    ↓ len(position_infos) > 0 را بررسی می‌کند
    ↓ یا any(pos.symbol == symbol)
    ↓ مقدار بولی را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد Service.get_opened_orders() را فراخوانی می‌کند
2. اگر نماد نباشد: بررسی می‌کند که طول position_infos > 0 است
3. اگر نماد ارائه شود: بررسی می‌کند که آیا موقعیتی با نماد منطبق است
4. اگر یافت شود True، در غیر این صورت False برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## زمان استفاده

**از `has_open_position()` استفاده کنید وقتی:**

- بررسی سریع وجود پیش از عملیات
- اعتبارسنجی نبود موقعیت پیش از اقدام
- منطق شرطی بر پایه موقعیت‌ها
- بررسی‌های پیش از اجرا

**استفاده نکنید وقتی:**

- به تعداد موقعیت‌ها نیاز دارید (از `count_open_positions()` استفاده کنید)
- به جزئیات موقعیت نیاز دارید (از `get_open_positions()` استفاده کنید)
- به موقعیت مشخص نیاز دارید (از `get_position_by_ticket()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: بررسی پیش از باز کردن

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # تنها در صورت نبود موقعیت باز کن
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"موقعیت #{ticket} باز شد")
    else:
        print("از قبل موقعیت باز دارید، صرف‌نظر می‌شود")
```

### مثال ۲: بررسی مخصوص نماد

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # بررسی نماد مشخص
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"موقعیت‌های EURUSD: {'بله' if has_eurusd else 'خیر'}")
    print(f"موقعیت‌های GBPUSD: {'بله' if has_gbpusd else 'خیر'}")

    # تنها در صورت نبود EURUSD باز کن
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### مثال ۳: صبر تا بسته شدن همه

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # بستن تمام موقعیت‌ها
    await sugar.close_all_positions()

    print("در انتظار بسته شدن تمام موقعیت‌ها...")

    # صبر تا باقی نماندن هیچ موقعیت
    while await sugar.has_open_position():
        print("هنوز موقعیت باز دارید...")
        await asyncio.sleep(2)

    print("تمام موقعیت‌ها بسته شدند")
```

---

## اشتباهات رایج

**اشتباه ۱: نماد حساس به بزرگی و کوچکی حروف**
```python
# خطا: بزرگی و کوچکی حروف نماد اهمیت دارد
has_pos = await sugar.has_open_position("eurusd")
# اگر موقعیت‌ها "EURUSD" باشند False برمی‌گرداند
```

**راه‌حل:** از نمادهای با حروف بزرگ استفاده کنید
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**اشتباه ۲: اشتباه گرفتن با شمارش**
```python
# has_open_position مقدار بولی برمی‌گرداند، نه تعداد
if await sugar.has_open_position():
    # نمی‌دانید چند موقعیت وجود دارد
    pass
```

**راه‌حل:** اگر به تعداد نیاز دارید از شمارش استفاده کنید
```python
count = await sugar.count_open_positions()
print(f"{count} موقعیت دارید")
```

**اشتباه ۳: await نکردن (متد ناهمگام)**
```python
# خطا: فراموش کردن await
if sugar.has_open_position():  # await جا افتاده
    pass
```

**راه‌حل:** همیشه متدهای ناهمگام را await کنید
```python
if await sugar.has_open_position():
    pass
```

---

## نکات حرفه‌ای

**نکته ۱: الگوی بررسی سریع پیشین**
```python
# الگوی رایج: بررسی پیش از اقدام
if await sugar.has_open_position("EURUSD"):
    print("از قبل در حال معامله EURUSD هستید")
else:
    # باز کردن موقعیت جدید ایمن است
    await sugar.buy_market("EURUSD", volume=0.1)
```

**نکته ۲: بررسی چند نماد**
```python
# بررسی کارآمد چند نماد
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: در حال معامله")
    else:
        print(f"{symbol}: خنثی")
```

**نکته ۳: استفاده به‌عنوان assertion**
```python
# اطمینان از نبود موقعیت پیش از تست
assert not await sugar.has_open_position(), "Must start with no positions"

# اجرای منطق تست
ticket = await sugar.buy_market(volume=0.01)

# تأیید باز شدن موقعیت
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 همچنین ببینید

- [count_open_positions](count_open_positions.md) - دریافت تعداد موقعیت‌ها
- [get_open_positions](get_open_positions.md) - دریافت تمام موقعیت‌ها
- [get_positions_by_symbol](get_positions_by_symbol.md) - دریافت موقعیت‌های نماد
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - بستن همه
