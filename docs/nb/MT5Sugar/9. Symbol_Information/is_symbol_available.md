# Er symbolet tilgjengelig (`is_symbol_available`)

> **Sugar-metode:** sjekker om handelssymbolet finnes og er tilgjengelig.

**API-informasjon:**

* **Metode:** `sugar.is_symbol_available(symbol)`
* **Returverdi:** boolsk verdi som angir om symbolet finnes
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol som skal sjekkes (f.eks. "EURUSD") |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `bool` | `True` hvis symbolet finnes og er tilgjengelig, ellers `False` |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Sjekker om symbolet finnes hos broker
- Verifiserer at symbolet er tilgjengelig nå
- Rask validering før handel
- Returnerer boolsk verdi (True/False)

**Viktig oppførsel:**

- Returnerer False hvis symbolet ikke finnes
- Returnerer False hvis symbolet er deaktivert
- Symbolnavnet skiller mellom store og små bokstaver
- Rask enkeltforespørsel (ikke batch)
- Sjekker IKKE om symbolet kan handles (bare om det finnes)

---

## ⚡ Under panseret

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

**Kallkjede:**

1. Sugar kaller Service.symbol_exist() med symbolnavnet
2. Service sender videre til Account.symbol_exist()
3. Account sender en gRPC-forespørsel til terminalen
4. Terminalen sjekker om symbolet finnes
5. Returnerer tuppel (exists: bool, unknown)
6. Sugar henter ut og returnerer exists som boolsk verdi

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Når du bruker den

**Bruk `is_symbol_available()` når:**

- du validerer brukerens inndata før handel
- du sjekker at symbolet finnes før du henter info
- du vil unngå feil i handelsløkker
- du validerer symboler i konfigurasjon
- du bygger trygge handelsapplikasjoner

**Ikke bruk den når:**

- du allerede vet at symbolet finnes (hopp over sjekken)
- du trenger full symbolinfo (bruk `get_symbol_info()`)
- du lister alle symboler (bruk `get_all_symbols()`)
- symbolet er hardkodet og kjent gyldig

---

## 🔗 Eksempler

### Eksempel 1: valider symbol før handel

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

    # Sjekk om symbolet finnes
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} er tilgjengelig")

        # Trygt å handle
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ordre lagt inn: {ticket}")
    else:
        print(f"{symbol} er ikke tilgjengelig hos denne brokeren")

# Utdata:
# EURUSD er tilgjengelig
# Ordre lagt inn: 123456789
```

### Eksempel 2: valider brukerens inndata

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

    # Brukeren oppgir symbol
    user_symbol = input("Skriv inn symbol: ").upper()

    # Valider
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Feil: '{user_symbol}' er ikke tilgjengelig")
        print("Sjekk symbolnavnet og prøv igjen")
        return

    # Fortsett med gyldig symbol
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Eksempel på interaksjon:
# Skriv inn symbol: FAKEUSD
# Feil: 'FAKEUSD' er ikke tilgjengelig
# Sjekk symbolnavnet og prøv igjen
```

### Eksempel 3: valider en symbolliste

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

    # Brukerens overvåkingsliste
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Valider alle symboler
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Gyldige symboler ({len(valid_symbols)}): {valid_symbols}")
    print(f"Ugyldige symboler ({len(invalid_symbols)}): {invalid_symbols}")

# Utdata:
# Gyldige symboler (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Ugyldige symboler (1): ['FAKEUSD']
```

---

## Vanlige feil

**Feil 1: store og små bokstaver**
```python
# FEIL: Store og små bokstaver i symbolet betyr noe
exists = await sugar.is_symbol_available("eurusd")
# Returnerer False hvis broker bruker "EURUSD"
```

**Løsning:** bruk alltid store bokstaver
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Feil 2: anta at tilgjengelig betyr at det kan handles**
```python
# Symbolet finnes, men kan kanskje ikke handles akkurat nå
if await sugar.is_symbol_available("EURUSD"):
    # Symbolet finnes, men det kan være:
    # - Markedet er stengt
    # - Handel er deaktivert
    # - Utilstrekkelig margin
    await sugar.buy_market("EURUSD", volume=0.1)  # Kan likevel feile
```

**Løsning:** håndter handelsfeil separat
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Handelen feilet: {e}")
```

**Feil 3: sjekke før hver operasjon**
```python
# Overflødige sjekker
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Validerer allerede

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Validerer også
```

**Løsning:** sjekk én gang, og fortsett
```python
# Én validering
if await sugar.is_symbol_available("EURUSD"):
    # Alle påfølgende kall vil fungere
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Tips

**Tips 1: valider med reservevalg**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Prøv primærsymbolet, og bruk reserve hvis det ikke er tilgjengelig."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} er ikke tilgjengelig, bruker {fallback}")
        return fallback
    else:
        raise ValueError(f"Verken {primary} eller {fallback} er tilgjengelig")

# Bruk
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tips 2: hjelpefunksjon for batch-validering**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Valider flere symboler effektivt."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Bruk
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Gyldige: {valid}")
print(f"Ugyldige: {invalid}")
```

**Tips 3: trygg henting av symbolinfo**
```python
async def get_symbol_info_safe(symbol: str):
    """Hent symbolinfo med sjekk av at symbolet finnes."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbolet '{symbol}' er ikke tilgjengelig")

    return await sugar.get_symbol_info(symbol)

# Bruk
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Hentet info: {info.name}")
except ValueError as e:
    print(f"Feil: {e}")
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) — hent fullstendig symbolinformasjon
- [get_all_symbols](get_all_symbols.md) — list alle tilgjengelige symboler
- [get_symbol_digits](get_symbol_digits.md) — hent desimaler
