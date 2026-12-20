# بستن جزئی موقعیت (`close_position_partial`)

> **متد Sugar:** بخشی از یک موقعیت را بر اساس حجم مشخص‌شده می‌بندد.

**اطلاعات API:**

* **متد:** `sugar.close_position_partial(ticket, volume)`
* **مقدار بازگشتی:** `True` در صورت موفقیت بستن جزئی، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت |
| `volume` | `float` | بله | - | حجم برای بستن (باید کمتر از حجم موقعیت باشد) |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `bool` | `True` اگر بستن جزئی موفق باشد (return_code == 10009)، در غیر این صورت `False` |

**استثناها:**

- `ValueError` اگر موقعیت یافت نشود
- `ValueError` اگر volume >= حجم موقعیت باشد

---

## 🏛️ اصول

**چه کاری انجام می‌دهد:**

- حجم مشخص‌شده از یک موقعیت باز را می‌بندد
- حجم باقی‌مانده به‌عنوان موقعیت اصلی باقی می‌ماند
- سفارش بازار معکوس برای حجم مشخص‌شده ایجاد می‌کند
- تیکت موقعیت اصلی با حجم کاهش‌یافته باقی می‌ماند

**رفتارهای کلیدی:**

- حجم باید کمتر از حجم موقعیت باشد
- موقعیت‌های BUY: با SELL در قیمت BID بسته می‌شوند
- موقعیت‌های SELL: با BUY در قیمت ASK بسته می‌شوند
- موقعیت باقی‌مانده همان شماره تیکت را حفظ می‌کند
- از slippage پیش‌فرض ۱۰ points استفاده می‌کند

---

## ⚡ پشت پرده

```
MT5Sugar.close_position_partial()
    ↓ موقعیت را واکشی می‌کند
MT5Service.get_opened_orders()
    ↓ اعتبارسنجی volume < position.volume
    ↓ تعیین نوع سفارش معکوس
    ↓ واکشی قیمت فعلی
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest را می‌سازد (جهت معکوس)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar همه موقعیت‌ها را برای یافتن تیکت منطبق واکشی می‌کند
2. اگر موقعیت یافت نشود ValueError می‌دهد
3. اعتبارسنجی volume < position.volume (اگر >= باشد خطا می‌دهد)
4. تعیین نوع سفارش معکوس (BUY→SELL, SELL→BUY)
5. واکشی قیمت tick فعلی (BID برای SELL، ASK برای BUY)
6. ایجاد OrderSendRequest با عملیات معکوس و حجم جزئی
7. ارسال سفارش از طریق Service.place_order()
8. اگر returned_code == 10009 باشد True بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده شود

**از `close_position_partial()` استفاده کنید وقتی:**

- گرفتن سود جزئی در اهداف
- خروج تدریجی از موقعیت‌ها
- کاهش معرض ریسک در حالی که موقعیت باز می‌ماند
- پیاده‌سازی استراتژی‌های خروج پلکانی

**استفاده نکنید وقتی:**

- می‌خواهید کل موقعیت را ببندید (از `close_position()` استفاده کنید)
- حجم برابر یا بیش از حجم موقعیت است
- موقعیت از قبل بسته شده است

---

## 🔗 نمونه‌ها

### نمونه ۱: گرفتن نیمی از سود

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"موقعیت باز شد: #{ticket}, 0.10 lots")

    # انتظار برای سود (ساده‌شده)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # بستن نیمی از موقعیت
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lots بسته شد، 0.05 lots باقی مانده")
    else:
        print("بستن جزئی ناموفق بود")

```

### نمونه ۲: استراتژی خروج پلکانی

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"موقعیت: #{ticket}, 0.30 lots در {entry_price}")

    # خروج در 3 مرحله
    targets = [
        (entry_price + 0.0030, 0.10, "هدف 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "هدف 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "هدف 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # انتظار برای رسیدن قیمت به هدف
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - {close_volume} lots بسته شد")
                    break

            await asyncio.sleep(5)

    print("همه اهداف محقق شد، موقعیت کاملاً بسته شد")

```

### نمونه ۳: کاهش ریسک در سود

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # بستن 75% وقتی در 50 pips سود است، گذاشتن 25% برای ادامه
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # بستن 0.15 lots (75%)، نگه‌داشتن 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% بسته شد، گذاشتن 25% برای ادامه با trailing stop")

                # انتقال 0.05 lots باقی‌مانده به سر‌به‌سر
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## دام‌های رایج

**دام ۱: حجم خیلی بزرگ**
```python
# موقعیت 0.10 lots دارد
ticket = await sugar.buy_market(volume=0.10)

# خطا: نمی‌توان 0.10 یا بیشتر را بست
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**راه‌حل:** همیشه کمتر از حجم موقعیت ببندید
```python
# بستن بخشی، نه همه
await sugar.close_position_partial(ticket, volume=0.05)  # درست
await sugar.close_position_partial(ticket, volume=0.09)  # درست
```

**دام ۲: دنبال‌نکردن حجم باقی‌مانده**
```python
# باز کردن 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# بستن 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# خطا: نمی‌توان 0.06 را بست (فقط 0.05 باقی مانده)
await sugar.close_position_partial(ticket, volume=0.06)
```

**راه‌حل:** حجم باقی‌مانده را دنبال یا بررسی کنید
```python
# بررسی حجم موقعیت پیش از بستن
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"حجم باقی‌مانده: {remaining}")

        # بستن فقط آنچه باقی مانده
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**دام ۳: بستن‌های جزئی متعدد که حجم را به‌روز نمی‌کنند**
```python
# باز کردن 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# بستن مرحله‌به‌مرحله
await sugar.close_position_partial(ticket, 0.10)  # 0.20 باقی مانده
await sugar.close_position_partial(ticket, 0.10)  # 0.10 باقی مانده
await sugar.close_position_partial(ticket, 0.10)  # 0.00 باقی مانده

# خطا: موقعیت کاملاً بسته شد، تیکت برای بستن‌های جزئی بعدی نامعتبر است
await sugar.close_position_partial(ticket, 0.05)
```

**راه‌حل:** بررسی کنید موقعیت هنوز وجود دارد
```python
# پس از هر بستن جزئی، وجود موقعیت را تأیید کن
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # بررسی اینکه موقعیت هنوز وجود دارد
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("موقعیت کاملاً بسته شد")
```

---

## نکات حرفه‌ای

**نکته ۱: خروج تدریجی با درصد**
```python
# گرفتن حجم فعلی موقعیت
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # بستن 50% از موقعیت
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% بسته شد: {close_volume} lots")
```

**نکته ۲: ترکیب با تنظیم SL**
```python
# بستن جزئی و انتقال SL به سر‌به‌سر
entry_price = 1.0850

# بستن 50%
await sugar.close_position_partial(ticket, volume=0.05)

# انتقال SL به سر‌به‌سر برای باقی‌مانده
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**نکته ۳: استراتژی خروج هرمی**
```python
# خروج به‌صورت هرمی (مقادیر بزرگ‌تر اول)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # بستن نیمی
    (0.10, "33%"),  # بستن یک‌سوم باقی‌مانده
    (0.05, "17%")   # گذاشتن مقدار کوچک برای ادامه
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} بسته شد: {volume} lots")

    await asyncio.sleep(60)  # صبر بین خروج‌ها
```

---

## 📚 همچنین ببینید

- [close_position](close_position.md) - بستن کل موقعیت
- [close_all_positions](close_all_positions.md) - بستن همه موقعیت‌ها
- [modify_position_sltp](modify_position_sltp.md) - تغییر SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - باز کردن موقعیت BUY
