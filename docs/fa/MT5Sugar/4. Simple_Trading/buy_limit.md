# قرار دادن سفارش BUY LIMIT (`buy_limit`)

> **متد Sugar:** سفارش معلق BUY LIMIT را برای خرید در زیر قیمت جاری قرار می‌دهد.

**اطلاعات API:**

* **متد:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | نماد معاملاتی (در صورت مشخص‌نشدن از پیش‌فرض استفاده می‌شود) |
| `volume` | `float` | خیر | `0.01` | حجم سفارش بر حسب lots |
| `price` | `float` | بله | `0.0` | قیمت limit (باید زیر ASK جاری باشد) |
| `comment` | `str` | خیر | `""` | کامنت سفارش (در ترمینال قابل مشاهده) |
| `magic` | `int` | خیر | `0` | عدد magic برای شناسایی سفارش |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `int` | شماره تیکت سفارش (شناسه یکتا) |

**استثناها:**

- `ValueError` اگر نماد مشخص نشده باشد و هیچ پیش‌فرضی تنظیم نشده باشد
- `RuntimeError` اگر قرار دادن سفارش شکست بخورد (returned_code != 10009)

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- سفارش معلق BUY LIMIT می‌سازد
- سفارش هنگام افت قیمت ASK به سطح مشخص‌شده فعال می‌شود
- هنگام فعال‌شدن به‌طور خودکار به موقعیت BUY تبدیل می‌شود
- سفارش تا زمان فعال‌شدن یا لغو شدن معلق می‌ماند

**رفتارهای کلیدی:**

- قیمت BUY LIMIT باید زیر ASK جاری باشد
- سفارش فقط در قیمت مشخص‌شده یا بهتر اجرا می‌شود
- برای خرید در قیمت پایین‌تر استفاده می‌شود (خرید در افت)
- از لغزش استفاده نمی‌کند (سفارش limit در قیمت دقیق پر می‌شود)

---

## ⚡ پشت پرده

```
MT5Sugar.buy_limit()
    ↓ OrderSendRequest را می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_BUY_LIMIT می‌سازد
2. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
3. Service آن را به Account.order_send() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. Sugar اعتبارسنجی می‌کند که returned_code == 10009 (TRADE_RETCODE_DONE)
6. تیکت سفارش را از result.order بازمی‌گرداند
7. سفارش تا رسیدن قیمت در ترمینال معلق می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `buy_limit()` استفاده کنید وقتی:**

- می‌خواهید در قیمت پایین‌تر خرید کنید (منتظر اصلاح قیمت بمانید)
- پیش از رسیدن قیمت به سطح، ورود را برنامه‌ریزی می‌کنید
- از پرداخت spread در اجرای فوری اجتناب می‌کنید
- استراتژی خرید در افت را پیاده‌سازی می‌کنید

**استفاده نکنید وقتی:**

- به موقعیت فوری نیاز دارید (از `buy_market()` استفاده کنید)
- می‌خواهید بالای قیمت جاری خرید کنید (از `buy_stop()` استفاده کنید)
- قیمت ممکن است هرگز به سطح limit نرسد (سفارش بازار را در نظر بگیرید)

---

## 🔗 نمونه‌ها

### نمونه ۱: سفارش Buy Limit پایه

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK جاری: 1.0850
    # قرار دادن BUY LIMIT در 1.0840 (زیر قیمت جاری)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"سفارش BUY LIMIT ثبت شد: #{ticket}")

# خروجی:
# سفارش BUY LIMIT ثبت شد: #123456791
```

### نمونه ۲: چند سفارش limit (معاملات گرید)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # قیمت جاری: 1.0850
    # قرار دادن سفارش‌های BUY LIMIT در چند سطح
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"سفارش #{ticket} در {price}")

    print(f"مجموع سفارش‌های ثبت‌شده: {len(tickets)}")
```

### نمونه ۳: سفارش limit شرطی

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت قیمت جاری
    ask = await sugar.get_ask()

    # قرار دادن limit در 20 pips زیر قیمت جاری
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips زیر

    # اطمینان از منطقی بودن قیمت
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT تنظیم شد در {limit_price}")
    else:
        print("قیمت limit محاسبه‌شده نامعتبر است")
```

---

## دام‌های رایج

**دام ۱: قیمت بالای ASK جاری**
```python
# خطا: BUY LIMIT باید زیر قیمت جاری باشد
# ASK جاری: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # بالای قیمت جاری
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: قیمت نامعتبر برای BUY LIMIT"
```

**راه‌حل:** اطمینان حاصل کنید که قیمت limit زیر ASK جاری است
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (زیر قیمت جاری)
ticket = await sugar.buy_limit(price=limit_price)
```

**دام ۲: فرمت نادرست قیمت**
```python
# خطا: استفاده از pips به جای قیمت
ticket = await sugar.buy_limit(price=20)  # اشتباه: 20 یک قیمت نیست
```

**راه‌حل:** از قیمت واقعی استفاده کنید، نه pips
```python
# ابتدا قیمت جاری را بگیرید
ask = await sugar.get_ask()  # 1.0850

# محاسبه قیمت هدف
target = ask - 0.0020  # 20 pips زیر برای EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## نکات حرفه‌ای

**نکته ۱: برای دقت قیمت از digits نماد استفاده کنید**
```python
# اطمینان از اینکه قیمت تعداد اعشار درستی دارد
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# گرد کردن قیمت limit به digits نماد
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**نکته ۲: سفارش‌های معلق را پایش کنید**
```python
# قرار دادن سفارش limit
ticket = await sugar.buy_limit(price=1.0840)

# بررسی اینکه سفارش هنوز معلق است یا پر شده
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"سفارش {ticket} هنوز معلق است")
        break
else:
    print(f"سفارش {ticket} پر شد (به موقعیت تبدیل شد)")
```

**نکته ۳: ترکیب با Stop Loss**
```python
# قرار دادن سفارش limit، سپس تغییر با SL پس از پر شدن
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# منتظر بمانید تا سفارش پر شود (به موقعیت تبدیل شود)
# سپس stop loss اضافه کنید
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("سفارش هنوز پر نشده است")
```

---

## 📚 همچنین ببینید

- [sell_limit](sell_limit.md) - قرار دادن سفارش معلق SELL LIMIT
- [buy_stop](buy_stop.md) - قرار دادن سفارش معلق BUY STOP
- [buy_market](buy_market.md) - باز کردن فوری موقعیت BUY
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT با SL/TP
