# کم سے کم stop level حاصل کریں (`get_min_stop_level`)

> **Sugar میتھڈ:** SL/TP کے لیے کم سے کم فاصلہ (points) واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_min_stop_level(symbol)`
* **واپسی:** Minimum stop level in points (integer)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | ٹریڈنگ سمبل (مثال: `"EURUSD"`) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `int` | Minimum stop level in points (0 means no restriction) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- قیمت اور SL/TP کے درمیان کم از کم فاصلہ
- points میں (pips نہیں)
- SL/TP کی تصدیق
- بروکر کی پابندی

**اہم رویے:**

- کوئی پابندی نہ ہو تو 0
- points میں (EURUSD: 1 point = 0.00001)
- SL اور TP دونوں پر ایک ہی کم از کم
- کھولنے کی قیمت نہیں، موجودہ قیمت سے
- خلاف ورزی پر آرڈر مسترد

---

## ⚡ اندرونی کام

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**کال چین:**

1. Sugar calls Service.get_symbol_integer() with SYMBOL_TRADE_STOPS_LEVEL property
2. Service forwards to Account.symbol_info_integer()
3. Account sends gRPC request with property enum
4. Terminal retrieves minimum stop level for symbol
5. پوائنٹس میں integer واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## کب استعمال کریں

**`get_min_stop_level()` استعمال کریں جب:**

- Validating SL/TP before order placement
- Calculating safe SL/TP distances
- Building order validation logic
- Error prevention in automated trading
- Adjusting SL/TP to broker requirements

**استعمال نہ کریں جب:**

- Broker has no restrictions (returns 0 anyway)
- Already know the minimum level
- Not using SL/TP in orders
- صرف SL/TP کے بغیر مارکیٹ آرڈرز

---

## 🔗 مثالیں

### مثال 1: کم از کم stop level چیک

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # کم از کم stop level
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: No minimum stop level restriction")
    else:
        print(f"{symbol}: Minimum stop level = {min_level} points")

        # points → قیمت کے لیے symbol info
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimum SL/TP distance: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### مثال 2: آرڈر سے پہلے SL/TP تصدیق

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # موجودہ قیمت اور کم از کم
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # مطلوبہ SL: قیمت سے 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # تصدیق
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL too close to price")
        print(f"Desired: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # کم از کم پر ایڈجسٹ
        adjusted_sl = bid - (min_level * info.point)
        print(f"Adjusted SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL validation passed")

        # آرڈر لگانا محفوظ
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# غلط: SL قیمت کے بہت قریب
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### مثال 3: محفوظ SL/TP کیلکولیٹر

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ضروریات
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # صارف 50 pips SL/TP چاہتا ہے
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # کم از کم سے موازنہ
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_pips} to {actual_points/10} pips (broker minimum)")

    # BUY آرڈر کے لیے SL/TP
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # آرڈر لگائیں
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order placed: {ticket}")
```

---

## عام غلطیاں

**غلطی 1: points اور pips میں الجھنا**
```python
# غلط: min_level points میں ہے، pips میں نہیں
min_level = await sugar.get_min_stop_level("EURUSD")
# 20 (پوائنٹس) واپس، 2 (پپس) نہیں

# 20 points کی بجائے 20 pips دور SL
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # غلط! بہت دور
```

**حل:** براہ راست points استعمال کریں
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# درست: min_level پہلے سے points میں
sl = bid - (min_level * info.point)
```

**غلطی 2: صفر چیک نہ کرنا**
```python
# فرض: کم از کم ہمیشہ موجود
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 ہو تو کم از کم نہیں
# تصدیق کی منطق غلط ہو سکتی ہے
if desired_points < min_level:  # min_level=0 ہو تو ہمیشہ False
    print("Too close")
```

**حل:** صفر واضح طور پر چیک کریں
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Too close, minimum is {min_level} points")
```

**غلطی 3: موجودہ کی بجائے open price**
```python
# غلط: کم از کم موجودہ قیمت سے، open سے نہیں
open_price = 1.08500
sl = open_price - (min_level * info.point)

# قیمت بدلے تو SL کم از کم توڑ سکتا ہے
```

**حل:** ہمیشہ موجودہ مارکیٹ قیمت
```python
# BUY پوزیشن (BID سے موازنہ)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL پوزیشن (ASK سے موازنہ)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## ماہرانہ تجاویز

**ٹپ 1: SL/TP validator helper**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """SL/TP کم از کم فاصلے پر پورا اترتے ہیں یا نہیں."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # کوئی پابندی نہیں

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL چیک
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL too close: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP چیک
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP too close: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# استعمال
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**ٹپ 2: خودکار کم از کم ایڈجسٹ**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """SL/TP کم از کم ضرورت پوری کرے."""
    min_level = await sugar.get_min_stop_level(symbol)

    # مطلوب یا کم از کم میں سے بڑا
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_points} to {actual_points} points (broker minimum)")

    return actual_points

# استعمال
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**ٹپ 3: points سے قیمت helper**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """کم از کم فاصلے کے ساتھ SL/TP قیمتیں."""
    # کم از کم لے کر ایڈجسٹ
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# استعمال
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 مزید دیکھیں

- [get_symbol_info](get_symbol_info.md) — symbol پیرامیٹر (point سمیت)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP کے ساتھ BUY
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — پوزیشن پر SL/TP
