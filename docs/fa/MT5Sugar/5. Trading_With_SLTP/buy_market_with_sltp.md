# باز کردن موقعیت BUY با SL/TP (`buy_market_with_sltp`)

> **متد Sugar:** موقعیت BUY را در بازار همراه با Stop Loss و Take Profit در یک فراخوانی باز می‌کند.

**اطلاعات API:**

* **متد:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت موقعیت (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | خیر | `0.01` | حجم موقعیت به lots |
| `sl` | `Optional[float]` | خیر | `None` | قیمت Stop Loss (قیمت مطلق) |
| `tp` | `Optional[float]` | خیر | `None` | قیمت Take Profit (قیمت مطلق) |
| `sl_pips` | `Optional[float]` | خیر | `None` | Stop Loss بر حسب pips (جایگزین sl) |
| `tp_pips` | `Optional[float]` | خیر | `None` | Take Profit بر حسب pips (جایگزین tp) |
| `comment` | `str` | خیر | `""` | توضیح سفارش (در ترمینال نمایش داده می‌شود) |
| `magic` | `int` | خیر | `0` | شماره magic برای شناسایی سفارش |

---

## مقدار بازگشتی

| نوع | توضیح |
|------|-------------|
| `int` | شماره تیکت موقعیت (شناسه یکتا) |

**استثناها:**

- `ValueError` اگر نماد مشخص نشده باشد و هیچ پیش‌فرضی تنظیم نشده باشد
- `RuntimeError` اگر اجرای سفارش ناموفق باشد (returned_code != 10009)

---

## 🏛️ ملزومات

**چه کاری انجام می‌دهد:**

- موقعیت BUY را در قیمت ASK فعلی باز می‌کند
- Stop Loss و Take Profit را به‌طور خودکار تنظیم می‌کند
- هم قیمت‌های مطلق و هم نمادگذاری pips را پشتیبانی می‌کند
- SL/TP را از pips با استفاده از مقدار point نماد محاسبه می‌کند

**رفتارهای کلیدی:**

- BUY: SL پایین‌تر از ورود، TP بالاتر از ورود
- می‌تواند از قیمت‌های مطلق (sl, tp) یا pips (sl_pips, tp_pips) استفاده کند
- محاسبه pips: `price ± (pips × point × 10)`
- در صورت استفاده از pips، اطلاعات نماد را واکشی می‌کند
- لغزش پیش‌فرض: 10 points

---

## ⚡ پشت پرده

```
MT5Sugar.buy_market_with_sltp()
    ↓ قیمت را واکشی می‌کند
MT5Service.get_symbol_tick()
    ↓ اگر pips داده شده باشد، واکشی می‌کند
MT5Sugar.get_symbol_info()
    ↓ قیمت‌های SL/TP را محاسبه می‌کند
    ↓ OrderSendRequest را با SL/TP می‌سازد
MT5Service.place_order()
    ↓ فراخوانی می‌کند
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ترمینال MT5
```

**زنجیره فراخوانی:**

1. Sugar تیک فعلی (قیمت ASK) را واکشی می‌کند
2. اگر sl_pips یا tp_pips داده شده باشد، اطلاعات نماد را برای مقدار point واکشی می‌کند
3. قیمت‌های SL/TP را محاسبه می‌کند: SL = ask - (pips × point × 10)، TP = ask + (pips × point × 10)
4. OrderSendRequest را با فیلدهای stop_loss و take_profit می‌سازد
5. سفارش را از طریق Service → Account → gRPC ارسال می‌کند
6. در صورت موفقیت شماره تیکت را بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `buy_market_with_sltp()` زمانی استفاده کنید که:**

- به مدیریت ریسک از نقطه ورود نیاز دارید (SL/TP لازم است)
- می‌خواهید SL/TP را بر حسب pips تنظیم کنید (آسان‌تر از محاسبه قیمت‌ها)
- استراتژی‌های خودکار با ریسک/پاداش ثابت پیاده‌سازی می‌کنید
- نیاز دارید موقعیت بی‌درنگ با محافظت باز شود

**زمانی استفاده نکنید که:**

- می‌خواهید SL/TP را بعداً اضافه کنید (از `buy_market()` سپس `modify_position_sltp()` استفاده کنید)
- به منطق پیچیده تغییر سفارش نیاز دارید
- SL/TP در ابتدا لازم نیست

---

## 🔗 نمونه‌ها

### نمونه ۱: استفاده از pips (توصیه‌شده)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن BUY با 50 pips SL و 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips پایین‌تر از ورود
        tp_pips=100,  # Take Profit 100 pips بالاتر از ورود
        comment="1:2 risk/reward"
    )

    print(f"موقعیت BUY باز شد: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# خروجی:
# موقعیت BUY باز شد: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### نمونه ۲: استفاده از قیمت‌های مطلق

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت قیمت فعلی
    ask = await sugar.get_ask()  # 1.0850

    # باز کردن BUY با قیمت‌های مشخص SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss در 1.0800
        tp=1.0950,  # Take Profit در 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY در {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### نمونه ۳: استراتژی مدیریت ریسک

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ریسک ثابت: 1% موجودی حساب
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% ریسک

    # محاسبه حجم بر اساس SL برابر 50 pip
    # برای EURUSD: 1 pip = $1 به ازای هر 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # ساده‌شده

    # باز کردن با ریسک/پاداش 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x پاداش
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"موقعیت: #{ticket}")
    print(f"ریسک: ${risk_amount:.2f} (1% از ${balance})")
    print(f"حجم: {volume:.2f} lots")
```

---

## اشتباهات رایج

**اشتباه ۱: ترکیب pips و قیمت‌ها**
```python
# خطا: sl/tp را با sl_pips/tp_pips ترکیب نکنید
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # قیمت مطلق
    tp_pips=100     # pips
)
# هر دو استفاده می‌شوند، tp_pips مقدار tp را بازنویسی می‌کند
```

**راه‌حل:** یا از مطلق یا از pips استفاده کنید، نه هر دو
```python
# گزینه ۱: همه pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# گزینه ۲: همه مطلق
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**اشتباه ۲: جهت نادرست SL/TP برای BUY**
```python
# خطا: SL بالاتر از ورود، TP پایین‌تر از ورود (معکوس!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # اشتباه: SL بالاتر از ورود
    tp=1.0800   # اشتباه: TP پایین‌تر از ورود
)
# سفارش احتمالاً ناموفق می‌شود یا بی‌درنگ فعال می‌شود
```

**راه‌حل:** به یاد داشته باشید BUY: SL پایین‌تر، TP بالاتر
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # درست: SL پایین‌تر از ورود (50 pips)
    tp=1.0950   # درست: TP بالاتر از ورود (100 pips)
)
```

**اشتباه ۳: SL/TP بیش از حد نزدیک به ورود**
```python
# خطا: حداقل سطح stop کارگزار رعایت نشده
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # بیش از حد نزدیک (حداقل کارگزار 10 pips است)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "سفارش ناموفق شد: stops نامعتبر"
```

**راه‌حل:** حداقل سطح stop کارگزار را بررسی کنید
```python
# از فاصله‌های منطقی SL/TP استفاده کنید
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # بالاتر از حداقل کارگزار
    tp_pips=40
)
```

---

## نکات حرفه‌ای

**نکته ۱: نسبت سریع ریسک/پاداش 1:2**
```python
# TP را 2 برابر SL برای ریسک/پاداش 1:2 تنظیم کنید
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**نکته ۲: استفاده از pips برای ریسک یکسان در میان نمادها**
```python
# مقادیر pip یکسان در نمادهای مختلف کار می‌کنند
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"موقعیت {symbol}: #{ticket}")
```

**نکته ۳: محاسبه مقدار ریسک واقعی**
```python
# بررسی ریسک دلاری واقعی پیش از معامله
sl_pips = 50
volume = 0.1

# برای EURUSD: 1 pip ≈ $1 به ازای هر 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"ریسک: ${risk_dollars} برای {volume} lots با {sl_pips} pip SL")

if risk_dollars <= 100:  # بررسی حداکثر ریسک
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 همچنین ببینید

- [sell_market_with_sltp](sell_market_with_sltp.md) - باز کردن SELL با SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT با SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - باز کردن BUY بدون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تغییر SL/TP پس از باز کردن
