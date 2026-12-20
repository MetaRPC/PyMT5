# اصلاح فقط حد سود موقعیت (`modify_position_tp`)

> **متد Sugar:** متد کمکی برای اصلاح تنها Take Profit یک موقعیت.

**اطلاعات API:**

* **متد:** `sugar.modify_position_tp(ticket, tp)`
* **مقدار بازگشتی:** `True` اگر با موفقیت اصلاح شود، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت |
| `tp` | `float` | بله | - | قیمت جدید Take Profit |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `bool` | `True` اگر اصلاح موفق باشد (return_code == 10009)، در غیر این صورت `False` |

**خطاها (Raises):**
- `ValueError` اگر موقعیت با تیکت داده‌شده یافت نشود

---

## 🏛️ ملزومات

**چه می‌کند:**

- تنها قیمت Take Profit را اصلاح می‌کند
- Stop Loss را بدون تغییر نگه می‌دارد
- یک wrapper کمکی حول `modify_position_sltp()`
- نحو تمیزتر برای اصلاح‌های فقط TP

**رفتارهای کلیدی:**

- Stop Loss بدون تغییر باقی می‌ماند
- باید حداقل سطح استاپ کارگزار را رعایت کند
- TP باید برای جهت موقعیت معتبر باشد
- به‌صورت داخلی `modify_position_sltp(ticket, sl=None, tp=tp)` را فراخوانی می‌کند

---

## ⚡ پشت صحنه

```
MT5Sugar.modify_position_tp()
    ↓ فراخوانی
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ موقعیت را واکشی می‌کند
MT5Service.get_opened_orders()
    ↓ OrderModifyRequest را می‌سازد
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar متد modify_position_sltp() را با پارامتر tp و sl=None فراخوانی می‌کند
2. برای زنجیره کامل [modify_position_sltp](modify_position_sltp.md) را ببینید
3. مقدار Stop Loss از موقعیت فعلی حفظ می‌شود

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- فراخوانی داخلی: `src/pymt5/mt5_sugar.py:1196`

---

## زمان استفاده

**از `modify_position_tp()` استفاده کنید وقتی:**

- تنها لازم است Take Profit را تغییر دهید
- گسترش هدف سود
- افزودن TP به موقعیت بدون TP
- Stop Loss باید بدون تغییر بماند

**استفاده نکنید وقتی:**

- لازم است هم SL و هم TP را اصلاح کنید (از `modify_position_sltp()` استفاده کنید)
- تنها می‌خواهید SL را اصلاح کنید (از `modify_position_sl()` استفاده کنید)

---

## 🔗 نمونه‌ها

### مثال ۱: افزودن TP به موقعیت

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت بدون TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # ابتدا بدون TP
    )

    print(f"موقعیت باز شد: #{ticket} تنها با SL")

    # بعداً، افزودن Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP در {tp_price} افزوده شد")

```

### مثال ۲: گسترش هدف سود

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن با TP محافظه‌کارانه
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # نسبت ریسک/ریوارد محافظه‌کارانه 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP اولیه: {initial_tp} (50 pips)")

    # اگر روند ادامه یابد، TP را گسترش دهید
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # گسترش TP تا 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP تا {new_tp} گسترش یافت (100 pips)")

```

### مثال ۳: TP پویا بر پایه نوسان

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # محاسبه TP بر پایه حرکت اخیر قیمت (ساده‌شده)
    # در سناریوی واقعی، از ATR یا سنجه نوسان دیگر استفاده کنید
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # تنظیم TP برابر 3 برابر spread فعلی
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP پویا در {tp_price} تنظیم شد")
        print(f"فاصله TP: {tp_distance:.5f}")

```

---

## اشتباهات رایج

**اشتباه ۱: فراموش کردن اینکه SL بدون تغییر می‌ماند**
```python
# اگر موقعیت SL در 1.0800 داشت، همان 1.0800 می‌ماند
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL همچنان 1.0800 است، حذف نشده
```

**راه‌حل:** برای اصلاح SL هم، از modify_position_sltp() استفاده کنید
```python
# اصلاح هر دو
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**اشتباه ۲: جهت نادرست TP**
```python
# موقعیت BUY در 1.0850
ticket = await sugar.buy_market()

# خطا: TP زیر قیمت ورود
await sugar.modify_position_tp(ticket, tp=1.0800)  # جهت نادرست
```

**راه‌حل:** به یاد داشته باشید BUY: TP بالای ورود
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # درست
```

**اشتباه ۳: تنظیم TP خیلی نزدیک**
```python
# کارگزار حداقل فاصله را الزامی می‌کند
bid = await sugar.get_bid()  # 1.0850

# خطا: TP تنها 2 pips فاصله دارد (حداقل کارگزار 10 است)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False برمی‌گرداند
```

**راه‌حل:** حداقل سطح استاپ کارگزار را رعایت کنید
```python
bid = await sugar.get_bid()

# دست‌کم از حداقل کارگزار استفاده کنید (مثلاً 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## نکات حرفه‌ای

**نکته ۱: حذف TP با تنظیم روی 0**
```python
# حذف Take Profit (نگه داشتن SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**نکته ۲: مقیاس‌بندی TP بر پایه اندازه موقعیت**
```python
# موقعیت‌های بزرگ‌تر = TP نزدیک‌تر (ریسک کمتر)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # موقعیت بزرگ: TP محافظه‌کارانه (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # موقعیت کوچک: TP تهاجمی (100 pips)
        tp = pos.price_open + 0.0100

    # برای موقعیت‌های BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**نکته ۳: تنظیم تدریجی TP**
```python
# گسترش TP همزمان با حرکت موقعیت به سمت سود
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # اهداف تدریجی

for new_tp in tps:
    # منتظر بمانید تا قیمت به TP فعلی نزدیک‌تر شود
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP تا {new_tp} گسترش یافت")
```

---

## 📚 همچنین ببینید

- [modify_position_sl](modify_position_sl.md) - اصلاح تنها Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - اصلاح هر دو SL و TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - باز کردن با SL/TP
- [close_position](close_position.md) - بستن موقعیت
