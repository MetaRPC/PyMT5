# محاسبه اندازه موقعیت (`calculate_position_size`)

> **متد Sugar:** اندازه بهینه موقعیت را بر پایه درصد ریسک حساب و حد ضرر محاسبه می‌کند.

**اطلاعات API:**

* **متد:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **مقدار بازگشتی:** اندازه موقعیت به lots (float)
* **لایه:** HIGH (MT5Sugar)

---

## امضای متد

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 پارامترهای ورودی

| پارامتر | نوع | الزامی | پیش‌فرض | توضیحات |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | بله | - | نماد معاملاتی (مثلاً "EURUSD") |
| `risk_percent` | `float` | بله | - | ریسک به‌صورت درصدی از موجودی (مثلاً 2.0 برای 2%) |
| `sl_pips` | `float` | بله | - | فاصله Stop Loss به pips |

---

## مقدار بازگشتی

| نوع | توضیحات |
|------|-------------|
| `float` | اندازه بهینه موقعیت به lots، تنظیم‌شده با محدودیت‌های نماد |

---

## 🏛️ ملزومات

**چه می‌کند:**

- اندازه موقعیت را بر پایه درصد ریسک ثابت محاسبه می‌کند
- از فرمول استاندارد مدیریت ریسک forex استفاده می‌کند
- به‌طور خودکار با محدودیت‌های حجم نماد تنظیم می‌شود
- حجمی آماده استفاده در سفارش‌ها برمی‌گرداند

**رفتارهای کلیدی:**

- فرمول: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- مقدار pip به‌صورت محاسبه می‌شود: `point × 10 × contract_size`
- به volume_step نماد گرد می‌شود
- به volume_min و volume_max محدود می‌شود
- بر پایه موجودی فعلی حساب

**فرمول مدیریت ریسک:**

1. محاسبه مقدار ریسک به ارز حساب
2. محاسبه مقدار pip برای 1 lot
3. محاسبه volume = risk_amount / (sl_pips × pip_value)
4. گرد کردن و محدود کردن به محدودیت‌های نماد

---

## ⚡ پشت صحنه

```
MT5Sugar.calculate_position_size()
    ↓ فراخوانی
MT5Sugar.get_balance()
    ↓ فراخوانی
MT5Sugar.get_symbol_info(symbol)
    ↓ محاسبه می‌کند:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ به volume_step گرد می‌کند
    ↓ به volume_min/volume_max محدود می‌کند
    ↓ حجم تنظیم‌شده را برمی‌گرداند
```

**زنجیره فراخوانی:**

1. Sugar متد get_balance() را برای دریافت موجودی فعلی فراخوانی می‌کند
2. Sugar متد get_symbol_info() را برای پارامترهای نماد فراخوانی می‌کند
3. Sugar مقدار risk_amount را از موجودی و risk_percent محاسبه می‌کند
4. Sugar مقدار pip_value را با point و contract_size محاسبه می‌کند
5. Sugar حجم خام را با فرمول محاسبه می‌کند
6. Sugar حجم را به volume_step گرد می‌کند
7. Sugar به volume_min و volume_max محدود می‌کند
8. حجم نهایی را برمی‌گرداند

**فایل‌های مرتبط:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- استفاده‌کننده از: get_balance (خط 386)، get_symbol_info (خط 1615)

---

## زمان استفاده

**از `calculate_position_size()` استفاده کنید وقتی:**

- پیاده‌سازی مدیریت ریسک با درصد ثابت
- ساختن سیستم‌های معاملاتی خودکار
- محاسبه اندازه‌های ایمن موقعیت
- تعیین اندازه موقعیت بر پایه ریسک
- پیروی از قواعد مدیریت سرمایه

**استفاده نکنید وقتی:**

- از اندازه‌های ثابت lot استفاده می‌کنید
- تعیین دستی اندازه موقعیت
- از حد ضرر استفاده نمی‌کنید
- به محاسبات ریسک پیچیده‌تر نیاز دارید
- اندازه موقعیت از پیش تعیین شده است

---

## 🔗 نمونه‌ها

### مثال ۱: ریسک پایه 2% به ازای هر معامله

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # ریسک 2% به ازای هر معامله
    sl_pips = 50  # حد ضرر 50 pip

    # محاسبه اندازه موقعیت
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # دریافت اطلاعات حساب
    balance = await sugar.get_balance()

    print(f"موجودی حساب: ${balance:.2f}")
    print(f"ریسک به ازای هر معامله: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"حد ضرر: {sl_pips} pips")
    print(f"اندازه موقعیت: {volume} lots")

    # ثبت سفارش با اندازه محاسبه‌شده
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"سفارش ثبت شد: {ticket}")

# خروجی:
# موجودی حساب: $10000.00
# ریسک به ازای هر معامله: 2.0% = $200.00
# حد ضرر: 50 pips
# اندازه موقعیت: 0.4 lots
# سفارش ثبت شد: 123456789
```

### مثال ۲: سطوح مختلف ریسک

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # امتحان سطوح مختلف ریسک
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"اندازه‌های موقعیت برای {symbol} با SL برابر {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  ریسک {risk_pct}%: {volume} lots")

# خروجی:
# اندازه‌های موقعیت برای EURUSD با SL برابر 30 pip:
#   ریسک 0.5%: 0.17 lots
#   ریسک 1.0%: 0.33 lots
#   ریسک 2.0%: 0.67 lots
#   ریسک 5.0%: 1.67 lots
```

### مثال ۳: حد ضرر تنگ در برابر گسترده

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # اندازه‌های مختلف حد ضرر
    stop_losses = [20, 50, 100, 200]

    print(f"اندازه‌های موقعیت با ریسک {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL برابر {sl_pips} pip: {volume} lots")

# خروجی:
# اندازه‌های موقعیت با ریسک 2.0%:
#   SL برابر 20 pip: 1.0 lots
#   SL برابر 50 pip: 0.4 lots
#   SL برابر 100 pip: 0.2 lots
#   SL برابر 200 pip: 0.1 lots
```

---

## اشتباهات رایج

**اشتباه ۱: استفاده از points به‌جای pips**
```python
# خطا: sl_pips انتظار pips دارد، نه points
sl_points = 200  # 200 points = 20 pips برای EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# به‌جای 20 pips برای 200 pips محاسبه می‌کند، حجم 10 برابر کوچک‌تر می‌شود
```

**راه‌حل:** points را به pips تبدیل کنید
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**اشتباه ۲: بررسی نکردن حداقل حجم**
```python
# SL خیلی تنگ یا ریسک پایین ممکن است حجم < حداقل بدهد
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# حتی اگر محاسبه 0.001 بدهد، volume_min (0.01) برمی‌گرداند
```

**راه‌حل:** آنچه را که می‌گیرید بررسی کنید
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"هشدار: استفاده از حداقل حجم {volume}")
    print("افزایش ریسک% یا گسترده‌تر کردن حد ضرر را در نظر بگیرید")
```

**اشتباه ۳: تغییر موجودی در طول معامله**
```python
# حجم محاسبه‌شده بر پایه موجودی آغازین
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# پس از چند معامله، موجودی تغییر کرده است
# اما از محاسبه حجم قدیمی استفاده می‌شود
await sugar.buy_market("EURUSD", volume=volume)  # ممکن است بیش/کم‌تر از 2% ریسک کند
```

**راه‌حل:** پیش از هر معامله دوباره محاسبه کنید
```python
# همیشه پیش از هر معامله تازه محاسبه کنید
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# بلافاصله استفاده کنید
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## نکات حرفه‌ای

**نکته ۱: تعیین‌کننده ایمن اندازه موقعیت همراه با اعتبارسنجی**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """محاسبه اندازه موقعیت همراه با اعتبارسنجی."""
    # محاسبه
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # دریافت محدودیت‌ها
    info = await sugar.get_symbol_info(symbol)

    # بررسی اینکه در حداقل است
    if volume == info.volume_min:
        print(f"هشدار: در حداقل حجم {volume}")
        print(f"ریسک واقعی ممکن است بیش از {risk_pct}% باشد")

    # بررسی اینکه در حداکثر است
    if volume == info.volume_max:
        print(f"هشدار: در حداکثر حجم {volume}")
        print(f"ریسک از {risk_pct}% فراتر می‌رود - ریسک را کاهش دهید یا SL را گسترده کنید")

    return volume

# استفاده
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**نکته ۲: محاسبه ریسک دلاری واقعی**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """محاسبه و نمایش ریسک دلاری."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # دریافت اطلاعات نماد
    info = await sugar.get_symbol_info(symbol)

    # محاسبه مقدار pip
    pip_value = info.point * 10 * info.contract_size

    # محاسبه ریسک دلاری
    dollar_risk = sl_pips * pip_value * volume

    print(f"موجودی: ${balance:.2f}")
    print(f"ریسک: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"حجم: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"ریسک واقعی: ${dollar_risk:.2f}")

# استفاده
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**نکته ۳: تخصیص ریسک به چند موقعیت**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """تخصیص ریسک کل میان چند موقعیت."""
    # تقسیم مساوی ریسک
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# استفاده
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# هر موقعیت 2% ریسک می‌کند (6% / 3 موقعیت)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 همچنین ببینید

- [calculate_required_margin](calculate_required_margin.md) - محاسبه مارجین برای موقعیت
- [can_open_position](can_open_position.md) - بررسی اینکه موقعیت قابل باز شدن است
- [get_balance](../2.%20Account_Properties/get_balance.md) - دریافت موجودی حساب
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - دریافت پارامترهای نماد
