# Er symbolet tilgængeligt (`is_symbol_available`)

> **Sugar-metode:** Tjekker, om et handelssymbol findes og er tilgængeligt.

**API-information:**

* **Metode:** `sugar.is_symbol_available(symbol)`
* **Returnerer:** Boolean, der angiver, om symbolet findes
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol der skal tjekkes (f.eks. "EURUSD") |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True`, hvis symbolet findes og er tilgængeligt, ellers `False` |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Tjekker, om symbolet findes hos brokeren
- Verificerer, at symbolet aktuelt er tilgængeligt
- Hurtig validering før handel
- Returnerer en boolean (True/False)

**Vigtige adfærdstræk:**

- Returnerer False, hvis symbolet ikke findes
- Returnerer False, hvis symbolet er deaktiveret
- Symbolnavnet skelner mellem store og små bogstaver
- Hurtig enkeltforespørgsel (ikke batch)
- Tjekker IKKE, om symbolet kan handles (kun om det findes)

---

## ⚡ Under motorhjelmen

```
MT5Sugar.is_symbol_available()
    ↓ kalder
MT5Service.symbol_exist(symbol)
    ↓ kalder
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5-terminal
    ↓ returnerer (exists: bool, _)
```

**Kaldkæde:**

1. Sugar kalder Service.symbol_exist() med symbolnavnet
2. Service videresender til Account.symbol_exist()
3. Account sender en gRPC-anmodning til terminalen
4. Terminalen tjekker, om symbolet findes
5. Returnerer en tuple (exists: bool, unknown)
6. Sugar udtrækker og returnerer exists-boolean

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Hvornår skal den bruges

**Brug `is_symbol_available()`, når du:**

- Validerer brugerinput før handel
- Tjekker, om et symbol findes, før du henter information
- Forebygger fejl i handelsløkker
- Validerer symboler i konfiguration
- Bygger sikre handelsapplikationer

**Brug den ikke, når du:**

- Allerede ved, at symbolet findes (spring tjekket over)
- Har brug for fuld symbolinformation (brug `get_symbol_info()`)
- Lister alle symboler (brug `get_all_symbols()`)
- Har et hardkodet symbol, der vides at være gyldigt

---

## 🔗 Eksempler

### Eksempel 1: Validér symbol før handel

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

    # Tjek, om symbolet findes
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} er tilgængeligt")

        # Sikkert at handle
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ordre placeret: {ticket}")
    else:
        print(f"{symbol} er ikke tilgængeligt hos denne broker")

# Output:
# EURUSD er tilgængeligt
# Ordre placeret: 123456789
```

### Eksempel 2: Validér brugerinput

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

    # Brugeren angiver et symbol
    user_symbol = input("Indtast symbol: ").upper()

    # Validér
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Fejl: '{user_symbol}' er ikke tilgængeligt")
        print("Tjek venligst symbolnavnet og prøv igen")
        return

    # Fortsæt med et gyldigt symbol
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Eksempel på interaktion:
# Indtast symbol: FAKEUSD
# Fejl: 'FAKEUSD' er ikke tilgængeligt
# Tjek venligst symbolnavnet og prøv igen
```

### Eksempel 3: Validér en symbolliste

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

    # Brugerens overvågningsliste
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validér alle symboler
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Gyldige symboler ({len(valid_symbols)}): {valid_symbols}")
    print(f"Ugyldige symboler ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Gyldige symboler (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Ugyldige symboler (1): ['FAKEUSD']
```

---

## Almindelige faldgruber

**Faldgrube 1: Store og små bogstaver**
```python
# FEJL: Store/små bogstaver i symbolet betyder noget
exists = await sugar.is_symbol_available("eurusd")
# Returnerer False, hvis brokeren bruger "EURUSD"
```

**Løsning:** Brug altid store bogstaver
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Faldgrube 2: At antage, at tilgængelig betyder handlbar**
```python
# Symbolet findes, men kan muligvis ikke handles lige nu
if await sugar.is_symbol_available("EURUSD"):
    # Symbolet findes, men kan være:
    # - Markedet lukket
    # - Handel deaktiveret
    # - Utilstrækkelig margin
    await sugar.buy_market("EURUSD", volume=0.1)  # Kan stadig fejle
```

**Løsning:** Håndtér handelsfejl separat
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Handel fejlede: {e}")
```

**Faldgrube 3: At tjekke før hver operation**
```python
# Overflødige tjek
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Validerer allerede

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Validerer også
```

**Løsning:** Tjek én gang, og fortsæt derefter
```python
# Enkelt validering
if await sugar.is_symbol_available("EURUSD"):
    # Alle efterfølgende kald vil virke
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Professionelle tips

**Tip 1: Validér med fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Prøv det primære symbol, fald tilbage, hvis det er utilgængeligt."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} ikke tilgængeligt, bruger {fallback}")
        return fallback
    else:
        raise ValueError(f"Hverken {primary} eller {fallback} er tilgængelige")

# Brug
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tip 2: Hjælpemetode til batch-validering**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validér flere symboler effektivt."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Brug
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Gyldige: {valid}")
print(f"Ugyldige: {invalid}")
```

**Tip 3: Sikker symbolhenter**
```python
async def get_symbol_info_safe(symbol: str):
    """Hent symbolinformation med tjek for eksistens."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' er ikke tilgængeligt")

    return await sugar.get_symbol_info(symbol)

# Brug
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Hentede information: {info.name}")
except ValueError as e:
    print(f"Fejl: {e}")
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) - Hent komplet symbolinformation
- [get_all_symbols](get_all_symbols.md) - Vis alle tilgængelige symboler
- [get_symbol_digits](get_symbol_digits.md) - Hent antal decimaler
