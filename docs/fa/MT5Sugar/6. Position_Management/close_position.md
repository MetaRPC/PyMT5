# بستن کامل موقعیت (`close_position`)

> **متد Sugar:** موقعیت باز را بر اساس شماره تیکت در یک فراخوانی می‌بندد.

**اطلاعات API:**

* **متد:** `sugar.close_position(ticket: int)`
* **مقدار بازگشتی:** `True` در صورت بسته‌شدن موفق، در غیر این صورت `False`
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | بله | - | شماره تیکت موقعیت برای بستن |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `bool` | `True` اگر موقعیت بسته شود (return_code == 10009)، در غیر این صورت `False` |

---

## 🏛️ اصول

**چه کاری انجام می‌دهد:**

- کل موقعیت را بر اساس شماره تیکت می‌بندد
- به‌صورت خودکار سفارش بازار معکوس ایجاد می‌کند (BUY→SELL, SELL→BUY)
- وضعیت موفقیت بولی بازمی‌گرداند
- return code را از ترمینال اعتبارسنجی می‌کند

**رفتارهای کلیدی:**

- موقعیت‌های BUY با SELL در قیمت BID بسته می‌شوند
- موقعیت‌های SELL با BUY در قیمت ASK بسته می‌شوند
- اگر بستن ناموفق باشد False بازمی‌گرداند (بدون exception)
- موقعیت در صورت موفقیت از ترمینال حذف می‌شود

---

## ⚡ پشت پرده

```
MT5Sugar.close_position()
    ↓ OrderCloseRequest را می‌سازد
MT5Service.close_order()
    ↓ فراخوانی
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar یک OrderCloseRequest با تیکت ایجاد می‌کند
2. Sugar متد Service.close_order() را فراخوانی می‌کند
3. Service آن را به Account.order_close() ارسال می‌کند
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. ترمینال سفارش بازار معکوس را برای بستن موقعیت ایجاد می‌کند
6. Sugar بررسی می‌کند return_code == 10009 (TRADE_RETCODE_DONE)
7. در صورت موفقیت True، در صورت شکست False بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## چه زمانی استفاده شود

**از `close_position()` استفاده کنید وقتی:**

- نیاز به خروج کامل از موقعیت دارید
- گرفتن سود یا قطع ضرر به‌صورت دستی
- بستن اضطراری موقعیت
- پاک‌سازی پایان جلسه معاملاتی

**استفاده نکنید وقتی:**

- می‌خواهید بستن جزئی انجام دهید (از `close_position_partial()` استفاده کنید)
- می‌خواهید همه موقعیت‌ها را ببندید (از `close_all_positions()` استفاده کنید)
- موقعیت از قبل بسته شده است

---

## 🔗 نمونه‌ها

### نمونه ۱: بستن پایه موقعیت

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"موقعیت باز شد: #{ticket}")

    # بستن موقعیت
    success = await sugar.close_position(ticket)

    if success:
        print(f"موقعیت #{ticket} با موفقیت بسته شد")
    else:
        print(f"بستن موقعیت #{ticket} ناموفق بود")
```

### نمونه ۲: بستن با بررسی سود

```python
async def close_with_profit_check():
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

    # نظارت بر سود
    while True:
        profit = await sugar.get_floating_profit()
        print(f"سود فعلی: ${profit:.2f}")

        # بستن اگر سود >= $50 یا زیان >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"موقعیت در ${profit:.2f} بسته شد")
                break
            else:
                print("بستن ناموفق بود، تلاش مجدد...")

        await asyncio.sleep(5)
```

### نمونه ۳: بستن چند موقعیت

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن چند موقعیت
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"موقعیت {i+1}: #{ticket}")

    # بستن هر موقعیت
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"بسته شد #{ticket}")
        else:
            print(f"ناموفق #{ticket}")
```

---

## دام‌های رایج

**دام ۱: بررسی‌نکردن مقدار بازگشتی**
```python
# بد: فرض اینکه بستن همیشه موفق است
await sugar.close_position(ticket)
# اگر بستن ناموفق باشد ممکن است موقعیت همچنان باز باشد!
```

**راه‌حل:** همیشه مقدار بازگشتی را بررسی کنید
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"بستن موقعیت {ticket} ناموفق بود")
    # مدیریت شکست (تلاش مجدد، هشدار و غیره)
```

**دام ۲: تلاش برای بستن موقعیتی که از قبل بسته شده**
```python
# بستن موقعیت
await sugar.close_position(ticket)

# خطا: تلاش برای بستن دوباره
await sugar.close_position(ticket)  # False بازمی‌گرداند
```

**راه‌حل:** موقعیت‌های بسته‌شده را دنبال کنید
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# بعداً: پیش از بستن بررسی کن
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**دام ۳: نادیده‌گرفتن شرایط بازار**
```python
# بازار در آخر هفته بسته است
success = await sugar.close_position(ticket)  # False بازمی‌گرداند
```

**راه‌حل:** ساعات بازار را بررسی کنید یا به‌خوبی مدیریت کنید
```python
success = await sugar.close_position(ticket)

if not success:
    # می‌تواند بسته‌بودن بازار، مشکل اتصال و غیره باشد
    print("بستن ناموفق بود - وضعیت بازار را بررسی کنید")
```

---

## نکات حرفه‌ای

**نکته ۱: استفاده با try-except برای استحکام**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("موقعیت بسته شد")
    else:
        print("بستن مقدار False بازگرداند")

except Exception as e:
    print(f"Exception در حین بستن: {e}")
```

**نکته ۲: ترکیب با بررسی سود موقعیت**
```python
# گرفتن سود نهایی پیش از بستن
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"بسته شد با سود: ${profit:.2f}")
```

**نکته ۳: بستن موقعیت‌ها بر اساس magic number**
```python
# گرفتن همه موقعیت‌ها
positions_data = await sugar._service.get_opened_orders()

# بستن فقط موقعیت‌ها با magic خاص
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic {magic_to_close} بسته شد: #{pos.ticket}")
```

---

## 📚 همچنین ببینید

- [close_all_positions](close_all_positions.md) - بستن همه موقعیت‌های باز
- [close_position_partial](close_position_partial.md) - بستن جزئی موقعیت
- [buy_market](../4.%20Simple_Trading/buy_market.md) - باز کردن موقعیت BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - باز کردن موقعیت SELL
