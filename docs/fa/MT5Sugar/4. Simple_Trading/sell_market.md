# باز کردن موقعیت SELL در بازار (`sell_market`)

> **متد Sugar:** موقعیت SELL را با یک فراخوانی در قیمت جاری بازار باز می‌کند.

**اطلاعات API:**

* **متد:** `sugar.sell_market(symbol, volume, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت موقعیت (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def sell_market(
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

- قیمت جاری BID را از ترمینال دریافت می‌کند
- درخواست سفارش بازار SELL می‌سازد
- سفارش را با تحمل لغزش ۱۰ points اجرا می‌کند
- در صورت موفقیت شماره تیکت را بازمی‌گرداند

**رفتارهای کلیدی:**

- SELL = سود هنگام کاهش قیمت
- از قیمت BID (قیمت پایین‌تر) استفاده می‌کند
- لغزش پیش‌فرض: ۱۰ points
- اگر سفارش شکست بخورد استثنا پرتاب می‌کند
- موقعیت بلافاصله در بازار باز می‌شود

---

## ⚡ پشت پرده

```
MT5Sugar.sell_market()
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
2. Sugar یک OrderSendRequest با TMT5_ORDER_TYPE_SELL می‌سازد
3. Sugar متد Service.place_order() را با درخواست فراخوانی می‌کند
4. Service آن را به Account.order_send() ارجاع می‌دهد
5. Account درخواست gRPC را به ترمینال می‌فرستد
6. Sugar اعتبارسنجی می‌کند که returned_code == 10009 (TRADE_RETCODE_DONE)
7. شماره تیکت را از result.order بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `sell_market()` استفاده کنید وقتی:**

- انتظار دارید قیمت پایین برود
- به اجرای فوری موقعیت نیاز دارید
- به Stop Loss یا Take Profit نیاز ندارید (ورود ساده)
- استراتژی‌های معاملاتی پایه می‌سازید

**استفاده نکنید وقتی:**

- در ورود به SL/TP نیاز دارید (از `sell_market_with_sltp()` استفاده کنید)
- می‌خواهید در قیمت مشخصی وارد شوید (از `sell_limit()` یا `sell_stop()` استفاده کنید)
- بازار بسته یا کم‌نقدینگی است
- قیمت خیلی سریع حرکت می‌کند (سفارش‌های معلق را در نظر بگیرید)

---

## 🔗 نمونه‌ها

### نمونه ۱: موقعیت SELL پایه

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت SELL با حجم پیش‌فرض (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"موقعیت باز شد: #{ticket}")

# خروجی:
# موقعیت باز شد: #123456790
```

### نمونه ۲: SELL با پارامترهای دلخواه

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن موقعیت SELL با حجم 0.1 lot روی GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: تیکت #{ticket}")
```

### نمونه ۳: استراتژی پوشش ریسک (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # باز کردن موقعیت‌های متضاد برای پوشش ریسک
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"پوشش باز شد: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # پایش و بستن سمت سودده در ادامه
        balance = await sugar.get_balance()
        print(f"موجودی: ${balance}")

    except RuntimeError as e:
        print(f"پوشش ریسک ناموفق شد: {e}")
```

---

## دام‌های رایج

**دام ۱: اشتباه گرفتن BUY و SELL**
```python
# اشتباه: تصور اینکه SELL یعنی «فروش برای بستن» یک موقعیت
# SELL یک موقعیت جدید باز می‌کند که از افت قیمت سود می‌برد
ticket = await sugar.sell_market()  # موقعیت SELL جدید باز می‌کند

# برای بستن موقعیت، به جای آن از close_position() استفاده کنید
await sugar.close_position(ticket)
```

**راه‌حل:** به یاد داشته باشید SELL = باز کردن موقعیت short
```python
# باز کردن موقعیت short (SELL)
sell_ticket = await sugar.sell_market()  # سود اگر قیمت افت کند

# بستن آن موقعیت
await sugar.close_position(sell_ticket)
```

**دام ۲: تصور ذهنی ASK به جای BID**
```python
# SELL از قیمت BID (پایین‌تر) استفاده می‌کند
# اگر قیمت‌های جاری: BID=1.08430, ASK=1.08445
# SELL در 1.08430 (BID) باز می‌شود
# سود اگر قیمت زیر 1.08430 افت کند
```

**راه‌حل:** به یاد داشته باشید: SELL از BID، BUY از ASK استفاده می‌کند
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL در BID باز می‌شود
sell_ticket = await sugar.sell_market()  # در 1.08430 باز می‌شود
```

**دام ۳: انتظارات نادرست درباره جهت سود**
```python
# اشتباه: انتظار سود هنگام افزایش قیمت
ticket = await sugar.sell_market()
# قیمت از 1.0843 → 1.0850 می‌رود
# نتیجه: زیان (نه سود)

# درست: سود هنگام افت قیمت
ticket = await sugar.sell_market()
# قیمت از 1.0843 → 1.0835 می‌رود
# نتیجه: سود
```

---

## نکات حرفه‌ای

**نکته ۱: پیش از SELL روند را بررسی کنید**
```python
# تقاطع میانگین متحرک ساده برای روند
current_price = await sugar.get_bid()

# SELL وقتی قیمت زیر میانگین متحرک است (روند نزولی)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**نکته ۲: ترکیب با پایش موقعیت**
```python
import asyncio

# باز کردن SELL و پایش سود
ticket = await sugar.sell_market(volume=0.1)

# پیمایش سود موقعیت تا رسیدن به هدف
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # موقعیت دیگر باز نیست
    print(f"سود جاری: ${pos.profit:.2f}")

    # بستن اگر به هدف سود رسید
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**نکته ۳: پیش از SELL spread را بررسی کنید**
```python
# اطمینان از spread کم پیش از فروش
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips برای EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread برای SELL خیلی زیاد است: {spread}")
```

---

## 📚 همچنین ببینید

- [buy_market](buy_market.md) - باز کردن موقعیت BUY در بازار
- [sell_limit](sell_limit.md) - قرار دادن سفارش معلق SELL LIMIT
- [sell_stop](sell_stop.md) - قرار دادن سفارش معلق SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - باز کردن SELL با SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - بستن موقعیت با تیکت
