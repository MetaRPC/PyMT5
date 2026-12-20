# Is het symbool beschikbaar (`is_symbol_available`)

> **Sugar-methode:** controleert of een handelssymbool bestaat en beschikbaar is.

**API-informatie:**

* **Methode:** `sugar.is_symbol_available(symbol)`
* **Retourneert:** boolean die aangeeft of het symbool bestaat
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Te controleren handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `bool` | `True` als het symbool bestaat en beschikbaar is, anders `False` |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Controleert of het symbool bij de broker bestaat
- Verifieert of het symbool momenteel beschikbaar is
- Snelle validatie vóór het handelen
- Retourneert een boolean (True/False)

**Belangrijkste gedrag:**

- Retourneert False als het symbool niet bestaat
- Retourneert False als het symbool is uitgeschakeld
- Hoofdlettergevoelige symboolnaam
- Snelle enkele query (geen batch)
- Controleert NIET of het symbool verhandelbaar is (alleen of het bestaat)

---

## ⚡ Onder de motorkap

```
MT5Sugar.is_symbol_available()
    ↓ roept aan
MT5Service.symbol_exist(symbol)
    ↓ roept aan
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5-terminal
    ↓ retourneert (exists: bool, _)
```

**Aanroepketen:**

1. Sugar roept Service.symbol_exist() aan met de symboolnaam
2. Service stuurt door naar Account.symbol_exist()
3. Account verstuurt een gRPC-verzoek naar de terminal
4. De terminal controleert of het symbool bestaat
5. Retourneert een tuple (exists: bool, unknown)
6. Sugar extraheert en retourneert de exists-boolean

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Wanneer te gebruiken

**Gebruik `is_symbol_available()` wanneer:**

- Je gebruikersinvoer valideert vóór het handelen
- Je het bestaan van een symbool controleert vóór het ophalen van info
- Voor foutpreventie in handelslussen
- Voor symboolvalidatie in de configuratie
- Je veilige handelstoepassingen bouwt

**Gebruik het niet wanneer:**

- Je al weet dat het symbool bestaat (controle overslaan)
- Je volledige symboolinfo nodig hebt (gebruik `get_symbol_info()`)
- Je alle symbolen opsomt (gebruik `get_all_symbols()`)
- Het symbool is hardgecodeerd en bekend geldig

---

## 🔗 Voorbeelden

### Voorbeeld 1: een symbool valideren vóór het handelen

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

    # Controleer of het symbool bestaat
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} is beschikbaar")

        # Veilig om te verhandelen
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order geplaatst: {ticket}")
    else:
        print(f"{symbol} niet beschikbaar bij deze broker")

# Uitvoer:
# EURUSD is beschikbaar
# Order geplaatst: 123456789
```

### Voorbeeld 2: gebruikersinvoer valideren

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

    # De gebruiker geeft een symbool op
    user_symbol = input("Voer symbool in: ").upper()

    # Valideer
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Fout: '{user_symbol}' is niet beschikbaar")
        print("Controleer de symboolnaam en probeer het opnieuw")
        return

    # Ga verder met een geldig symbool
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Voorbeeldinteractie:
# Voer symbool in: FAKEUSD
# Fout: 'FAKEUSD' is niet beschikbaar
# Controleer de symboolnaam en probeer het opnieuw
```

### Voorbeeld 3: een symboollijst valideren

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

    # Watchlist van de gebruiker
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Valideer alle symbolen
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Geldige symbolen ({len(valid_symbols)}): {valid_symbols}")
    print(f"Ongeldige symbolen ({len(invalid_symbols)}): {invalid_symbols}")

# Uitvoer:
# Geldige symbolen (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Ongeldige symbolen (1): ['FAKEUSD']
```

---

## Veelgemaakte fouten

**Fout 1: hoofdlettergevoeligheid**
```python
# FOUT: hoofdlettergebruik van het symbool is belangrijk
exists = await sugar.is_symbol_available("eurusd")
# Retourneert False als de broker "EURUSD" gebruikt
```

**Oplossing:** gebruik altijd hoofdletters
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Fout 2: aannemen dat beschikbaar verhandelbaar betekent**
```python
# Het symbool bestaat maar is mogelijk nu niet verhandelbaar
if await sugar.is_symbol_available("EURUSD"):
    # Het symbool bestaat, maar kan zijn:
    # - Markt gesloten
    # - Handel uitgeschakeld
    # - Onvoldoende marge
    await sugar.buy_market("EURUSD", volume=0.1)  # Kan nog steeds mislukken
```

**Oplossing:** handel handelsfouten apart af
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade mislukt: {e}")
```

**Fout 3: controleren vóór elke bewerking**
```python
# Overbodige controles
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Valideert al

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Valideert ook
```

**Oplossing:** controleer één keer en ga dan verder
```python
# Eén validatie
if await sugar.is_symbol_available("EURUSD"):
    # Alle volgende aanroepen zullen werken
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Pro-tips

**Tip 1: valideren met een fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Probeer het primaire symbool, val terug als het niet beschikbaar is."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} niet beschikbaar, {fallback} wordt gebruikt")
        return fallback
    else:
        raise ValueError(f"Noch {primary} noch {fallback} beschikbaar")

# Gebruik
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Tip 2: hulpfunctie voor batchvalidatie**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Valideer meerdere symbolen efficiënt."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Gebruik
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Geldig: {valid}")
print(f"Ongeldig: {invalid}")
```

**Tip 3: veilige symbool-getter**
```python
async def get_symbol_info_safe(symbol: str):
    """Haal symboolinfo op met een bestaanscontrole."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbool '{symbol}' niet beschikbaar")

    return await sugar.get_symbol_info(symbol)

# Gebruik
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Info opgehaald: {info.name}")
except ValueError as e:
    print(f"Fout: {e}")
```

---

## 📚 Zie ook

- [get_symbol_info](get_symbol_info.md) - Volledige symboolinformatie ophalen
- [get_all_symbols](get_all_symbols.md) - Alle beschikbare symbolen weergeven
- [get_symbol_digits](get_symbol_digits.md) - Aantal decimalen ophalen
