# ثبت SELL LIMIT با SL/TP (`sell_limit_with_sltp`)

> **متد Sugar:** یک سفارش معلق SELL LIMIT همراه با Stop Loss و Take Profit ثبت می‌کند.

**اطلاعات API:**

* **متد:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیح |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | خیر | `None` | نماد معاملاتی (در صورت مشخص‌نشدن از پیش‌فرض استفاده می‌کند) |
| `volume` | `float` | خیر | `0.01` | حجم سفارش به lots |
| `price` | `float` | بله | `0.0` | قیمت limit (باید بالاتر از BID فعلی باشد) |
| `sl` | `Optional[float]` | خیر | `None` | قیمت Stop Loss (قیمت مطلق) |
| `tp` | `Optional[float]` | خیر | `None` | قیمت Take Profit (قیمت مطلق) |
| `sl_pips` | `Optional[float]` | خیر | `None` | Stop Loss بر حسب pips از نقطه ورود (جایگزین sl) |
| `tp_pips` | `Optional[float]` | خیر | `None` | Take Profit بر حسب pips از نقطه ورود (جایگزین tp) |
| `comment` | `str` | خیر | `""` | توضیح سفارش (در ترمینال نمایش داده می‌شود) |
| `magic` | `int` | خیر | `0` | شماره magic برای شناسایی سفارش |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `int` | شماره تیکت سفارش (شناسه یکتا) |

**استثناها:**

- `ValueError` اگر نماد مشخص نشده باشد و هیچ پیش‌فرضی تنظیم نشده باشد
- `RuntimeError` اگر ثبت سفارش ناموفق باشد (returned_code != 10009)

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- یک سفارش SELL LIMIT بالاتر از قیمت فعلی ثبت می‌کند
- SL/TP را روی سفارش معلق تنظیم می‌کند
- هنگام پر شدن سفارش، SL/TP به‌طور خودکار فعال می‌شود
- هم قیمت‌های مطلق و هم pips از نقطه ورود را پشتیبانی می‌کند

**رفتارهای کلیدی:**

- قیمت SELL LIMIT باید بالاتر از BID فعلی باشد
- SL/TP از قیمت ورود محاسبه می‌شود (نه قیمت فعلی)
- SELL: SL بالاتر از ورود، TP پایین‌تر از ورود
- محاسبه pips از قیمت ورود به‌عنوان مرجع استفاده می‌کند
- سفارش تا رسیدن به قیمت معلق باقی می‌ماند

---

## ⚡ پشت پرده

```
MT5Sugar.sell_limit_with_sltp()
    ↓ اگر pips داده شده باشد، واکشی می‌کند
MT5Sugar.get_symbol_info()
    ↓ SL/TP را از قیمت ورود محاسبه می‌کند
    ↓ OrderSendRequest را با SL/TP می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar پارامتر قیمت ورود را اعتبارسنجی می‌کند
2. اگر sl_pips یا tp_pips داده شده باشد، اطلاعات نماد را برای مقدار point واکشی می‌کند
3. SL/TP را از قیمت ورود محاسبه می‌کند: SL = price + (pips × point × 10)، TP = price - (pips × point × 10)
4. OrderSendRequest را با TMT5_ORDER_TYPE_SELL_LIMIT و SL/TP می‌سازد
5. سفارش را از طریق Service → Account → gRPC ارسال می‌کند
6. تیکت سفارش را بازمی‌گرداند، سفارش معلق باقی می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `sell_limit_with_sltp()` زمانی استفاده کنید که:**

- می‌خواهید در قیمت بالاتر با مدیریت ریسک خودکار بفروشید
- قصد ورود با SL/TP از پیش تعیین‌شده را دارید
- استراتژی فروش در صعود قیمت همراه با محافظت
- تنظیم سفارش‌ها پیش از حرکت بازار

**زمانی استفاده نکنید که:**

- به ورود فوری نیاز دارید (از `sell_market_with_sltp()` استفاده کنید)
- می‌خواهید SL/TP را پس از پر شدن سفارش تغییر دهید
- ممکن است قیمت هرگز به سطح limit نرسد

---

## 🔗 نمونه‌ها

### نمونه ۱: فروش در صعود با محافظت pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID فعلی: 1.0850
    # ثبت SELL LIMIT در 1.0870 با SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips بالاتر از ورود 1.0870
        tp_pips=100,  # 100 pips پایین‌تر از ورود 1.0870
        comment="Sell rally protected"
    )

    print(f"سفارش SELL LIMIT: #{ticket} در 1.0870")
    print(f"هنگام پر شدن: SL=1.0920, TP=1.0770")
```

### نمونه ۲: ورود در سطح مقاومت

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

    # مقاومت در 1.0900
    resistance = 1.0900

    # ثبت SELL LIMIT در مقاومت با SL/TP مطلق
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips بالاتر از مقاومت
        tp=resistance - 0.0100,  # TP 100 pips پایین‌تر
        comment="Resistance rejection"
    )

    print(f"سفارش در مقاومت {resistance}: #{ticket}")
```

### نمونه ۳: نردبان هدف سود

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ابتدا موقعیت SELL را باز کنید
    sell_ticket = await sugar.sell_market(volume=0.3)

    # سپس سفارش‌های SELL LIMIT را به‌عنوان اهداف سود ثبت کنید
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: بستن 0.1، SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: بستن 0.1، SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: بستن 0.1، SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"هدف سود #{ticket} در {entry}")
```

---

## اشتباهات رایج

**اشتباه ۱: قیمت ورود پایین‌تر از BID فعلی**
```python
# خطا: SELL LIMIT باید بالاتر از قیمت فعلی باشد
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # پایین‌تر از BID فعلی
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: قیمت نامعتبر"
```

**راه‌حل:** مطمئن شوید قیمت limit بالاتر از BID فعلی است
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (بالاتر)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**اشتباه ۲: جهت نادرست SL/TP برای SELL**
```python
# خطا: SL پایین‌تر از ورود، TP بالاتر از ورود (معکوس!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # اشتباه: پایین‌تر از ورود
    tp=1.0900   # اشتباه: بالاتر از ورود
)
```

**راه‌حل:** SELL = SL بالاتر، TP پایین‌تر
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # بالاتر از ورود (1.0920)
    tp=entry - 0.0100   # پایین‌تر از ورود (1.0770)
)
```

**اشتباه ۳: محاسبه از قیمت فعلی به‌جای ورود**
```python
# اشتباه: SL/TP نسبت به فعلی، نه ورود
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # اشتباه: از فعلی (1.0900)
    tp=bid - 0.0100   # اشتباه: از فعلی (1.0750)
)
# وقتی سفارش در 1.0870 پر می‌شود، SL فقط 30 pips فاصله دارد!
```

**راه‌حل:** از pips استفاده کنید یا از قیمت ورود محاسبه کنید
```python
entry = 1.0870

# گزینه ۱: استفاده از pips (خودکار)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips از ورود
    tp_pips=100   # 100 pips از ورود
)

# گزینه ۲: محاسبه از ورود
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # از ورود
    tp=entry - 0.0100   # از ورود
)
```

---

## نکات حرفه‌ای

**نکته ۱: ثبت پیشاپیش سفارش‌ها در سطوح کلیدی**
```python
# ثبت سفارش‌ها پیش از رسیدن بازار به مقاومت
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} سفارش در مقاومت ثبت شد")
```

**نکته ۲: SL پویا بر اساس فاصله ورود**
```python
# SL تنگ‌تر برای اهداف نزدیک‌تر
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # هدف نزدیک = SL تنگ
    (1.0880, 40),  # هدف متوسط = SL متوسط
    (1.0900, 50)   # هدف دور = SL گشادتر
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**نکته ۳: ترکیب با مقیاس‌بندی موقعیت**
```python
# باز کردن موقعیت کوچک، افزودن بیشتر با limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# اگر قیمت به مقاومت صعود کرد، بیشتر اضافه کنید
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips بالاتر
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"اولیه: #{initial}, افزوده: #{add_on}")
```

---

## 📚 همچنین ببینید

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT با SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - فروش در بازار با SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT بدون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تغییر SL/TP پس از پر شدن
