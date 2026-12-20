# تغییر SL/TP موقعیت (`modify_position_sltp`)

> **متد Sugar:** Stop Loss و/یا Take Profit یک موقعیت باز را تغییر می‌دهد.

**اطلاعات API:**

* **متد:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **مقدار بازگشتی:** `True` در صورت تغییر موفق، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت |
| `sl` | `Optional[float]` | خیر | `None` | قیمت جدید Stop Loss (None برای نگه‌داشتن مقدار فعلی) |
| `tp` | `Optional[float]` | خیر | `None` | قیمت جدید Take Profit (None برای نگه‌داشتن مقدار فعلی) |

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

- موقعیت فعلی را بر اساس تیکت واکشی می‌کند
- Stop Loss و/یا Take Profit را تغییر می‌دهد
- مقادیر تغییرنیافته را حفظ می‌کند
- تغییر را با ترمینال اعتبارسنجی می‌کند

**رفتارهای کلیدی:**

- برای نگه‌داشتن SL یا TP فعلی بدون تغییر، `None` را ارسال کنید
- باید حداقل سطح stop کارگزار را رعایت کند
- SL/TP باید برای جهت موقعیت معتبر باشد
- اگر تغییر ناموفق باشد False بازمی‌گرداند

---

## ⚡ پشت پرده

```
MT5Sugar.modify_position_sltp()
    ↓ موقعیت را واکشی می‌کند
MT5Service.get_opened_orders()
    ↓ موقعیت را می‌یابد، SL/TP فعلی را حفظ می‌کند
    ↓ OrderModifyRequest را می‌سازد
MT5Service.modify_order()
    ↓ فراخوانی
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar همه موقعیت‌ها را از طریق Service.get_opened_orders() واکشی می‌کند
2. Sugar موقعیت را با تیکت منطبق جست‌وجو می‌کند
3. اگر یافت نشود، ValueError می‌دهد
4. اگر مقادیر جدید None باشند، Sugar مقادیر SL/TP فعلی را حفظ می‌کند
5. Sugar یک OrderModifyRequest با تیکت و SL/TP جدید ایجاد می‌کند
6. Sugar متد Service.modify_order() را فراخوانی می‌کند
7. Service آن را به Account.order_modify() ارسال می‌کند
8. اگر returned_code == 10009 باشد True، در غیر این صورت False بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## چه زمانی استفاده شود

**از `modify_position_sltp()` استفاده کنید وقتی:**

- تنظیم Stop Loss پس از حرکت موقعیت به سود
- تنظیم Take Profit پس از باز کردن موقعیت
- پیاده‌سازی استراتژی‌های trailing stop
- تنظیمات مدیریت ریسک

**استفاده نکنید وقتی:**

- می‌خواهید فقط SL را تغییر دهید (برای وضوح از `modify_position_sl()` استفاده کنید)
- می‌خواهید فقط TP را تغییر دهید (برای وضوح از `modify_position_tp()` استفاده کنید)
- موقعیت از قبل بسته شده است

---

## 🔗 نمونه‌ها

### نمونه ۱: افزودن SL/TP به موقعیت موجود

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت بدون SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"موقعیت باز شد: #{ticket}")

    # افزودن SL/TP پس از باز کردن
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss در 1.0800
        tp=1.0950   # Take Profit در 1.0950
    )

    if success:
        print("SL/TP با موفقیت اضافه شد")
    else:
        print("افزودن SL/TP ناموفق بود")

```

### نمونه ۲: انتقال Stop Loss به سر‌به‌سر

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت BUY در 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL اولیه 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # نظارت بر موقعیت
    while True:
        current_price = await sugar.get_bid()

        # انتقال SL به سر‌به‌سر وقتی در 30 pips سود است
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # انتقال SL به ورود (سر‌به‌سر)
                tp=None          # نگه‌داشتن TP بدون تغییر
            )

            if success:
                print("Stop Loss به سر‌به‌سر منتقل شد")
                break

        await asyncio.sleep(5)

```

### نمونه ۳: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL اولیه 50 pips

    # تنظیم SL اولیه
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # دنبال‌کردن stop
    while True:
        current_price = await sugar.get_bid()

        # به‌روزرسانی بهترین قیمت
        if current_price > best_price:
            best_price = current_price

            # محاسبه SL جدید
            new_sl = best_price - trailing_distance

            # فقط SL را بالا ببر، هرگز پایین نبر
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL دنبال شد به {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## دام‌های رایج

**دام ۱: جهت نادرست SL/TP**
```python
# موقعیت BUY بازشده در 1.0850
ticket = await sugar.buy_market()

# خطا: SL بالای ورود، TP زیر ورود (برعکس!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # اشتباه: SL بالای ورود
    tp=1.0800   # اشتباه: TP زیر ورود
)
# تغییر احتمالاً ناموفق خواهد بود
```

**راه‌حل:** به یاد داشته باشید BUY: SL پایین، TP بالا
```python
# موقعیت BUY در 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # درست: SL زیر ورود
    tp=1.0950   # درست: TP بالای ورود
)
```

**دام ۲: مدیریت‌نکردن یافت‌نشدن موقعیت**
```python
# موقعیت از قبل بسته شده یا تیکت نامعتبر
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**راه‌حل:** ابتدا وجود موقعیت را بررسی کنید
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"موقعیت {ticket} یافت نشد")
```

**دام ۳: SL/TP خیلی نزدیک به قیمت فعلی**
```python
# کارگزار حداقل 10 pips سطح stop نیاز دارد
bid = await sugar.get_bid()  # 1.0850

# خطا: SL فقط 2 pips فاصله دارد (حداقل کارگزار 10 است)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # خیلی نزدیک!
)
# False بازمی‌گرداند
```

**راه‌حل:** حداقل سطح stop کارگزار را رعایت کنید
```python
bid = await sugar.get_bid()

# حداقل به‌اندازه کمینه کارگزار استفاده کن (مثلاً 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips فاصله
)
```

---

## نکات حرفه‌ای

**نکته ۱: فقط آنچه را نیاز دارید تغییر دهید**
```python
# فقط تغییر SL، نگه‌داشتن TP بدون تغییر
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# فقط تغییر TP، نگه‌داشتن SL بدون تغییر
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# تغییر هر دو
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**نکته ۲: حذف SL/TP با تنظیم روی 0**
```python
# حذف Stop Loss و Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**نکته ۳: تغییر دسته‌ای چند موقعیت**
```python
# تغییر SL برای همه موقعیت‌ها
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # انتقال SL به سر‌به‌سر برای همه موقعیت‌های سودده
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # قیمت ورود
            tp=None
        )
        print(f"موقعیت #{pos.ticket} به سر‌به‌سر منتقل شد")
```

---

## 📚 همچنین ببینید

- [modify_position_sl](modify_position_sl.md) - تغییر فقط Stop Loss
- [modify_position_tp](modify_position_tp.md) - تغییر فقط Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - باز کردن با SL/TP
- [close_position](close_position.md) - بستن کامل موقعیت
