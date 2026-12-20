# Összes szimbólum (`get_all_symbols`)

> **Sugar metódus:** Az összes elérhető kereskedési szimbólum teljes listáját adja vissza.

**API információk:**

* **Metódus:** `sugar.get_all_symbols()`
* **Visszatér:** Szimbólumnevek listája (stringek)
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Bemeneti paraméterek

Nincs szükség paraméterre.

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `List[str]` | Összes elérhető szimbólum neve (pl. `["EURUSD", "GBPUSD", ...]`) |

---

## 🏛️ Lényeg

**Mit csinál:**

- A bróker összes elérhető szimbólumát lekéri
- Lapozott batch lekérést használ
- Oldalanként 100 szimbólum
- Hatékonyabb, mint egyenkénti lekérdezés

**Kulcsviselkedések:**

- Automatikus lapozáskezelés
- MINDEN szimbólum (nem csak a láthatók)
- 100 szimbólum kérésenként
- Akár több száz szimbólum
- Csak nevek (nem teljes info)

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. Lapozási ciklus (page=1, size=100)
2. `Service.get_symbol_params_many()` szűrő nélkül
3. Továbbítás az `Account.symbol_params_many()`-nak
4. gRPC kérés a terminálnak
5. Név kinyerése minden `SymbolParams`-ból
6. Lapozás, amíg minden szimbólum megvan
7. Teljes névlista visszaadása

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Mikor használd

**Használd a `get_all_symbols()`-et, ha:**

- Szimbólumválasztó UI-t építesz
- Az összes szimbólumot szkennered
- Szimbólumlistákat validálsz
- Elérhető instrumentumok felfedezése
- Szimbólum autocomplete

**Ne használd, ha:**

- Csak konkrét szimbólumok kellenek (hardkód)
- Csak forex párok (szűrt megközelítés)
- Teljes szimbóluminfo kell (`get_symbol_info()`)
- Egy szimbólum létezése (`is_symbol_available()`)

---

## 🔗 Példák

### 1. példa: Összes elérhető szimbólum listázása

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

### 2. példa: Csak forex párok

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

### 3. példa: Szimbólumok keresése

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

## Gyakori buktatók

**1. buktató: Rendezett eredményt várni**
```python
# Symbols may not be in alphabetical order
symbols = await sugar.get_all_symbols()
# Order depends on broker's response
```

**Megoldás:** Rendezd manuálisan, ha kell
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**2. buktató: Nincs cache**
```python
# Fetching all symbols repeatedly is slow
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Slow!
    # Do something with symbols
```

**Megoldás:** Cache-eld a listát
```python
# Fetch once
symbols_cache = await sugar.get_all_symbols()

# Use cached list
for i in range(10):
    # Use symbols_cache
    pass
```

**3. buktató: Feltételezés, hogy mind kereskedhető**
```python
# Not all symbols may be currently tradable
symbols = await sugar.get_all_symbols()

# Some might be disabled or restricted
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**Megoldás:** Előbb ellenőrizd az elérhetőséget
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

## Pro tippek

**1. tipp: Cache TTL-lel**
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

**2. tipp: Csoportosítás típus szerint**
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

**3. tipp: Szimbólum autocomplete**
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

## 📚 Lásd még

- [get_symbol_info](get_symbol_info.md) – Teljes szimbólum paraméterek
- [is_symbol_available](is_symbol_available.md) – Létezik-e a szimbólum
- [get_symbol_digits](get_symbol_digits.md) – Tizedesjegyek száma