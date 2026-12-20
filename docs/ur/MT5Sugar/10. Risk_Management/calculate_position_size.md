# پوزیشن سائز کا حساب (`calculate_position_size`)

> **Sugar میتھڈ:** Calculates optimal position size based on account risk percentage and stop loss.

**API کی معلومات:**

* **میتھڈ:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **واپسی:** Position size in lots (float)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | لازمی | طے شدہ | وضاحت |
|------------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | ٹریڈنگ سمبل (مثال: `"EURUSD"`) |
| `risk_percent` | `float` | ہاں | - | Risk as percentage of balance (e.g., 2.0 for 2%) |
| `sl_pips` | `float` | ہاں | - | Stop Loss distance in pips |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|---------------|
| `float` | Optimal position size in lots, adjusted to symbol constraints |

---

## 🏛️ بنیادی باتیں

**کیا کرتا ہے:**

- مقررہ خطرے کے فیصد کی بنیاد پر پوزیشن کے سائز کا حساب لگاتا ہے۔
- معیاری فاریکس رسک مینجمنٹ فارمولہ استعمال کرتا ہے۔
- خودکار طور پر علامت والیوم کی رکاوٹوں کو ایڈجسٹ کرتا ہے۔
- آرڈر میں استعمال کے لیے تیار والیوم لوٹاتا ہے۔

**اہم رویے:**

- فارمولہ: `والیوم = (بیلنس × رسک٪ / 100) / (sl_pips × pip_value)`
- پائپ ویلیو کا حساب اس طرح کیا جاتا ہے: `پوائنٹ × 10 × معاہدہ_سائز`
- علامت کے والیوم_اسٹیپ تک گول
- والیوم_منٹ اور والیوم_زیادہ پر کلیمپ
- کرنٹ اکاؤنٹ بیلنس کی بنیاد پر

** رسک مینجمنٹ فارمولا:**

1. اکاؤنٹ کی کرنسی میں خطرے کی رقم کا حساب لگائیں۔
2. 1 لاٹ کے لیے پائپ ویلیو کا حساب لگائیں۔
3. والیوم کا حساب لگائیں = رسک_ماؤنٹ / (sl_pips × pip_value)
4. علامت کی رکاوٹوں کو گول اور کلیمپ

---

## ⚡ اندرونی کام

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**کال چین:**

1. موجودہ بیلنس حاصل کرنے کے لیے Sugar get_balance() کو کال کرتی ہے۔
2. Sugar علامت کے پیرامیٹرز کے لیے get_symbol_info() کو کال کرتا ہے۔
3. Sugar بیلنس اور خطرے کے فیصد سے خطرے کی رقم کا حساب لگاتی ہے۔
4. چینی پوائنٹ اور معاہدے کے سائز کا استعمال کرتے ہوئے pip_value کا حساب لگاتی ہے۔
5. Sugar فارمولے کا استعمال کرتے ہوئے خام والیوم کا حساب لگاتی ہے۔
6. Sugar کے والیوم کو والیوم_اسٹیپ تک لے جاتا ہے۔
7. Sugar کو والیوم_منٹ اور والیوم_زیادہ تک بند کر دیتا ہے۔
8. حتمی والیوم لوٹاتا ہے۔

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- استعمال کرتا ہے: get_balance (لائن 386)، get_symbol_info (لائن 1615)

---

## کب استعمال کریں

**`calculate_position_size()` استعمال کریں جب:**

- مقررہ فیصد خطرے کے انتظام کو نافذ کرنا
- خودکار تجارتی نظام کی تعمیر
- محفوظ پوزیشن کے سائز کا حساب لگانا
- خطرے پر مبنی پوزیشن کا سائز
- منی مینجمنٹ کے قوانین پر عمل کریں۔

**استعمال نہ کریں جب:**

- مقررہ لاٹ سائز کا استعمال کرنا
- دستی پوزیشن کا سائز
- نہیںt using stop loss
- مزید پیچیدہ خطرے کے حساب کتاب کی ضرورت ہے۔
- پوزیشن کا سائز پہلے سے طے شدہ ہے۔

---

## 🔗 مثالیں

### مثال ۱: بنیادی 2% رسک فی trade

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
    risk_percent = 2.0  # فی trade 2% رسک
    sl_pips = 50  # 50 pip stop loss

    # position size
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # اکاؤنٹ info
    balance = await sugar.get_balance()

    print(f"Account balance: ${balance:.2f}")
    print(f"Risk per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Position size: {volume} lots")

    # حساب شدہ size سے آرڈر
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order placed: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### مثال ۲: مختلف رسک سطحیں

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

    # مختلف رسک levels
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Position sizes for {symbol} with {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### مثال ۳: تنگ بمقابلہ وسیع stop loss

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

    # مختلف stop loss سائز
    stop_losses = [20, 50, 100, 200]

    print(f"Position sizes at {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## عام غلطیاں

**خطرہ 1: pips کے بجائے پوائنٹس استعمال کرنا**
```python
# غلط: sl_pips کو pips چاہئیں، points نہیں
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 کی بجائے 200 pips کے لیے حساب؛ volume تقریباً 10 گنا کم
```

**حل:** points کو pips میں تبدیل
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**غلطی 2: کم از کم volume نہ چیک کرنا**
```python
# بہت تنگ SL یا کم رسک سے volume کم از کم سے کم آ سکتا ہے
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# حساب 0.001 دے بھی تو volume_min (0.01) واپس
```

**حل:** ملنے والی قیمت چیک
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Warning: Using minimum volume {volume}")
    print("Consider increasing risk% or widening stop loss")
```

**پِٹفال 3: ٹریڈنگ کے دوران بیلنس میں تبدیلیاں**
```python
# شروعاتی balance پر حساب شدہ volume
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# کئی trades کے بعد balance بدل گئی
# پرانی volume حساب استعمال
await sugar.buy_market("EURUSD", volume=volume)  # 2% سے زیادہ/کم رسک
```

**حل:** ہر trade سے پہلے دوبارہ حساب
```python
# ہر trade سے پہلے تازہ حساب
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# فوراً استعمال
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## مفید تجاویز

**ٹپ 1: توثیق کے ساتھ محفوظ پوزیشن سائزر**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calculate position size with validation."""
    # حساب
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # پابندیاں
    info = await sugar.get_symbol_info(symbol)

    # کم از کم پر ہے یا نہیں
    if volume == info.volume_min:
        print(f"WARNING: At minimum volume {volume}")
        print(f"Actual risk may be higher than {risk_pct}%")

    # زیادہ سے زیادہ پر ہے یا نہیں
    if volume == info.volume_max:
        print(f"WARNING: At maximum volume {volume}")
        print(f"Risk exceeds {risk_pct}% - reduce risk or widen SL")

    return volume

# استعمال
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**ٹپ 2: ڈالر کے اصل خطرے کا حساب لگائیں**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calculate and display dollar risk."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # symbol info
    info = await sugar.get_symbol_info(symbol)

    # pip value
    pip_value = info.point * 10 * info.contract_size

    # ڈالر رسک
    dollar_risk = sl_pips * pip_value * volume

    print(f"Balance: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Actual risk: ${dollar_risk:.2f}")

# استعمال
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**ٹپ 3: ملٹی پوزیشن رسک ایلوکیشن**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # رسک برابر تقسیم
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

# استعمال
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# ہر پوزیشن 2% رسک (6% / 3 پوزیشنز)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 مزید دیکھیں

- [calculate_required_margin](calculate_required_margin.md) - پوزیشن کے لیے مارجن کا حساب لگائیں
- [can_open_position](can_open_position.md) - چیک کریں کہ کیا پوزیشن کھولی جا سکتی ہے
- [get_balance](../2.%20Account_Properties/get_balance.md) - اکاؤنٹ بیلنس حاصل کریں
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - علامت کے پیرامیٹرز حاصل کریں
