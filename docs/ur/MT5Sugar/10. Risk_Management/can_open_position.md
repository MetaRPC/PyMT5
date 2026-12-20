# کیا پوزیشن کھل سکتی ہے (`can_open_position`)

> **Sugar میتھڈ:** چیک کرتی ہے کہ دیے گئے پیرامیٹرز کے ساتھ نئی پوزیشن کھل سکتی ہے یا نہیں۔

**API کی معلومات:**

* **میتھڈ:** `sugar.can_open_position(symbol, volume)`
* **واپسی:** `(can_open: bool, reason: str)` ٹپل
* **تہہ:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | لازمی | طے شدہ | وضاحت |
|------------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | ٹریڈنگ سمبل (مثال: `"EURUSD"`) |
| `volume` | `float` | ہاں | - | پوزیشن والیوم (lots) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|---------------|
| `Tuple[bool, str]` | پہلا عنصر: کھل سکے تو `True`، ورنہ `False`۔ دوسرا عنصر: وجہ (`"OK"` یا غلطی کی تفصیل) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- اصل آرڈر بھیجنے سے پہلے توثیق کرتا ہے
- margin کی ضرورت چیک کرتا ہے
- سمبل کی دستیابی چیک کرتا ہے
- والیوم کی حدود چیک کرتا ہے
- نتیجہ اور وجہ کے ساتھ واپس کرتا ہے

**اہم رویے:**

- موجودہ ASK پر BUY آرڈر کی simulation کرتا ہے
- اصل میں آرڈر نہیں بھیجتا
- MT5 کا `order_check` استعمال کرتا ہے
- ٹپل واپس کرتا ہے: `(success, message)`
- return code `0` = ٹھیک
- non-zero code = توثیق ناکام

---

## ⚡ اندرونی کام

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**کال چین:**

1. Sugar موجودہ قیمت کے لیے `Service.get_symbol_tick()` کال کرتا ہے
2. Sugar BUY آرڈر کے ساتھ `MrpcMqlTradeRequest` بناتا ہے
3. درخواست `OrderCheckRequest` میں لپیٹتا ہے
4. Sugar `Service.check_order()` کال کرتا ہے
5. Service `Account.order_check()` کو فارورڈ کرتا ہے
6. Account gRPC order check بھیجتا ہے
7. ٹرمینل پیرامیٹرز کی توثیق کرتا ہے
8. code اور comment کے ساتھ نتیجہ واپس
9. Sugar `(success: bool, reason: str)` واپس کرتا ہے

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## کب استعمال کریں

**`can_open_position()` استعمال کریں جب:**

- بھیجنے سے پہلے آرڈر کی توثیق
- margin دستیابی چیک کرنی ہو
- production میں pre-flight چیکس
- غلطیوں سے بچنا ہو
- محفوظ ٹریڈنگ ایپ بنانی ہو

**استعمال نہ کریں جب:**

- آرڈر کا کامیاب ہونا یقینی ہو
- کارکردگی اہم ہو (اضافی کال)
- توثیق بے کار ہو
- صرف ڈیمو ٹیسٹنگ (optional)

---

## 🔗 مثالیں

### مثال ۱: کھولنے سے پہلے تصدیق

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # کھول سکتے ہیں یا نہیں
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validation passed: {reason}")

        # کھولنا محفوظ
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order opened: {ticket}")
    else:
        print(f"Cannot open position: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### مثال ۲: ٹریڈ سے پہلے margin چیک

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # بڑی پوزیشن کھولنی ہے
    desired_volume = 10.0

    # ممکن ہے یا نہیں
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Cannot open {desired_volume} lots: {reason}")

        # چھوٹا size آزمائیں
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Can open {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Opened: {ticket}")
                break
    else:
        print(f"Can open full {desired_volume} lots")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### مثال ۳: متعدد سمبلز کی تصدیق

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # متعدد سمبلز چیک
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Checking which symbols can be traded:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nTradable ({len(tradable)}): {tradable}")
    print(f"Not tradable ({len(not_tradable)}): {not_tradable}")
```

---

## عام غلطیاں

**خطرہ 1: خرابی کے تفصیلی پیغامات کی توقع**
```python
# غلط: reason تفصیلی نہیں ہو سکتا
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # شاید صرف "Check failed: code=1"
```

**حل:** مخصوص شرائط الگ چیک کریں
```python
# margin الگ سے
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Insufficient margin: need ${margin_needed:.2f}, have ${free_margin:.2f}")
```

**خطرہ 2: فرض کرنا توثیق کامیابی کی ضمانت دیتا ہے**
```python
# تصدیق pass مگر آرڈر پھر ناکام ہو سکتا ہے
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # چیک اور execution کے درمیان مارکیٹ بدل سکتی ہے
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # پھر ناکام ہو سکتا ہے
```

**حل:** آرڈر errors ہینڈل کریں
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order failed despite validation: {e}")
```

**خطرہ 3: صرف خرید آرڈرز کی توثیق کرنا**
```python
# can_open_position بنیادی طور پر BUY چیک
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# مگر SELL چاہیے ہو
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**حل:** margin کے لیے سمت سے آزاد validation
```python
# margin کی بنا پر BUY/SELL تقریباً یکساں
# volume اور margin ایک جیسے
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # دونوں سمتیں چلنی چاہئیں
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## مفید تجاویز

**ٹپ 1: محفوظ ٹریڈنگ ریپر**
```python
async def safe_buy_market(sugar, symbol, volume):
    """تصدیق کے ساتھ BUY کھولیں。"""
    # پہلے تصدیق
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # پوزیشن کھولیں
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# استعمال
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Opened: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```

**ٹپ 2: زیادہ سے زیادہ قابل تجارت والیوم تلاش کریں**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Find maximum volume that can be opened."""
    volume = start_volume

    # زیادہ سے زیادہ کے لیے binary search
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # آدھا آزمائیں
        volume = volume / 2

    return 0.01  # کم از کم

# استعمال
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximum volume: {max_vol} lots")
```

**ٹپ 3: پری ٹریڈ توثیق چیک لسٹ**
```python
async def validate_trade(sugar, symbol, volume):
    """Complete trade validation."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # چیک 1: سمبل موجود
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # چیک 2: پوزیشن کھل سکتی ہے
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # چیک 3: margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# استعمال
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validation: {message}")
print(f"Checks: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 مزید دیکھیں

- [calculate_required_margin](calculate_required_margin.md) - ضرورت کے مارجن کا حساب لگائیں
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - دستیاب مارجن چیک کریں
- [buy_market](../4.%20Simple_Trading/buy_market.md) - خرید پوزیشن کھولیں
- [calculate_position_size](calculate_position_size.md) - محفوظ پوزیشن کے سائز کا حساب لگائیں
