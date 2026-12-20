# Available ba ang Simbolo (`is_symbol_available`)

> **Metodong Sugar:** Suriin kung available/tradable ang simbolo sa terminal.

**Impormasyon ng API:**

* **Metode:** `sugar.is_symbol_available(symbol)`
* **Ibinabalik:** Boolean — `True` kung umiiral ang simbolo
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo na susuriin (hal., "EURUSD") |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung umiiral at available, `False` kung hindi |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Sinusuri kung umiiral ang simbolo sa broker
- Vine-verify kung available ang simbolo
- Mabilis na validation bago mag-trade
- Boolean ang ibinabalik (`True`/`False`)

**Mahahalagang asal:**

- `False` kung wala ang simbolo
- `False` kung naka-disable ang simbolo
- Case-sensitive symbol name
- Isang mabilis na query (hindi batch)
- HINDI sinusuri kung tradable (kung umiiral lang)

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.is_symbol_available()
    ↓ tumatawag sa
MT5Service.symbol_exist(symbol)
    ↓ tumatawag sa
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ nagbabalik ng (exists: bool, _)
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.symbol_exist()` gamit ang pangalan ng simbolo
2. Ipinapasa ng Service sa `Account.symbol_exist()`
3. Nagpapadala ang Account ng gRPC request sa terminal
4. Sinusuri ng terminal kung umiiral ang simbolo
5. Ibinabalik ang tuple `(exists: bool, unknown)`
6. Kinukuha ng Sugar at ibinabalik ang boolean na `exists`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Kailan Gamitin

**Gamitin ang `is_symbol_available()` kapag:**

- I-validate ang input ng user bago mag-trade
- Suriin muna kung umiiral bago kumuha ng info
- Maiwasan ang error sa trading loop
- Validation ng simbolo sa config
- Ligtas na trading app

**Huwag gamitin kapag:**

- Alam nang umiiral (laktawan ang check)
- Buong info ng simbolo (gamitin ang `get_symbol_info()`)
- Listahan ng lahat ng simbolo (gamitin ang `get_all_symbols()`)
- Naka-hardcode na at valid na ang simbolo

---

## 🔗 Mga Halimbawa

### Halimbawa 1: I-validate ang Simbolo Bago Mag-trade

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

### Halimbawa 2: I-validate ang Input ng User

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

# Halimbawa ng interaksyon:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Please check the symbol name and try again
```

### Halimbawa 3: I-validate ang Listahan ng Simbolo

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

## Karaniwang Mali

**Karaniwang Mali 1: Case sensitivity**
```python
# ERROR: Mahalaga ang laki ng titik (case) ng simbolo
exists = await sugar.is_symbol_available("eurusd")
# `False` kung "EURUSD" ang format ng broker (hindi "eurusd")
```

**Solusyon:** Always use uppercase
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Karaniwang Mali 2: Assuming available means tradable**
```python
# Symbol exists but might not be tradable right now
if await sugar.is_symbol_available("EURUSD"):
    # Symbol exists, but might be:
    # - Market closed
    # - Trading disabled
    # - Insufficient margin
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**Solusyon:** Handle trade errors separately
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade failed: {e}")
```

**Karaniwang Mali 3: Checking before every operation**
```python
# Redundant checks
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**Solusyon:** Check once, then proceed
```python
# Single validation
if await sugar.is_symbol_available("EURUSD"):
    # All subsequent calls will work
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Mga Tip

**Tip 1: Validate with fallback**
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

**Tip 2: Batch validation helper**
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

**Tip 3: Safe symbol getter**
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

## 📚 Tingnan Din

- [get_symbol_info](get_symbol_info.md) — kunin ang kumpletong impormasyon ng simbolo
- [get_all_symbols](get_all_symbols.md) — listahan ng lahat ng available na simbolo
- [get_symbol_digits](get_symbol_digits.md) — kunin ang decimal places
