# យកទំហំ Lot អតិបរមា (`get_max_lot_size`)

> **វិធី Sugar៖** ត្រឡប់ទំហំទីតាំងអតិបរមាដែលអនុញ្ញាត សម្រាប់ symbol ជួញដូរ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_max_lot_size(symbol)`
* **ត្រឡប់៖** volume អតិបរមាជា lot (`float`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | - | symbol ជួញដូរ (ឧ. "EURUSD") |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | volume អតិបរមាជា lot (ឧ. 100.0 សម្រាប់គូ forex ភាគច្រើន) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទំហំ lot អតិបរមាដែល broker អនុញ្ញាត
- ដែនកំណត់តាម symbol
- ចាំបាច់សម្រាប់ផ្ទៀង volume
- ជាផ្នែកនៃប៉ារ៉ាម៉ែត្រជួញដូររបស់ symbol

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់អតិបរមាដែល broker កំណត់
- ជាទូទៅ 100.0 lot សម្រាប់គូ forex សំខាន់
- អាចខុសគ្នាតាមប្រភេទ symbol
- លើសដែននេះ order ត្រូវបានបដិសេធ
- ដូច `SymbolInfo.volume_max`

---

## ⚡ នៅខាងក្នុង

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

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_double()` ជាមួយលក្ខណៈ `SYMBOL_VOLUME_MAX`
2. Service បញ្ជូនទៅ `Account.symbol_info_double()`
3. Account ផ្ញើសំណើ gRPC ជាមួយ enum លក្ខណៈ
4. Terminal យក volume អតិបរមាសម្រាប់ symbol
5. ត្រឡប់តម្លៃ `float` (lot អតិបរមា)

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1821`
- Service៖ `src/pymt5/mt5_service.py:474`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_max_lot_size()` ពេល៖**

- ផ្ទៀងទំហំទីតាំងធំ
- សង់កម្មវិធីផ្ទៀងទំហំទីតាំង
- ពិនិត្យដែនកំណត់ជួញដូរ
- តម្រឹម volume ដែលបានគណនា
- សង់ប្រព័ន្ធគ្រប់គ្រងហានិភ័យ

**កុំប្រើពេល៖**

- អ្នកមាន `SymbolInfo` រួចហើយ (ប្រើ `info.volume_max`)
- ជួញដូរទីតាំងតូច (មិនសូវប៉ះដែនកំណត់)
- អតិបរមាសរសេរជាប់ក្នុងកូដ ហើយអ្នកដឹងរួច
- មិនផ្ទៀង volume

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យទំហំ Lot អតិបរមា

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

### ឧទាហរណ៍ 2៖ ផ្ទៀង Volume មុនជួញដូរ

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

    # Get maximum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERROR: {desired_volume} lots exceeds maximum of {max_volume}")
        print(f"Reducing to maximum: {max_volume}")
        desired_volume = max_volume

    # Now safe to trade
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Order placed: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### ឧទាហរណ៍ 3៖ តម្រឹម Volume ដែលបានគណនា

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

    # Calculate position size based on risk
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"Calculated volume: {calculated_volume} lots")

    # Get limits
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Clamp to range
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume clamped to: {final_volume} lots")

    # Trade with safe volume
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Order placed: {ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ គិតថាអតិបរមាដូចគ្នាគ្រប់ symbol**

```python
# ERROR: Maximum varies by symbol
max_forex = 100.0  # Hardcoded for forex

# Crypto might have different max
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**ដំណោះស្រាយ៖** យកថាមវន្តជានិច្ច

```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**កំហុស 2៖ មិនពិនិត្យអប្បបរមាផង**

```python
# Only checking maximum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# But minimum might be 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**ដំណោះស្រាយ៖** ពិនិត្យទាំងអប្បបរមា និងអតិបរមា

```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**កំហុស 3៖ លើសបន្តិចដោយកំហុសបង្គត់**

```python
# Calculation might slightly exceed due to floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Strict comparison fails
if calculated > max_vol:
    # Rounds down unnecessarily
```

**ដំណោះស្រាយ៖** បង្គត់តាម `volume_step` សិន

```python
info = await sugar.get_symbol_info("EURUSD")

# Round to step
volume = round(calculated / info.volume_step) * info.volume_step

# Then clamp
volume = min(volume, info.volume_max)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍ជំនួយផ្ទៀង volume**

```python
async def validate_volume(sugar, symbol, volume):
    """Validate and adjust volume to constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Round to step
    volume = round(volume / info.volume_step) * info.volume_step

    # Clamp to range
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Usage
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Adjusted from {desired} to {safe_volume}")
```

**គន្លឹះ 2៖ យកដែនកំណត់ volume ទាំងអស់**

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

# Usage
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Volume range: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Possible values: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**គន្លឹះ 3៖ គណនា volume ដែលមានសុវត្ថិភាព**

```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calculate volume ensuring all constraints."""
    info = await sugar.get_symbol_info(symbol)

    # Round to step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Clamp to range
    if volume < info.volume_min:
        print(f"Volume {desired_volume} below minimum {info.volume_min}, using minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} above maximum {info.volume_max}, using maximum")
        volume = info.volume_max

    # Final validation
    if volume != desired_volume:
        print(f"Adjusted volume: {desired_volume} → {volume}")

    return volume

# Usage
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## 📚 មើលផងដែរ

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — យកព័ត៌មាន symbol ពេញ (រួម `volume_max`)
- [calculate_position_size](calculate_position_size.md) — គណនាទំហំទីតាំងតាមហានិភ័យ
- [can_open_position](can_open_position.md) — ផ្ទៀងថាបើកទីតាំងបានឬទេ
