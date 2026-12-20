# باز کردن موقعیت BUY در بازار (`buy_market`)

> **متد Sugar:** موقعیت BUY را با یک فراخوانی در قیمت جاری بازار باز می‌کند.

**اطلاعات API:**

* **متد:** `sugar.buy_market(symbol, volume, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت موقعیت (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | نماد معاملاتی (در صورت مشخص‌نشدن از پیش‌فرض استفاده می‌شود) |
| `volume` | `float` | خیر | `0.01` | حجم موقعیت بر حسب lots |
| `comment` | `str` | خیر | `""` | کامنت سفارش (در ترمینال قابل مشاهده) |
| `magic` | `int` | خیر | `0` | عدد magic برای شناسایی سفارش |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `int` | شماره تیکت موقعیت (شناسه یکتا) |

**استثناها:**

- `ValueError` اگر نماد مشخص نشده باشد و هیچ پیش‌فرضی تنظیم نشده باشد
- `RuntimeError` اگر اجرای سفارش شکست بخورد (returned_code != 10009)

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- قیمت جاری ASK را از ترمینال دریافت می‌کند
- درخواست سفارش بازار BUY می‌سازد
- سفارش را با تحمل لغزش ۱۰ points اجرا می‌کند
- در صورت موفقیت شماره تیکت را بازمی‌گرداند

**رفتارهای کلیدی:**

- BUY = سود هنگام افزایش قیمت
- از قیمت ASK (قیمت بالاتر) استفاده می‌کند
- لغزش پیش‌فرض: ۱۰ points
- اگر سفارش شکست بخورد استثنا پرتاب می‌کند
- موقعیت بلافاصله در بازار باز می‌شود

---

## ⚡ پشت پرده

```
MT5Sugar.buy_market()
    ↓ قیمت را دریافت می‌کند
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest را می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar تیک جاری را از طریق لایه Service دریافت می‌کند
2. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_BUY می‌سازد
3. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
4. Service آن را به Account.order_send() ارجاع می‌دهد
5. Account درخواست gRPC را به ترمینال می‌فرستد
6. Sugar اعتبارسنجی می‌کند که returned_code == 10009 (TRADE_RETCODE_DONE)
7. شماره تیکت را از result.order بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `buy_market()` استفاده کنید وقتی:**

- انتظار دارید قیمت بالا برود
- به اجرای فوری موقعیت نیاز دارید
- به Stop Loss یا Take Profit نیاز ندارید (ورود ساده)
- استراتژی‌های معاملاتی پایه می‌سازید

**استفاده نکنید وقتی:**

- در ورود به SL/TP نیاز دارید (از `buy_market_with_sltp()` استفاده کنید)
- می‌خواهید در قیمت مشخصی وارد شوید (از `buy_limit()` یا `buy_stop()` استفاده کنید)
- بازار بسته یا کم‌نقدینگی است
- قیمت خیلی سریع حرکت می‌کند (سفارش‌های معلق را در نظر بگیرید)

---

## 🔗 نمونه‌ها

### نمونه ۱: موقعیت BUY پایه

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت BUY با حجم پیش‌فرض (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"موقعیت باز شد: #{ticket}")

# خروجی:
# موقعیت باز شد: #123456789
```

### نمونه ۲: BUY با پارامترهای دلخواه

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت BUY با حجم 0.1 lot روی GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: تیکت #{ticket}")
```

### نمونه ۳: مدیریت خطا

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"موفقیت! تیکت: {ticket}")

        # دریافت موجودی جاری پس از معامله
        balance = await sugar.get_balance()
        print(f"موجودی جدید: ${balance}")

    except RuntimeError as e:
        print(f"سفارش ناموفق شد: {e}")
        # مدیریت شکست (مثلاً مارجین ناکافی، بازار بسته)
```

---

## دام‌های رایج

**دام ۱: نماد مشخص نشده است**
```python
# خطا: هیچ نماد پیش‌فرضی تنظیم نشده است
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError پرتاب می‌کند
```

**راه‌حل:** همیشه پیش‌فرض را تنظیم کنید یا نماد را صریحاً پاس دهید
```python
# گزینه ۱: تنظیم پیش‌فرض
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# گزینه ۲: پاس دادن صریح
ticket = await sugar.buy_market(symbol="EURUSD")
```

**دام ۲: مارجین ناکافی**
```python
# خطا: تلاش برای باز کردن موقعیتی بزرگ‌تر از آنچه مارجین حساب اجازه می‌دهد
try:
    ticket = await sugar.buy_market(volume=10.0)  # بیش از حد بزرگ
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**راه‌حل:** پیش از معامله مارجین آزاد را بررسی کنید
```python
free_margin = await sugar.get_free_margin()
# محاسبه حجم امن بر اساس مارجین آزاد
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**دام ۳: بازار بسته است**
```python
# خطا: تلاش برای معامله در آخر هفته یا تعطیلات
try:
    ticket = await sugar.buy_market()  # بازار بسته است
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**راه‌حل:** ساعات بازار را بررسی کنید یا به‌درستی مدیریت کنید
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("بازار بسته است، بعداً دوباره تلاش می‌شود")
    else:
        raise
```

---

## نکات حرفه‌ای

**نکته ۱: تیکت را برای عملیات بعدی ذخیره کنید**
```python
# باز کردن موقعیت و ذخیره تیکت
ticket = await sugar.buy_market(volume=0.1)

# بعداً: بستن همین موقعیت خاص
await sugar.close_position(ticket)
```

**نکته ۲: از اعداد magic برای گروه‌بندی معاملات استفاده کنید**
```python
# معاملات استراتژی ۱ از magic برابر 1000 استفاده می‌کنند
ticket1 = await sugar.buy_market(magic=1000)

# معاملات استراتژی ۲ از magic برابر 2000 استفاده می‌کنند
ticket2 = await sugar.buy_market(magic=2000)

# فقط معاملات استراتژی ۱ را با فیلتر کردن عدد magic ببندید
```

**نکته ۳: پیش از باز کردن قیمت را بررسی کنید**
```python
# اعتبارسنجی اینکه قیمت ورود منطقی است
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# فقط در صورت منطقی بودن spread معامله کنید
if spread < 0.0005:  # 5 pips برای EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread خیلی زیاد است: {spread}")
```

---

## 📚 همچنین ببینید

- [sell_market](sell_market.md) - باز کردن موقعیت SELL در بازار
- [buy_limit](buy_limit.md) - قرار دادن سفارش معلق BUY LIMIT
- [buy_stop](buy_stop.md) - قرار دادن سفارش معلق BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - باز کردن BUY با SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - بستن موقعیت با تیکت
