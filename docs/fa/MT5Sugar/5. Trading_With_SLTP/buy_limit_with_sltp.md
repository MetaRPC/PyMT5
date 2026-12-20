# ثبت BUY LIMIT با SL/TP (`buy_limit_with_sltp`)

> **متد Sugar:** یک سفارش معلق BUY LIMIT همراه با Stop Loss و Take Profit ثبت می‌کند.

**اطلاعات API:**

* **متد:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت سفارش (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | بله | `0.0` | قیمت limit (باید پایین‌تر از ASK فعلی باشد) |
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

- یک سفارش BUY LIMIT پایین‌تر از قیمت فعلی ثبت می‌کند
- SL/TP را روی سفارش معلق تنظیم می‌کند
- هنگام پر شدن سفارش، SL/TP به‌طور خودکار فعال می‌شود
- هم قیمت‌های مطلق و هم pips از نقطه ورود را پشتیبانی می‌کند

**رفتارهای کلیدی:**

- قیمت BUY LIMIT باید پایین‌تر از ASK فعلی باشد
- SL/TP از قیمت ورود محاسبه می‌شود (نه قیمت فعلی)
- BUY: SL پایین‌تر از ورود، TP بالاتر از ورود
- محاسبه pips از قیمت ورود به‌عنوان مرجع استفاده می‌کند
- سفارش تا رسیدن به قیمت معلق باقی می‌ماند

---

## ⚡ پشت پرده

```
MT5Sugar.buy_limit_with_sltp()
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
3. SL/TP را از قیمت ورود محاسبه می‌کند: SL = price - (pips × point × 10)، TP = price + (pips × point × 10)
4. OrderSendRequest را با TMT5_ORDER_TYPE_BUY_LIMIT و SL/TP می‌سازد
5. سفارش را از طریق Service → Account → gRPC ارسال می‌کند
6. تیکت سفارش را بازمی‌گرداند، سفارش معلق باقی می‌ماند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `buy_limit_with_sltp()` زمانی استفاده کنید که:**

- می‌خواهید در قیمت پایین‌تر با مدیریت ریسک خودکار خرید کنید
- قصد ورود با SL/TP از پیش تعیین‌شده را دارید
- استراتژی خرید در افت قیمت همراه با محافظت
- تنظیم سفارش‌ها پیش از حرکت بازار

**زمانی استفاده نکنید که:**

- به ورود فوری نیاز دارید (از `buy_market_with_sltp()` استفاده کنید)
- می‌خواهید SL/TP را پس از پر شدن سفارش تغییر دهید
- ممکن است قیمت هرگز به سطح limit نرسد

---

## 🔗 نمونه‌ها

### نمونه ۱: خرید در افت با محافظت pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK فعلی: 1.0850
    # ثبت BUY LIMIT در 1.0840 با SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips پایین‌تر از ورود 1.0840
        tp_pips=100,  # 100 pips بالاتر از ورود 1.0840
        comment="Buy dip protected"
    )

    print(f"سفارش BUY LIMIT: #{ticket} در 1.0840")
    print(f"هنگام پر شدن: SL=1.0790, TP=1.0940")
```

### نمونه ۲: ورود در سطح حمایت

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # حمایت در 1.0820
    support = 1.0820

    # ثبت BUY LIMIT در حمایت با SL/TP مطلق
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips پایین‌تر از حمایت
        tp=support + 0.0100,  # TP 100 pips بالاتر
        comment="Support bounce"
    )

    print(f"سفارش در حمایت {support}: #{ticket}")
```

### نمونه ۳: معاملات گرید با محافظت

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK فعلی: 1.0850
    # ثبت گریدی از سفارش‌های BUY LIMIT در پایین
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"سفارش گرید #{ticket} در {entry_price}")

    print(f"مجموع سفارش‌های گرید: {len(tickets)}")
```

---

## اشتباهات رایج

**اشتباه ۱: استفاده از قیمت فعلی برای محاسبه SL/TP**
```python
# اشتباه: محاسبه SL/TP از قیمت فعلی
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# خطا: SL/TP باید نسبت به ورود (1.0840) باشد، نه قیمت فعلی (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # اشتباه: بر اساس قیمت فعلی
    tp=ask + 0.0100   # اشتباه: بر اساس قیمت فعلی
)
```

**راه‌حل:** SL/TP را از قیمت ورود محاسبه کنید یا از pips استفاده کنید
```python
entry_price = 1.0840

# گزینه ۱: استفاده از pips (محاسبه خودکار از ورود)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# گزینه ۲: محاسبه از قیمت ورود
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # از ورود
    tp=entry_price + 0.0100   # از ورود
)
```

**اشتباه ۲: قیمت ورود بالاتر از ASK فعلی**
```python
# خطا: BUY LIMIT باید پایین‌تر از قیمت فعلی باشد
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # بالاتر از ASK فعلی
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: قیمت نامعتبر"
```

**راه‌حل:** مطمئن شوید قیمت limit پایین‌تر از ASK فعلی است
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (پایین‌تر)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**اشتباه ۳: فراموش کردن جهت SL/TP**
```python
# خطا: SL بالاتر از ورود، TP پایین‌تر از ورود (معکوس!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # اشتباه: بالاتر از ورود
    tp=1.0830   # اشتباه: پایین‌تر از ورود
)
```

**راه‌حل:** BUY = SL پایین‌تر، TP بالاتر
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # پایین‌تر از ورود
    tp=entry + 0.0100   # بالاتر از ورود
)
```

---

## نکات حرفه‌ای

**نکته ۱: استفاده از pips برای سفارش‌های تمیز**
```python
# pips به‌طور خودکار SL/TP صحیح را از ورود محاسبه می‌کند
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 1.0790 خواهد شد
    tp_pips=100,  # 1.0940 خواهد شد
    comment="Clean setup"
)
```

**نکته ۲: ثبت سفارش‌ها پیش از سطوح شناخته‌شده**
```python
# تقویم اقتصادی: حمایت در 1.0820
# ثبت سفارش پیش از رسیدن بازار به سطح
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# سفارش تا افت قیمت به 1.0820 منتظر می‌ماند
```

**نکته ۳: بررسی وضعیت سفارش بعداً**
```python
# ثبت سفارش
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# بعداً: بررسی اینکه آیا پر شده است
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"سفارش #{ticket} پر شد و اکنون یک موقعیت است")
        break

if not filled:
    print(f"سفارش #{ticket} هنوز معلق است")
```

---

## 📚 همچنین ببینید

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT با SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - خرید در بازار با SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT بدون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تغییر SL/TP پس از پر شدن
