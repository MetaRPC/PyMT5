# Kunin ang Lahat ng Simbolo (`get_all_symbols`)

> **Metodong Sugar:** Kinukuha ang listahan ng lahat ng simbolong available sa terminal.

**Impormasyon ng API:**

* **Metode:** `sugar.get_all_symbols()`
* **Ibinabalik:** Listahan ng pangalan ng simbolo (`List[str]`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Mga Parameter

Walang parameter na kailangan.

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `List[str]` | Lahat ng available na simbolo (hal., ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kumpletong listahan ng simbolong available sa broker
- Optimized na batch fetch na may pagination
- 100 simbolo bawat pahina
- Mas mabisa kaysa isa-isang query

**Mahahalagang asal:**

- Awtomatikong humahawak ng pagination
- LAHAT ng simbolo (hindi lang visible sa Market Watch)
- 100 simbolo bawat request
- Puwedeng daan-daang simbolo
- Pangalan ng simbolo lang (hindi buong info)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_all_symbols()
    ↓ umuulit na may pagination (100 bawat pahina)
    ↓ tumatawag sa
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ tumatawag sa
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ kinukuha ang pangalan ng simbolo mula sa SymbolParams
```

**Kadena ng tawag:**

1. Nagsisimula ang Sugar ng pagination loop (`page=1`, `size=100`)
2. Tinatawag ng Sugar ang `Service.get_symbol_params_many()` nang walang filter
3. Ipinapasa ng Service sa `Account.symbol_params_many()`
4. Nagpapadala ang Account ng gRPC request sa terminal
5. Kinukuha ng Sugar ang `name` mula sa bawat `SymbolParams`
6. Nagpapatuloy ang pagination hanggang makuha ang lahat ng simbolo
7. Ibinabalik ang kumpletong listahan ng pangalan ng simbolo

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kailan Gamitin

**Gamitin ang `get_all_symbols()` kapag:**

- UI para pumili ng simbolo
- I-scan ang lahat ng simbolo para sa opportunity
- I-validate ang listahan ng simbolo
- Tuklasin ang available na instrument
- Autocomplete ng simbolo

**Huwag gamitin kapag:**

- Ilang simbolo lang (i-hardcode)
- Forex pairs lang (gumamit ng filter)
- Buong info ng simbolo (gamitin ang `get_symbol_info()`)
- Isa lang ang susuriin (gamitin ang `is_symbol_available()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Lista ng Lahat ng Simbolo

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

### Halimbawa 2: Hanapin ang Forex Pairs Lang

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

### Halimbawa 3: Maghanap ng Partikular na Simbolo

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

## Karaniwang Mali

**Karaniwang Mali 1: Expecting sorted results**
```python
# Symbols may not be in alphabetical order
symbols = await sugar.get_all_symbols()
# Order depends on broker's response
```

**Solusyon:** Sort manually if needed
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Karaniwang Mali 2: Not caching results**
```python
# Fetching all symbols repeatedly is slow
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # Do something with symbols
```

**Solusyon:** Cache the list
```python
# Fetch once
symbols_cache = await sugar.get_all_symbols()

# Use cached list
for i in range(10):
    # Use symbols_cache
    pass
```

**Karaniwang Mali 3: Assuming all symbols are tradable**
```python
# Not all symbols may be currently tradable
symbols = await sugar.get_all_symbols()

# Some might be disabled or restricted
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**Solusyon:** Check if symbol is tradable first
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

## Mga Tip

**Tip 1: Cache symbols with TTL**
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

**Tip 2: Group symbols by type**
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

**Tip 3: Create symbol autocomplete**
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

## 📚 Tingnan Din

- [get_symbol_info](get_symbol_info.md) — kumpletong parameter ng simbolo
- [is_symbol_available](is_symbol_available.md) — suriin kung umiiral ang simbolo
- [get_symbol_digits](get_symbol_digits.md) — bilang ng decimal ng simbolo
