# ثبت سفارش SELL STOP (`sell_stop`)

> **متد Sugar:** سفارش معلق SELL STOP را برای فروش زیر قیمت فعلی (ورود در شکست) ثبت می‌کند.

**اطلاعات API:**

* **متد:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def sell_stop(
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
| `symbol` | `Optional[str]` | خیر | `None` | نماد معاملاتی (اگر مشخص نشود از پیش‌فرض استفاده می‌شود) |
| `volume` | `float` | خیر | `0.01` | حجم سفارش به lots |
| `price` | `float` | بله | `0.0` | قیمت استاپ (باید زیر BID فعلی باشد) |
| `comment` | `str` | خیر | `""` | توضیح سفارش (در ترمینال قابل مشاهده است) |
| `magic` | `int` | خیر | `0` | عدد magic برای شناسایی سفارش |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `int` | شماره تیکت سفارش (شناسه یکتا) |

**خطاها (Raises):**

- `ValueError` اگر نماد مشخص نشده و پیش‌فرضی تنظیم نشده باشد
- `RuntimeError` اگر ثبت سفارش شکست بخورد (returned_code != 10009)

---

## 🏛️ ملزومات

**چه می‌کند:**

- سفارش معلق SELL STOP ایجاد می‌کند
- وقتی قیمت BID به سطح مشخص‌شده افت کند سفارش فعال می‌شود
- هنگام فعال شدن به‌طور خودکار به موقعیت SELL تبدیل می‌شود
- سفارش تا زمان فعال شدن یا لغو، معلق باقی می‌ماند

**رفتارهای کلیدی:**

- قیمت SELL STOP باید زیر BID فعلی باشد
- برای معامله در شکست (فروش هنگام شکستن حمایت) استفاده می‌شود
- به‌محض رسیدن به قیمت استاپ در بازار اجرا می‌شود (نه در قیمت دقیق)
- برای استراتژی‌های دنبال‌کردن روند و شکست حمایت مفید است

---

## ⚡ پشت صحنه

```
MT5Sugar.sell_stop()
    ↓ OrderSendRequest را می‌سازد
MT5Service.place_order()
    ↓ فراخوانی
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_SELL_STOP می‌سازد
2. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
3. Service به Account.order_send() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. Sugar صحت returned_code == 10009 (TRADE_RETCODE_DONE) را بررسی می‌کند
6. تیکت سفارش را از result.order برمی‌گرداند
7. سفارش تا رسیدن قیمت به سطح استاپ معلق می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## زمان استفاده

**از `sell_stop()` استفاده کنید وقتی:**

- معامله در شکست‌های زیر حمایت
- دنبال کردن روند نزولی (مومنتوم فروش)
- می‌خواهید تنها در صورت تأیید جهت توسط قیمت وارد شوید
- پیاده‌سازی استراتژی‌های شکست

**استفاده نکنید وقتی:**

- به موقعیت فوری نیاز دارید (از `sell_market()` استفاده کنید)
- می‌خواهید در قیمت بالاتر بفروشید (از `sell_limit()` استفاده کنید)
- قیمت ممکن است پیش از رسیدن به استاپ برگردد
- در بازار رنج (شکست‌های کاذب)

---

## 🔗 نمونه‌ها

### مثال ۱: ورود پایه در شکست

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID فعلی: 1.0850
    # حمایت در 1.0830
    # ثبت SELL STOP زیر حمایت
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"سفارش SELL STOP ثبت شد: #{ticket}")

# خروجی:
# سفارش SELL STOP ثبت شد: #123456794
```

### مثال ۲: چند سطح حمایت

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # قیمت فعلی: 1.0850
    # سطوح کلیدی حمایت
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # ثبت SELL STOP کمی زیر هر حمایت
        stop_price = support - 0.0005  # 5 pips زیر

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP در {stop_price}: #{ticket}")

    print(f"مجموع سفارش‌های شکست: {len(tickets)}")
```

### مثال ۳: دنبال کردن روند با SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت کف فعلی
    bid = await sugar.get_bid()

    # ثبت SELL STOP با فاصله 20 pips زیر قیمت فعلی
    # (تنها در صورت ادامه روند نزولی وارد می‌شود)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips زیر

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP در {stop_price} (روند نزولی را تأیید می‌کند)")
    print(f"سفارش: #{ticket}")
```

---

## اشتباهات رایج

**اشتباه ۱: قیمت بالاتر از BID فعلی**
```python
# خطا: SELL STOP باید زیر قیمت فعلی باشد
# BID فعلی: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # بالاتر از قیمت فعلی
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**راه‌حل:** مطمئن شوید قیمت استاپ زیر BID فعلی است
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (زیر قیمت فعلی)
ticket = await sugar.sell_stop(price=stop_price)
```

**اشتباه ۲: اشتباه گرفتن SELL STOP با SELL LIMIT**
```python
# SELL LIMIT: فروش بالاتر از قیمت فعلی (قیمت بهتر)
# SELL STOP: فروش زیر قیمت فعلی (شکست)

# قیمت فعلی: 1.0850

# LIMIT: فروش اگر قیمت به 1.0870 صعود کند
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: فروش اگر قیمت به 1.0830 افت کند
sell_stop = await sugar.sell_stop(price=1.0830)
```

**اشتباه ۳: شکست‌های کاذب**
```python
# قیمت سطح استاپ را لمس می‌کند و سپس برمی‌گردد
# سفارش در 1.0830 فعال می‌شود، سپس قیمت به 1.0850 صعود می‌کند
# نتیجه: زیان فوری

# سفارش استاپ در 1.0830 ثبت شد
ticket = await sugar.sell_stop(price=1.0830)
# قیمت تا 1.0829 جهش می‌کند (سفارش را فعال می‌کند)
# قیمت دوباره به 1.0850 صعود می‌کند (زیان)
```

**راه‌حل:** استاپ را فراتر از سطح مهم همراه با حاشیه (buffer) قرار دهید
```python
# افزودن حاشیه فراتر از حمایت
support = 1.0830
buffer = 0.0005  # 5 pips حاشیه

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## نکات حرفه‌ای

**نکته ۱: استفاده با کف روزانه**
```python
# استراتژی شکست: فروش زیر کف دیروز
yesterday_low = 1.0835

# ثبت SELL STOP با فاصله 5 pips زیر
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**نکته ۲: ترکیب با چند تایم‌فریم**
```python
# ثبت SELL STOP زیر حمایت در چند تایم‌فریم
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# استفاده از قوی‌ترین (پایین‌ترین) حمایت
main_support = min(h4_support, h1_support, m15_support)

# ثبت زیر قوی‌ترین حمایت
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 همچنین ببینید

- [buy_stop](buy_stop.md) - ثبت سفارش معلق BUY STOP
- [sell_limit](sell_limit.md) - ثبت سفارش معلق SELL LIMIT
- [sell_market](sell_market.md) - باز کردن فوری موقعیت SELL

