# Symbol មានឬអត់ (`is_symbol_available`)

> **វិធី Sugar៖** ពិនិត្យថា symbol ជួញដូរមាន ហើយអាចប្រើបាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.is_symbol_available(symbol)`
* **ត្រឡប់៖** ប៊ូលីន បញ្ជាក់ថា symbol មាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | — | symbol ជួញដូរដែលត្រូវពិនិត្យ (ឧ. "EURUSD") |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើ symbol មាន និងអាចប្រើបាន, `False` បើមិនអញ្ចឹង |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ពិនិត្យថា symbol មាននៅ broker
- ផ្ទៀងថា symbol អាចប្រើបានឥឡូវ
- ផ្ទៀងរហ័សមុនជួញដូរ
- ត្រឡប់ `bool` (`True`/`False`)

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ `False` បើ symbol មិនមាន
- ត្រឡប់ `False` បើ symbol ត្រូវបានបិទ
- ឈ្មោះ symbol ប្រកាន់អក្សរធំតូច
- សំណើតែមួយលឿន (មិនមែនជាបាច់)
- មិនពិនិត្យថាជួញដូរបានទេ (ពិនិត្យតែថាមាន)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.symbol_exist()` ជាមួយឈ្មោះ symbol
2. Service បញ្ជូនទៅ `Account.symbol_exist()`
3. Account ផ្ញើសំណើ gRPC ទៅ terminal
4. Terminal ពិនិត្យថា symbol មាន
5. ត្រឡប់ tuple `(exists: bool, unknown)`
6. Sugar ត្រឡប់ `exists` ជា `bool`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1672`
- Service៖ `src/pymt5/mt5_service.py:567`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## ពេលណាគួរប្រើ

**ប្រើ `is_symbol_available()` ពេល៖**

- ផ្ទៀងអ្វីដែលអ្នកបញ្ចូល មុនជួញដូរ
- ពិនិត្យថា symbol មាន មុនទាញព័ត៌មាន
- ការពារកំហុសក្នុងរង្វិលជុំជួញដូរ
- ផ្ទៀង symbol ក្នុងការកំណត់
- បង្កើតកម្មវិធីជួញដូរដែលសុវត្ថិភាព

**កុំប្រើពេល៖**

- អ្នកដឹងរួចថា symbol មាន (រំលងការពិនិត្យ)
- អ្នកត្រូវការព័ត៌មាន symbol ពេញ (ប្រើ `get_symbol_info()`)
- រាយ symbol ទាំងអស់ (ប្រើ `get_all_symbols()`)
- symbol សរសេរផ្ទាល់ ហើយអ្នកដឹងថាត្រឹមត្រូវ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ផ្ទៀង Symbol មុនជួញដូរ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Check if symbol exists
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} is available")

        # Safe to trade
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order placed: {ticket}")
    else:
        print(f"{symbol} not available on this broker")

# Output:
# EURUSD is available
# Order placed: 123456789
```

### ឧទាហរណ៍ 2៖ ផ្ទៀងអ្វីដែលអ្នកបញ្ចូល

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # User provides symbol
    user_symbol = input("Enter symbol: ").upper()

    # Validate
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Error: '{user_symbol}' is not available")
        print("Please check the symbol name and try again")
        return

    # Continue with valid symbol
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Example interaction:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Please check the symbol name and try again
```

### ឧទាហរណ៍ 3៖ ផ្ទៀងបញ្ជី Symbol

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

    # User's watchlist
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validate all symbols
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Valid symbols ({len(valid_symbols)}): {valid_symbols}")
    print(f"Invalid symbols ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ អក្សរធំតូច**

```python
# ERROR: Symbol case matters
exists = await sugar.is_symbol_available("eurusd")
# Returns False if broker uses "EURUSD"
```

**ដំណោះស្រាយ៖** ប្រើអក្សរធំជានិច្ច

```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**កំហុស 2៖ សន្មតថា «មាន» មានន័យថាជួញដូរបាន**

```python
# Symbol exists but might not be tradable right now
if await sugar.is_symbol_available("EURUSD"):
    # Symbol exists, but might be:
    # - Market closed
    # - Trading disabled
    # - Insufficient margin
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**ដំណោះស្រាយ៖** ចាប់កំហុសការជួញដូរដាច់ដោយឡែក

```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade failed: {e}")
```

**កំហុស 3៖ ពិនិត្យមុនរាល់ប្រតិបត្តិការ**

```python
# Redundant checks
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**ដំណោះស្រាយ៖** ពិនិត្យម្ដង រួចបន្ត

```python
# Single validation
if await sugar.is_symbol_available("EURUSD"):
    # All subsequent calls will work
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ផ្ទៀងជាមួយ symbol បម្រុង**

```python
async def get_symbol_with_fallback(primary, fallback):
    """Try primary symbol, fall back if unavailable."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} not available, using {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# Usage
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**គន្លឹះ 2៖ ផ្ទៀង symbol ច្រើន**

```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validate multiple symbols efficiently."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Usage
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Valid: {valid}")
print(f"Invalid: {invalid}")
```

**គន្លឹះ 3៖ យកព័ត៌មាន symbol ដោយសុវត្ថិភាព**

```python
async def get_symbol_info_safe(symbol: str):
    """Get symbol info with existence check."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# Usage
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Got info: {info.name}")
except ValueError as e:
    print(f"Error: {e}")
```

---

## 📚 មើលផងដែរ

- [get_symbol_info](get_symbol_info.md) — យកព័ត៌មាន symbol ពេញ
- [get_all_symbols](get_all_symbols.md) — រាយ symbol ទាំងអស់ដែលមាន
- [get_symbol_digits](get_symbol_digits.md) — យកខ្ទង់ទសភាគ
