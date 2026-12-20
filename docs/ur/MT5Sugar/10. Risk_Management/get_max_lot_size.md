# زیادہ سے زیادہ lot سائز (`get_max_lot_size`)

> **Sugar میتھڈ:** سمبل کے لیے زیادہ سے زیادہ lot volume واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_max_lot_size(symbol)`
* **واپسی:** Maximum volume in lots (float)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Maximum volume in lots (e.g., 100.0 for most forex pairs) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- بروکر کا زیادہ سے زیادہ lot
- سمبل کی پابندی
- volume تصدیق کے لیے
- سمبل ٹریڈ پیرامیٹرز کا حصہ

**اہم رویے:**

- بروکر کا زیادہ سے زیادہ
- forex majors پر عام طور پر 100.0
- سمبل کی قسم کے مطابق فرق
- حد سے زیادہ پر مسترد
- `SymbolInfo.volume_max` جیسا

---

## ⚡ اندرونی کام

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**کال چین:**

1. Sugar calls Service.get_symbol_double() with SYMBOL_VOLUME_MAX property
2. Service forwards to Account.symbol_info_double()
3. Account sends gRPC request with property enum
4. Terminal retrieves maximum volume for symbol
5. float واپس (زیادہ سے زیادہ lots)

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## کب استعمال کریں

**`get_max_lot_size()` استعمال کریں جب:**

- بڑے سائز کی تصدیق
- سائز validators
- ٹریڈ حدود چیک
- حساب شدہ volume clamp
- رسک مینجمنٹ سسٹم

**استعمال نہ کریں جب:**

- `SymbolInfo` موجود (`info.volume_max`)
- چھوٹی پوزیشنز (حد تک نہیں)
- زیادہ سے زیادہ معلوم/ہارڈ کوڈ
- volume تصدیق نہیں

---

## 🔗 مثالیں

### مثال 1: زیادہ سے زیادہ lot سائز چیک

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Maximum lot sizes:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### مثال 2: ٹریڈ سے پہلے volume تصدیق

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # بہت بڑا

    # زیادہ سے زیادہ
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lots exceeds maximum of {max_volume}")
        print(f"Reducing to maximum: {max_volume}")
        desired_volume = max_volume

    # اب trade محفوظ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order placed: {ticket} ({desired_volume} lots)")

# Output:
# غلط: 150.0 lots زیادہ سے زیادہ 100.0 سے زیادہ
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### مثال 3: حساب شدہ volume clamp

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # رسک پر position size
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # زیادہ رسک
        sl_pips=10  # تنگ SL
    )

    print(f"Calculated volume: {calculated_volume} lots")

    # حدود
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # رینج پر clamp
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume clamped to: {final_volume} lots")

    # محفوظ volume سے trade
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order placed: {ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## عام غلطیاں

**غلطی 1: سب سمبلز پر یکساں زیادہ سے زیادہ**
```python
# غلط: زیادہ سے زیادہ سمبل کے لحاظ سے بدلتا ہے
max_forex = 100.0  # forex کے لیے ہارڈ کوڈ

# crypto کا max مختلف ہو سکتا ہے
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # ناکام ہو سکتا ہے
```

**حل:** ہمیشہ dynamic fetch
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**غلطی 2: کم از کم بھی نہ چیک کرنا**
```python
# صرف زیادہ سے زیادہ چیک
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# کم از کم 0.01 ہو سکتا ہے
await sugar.buy_market("EURUSD", volume=volume)  # ناکام
```

**حل:** min اور max دونوں چیک
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**غلطی 3: چھوٹی rounding سے زیادہ**
```python
# floating point سے حساب تھوڑا زیادہ
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# سخت موازنہ ناکام
if calculated > max_vol:
    # بے وجہ نیچے گول
```

**حل:** پہلے volume step پر گول
```python
info = await sugar.get_symbol_info("EURUSD")

# step پر گول
volume = round(calculated / info.volume_step) * info.volume_step

# پھر clamp
volume = min(volume, info.volume_max)
```

---

## ماہرانہ تجاویز

**ٹپ 1: volume validator helper**
```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume to constraints."""
    info = await sugar.get_symbol_info(symbol)

    # step پر گول
    volume = round(volume / info.volume_step) * info.volume_step

    # رینج پر clamp
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# استعمال
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Adjusted from {desired} to {safe_volume}")
```

**ٹپ 2: تمام volume رکاوٹیں**
```python
async def get_volume_constraints(sugar, symbol):
    """Get all volume-related constraints."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# استعمال
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volume range: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Possible values: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**ٹپ 3: محفوظ volume کیلکولیٹر**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calculate volume ensuring all constraints."""
    info = await sugar.get_symbol_info(symbol)

    # step پر گول
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # رینج پر clamp
    if volume < info.volume_min:
        print(f"Volume {desired_volume} below minimum {info.volume_min}, using minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} above maximum {info.volume_max}, using maximum")
        volume = info.volume_max

    # آخری تصدیق
    if volume != desired_volume:
        print(f"Adjusted volume: {desired_volume} → {volume}")

    return volume

# استعمال
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## 📚 مزید دیکھیں

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — مکمل symbol info (volume_max سمیت)
- [calculate_position_size](calculate_position_size.md) - Calculate position size with risk
- [can_open_position](can_open_position.md) - Validate if position can be opened
