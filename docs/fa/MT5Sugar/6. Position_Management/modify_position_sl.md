# تغییر فقط Stop Loss موقعیت (`modify_position_sl`)

> **متد Sugar:** متد کمکی برای تغییر فقط Stop Loss یک موقعیت.

**اطلاعات API:**

* **متد:** `sugar.modify_position_sl(ticket, sl)`
* **مقدار بازگشتی:** `True` در صورت تغییر موفق، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت |
| `sl` | `float` | بله | - | قیمت جدید Stop Loss |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `bool` | `True` اگر تغییر موفق باشد (return_code == 10009)، در غیر این صورت `False` |

**استثناها:**
- `ValueError` اگر موقعیت با تیکت داده‌شده یافت نشود

---

## 🏛️ اصول

**چه کاری انجام می‌دهد:**

- فقط قیمت Stop Loss را تغییر می‌دهد
- Take Profit را بدون تغییر نگه می‌دارد
- رپر کمکی حول `modify_position_sltp()`
- نحو تمیزتر برای تغییرات فقط SL

**رفتارهای کلیدی:**

- Take Profit بدون تغییر باقی می‌ماند
- باید حداقل سطح stop کارگزار را رعایت کند
- SL باید برای جهت موقعیت معتبر باشد
- به‌صورت داخلی `modify_position_sltp(ticket, sl=sl, tp=None)` را فراخوانی می‌کند

---

## ⚡ پشت پرده

```
MT5Sugar.modify_position_sl()
    ↓ فراخوانی
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ موقعیت را واکشی می‌کند
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest را می‌سازد
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar متد modify_position_sltp() را با پارامتر sl و tp=None فراخوانی می‌کند
2. برای زنجیره کامل [modify_position_sltp](modify_position_sltp.md) را ببینید
3. مقدار Take Profit از موقعیت فعلی حفظ می‌شود

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- فراخوانی داخلی: `src/pymt5/mt5_sugar.py:1196`

---

## چه زمانی استفاده شود

**از `modify_position_sl()` استفاده کنید وقتی:**

- فقط نیاز به تغییر Stop Loss دارید
- پیاده‌سازی trailing stops
- انتقال SL به سر‌به‌سر
- Take Profit باید بدون تغییر بماند

**استفاده نکنید وقتی:**

- نیاز به تغییر هر دو SL و TP دارید (از `modify_position_sltp()` استفاده کنید)
- فقط می‌خواهید TP را تغییر دهید (از `modify_position_tp()` استفاده کنید)

---

## 🔗 نمونه‌ها

### نمونه ۱: انتقال SL به سر‌به‌سر

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت در 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # انتظار برای 30 pips سود
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # انتقال SL به سر‌به‌سر (TP در هدف اصلی باقی می‌ماند)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL به سر‌به‌سر منتقل شد: {entry_price}")
                break

        await asyncio.sleep(5)

```

### نمونه ۲: تنگ‌کردن Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن با SL معادل 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL اولیه: {initial_sl}")

    # پس از مدتی، تنگ‌کردن به 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL تنگ شد به: {new_sl}")

```

### نمونه ۳: Trailing Stop ساده

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL اولیه
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # دنبال‌کردن stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # فقط SL را بالا ببر
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL دنبال شد به: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## دام‌های رایج

**دام ۱: فراموش‌کردن اینکه TP بدون تغییر می‌ماند**
```python
# اگر موقعیت TP در 1.0950 داشت، در 1.0950 باقی می‌ماند
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP همچنان 1.0950 است، حذف نشده
```

**راه‌حل:** برای تغییر TP نیز، از modify_position_sltp() استفاده کنید
```python
# تغییر هر دو
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**دام ۲: جهت نادرست SL**
```python
# موقعیت BUY در 1.0850
ticket = await sugar.buy_market()

# خطا: SL بالای قیمت ورود
await sugar.modify_position_sl(ticket, sl=1.0900)  # جهت نادرست
```

**راه‌حل:** به یاد داشته باشید BUY: SL زیر ورود
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # درست
```

**دام ۳: بررسی‌نکردن مقدار بازگشتی**
```python
# ممکن است تغییر ناموفق باشد (محدودیت‌های کارگزار و غیره)
await sugar.modify_position_sl(ticket, sl=1.0800)
# اگر ناموفق باشد ممکن است SL تغییر نکرده باشد
```

**راه‌حل:** مقدار بازگشتی را بررسی کنید
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("تغییر SL ناموفق بود")
```

---

## نکات حرفه‌ای

**نکته ۱: حذف SL با تنظیم روی 0**
```python
# حذف Stop Loss (نگه‌داشتن TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**نکته ۲: تغییر دسته‌ای SL برای همه موقعیت‌ها**
```python
# انتقال همه موقعیت‌ها به سر‌به‌سر
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # انتقال SL به قیمت ورود
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"موقعیت #{pos.ticket} به سر‌به‌سر منتقل شد")
```

**نکته ۳: تنگ‌کردن تدریجی SL**
```python
# تنگ‌کردن تدریجی SL همراه با حرکت قیمت
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # به‌تدریج تنگ‌تر

for new_sl in stops:
    # انتظار برای اینکه قیمت SL تنگ‌تر را توجیه کند
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL تنگ شد به {new_sl}")
```

---

## 📚 همچنین ببینید

- [modify_position_tp](modify_position_tp.md) - تغییر فقط Take Profit
- [modify_position_sltp](modify_position_sltp.md) - تغییر هر دو SL و TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - باز کردن با SL/TP
- [close_position](close_position.md) - بستن موقعیت
