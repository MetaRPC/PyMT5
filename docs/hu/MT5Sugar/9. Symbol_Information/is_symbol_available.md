# Elérhető-e a szimbólum (`is_symbol_available`)

> **Sugar metódus:** Ellenőrzi, hogy a kereskedési szimbólum létezik-e és elérhető-e.

**API információk:**

* **Metódus:** `sugar.is_symbol_available(symbol)`
* **Visszatér:** Logikai érték: létezik-e a szimbólum
* **Réteg:** HIGH (MT5Sugar)

---

## Metódus szignatúra

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Bemeneti paraméterek

| Paraméter | Típus | Kötelező | Alapérték | Leírás |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Igen | - | Ellenőrizendő szimbólum (pl. `"EURUSD"`) |

---

## Visszatérési érték

| Típus | Leírás |
|------|-------------|
| `bool` | `True`, ha a szimbólum létezik és elérhető, egyébként `False` |

---

## 🏛️ Lényeg

**Mit csinál:**

- Ellenőrzi, hogy a szimbólum létezik-e a brókernél
- Validálja, hogy jelenleg elérhető-e
- Gyors ellenőrzés kereskedés előtt
- Logikai érték (`True`/`False`)

**Kulcsviselkedések:**

- `False`, ha nincs ilyen szimbólum
- `False`, ha a szimbólum le van tiltva
- Kis- és nagybetű érzékeny név
- Gyors egyedi lekérdezés (nem batch)
- NEM ellenőrzi, hogy kereskedhető-e (csak hogy létezik-e)

---

## ⚡ A motorháztető alatt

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

**Hívási lánc:**

1. A Sugar meghívja a `Service.symbol_exist()`-et
2. Továbbítás az `Account.symbol_exist()`-nek
3. gRPC kérés a terminálnak
4. A terminál ellenőrzi a létezést
5. `(exists: bool, unknown)` tuple
6. A Sugar az `exists` logikai értéket adja vissza

**Kapcsolódó fájlok:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Mikor használd

**Használd az `is_symbol_available()`-t, ha:**

- Felhasználói bemenetet validálsz kereskedés előtt
- Létezést ellenőrzöl info lekérése előtt
- Hibaprevenció trading ciklusokban
- Konfigurációban szimbólumvalidáció
- Biztonságos kereskedő alkalmazást építesz

**Ne használd, ha:**

- Tudod, hogy a szimbólum létezik
- Teljes szimbóluminfo kell (használd a `get_symbol_info()`-t)
- Összes szimbólum listázása (használd a `get_all_symbols()`-t)
- Hardkódolt, ismert érvényes szimbólum

---

## 🔗 Példák

### 1. példa: Szimbólum validálása kereskedés előtt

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

### 2. példa: Felhasználói bemenet validálása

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

### 3. példa: Szimbólumlista validálása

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

## Gyakori buktatók

**1. buktató: Kis- és nagybetű**
```python
# ERROR: Symbol case matters
exists = await sugar.is_symbol_available("eurusd")
# Returns False if broker uses "EURUSD"
```

**Megoldás:** Mindig nagybetű
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**2. buktató: Elérhető ≠ kereskedhető**
```python
# Symbol exists but might not be tradable right now
if await sugar.is_symbol_available("EURUSD"):
    # Symbol exists, but might be:
    # - Market closed
    # - Trading disabled
    # - Insufficient margin
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**Megoldás:** A kereskedési hibákat külön kezeld
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade failed: {e}")
```

**3. buktató: Ellenőrzés minden művelet előtt**
```python
# Redundant checks
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**Megoldás:** Egyszer ellenőrizd, aztán folytasd
```python
# Single validation
if await sugar.is_symbol_available("EURUSD"):
    # All subsequent calls will work
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Pro tippek

**1. tipp: Validálás fallbackkel**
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

**2. tipp: Batch validálás**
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

**3. tipp: Biztonságos szimbóluminfo**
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

## 📚 Lásd még

- [get_symbol_info](get_symbol_info.md) – Teljes szimbóluminformáció
- [get_all_symbols](get_all_symbols.md) – Összes elérhető szimbólum
- [get_symbol_digits](get_symbol_digits.md) – Tizedesjegyek száma