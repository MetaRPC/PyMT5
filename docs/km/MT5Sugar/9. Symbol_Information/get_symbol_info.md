# យកព័ត៌មាន Symbol (`get_symbol_info`)

> **វិធី Sugar៖** ត្រឡប់ប៉ារ៉ាម៉ែត្រជួញដូរពេញលេញសម្រាប់ symbol។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_symbol_info(symbol)`
* **ត្រឡប់៖** dataclass `SymbolInfo` ជាមួយប៉ារ៉ាម៉ែត្រជួញដូរ
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | — | symbol ជួញដូរ (ឧ. "EURUSD") |

---

## តម្លៃត្រឡប់

dataclass `SymbolInfo` មានវាលដូចខាងក្រោម៖

| វាល | ប្រភេទ | ការពិពណ៌នា |
|-------|------|-------------|
| `name` | `str` | ឈ្មោះ symbol |
| `bid` | `float` | តម្លៃ bid បច្ចុប្បន្ន |
| `ask` | `float` | តម្លៃ ask បច្ចុប្បន្ន |
| `spread` | `int` | spread បច្ចុប្បន្នជា point |
| `digits` | `int` | ខ្ទង់ទសភាគក្នុងតម្លៃ |
| `point` | `float` | ជំហានតម្លៃតូចបំផុត (0.00001 សម្រាប់ EURUSD) |
| `volume_min` | `float` | volume អប្បបរមាជា lot |
| `volume_max` | `float` | volume អតិបរមាជា lot |
| `volume_step` | `float` | ជំហាន volume (ឧ. 0.01) |
| `contract_size` | `float` | ទំហំកិច្ចសន្យា (100,000 សម្រាប់ forex ស្តង់ដារ) |

**បោះ៖**

- `ValueError` បើរក symbol មិនឃើញ

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ទាញប៉ារ៉ាម៉ែត្រ symbol ពេញក្នុងការហៅតែមួយ
- ត្រឡប់ object `SymbolInfo`
- សន្សំជាងហៅវិធីដាច់ៗច្រើនដង
- រួមតម្លៃបច្ចុប្បន្ន និងដែនកំណត់ជួញដូរ

**ឥរិយាបថសំខាន់៖**

- បោះ `ValueError` បើ symbol មិនមាន
- ត្រឡប់តម្លៃបច្ចុប្បន្ន (bid/ask)
- រួមដែនកំណត់ volume សម្រាប់ផ្ទៀង
- ទំហំកិច្ចសន្យាសម្រាប់គណនា margin/pip

---

## ⚡ នៅខាងក្នុង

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

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_params_many()` ដោយតម្រង symbol
2. Service បញ្ជូនទៅ `Account.symbol_params_many()`
3. Account ផ្ញើសំណើ gRPC ទៅ terminal
4. Sugar យកវាលសំខាន់ 10 ពី `SymbolParams`
5. ត្រឡប់ dataclass `SymbolInfo`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass៖ `src/pymt5/mt5_sugar.py:179`
- Service៖ `src/pymt5/mt5_service.py:658`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_symbol_info()` ពេល៖**

- អ្នកត្រូវការប៉ារ៉ាម៉ែត្រ symbol ច្រើន
- ផ្ទៀង volume មុនជួញដូរ
- គណនាតម្លៃ pip
- រៀបទម្រង់តម្លៃជាមួយ digits ត្រឹមត្រូវ
- ពិនិត្យកំណត់ការជួញដូរ

**កុំប្រើពេល៖**

- ត្រូវការតែតម្លៃបច្ចុប្បន្ន (ប្រើ `get_bid()`/`get_ask()`)
- ត្រូវការតែប៉ារ៉ាម៉ែត្រមួយ (ប្រើវិធីជាក់លាក់)
- ត្រូវការ symbol ទាំងអស់ (ប្រើ `get_all_symbols()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ព័ត៌មាន Symbol មូលដ្ឋាន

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

    # Get EURUSD information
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

### ឧទាហរណ៍ 2៖ ផ្ទៀង Volume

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

    # Get symbol info
    info = await sugar.get_symbol_info(symbol)

    # Validate volume
    if desired_volume < info.volume_min:
        print(f"Volume too small (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume too large (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Round to nearest step
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume adjusted: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Now safe to trade
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### ឧទាហរណ៍ 3៖ គណនាតម្លៃ Pip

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

    # Calculate pip value for 1 lot
    # For forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip Value (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Contract size: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # For 0.1 lot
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

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនចាប់ ValueError**

```python
# ERROR: Symbol doesn't exist
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**ដំណោះស្រាយ៖** រុំ try-except ឬពិនិត្យសិន

```python
# Check if exists first
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**កំហុស 2៖ ប្រើតម្លៃចាស់**

```python
# Prices in SymbolInfo are snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid and info.ask are 60 seconds old now!
```

**ដំណោះស្រាយ៖** ទាញព័ត៌មានឡើងវិញ ឬប្រើ `get_bid()`/`get_ask()`

```python
# For current price, use dedicated methods
current_bid = await sugar.get_bid("EURUSD")

# Or refresh symbol info
info = await sugar.get_symbol_info("EURUSD")
```

**កំហុស 3៖ ច្រឡំ point និង pip**

point មិនមែន pip។ point ជាការប្រែតម្លៃអប្បបរមា ហើយ pip ជា 10 point។

```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimum price change (0.00001)
# Pip = 10 points (0.0001)

# Calculate pips from points
spread_pips = info.spread / 10  # Convert points to pips
```

---

## គន្លឹះ

**គន្លឹះ 1៖ រៀបទម្រង់តម្លៃឱ្យត្រឹមត្រូវ**

```python
info = await sugar.get_symbol_info("EURUSD")

# Use digits for formatting
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")  # 1.08432 (5 decimals)
```

**គន្លឹះ 2៖ ផ្ទៀង និងកែ volume**

```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # Clamp to min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Round to step
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**គន្លឹះ 3៖ រក្សាទុកព័ត៌មាន symbol**

```python
# Cache frequently used symbols
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Use cached info
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 មើលផងដែរ

- [get_all_symbols](get_all_symbols.md) — រាយ symbol ទាំងអស់ដែលមាន
- [is_symbol_available](is_symbol_available.md) — ពិនិត្យថា symbol មាន
- [get_symbol_digits](get_symbol_digits.md) — យកតែខ្ទង់ទសភាគ
- [get_min_stop_level](get_min_stop_level.md) — យកចម្ងាយ SL/TP អប្បបរមា
