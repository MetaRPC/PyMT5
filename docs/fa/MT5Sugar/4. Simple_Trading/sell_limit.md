# قرار دادن سفارش SELL LIMIT (`sell_limit`)

> **متد Sugar:** سفارش معلق SELL LIMIT را برای فروش بالای قیمت جاری قرار می‌دهد.

**اطلاعات API:**

* **متد:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def sell_limit(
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
| `price` | `float` | بله | `0.0` | قیمت limit (باید بالای BID جاری باشد) |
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

- سفارش معلق SELL LIMIT می‌سازد
- سفارش هنگام افزایش قیمت BID به سطح مشخص‌شده فعال می‌شود
- هنگام فعال‌شدن به‌طور خودکار به موقعیت SELL تبدیل می‌شود
- سفارش تا زمان فعال‌شدن یا لغو شدن معلق می‌ماند

**رفتارهای کلیدی:**

- قیمت SELL LIMIT باید بالای BID جاری باشد
- سفارش فقط در قیمت مشخص‌شده یا بهتر اجرا می‌شود
- برای فروش در قیمت بالاتر استفاده می‌شود (فروش در صعود)
- از لغزش استفاده نمی‌کند (سفارش limit در قیمت دقیق پر می‌شود)

---

## ⚡ پشت پرده

```
MT5Sugar.sell_limit()
    ↓ OrderSendRequest را می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_SELL_LIMIT می‌سازد
2. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
3. Service آن را به Account.order_send() ارجاع می‌دهد
4. Account درخواست gRPC را به ترمینال می‌فرستد
5. Sugar اعتبارسنجی می‌کند که returned_code == 10009 (TRADE_RETCODE_DONE)
6. تیکت سفارش را از result.order بازمی‌گرداند
7. سفارش تا رسیدن قیمت در ترمینال معلق می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `sell_limit()` استفاده کنید وقتی:**

- می‌خواهید در قیمت بالاتر فروش کنید (منتظر صعود بمانید)
- پیش از رسیدن قیمت به سطح، ورود را برنامه‌ریزی می‌کنید
- انتظار دارید قیمت صعود کند سپس افت کند (فروش در سقف)
- استراتژی فروش در صعود را پیاده‌سازی می‌کنید

**استفاده نکنید وقتی:**

- به موقعیت فوری نیاز دارید (از `sell_market()` استفاده کنید)
- می‌خواهید زیر قیمت جاری فروش کنید (از `sell_stop()` استفاده کنید)
- قیمت ممکن است هرگز به سطح limit نرسد (سفارش بازار را در نظر بگیرید)

---

## 🔗 نمونه‌ها

### نمونه ۱: سفارش Sell Limit پایه

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID جاری: 1.0850
    # قرار دادن SELL LIMIT در 1.0860 (بالای قیمت جاری)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"سفارش SELL LIMIT ثبت شد: #{ticket}")

# خروجی:
# سفارش SELL LIMIT ثبت شد: #123456792
```

### نمونه ۲: اهداف Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ابتدا موقعیت BUY باز کنید
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"موقعیت BUY: #{buy_ticket}")

    # تنظیم سفارش‌های SELL LIMIT به‌عنوان اهداف سود
    # قیمت جاری: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"هدف سود #{ticket} در {price}")
```

### نمونه ۳: فروش در سطح مقاومت

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # سطح مقاومت شناخته‌شده
    resistance = 1.0900

    # قیمت جاری
    bid = await sugar.get_bid()

    # فقط در صورت بودن زیر مقاومت سفارش را قرار دهید
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT در مقاومت {resistance}: #{ticket}")

        # فاصله تا مقاومت
        pips_away = (resistance - bid) / 0.0001
        print(f"مقاومت {pips_away:.1f} pips فاصله دارد")
    else:
        print("در حال حاضر بالای سطح مقاومت است")
```

---

## دام‌های رایج

**دام ۱: قیمت زیر BID جاری**
```python
# خطا: SELL LIMIT باید بالای قیمت جاری باشد
# BID جاری: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # زیر قیمت جاری
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: قیمت نامعتبر برای SELL LIMIT"
```

**راه‌حل:** اطمینان حاصل کنید که قیمت limit بالای BID جاری است
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (بالای قیمت جاری)
ticket = await sugar.sell_limit(price=limit_price)
```

**دام ۲: اشتباه گرفتن با بستن BUY**
```python
# اشتباه: تصور اینکه SELL LIMIT یک موقعیت BUY را می‌بندد
buy_ticket = await sugar.buy_market()

# این موقعیت BUY را نمی‌بندد
# بلکه یک سفارش معلق SELL LIMIT جدید می‌سازد
sell_ticket = await sugar.sell_limit(price=1.0870)

# برای بستن موقعیت BUY از این استفاده کنید:
await sugar.close_position(buy_ticket)
```

**دام ۳: خیلی دور از قیمت جاری**
```python
# اگر قیمت خیلی دور باشد سفارش ممکن است هرگز پر نشود
bid = await sugar.get_bid()  # 1.0850

# قرار دادن 500 pips بالاتر (ممکن است هرگز نرسد)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# سفارش به‌طور نامحدود معلق می‌ماند
```

**راه‌حل:** از اهداف قیمتی واقع‌بینانه استفاده کنید
```python
bid = await sugar.get_bid()

# هدف منطقی: 20-50 pips بالاتر
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## نکات حرفه‌ای

**نکته ۱: استراتژی فروش گرید**
```python
# قرار دادن چند سفارش SELL LIMIT بالای قیمت جاری
bid = await sugar.get_bid()

# ایجاد گرید هر 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"سطح گرید {i}: {price}")
```

**نکته ۲: ترکیب با حمایت/مقاومت**
```python
# تحلیل تکنیکال: قرار دادن سفارش در مقاومت
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# قرار دادن SELL LIMIT در نزدیک‌ترین مقاومت بالاتر
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"سفارش در مقاومت ثبت شد: {level}")
        break
```

---

## 📚 همچنین ببینید

- [buy_limit](buy_limit.md) - قرار دادن سفارش معلق BUY LIMIT
- [sell_stop](sell_stop.md) - قرار دادن سفارش معلق SELL STOP
- [sell_market](sell_market.md) - باز کردن فوری موقعیت SELL
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT با SL/TP
