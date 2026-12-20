# យក Symbol ទាំងអស់ (`get_all_symbols`)

> **វិធី Sugar៖** ត្រឡប់បញ្ជី symbol ជួញដូរទាំងអស់ដែលមាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_all_symbols()`
* **ត្រឡប់៖** បញ្ជីឈ្មោះ symbol (string)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| — | — | ទេ | — | មិនត្រូវការប៉ារ៉ាម៉ែត្រ |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `List[str]` | បញ្ជីឈ្មោះ symbol ទាំងអស់ដែលមាន (ឧ. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ទាញបញ្ជី symbol ទាំងអស់ដែល broker មាន
- ទាញតាមទំព័រ
- ត្រឡប់ 100 symbol ក្នុងមួយទំព័រ
- សន្សំជាងសួរ symbol ម្ដងមួយ

**ឥរិយាបថសំខាន់៖**

- ដើរទំព័រដោយស្វ័យប្រវត្តិ
- ត្រឡប់ symbol ទាំងអស់ (មិនត្រឹមតែ symbol ដែលមើលឃើញ)
- ទាញ 100 symbol ក្នុងមួយសំណើ
- អាចត្រឡប់ symbol រាប់រយ
- ត្រឡប់តែឈ្មោះ symbol (មិនមែនព័ត៌មានពេញ)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**ខ្សែហៅ៖**

1. Sugar ចាប់ផ្តើមរង្វិលជុំទំព័រ (page=1, size=100)
2. Sugar ហៅ `Service.get_symbol_params_many()` ដោយគ្មានតម្រង
3. Service បញ្ជូនទៅ `Account.symbol_params_many()`
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Sugar យកឈ្មោះពី `SymbolParams` នីមួយៗ
6. បន្តទំព័ររហូតដល់បាន symbol ទាំងអស់
7. ត្រឡប់បញ្ជីឈ្មោះ symbol ពេញ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1642`
- Service៖ `src/pymt5/mt5_service.py:658`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_all_symbols()` ពេល៖**

- បង្កើត UI ជ្រើស symbol
- ស្កេន symbol ទាំងអស់រកឱកាស
- ផ្ទៀងបញ្ជី symbol
- ស្វែងរក symbol ដែលមាន
- បំពេញឈ្មោះ symbol ពេលអ្នកវាយ

**កុំប្រើពេល៖**

- អ្នកត្រូវការ symbol ជាក់លាក់ (សរសេរឈ្មោះផ្ទាល់)
- អ្នកត្រូវការតែគូ forex (ប្រើវិធីត្រង)
- អ្នកត្រូវការព័ត៌មាន symbol ពេញ (ប្រើ `get_symbol_info()`)
- ពិនិត្យថា symbol មួយមានឬអត់ (ប្រើ `is_symbol_available()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ រាយ Symbol ទាំងអស់ដែលមាន

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all symbols
    symbols = await sugar.get_all_symbols()

    print(f"Total symbols available: {len(symbols)}")
    print(f"First 10 symbols: {symbols[:10]}")

# Output:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### ឧទាហរណ៍ 2៖ រកតែគូ Forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all symbols
    all_symbols = await sugar.get_all_symbols()

    # Common forex currency codes
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filter forex pairs (both currencies in common list)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Forex pairs: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### ឧទាហរណ៍ 3៖ ស្វែង Symbol ជាក់លាក់

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all symbols
    all_symbols = await sugar.get_all_symbols()

    # Find gold symbols
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Gold symbols: {gold_symbols}")

    # Find EUR pairs
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR pairs ({len(eur_pairs)}): {eur_pairs}")

    # Find crypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ រំពឹងលទ្ធផលតម្រៀបរួច**

```python
# Symbols may not be in alphabetical order
symbols = await sugar.get_all_symbols()
# Order depends on broker's response
```

**ដំណោះស្រាយ៖** តម្រៀបដោយខ្លួនឯង បើអ្នកត្រូវការ

```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**កំហុស 2៖ មិនរក្សាទុកលទ្ធផល**

```python
# Fetching all symbols repeatedly is slow
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # Do something with symbols
```

**ដំណោះស្រាយ៖** រក្សាទុកបញ្ជី

```python
# Fetch once
symbols_cache = await sugar.get_all_symbols()

# Use cached list
for i in range(10):
    # Use symbols_cache
    pass
```

**កំហុស 3៖ សន្មតថា symbol ទាំងអស់ជួញដូរបាន**

```python
# Not all symbols may be currently tradable
symbols = await sugar.get_all_symbols()

# Some might be disabled or restricted
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**ដំណោះស្រាយ៖** ពិនិត្យថា symbol ប្រើបានសិន

```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Check availability
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Now safe to trade
        pass
```

---

## គន្លឹះ

**គន្លឹះ 1៖ រក្សាទុក symbol ជាមួយ TTL**

```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Get symbols with 1-hour cache."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Usage
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**គន្លឹះ 2៖ ដាក់ symbol ជាក្រុមតាមប្រភេទ**

```python
from collections import defaultdict

async def group_symbols_by_type():
    """Group symbols into categories."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbols")
```

**គន្លឹះ 3៖ បំពេញឈ្មោះ symbol**

```python
async def autocomplete_symbol(prefix: str):
    """Autocomplete symbol names."""
    all_symbols = await sugar.get_all_symbols()

    # Find matches
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Return top 10 matches

# Usage
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 មើលផងដែរ

- [get_symbol_info](get_symbol_info.md) — យកប៉ារ៉ាម៉ែត្រ symbol ពេញ
- [is_symbol_available](is_symbol_available.md) — ពិនិត្យថា symbol មាន
- [get_symbol_digits](get_symbol_digits.md) — យកខ្ទង់ទសភាគរបស់ symbol
