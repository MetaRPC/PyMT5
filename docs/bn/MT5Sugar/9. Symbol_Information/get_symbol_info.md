# Symbol-এর তথ্য দেখুন (`get_symbol_info`)

> **Sugar method:** symbol-এর সম্পূর্ণ trading parameter ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_symbol_info(symbol)`
* **ফেরত দেয়:** trading parameter-সহ `SymbolInfo` dataclass
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |

---

## Return value

নিচের field-গুলোসহ `SymbolInfo` dataclass:

| Field | Type | বিবরণ |
|-------|------|-------------|
| `name` | `str` | সিম্বলের নাম |
| `bid` | `float` | বর্তমান BID price |
| `ask` | `float` | বর্তমান ASK price |
| `spread` | `int` | বর্তমান spread points-এ |
| `digits` | `int` | price-এর দশমিক ঘরের সংখ্যা |
| `point` | `float` | price-এর ন্যূনতম পরিবর্তন (EURUSD-এর জন্য 0.00001) |
| `volume_min` | `float` | ন্যূনতম volume, lot-এ |
| `volume_max` | `float` | সর্বোচ্চ volume, lot-এ |
| `volume_step` | `float` | volume-এর ধাপ (যেমন 0.01) |
| `contract_size` | `float` | contract size (standard forex-এর জন্য 100,000) |

**যে error হতে পারে:**

- symbol না পেলে `ValueError`

---

## 🏛️ মূল কথা

**এটি যা করে:**

- একটি call-এ symbol-এর সম্পূর্ণ parameter আনে
- গঠিত `SymbolInfo` object ফেরত দেয়
- আলাদা আলাদা call করার চেয়ে বেশি কার্যকর
- বর্তমান price ও trading-এর সীমাবদ্ধতা অন্তর্ভুক্ত করে

**গুরুত্বপূর্ণ আচরণ:**

- symbol না থাকলে ValueError দেয়
- বর্তমান price (bid/ask) ফেরত দেয়
- যাচাইয়ের জন্য volume-এর সীমা অন্তর্ভুক্ত করে
- margin/pip হিসাবের জন্য contract size

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**কলের ধাপ:**

1. Sugar symbol filter-সহ Service.get_symbol_params_many() call করে
2. Service অনুরোধটি Account.symbol_params_many()-এ পাঠায়
3. Account terminal-এ gRPC request পাঠায়
4. Sugar SymbolParams থেকে ১০টি গুরুত্বপূর্ণ field বের করে
5. Returns SymbolInfo dataclass

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## কখন ব্যবহার করবেন

**`get_symbol_info()()` ব্যবহার করুন, যখন:**

- একসঙ্গে একাধিক symbol parameter দরকার হলে
- trading-এর আগে volume যাচাই করা
- Calculating pip values
- সঠিক digits দিয়ে price format করা
- Checking trading constraints

**ব্যবহার করবেন না, যখন:**

- শুধু বর্তমান price দরকার হলে (`get_bid()`/`get_ask()` ব্যবহার করুন)
- শুধু একটি parameter দরকার হলে নির্দিষ্ট method ব্যবহার করুন
- সব symbol দরকার হলে (`get_all_symbols()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: symbol-এর প্রাথমিক তথ্য

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD-এর তথ্য নিন
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volume-এর সীমা: {info.volume_min} - {info.volume_max}")
    print(f"Volume-এর ধাপ: {info.volume_step}")
    print(f"চুক্তির আকার: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# চুক্তির আকার: 100000.0
```

### উদাহরণ ২: Volume Validation

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # symbol-এর তথ্য নিন
    info = await sugar.get_symbol_info(symbol)

    # যাচাই করুন volume
    if desired_volume < info.volume_min:
        print(f"Volume খুব কম (সর্বনিম্ন: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume খুব বেশি (সর্বোচ্চ: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # কাছের step-এ round করুন
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume সমন্বয় করা হয়েছে: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # এখন trade করা নিরাপদ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### উদাহরণ ৩: Calculate Pip Value

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 1 lot-এর pip value হিসাব করুন
    # forex-এর জন্য: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol}-এর pip value (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  চুক্তির আকার: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # For 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} প্রতি pip")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   চুক্তির আকার: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Not handling ValueError**
```python
# ERROR: symbol নেই
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD পাওয়া যায়নি"
```

**সমাধান:** try-except-এ wrap করুন অথবা আগে যাচাই করুন
```python
# আগে আছে কি না যাচাই করুন
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**সাধারণ ভুল ২: Using stale prices**
```python
# SymbolInfo-তে থাকা price snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid ও info.ask এখন 60 সেকেন্ড পুরোনো!
```

**সমাধান:** info refresh করুন অথবা get_bid()/get_ask() ব্যবহার করুন
```python
# বর্তমান price-এর জন্য নির্দিষ্ট method ব্যবহার করুন
current_bid = await sugar.get_bid("EURUSD")

# অথবা symbol info refresh করুন
info = await sugar.get_symbol_info("EURUSD")
```

**সাধারণ ভুল ৩: Confusing point and pip**
```python
# Point আর Pip এক নয়
info = await sugar.get_symbol_info("EURUSD")

# Point = price-এর ন্যূনতম পরিবর্তন (0.00001)
# Pip = 10 points (0.0001)

# points থেকে pips হিসাব করুন
spread_pips = info.spread / 10  # Convert points to pips
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Format prices correctly**
```python
info = await sugar.get_symbol_info("EURUSD")

# formatting-এর জন্য digits ব্যবহার করুন
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")  # 1.08432 (5 decimals)
```

**পরামর্শ ২: Validate and adjust volume**
```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # Clamp to min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # step অনুযায়ী round করুন
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**পরামর্শ ৩: Cache symbol info**
```python
# প্রায়ই ব্যবহৃত symbol cache করুন
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# cache করা তথ্য ব্যবহার করুন
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 আরও দেখুন

- [get_all_symbols](get_all_symbols.md) - সব উপলভ্য symbol-এর list দেখুন
- [is_symbol_available](is_symbol_available.md) - symbol আছে কি না পরীক্ষা করুন
- [get_symbol_digits](get_symbol_digits.md) - শুধু দশমিক ঘরের সংখ্যা দেখুন
- [get_min_stop_level](get_min_stop_level.md) - SL/TP-এর ন্যূনতম দূরত্ব দেখুন
