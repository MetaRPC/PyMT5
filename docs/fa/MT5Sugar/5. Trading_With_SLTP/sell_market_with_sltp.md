# باز کردن موقعیت SELL با SL/TP (`sell_market_with_sltp`)

> **متد Sugar:** موقعیت SELL را در بازار همراه با Stop Loss و Take Profit در یک فراخوانی باز می‌کند.

**اطلاعات API:**

* **متد:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **مقدار بازگشتی:** شماره تیکت موقعیت (`int`)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def sell_market_with_sltp(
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

- موقعیت SELL را در قیمت BID فعلی باز می‌کند
- Stop Loss و Take Profit را به‌طور خودکار تنظیم می‌کند
- هم قیمت‌های مطلق و هم نمادگذاری pips را پشتیبانی می‌کند
- SL/TP را از pips با استفاده از مقدار point نماد محاسبه می‌کند

**رفتارهای کلیدی:**

- SELL: SL بالاتر از ورود، TP پایین‌تر از ورود
- می‌تواند از قیمت‌های مطلق (sl, tp) یا pips (sl_pips, tp_pips) استفاده کند
- محاسبه pips: SL = bid + (pips × point × 10)، TP = bid - (pips × point × 10)
- در صورت استفاده از pips، اطلاعات نماد را واکشی می‌کند
- لغزش پیش‌فرض: 10 points

---

## ⚡ پشت پرده

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar تیک فعلی (قیمت BID) را واکشی می‌کند
2. اگر sl_pips یا tp_pips داده شده باشد، اطلاعات نماد را برای مقدار point واکشی می‌کند
3. قیمت‌های SL/TP را محاسبه می‌کند: SL = bid + (pips × point × 10)، TP = bid - (pips × point × 10)
4. OrderSendRequest را با فیلدهای stop_loss و take_profit می‌سازد
5. سفارش را از طریق Service → Account → gRPC ارسال می‌کند
6. در صورت موفقیت شماره تیکت را بازمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## چه زمانی استفاده کنیم

**از `sell_market_with_sltp()` زمانی استفاده کنید که:**

- به مدیریت ریسک از نقطه ورود نیاز دارید (SL/TP لازم است)
- می‌خواهید SL/TP را بر حسب pips تنظیم کنید (آسان‌تر از محاسبه قیمت‌ها)
- استراتژی‌های خودکار با ریسک/پاداش ثابت پیاده‌سازی می‌کنید
- انتظار دارید قیمت با ریسک تعریف‌شده افت کند

**زمانی استفاده نکنید که:**

- می‌خواهید SL/TP را بعداً اضافه کنید (از `sell_market()` سپس `modify_position_sltp()` استفاده کنید)
- به منطق پیچیده تغییر سفارش نیاز دارید
- SL/TP در ابتدا لازم نیست

---

## 🔗 نمونه‌ها

### نمونه ۱: استفاده از pips (توصیه‌شده)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # باز کردن SELL با 50 pips SL و 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips بالاتر از ورود
        tp_pips=100,  # Take Profit 100 pips پایین‌تر از ورود
        comment="1:2 risk/reward"
    )

    print(f"موقعیت SELL باز شد: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# خروجی:
# موقعیت SELL باز شد: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### نمونه ۲: استفاده از قیمت‌های مطلق

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # دریافت قیمت فعلی
    bid = await sugar.get_bid()  # 1.0850

    # باز کردن SELL با قیمت‌های مشخص SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss در 1.0900 (بالاتر از ورود)
        tp=1.0750,  # Take Profit در 1.0750 (پایین‌تر از ورود)
        comment="Resistance/Support levels"
    )

    print(f"SELL در {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### نمونه ۳: استراتژی روند نزولی

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # بررسی اینکه آیا در روند نزولی است (ساده‌شده)
    bid = await sugar.get_bid()

    # باز کردن SELL با انتظار ادامه روند
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # stop تنگ
        tp_pips=120,  # 3x پاداش
        comment="Downtrend continuation"
    )

    print(f"موقعیت SELL: #{ticket}")
    print(f"ریسک/پاداش: 1:3")

    # پایش موقعیت
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L جاری: ${floating_profit:.2f}")
```

---

## اشتباهات رایج

**اشتباه ۱: جهت نادرست SL/TP برای SELL**
```python
# خطا: SL پایین‌تر از ورود، TP بالاتر از ورود (معکوس!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # اشتباه: SL پایین‌تر از ورود
    tp=1.0900   # اشتباه: TP بالاتر از ورود
)
# سفارش احتمالاً ناموفق می‌شود یا بی‌درنگ فعال می‌شود
```

**راه‌حل:** به یاد داشته باشید SELL: SL بالاتر، TP پایین‌تر
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # درست: SL بالاتر از ورود (50 pips)
    tp=1.0750   # درست: TP پایین‌تر از ورود (100 pips)
)
```

**اشتباه ۲: اشتباه گرفتن منطق SL/TP برای BUY و SELL**
```python
# BUY: SL پایین‌تر، TP بالاتر
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips پایین‌تر از ورود
    tp_pips=100  # 100 pips بالاتر از ورود
)

# SELL: SL بالاتر، TP پایین‌تر (برعکس!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips بالاتر از ورود
    tp_pips=100  # 100 pips پایین‌تر از ورود
)
```

**اشتباه ۳: استفاده از قیمت‌های مطلق یکسان برای چند معامله**
```python
# خطا: بازار حرکت کرده، قیمت‌های قدیمی SL/TP نامعتبر هستند
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 ساعت بعد، قیمت در 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # هنوز معتبر اما بسیار دور (100 pips!)
    tp=1.0750   # قبلاً فعال شده! سفارش ناموفق می‌شود
)
```

**راه‌حل:** از pips برای رفتار یکسان استفاده کنید
```python
# صرف‌نظر از قیمت فعلی کار می‌کند
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# بعداً، همچنان درست کار می‌کند
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## نکات حرفه‌ای

**نکته ۱: SELL دنباله‌دار با بهبود ورود**
```python
# اگر قیمت در حال افت است، برای ورود بهتر صبر کنید
initial_bid = await sugar.get_bid()  # 1.0850

# 60 ثانیه صبر کنید
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# ورود بهتر (قیمت افت کرد)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**نکته ۲: ترکیب با سطوح مقاومت**
```python
# فروش در مقاومت با SL بالاتر از مقاومت
resistance = 1.0900
bid = await sugar.get_bid()

# فقط در صورت نزدیکی به مقاومت معامله کنید
if abs(bid - resistance) < 0.0010:  # در محدوده 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips بالاتر از مقاومت
        tp=resistance - 0.0100,  # TP 100 pips پایین‌تر
        comment="Sell at resistance"
    )
```

**نکته ۳: ورود مرحله‌ای با چند موقعیت**
```python
# باز کردن چند موقعیت SELL با سطوح مختلف TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50، 75، 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} موقعیت مرحله‌ای باز شد")
```

---

## 📚 همچنین ببینید

- [buy_market_with_sltp](buy_market_with_sltp.md) - باز کردن BUY با SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT با SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - باز کردن SELL بدون SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - تغییر SL/TP پس از باز کردن
