# সর্বোচ্চ Lot Size পাওয়া (`get_max_lot_size`)

> **Sugar method:** trading symbol-এর সর্বোচ্চ অনুমোদিত position size ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_max_lot_size(symbol)`
* **ফেরত দেয়:** সর্বোচ্চ volume, lot-এ (float)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `float` | সর্বোচ্চ volume, lot-এ (বেশিরভাগ forex pair-এর জন্য যেমন 100.0) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- broker-এর সর্বোচ্চ অনুমোদিত lot size আনে
- Symbol-specific constraint
- volume যাচাইয়ের জন্য অত্যন্ত গুরুত্বপূর্ণ
- symbol-এর trading parameter-এর অংশ

**গুরুত্বপূর্ণ আচরণ:**

- broker নির্ধারিত সর্বোচ্চ মান ফেরত দেয়
- প্রধান forex pair-এর ক্ষেত্রে সাধারণত 100.0 lot
- symbol-এর ধরন অনুযায়ী ভিন্ন হতে পারে
- এই সীমা ছাড়ালে order reject হয়
- SymbolInfo.volume_max-এর সমান

---

## ⚡ ভেতরে কীভাবে কাজ করে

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

**কলের ধাপ:**

1. Sugar SYMBOL_VOLUME_MAX property-সহ Service.get_symbol_double() call করে
2. Service অনুরোধটি Account.symbol_info_double()-এ পাঠায়
3. Account property enum-সহ gRPC request পাঠায়
4. Terminal symbol-এর সর্বোচ্চ volume আনে
5. float মান ফেরত দেয় (সর্বোচ্চ lot)

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## কখন ব্যবহার করবেন

**`get_max_lot_size()()` ব্যবহার করুন, যখন:**

- বড় position size যাচাই করা
- position size যাচাইয়ের ব্যবস্থা তৈরি করা
- Checking trading limits
- Clamping calculated volumes
- risk management system তৈরি করা

**ব্যবহার করবেন না, যখন:**

- SymbolInfo আগে থেকেই আছে (info.volume_max ব্যবহার করুন)
- ছোট position trade করলে (সীমায় পৌঁছানোর সম্ভাবনা কম)
- সর্বোচ্চ মান hardcode করা এবং জানা থাকলে
- Not validating volumes

---

## 🔗 উদাহরণ

### উদাহরণ ১: Check Maximum Lot Size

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

    print("সর্বোচ্চ lot size:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### উদাহরণ ২: Validate Volume Before Trading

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
    desired_volume = 150.0  # Too large

    # সর্বোচ্চ মান নিন
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lot সর্বোচ্চ সীমা {max_volume} ছাড়িয়ে গেছে")
        print(f"সর্বোচ্চ সীমায় কমানো হচ্ছে: {max_volume}")
        desired_volume = max_volume

    # এখন trade করা নিরাপদ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"order দেওয়া হয়েছে: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### উদাহরণ ৩: Clamp Calculated Volume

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

    # risk অনুযায়ী position size হিসাব করুন
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"হিসাব করা volume: {calculated_volume} lots")

    # সীমাগুলো নিন
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # নির্ধারিত সীমার মধ্যে রাখুন
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume সীমার মধ্যে আনা হয়েছে: {final_volume} lots")

    # নিরাপদ volume দিয়ে trade করুন
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"order দেওয়া হয়েছে: {ticket}")

# Output:
# হিসাব করুনd volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: সব symbol-এর সর্বোচ্চ সীমা একই ধরে নেওয়া**
```python
# ERROR: symbol অনুযায়ী সর্বোচ্চ সীমা ভিন্ন হয়
max_forex = 100.0  # Hardcoded for forex

# Crypto might আছে different max
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**সমাধান:** Always fetch dynamically
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**সাধারণ ভুল ২: ন্যূনতম সীমাও যাচাই না করা**
```python
# শুধু সর্বোচ্চ সীমা পরীক্ষা করা হচ্ছে
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# তবে ন্যূনতম সীমা 0.01 হতে পারে
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**সমাধান:** ন্যূনতম ও সর্বোচ্চ—দুটিই যাচাই করুন
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**সাধারণ ভুল ৩: rounding-এর সামান্য ভুলে সীমা ছাড়িয়ে যাওয়া**
```python
# floating point-এর কারণে হিসাব সামান্য বেশি হতে পারে
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# strict comparison ব্যর্থ হয়
if calculated > max_vol:
    # অকারণে নিচের দিকে round করে
```

**সমাধান:** আগে volume step অনুযায়ী round করুন
```python
info = await sugar.get_symbol_info("EURUSD")

# step অনুযায়ী round করুন
volume = round(calculated / info.volume_step) * info.volume_step

# এরপর সীমার মধ্যে আনুন
volume = min(volume, info.volume_max)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Volume validator helper**
```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume to constraints."""
    info = await sugar.get_symbol_info(symbol)

    # step অনুযায়ী round করুন
    volume = round(volume / info.volume_step) * info.volume_step

    # নির্ধারিত সীমার মধ্যে রাখুন
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# ব্যবহার
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"{desired} থেকে {safe_volume}-এ সমন্বয় করা হয়েছে")
```

**পরামর্শ ২: Get all volume constraints**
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

# ব্যবহার
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volume-এর সীমা: {constraints['range']}")
print(f"ধাপ: {constraints['step']}")
print(f"সম্ভাব্য মান: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**পরামর্শ ৩: Safe volume calculator**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calculate volume ensuring all constraints."""
    info = await sugar.get_symbol_info(symbol)

    # step অনুযায়ী round করুন
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # নির্ধারিত সীমার মধ্যে রাখুন
    if volume < info.volume_min:
        print(f"Volume {desired_volume}, ন্যূনতম {info.volume_min}-এর নিচে; ন্যূনতম মান ব্যবহার করা হচ্ছে")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume}, সর্বোচ্চ {info.volume_max}-এর বেশি; সর্বোচ্চ মান ব্যবহার করা হচ্ছে")
        volume = info.volume_max

    # চূড়ান্ত যাচাই
    if volume != desired_volume:
        print(f"সমন্বিত volume: {desired_volume} → {volume}")

    return volume

# ব্যবহার
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: সমন্বিত volume: 150.0 → 100.0
```

---

## 📚 আরও দেখুন

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - সম্পূর্ণ symbol info সংগ্রহ (includes volume_max)
- [calculate_position_size](calculate_position_size.md) - risk অনুযায়ী position size হিসাব করুন
- [can_open_position](can_open_position.md) - position খোলা যাবে কি না যাচাই করুন
