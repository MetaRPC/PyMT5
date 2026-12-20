# سمبل کی معلومات حاصل کریں (`get_symbol_info`)

> **Sugar میتھڈ:** سمبل کے مکمل ٹریڈنگ پیرامیٹرز واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_symbol_info(symbol)`
* **واپسی:** `SymbolInfo` dataclass with trading parameters
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | ٹریڈنگ سمبل (مثال: `"EURUSD"`) |

---

## واپسی کی قدر

`SymbolInfo` dataclass with the following fields:

| Field | قسم | وضاحت |
|-------|------|-------------|
| `name` | `str` | Symbol name |
| `bid` | `float` | Current BID price |
| `ask` | `float` | Current ASK price |
| `spread` | `int` | Current spread in points |
| `digits` | `int` | Decimal places in price |
| `point` | `float` | Minimum price change (0.00001 for EURUSD) |
| `volume_min` | `float` | Minimum volume in lots |
| `volume_max` | `float` | Maximum volume in lots |
| `volume_step` | `float` | Volume step (e.g., 0.01) |
| `contract_size` | `float` | Contract size (100,000 for standard forex) |

**استثنا:**

- `ValueError` if symbol not found

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ایک کال میں مکمل پیرامیٹرز
- `SymbolInfo` آبجیکٹ
- الگ الگ کالز سے بہتر
- موجودہ قیمتیں اور ٹریڈ کی حدود

**اہم رویے:**

- سمبل نہ ہو تو `ValueError`
- موجودہ bid/ask
- volume حدود تصدیق کے لیے
- margin/pip کے لیے contract size

---

## ⚡ اندرونی کام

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

**کال چین:**

1. Sugar calls Service.get_symbol_params_many() with symbol filter
2. Service forwards to Account.symbol_params_many()
3. Account sends gRPC request to terminal
4. Sugar extracts 10 key fields from SymbolParams
5. `SymbolInfo` dataclass واپس

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## کب استعمال کریں

**`get_symbol_info()` استعمال کریں جب:**

- کئی پیرامیٹرز چاہیے
- ٹریڈ سے پہلے volume تصدیق
- pip ویلوز
- درست digits سے قیمت فارمیٹ
- ٹریڈ کی پابندیاں

**استعمال نہ کریں جب:**

- صرف قیمت (`get_bid()`/`get_ask()`)
- ایک پیرامیٹر (مخصوص میتھڈ)
- تمام سمبلز (`get_all_symbols()`)

---

## 🔗 مثالیں

### مثال 1: بنیادی symbol معلومات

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

    # EURUSD معلومات
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volume limits: {info.volume_min} - {info.volume_max}")
    print(f"Volume step: {info.volume_step}")
    print(f"Contract size: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### مثال 2: volume کی تصدیق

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

    # symbol info
    info = await sugar.get_symbol_info(symbol)

    # volume تصدیق
    if desired_volume < info.volume_min:
        print(f"Volume too small (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume too large (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # قریب ترین step پر گول
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume adjusted: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # اب trade محفوظ
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### مثال 3: pip value کا حساب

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

    # 1 lot کے لیے pip value
    # forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip Value (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Contract size: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot کے لیے
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## عام غلطیاں

**غلطی 1: ValueError نہ سنبھالنا**
```python
# غلط: سمبل موجود نہیں
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**حل:** try-except یا پہلے چیک
```python
# پہلے موجودگی چیک
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**غلطی 2: پرانی قیمتیں**
```python
# SymbolInfo قیمتیں snapshot ہیں
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid/ask اب 60 سیکنڈ پرانی!
```

**حل:** info تازہ کریں یا get_bid()/get_ask()
```python
# موجودہ قیمت کے لیے مخصوص میتھڈز
current_bid = await sugar.get_bid("EURUSD")

# یا symbol info تازہ کریں
info = await sugar.get_symbol_info("EURUSD")
```

**غلطی 3: point اور pip میں الجھنا**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = کم از کم قیمت تبدیلی (0.00001)
# Pip = 10 points (0.0001)

# points سے pips
spread_pips = info.spread / 10  # points → pips
```

---

## ماہرانہ تجاویز

**ٹپ 1: قیمتیں درست فارمیٹ**
```python
info = await sugar.get_symbol_info("EURUSD")

# فارمیٹ کے لیے digits
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")  # 1.08432 (5 decimals)
```

**ٹپ 2: volume تصدیق و ایڈجسٹ**
```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # min/max پر clamp
    volume = max(info.volume_min, min(desired, info.volume_max))

    # step پر گول
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**ٹپ 3: symbol info cache**
```python
# بار بار استعمال والے سمبلز cache
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# cache info استعمال
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 مزید دیکھیں

- [get_all_symbols](get_all_symbols.md) - List all available symbols
- [is_symbol_available](is_symbol_available.md) - Check if symbol exists
- [get_symbol_digits](get_symbol_digits.md) — صرف decimal places
- [get_min_stop_level](get_min_stop_level.md) — کم از کم SL/TP فاصلہ
