# قرار دادن سفارش BUY STOP (`buy_stop`)

> **متد Sugar:** سفارش معلق BUY STOP را برای خرید بالای قیمت جاری (ورود شکست) قرار می‌دهد.

**اطلاعات API:**

* **متد:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def buy_stop(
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
| `price` | `float` | بله | `0.0` | قیمت stop (باید بالای ASK جاری باشد) |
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

- سفارش معلق BUY STOP می‌سازد
- سفارش هنگام افزایش قیمت ASK به سطح مشخص‌شده فعال می‌شود
- هنگام فعال‌شدن به‌طور خودکار به موقعیت BUY تبدیل می‌شود
- سفارش تا زمان فعال‌شدن یا لغو شدن معلق می‌ماند

**رفتارهای کلیدی:**

- قیمت BUY STOP باید بالای ASK جاری باشد
- برای معاملات شکست استفاده می‌شود (خرید هنگام شکست مقاومت توسط قیمت)
- پس از رسیدن قیمت stop در بازار اجرا می‌شود (نه در قیمت دقیق)
- برای استراتژی‌های دنبال‌کردن روند مفید است

---

## ⚡ پشت پرده

```
MT5Sugar.buy_stop()
    ↓ OrderSendRequest را می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_BUY_STOP می‌سازد
2. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
3. Service آن را به Account.order_send() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. Sugar اعتبارسنجی می‌کند که returned_code == 10009 (TRADE_RETCODE_DONE)
6. تیکت سفارش را از result.order بازمی‌گرداند
7. سفارش تا رسیدن قیمت به سطح stop معلق می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `buy_stop()` استفاده کنید وقتی:**

- شکست‌های بالای مقاومت را معامله می‌کنید
- روند صعودی را دنبال می‌کنید (خرید در مومنتوم)
- می‌خواهید فقط در صورت تأیید جهت توسط قیمت وارد شوید
- استراتژی‌های شکست را پیاده‌سازی می‌کنید

**استفاده نکنید وقتی:**

- به موقعیت فوری نیاز دارید (از `buy_market()` استفاده کنید)
- می‌خواهید در قیمت پایین‌تر خرید کنید (از `buy_limit()` استفاده کنید)
- قیمت ممکن است پیش از رسیدن به stop برگردد
- در بازار رنج (شکست‌های کاذب)

---

## 🔗 نمونه‌ها

### نمونه ۱: ورود شکست پایه

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK جاری: 1.0850
    # مقاومت در 1.0870
    # قرار دادن BUY STOP بالای مقاومت
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"سفارش BUY STOP ثبت شد: #{ticket}")

# خروجی:
# سفارش BUY STOP ثبت شد: #123456793
```

### نمونه ۲: چند سطح شکست

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # قیمت جاری: 1.0850
    # سطوح مقاومت کلیدی
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # قرار دادن BUY STOP کمی بالای هر مقاومت
        stop_price = resistance + 0.0005  # 5 pips بالاتر

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP در {stop_price}: #{ticket}")

    print(f"مجموع سفارش‌های شکست: {len(tickets)}")
```

### نمونه ۳: دنبال‌کردن روند با BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت سقف جاری
    ask = await sugar.get_ask()

    # قرار دادن BUY STOP در 20 pips بالای قیمت جاری
    # (فقط در صورت ادامه روند صعودی وارد می‌شود)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips بالاتر

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP در {stop_price} (تأیید روند صعودی)")
    print(f"سفارش: #{ticket}")
```

---

## دام‌های رایج

**دام ۱: قیمت زیر ASK جاری**
```python
# خطا: BUY STOP باید بالای قیمت جاری باشد
# ASK جاری: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # زیر قیمت جاری
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: قیمت نامعتبر برای BUY STOP"
```

**راه‌حل:** اطمینان حاصل کنید که قیمت stop بالای ASK جاری است
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (بالای قیمت جاری)
ticket = await sugar.buy_stop(price=stop_price)
```

**دام ۲: اشتباه گرفتن BUY STOP با BUY LIMIT**
```python
# BUY LIMIT: خرید زیر قیمت جاری (قیمت بهتر)
# BUY STOP: خرید بالای قیمت جاری (شکست)

# قیمت جاری: 1.0850

# LIMIT: خرید اگر قیمت به 1.0840 افت کند
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: خرید اگر قیمت به 1.0870 افزایش یابد
buy_stop = await sugar.buy_stop(price=1.0870)
```

**دام ۳: شکست‌های کاذب**
```python
# قیمت به سطح stop می‌رسد سپس برمی‌گردد
# سفارش در 1.0870 فعال می‌شود، سپس قیمت به 1.0850 افت می‌کند
# نتیجه: زیان فوری

# سفارش stop در 1.0870 قرار داده شده
ticket = await sugar.buy_stop(price=1.0870)
# قیمت به 1.0871 جهش می‌کند (سفارش را فعال می‌کند)
# قیمت به 1.0850 بازمی‌گردد (زیان)
```

**راه‌حل:** stop را با یک حاشیه فراتر از سطح مهم قرار دهید
```python
# افزودن حاشیه فراتر از مقاومت
resistance = 1.0870
buffer = 0.0005  # 5 pips حاشیه

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## نکات حرفه‌ای

**نکته ۱: ترکیب با Stop Loss**
```python
# قرار دادن BUY STOP با برنامه SL فوری
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips زیر ورود

# قرار دادن سفارش
ticket = await sugar.buy_stop(price=stop_price)

# پس از پر شدن سفارش (تبدیل به موقعیت)، SL اضافه کنید
# پس از باز شدن موقعیت پایش و تغییر دهید
```

**نکته ۲: استفاده با سقف روزانه**
```python
# استراتژی شکست: خرید بالای سقف دیروز
yesterday_high = 1.0865

# قرار دادن BUY STOP در 5 pips بالاتر
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 همچنین ببینید

- [sell_stop](sell_stop.md) - قرار دادن سفارش معلق SELL STOP
- [buy_limit](buy_limit.md) - قرار دادن سفارش معلق BUY LIMIT
- [buy_market](buy_market.md) - باز کردن فوری موقعیت BUY
