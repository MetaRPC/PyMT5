# Hent symbolets antal decimaler (`get_symbol_digits`)

> **Sugar-metode:** Returnerer antallet af decimaler i symbolets kurs.

**API-information:**

* **Metode:** `sugar.get_symbol_digits(symbol)`
* **Returnerer:** Antal cifre efter decimaltegnet (heltal)
* **Lag:** HIGH (MT5Sugar)

---

## Metodesignatur

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Inputparametre

| Parameter | Type | Påkrævet | Standard | Beskrivelse |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returværdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antal decimaler (f.eks. 5 for EURUSD, 3 for USDJPY, 2 for XAUUSD) |

---

## 🏛️ Det væsentlige

**Hvad den gør:**

- Henter decimalpræcisionen for symbolets kurser
- Essentiel for kursformatering
- Bruges i kursberegninger
- Broker-specifik værdi

**Vigtige adfærdstræk:**

- Store forex-par har typisk 5 digits (EURUSD: 1.08432)
- JPY-par har typisk 3 digits (USDJPY: 149.385)
- Metaller har typisk 2 digits (XAUUSD: 2043.50)
- Påkrævet for korrekt kursvisning
- Bruges i afrundingsberegninger

---

## ⚡ Under motorhjelmen

```
MT5Sugar.get_symbol_digits()
    ↓ kalder
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ kalder
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5-terminal
    ↓ returnerer digits-værdien
```

**Kaldkæde:**

1. Sugar kalder Service.get_symbol_integer() med egenskaben SYMBOL_DIGITS
2. Service videresender til Account.symbol_info_integer()
3. Account sender en gRPC-anmodning med property-enum
4. Terminalen henter digits-værdien for symbolet
5. Returnerer et heltal (antal decimaler)

**Relaterede filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Hvornår skal den bruges

**Brug `get_symbol_digits()`, når du:**

- Formaterer kurser til visning
- Afrunder kurser til gyldig præcision
- Beregner kursforskelle
- Logger kursværdier
- Bygger validering af kursinput

**Brug den ikke, når du:**

- Allerede har SymbolInfo (brug info.digits)
- Har hardkodede symboler med kendte digits
- Ikke har brug for præcis formatering
- Arbejder med volumener (ikke kurser)

---

## 🔗 Eksempler

### Eksempel 1: Formatér kurser korrekt

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Hent digits
        digits = await sugar.get_symbol_digits(symbol)

        # Hent aktuel kurs
        bid = await sugar.get_bid(symbol)

        # Formatér med korrekt præcision
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Eksempel 2: Afrund kurs til gyldig præcision

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Brugeren beregner en brugerdefineret kurs
    calculated_price = 1.084567890123  # For mange decimaler

    # Hent gyldig præcision
    digits = await sugar.get_symbol_digits(symbol)

    # Afrund til gyldig præcision
    valid_price = round(calculated_price, digits)

    print(f"Beregnet: {calculated_price}")
    print(f"Afrundet ({digits} digits): {valid_price:.{digits}f}")

    # Nu er det sikkert at bruge i en ordre
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Beregnet: 1.084567890123
# Afrundet (5 digits): 1.08457
```

### Eksempel 3: Beregn pip-værdi

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Hent to kurser
    price1 = 1.08432
    price2 = 1.08567

    # Hent digits for at bestemme pip-størrelse
    digits = await sugar.get_symbol_digits(symbol)

    # Beregn forskellen
    diff = abs(price2 - price1)

    # Omregn til pips baseret på digits
    if digits == 5 or digits == 3:
        # 5-cifret prissætning: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-cifret prissætning: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Kurs 1: {price1:.{digits}f}")
    print(f"Kurs 2: {price2:.{digits}f}")
    print(f"Forskel: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Kurs 1: 1.08432
# Kurs 2: 1.08567
# Forskel: 13.5 pips
```

---

## Almindelige faldgruber

**Faldgrube 1: At hardkode digits**
```python
# FEJL: Digits kan variere fra broker til broker
price = 1.08432
formatted = f"{price:.5f}"  # Antager 5 digits

# Virker for nogle brokere, fejler for andre
```

**Løsning:** Hent altid værdien dynamisk
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Faldgrube 2: At forveksle digits med point**
```python
# FEJL: digits != point-værdi
digits = await sugar.get_symbol_digits("EURUSD")  # Returnerer 5

# Dette er IKKE det samme som point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Løsning:** Brug SymbolInfo til point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Faldgrube 3: At bruge forkert decimalseparator**
```python
# Systemets locale kan bruge komma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Kan udskrive "1,08432" i nogle locales

# MT5 forventer punktum, ikke komma
```

**Løsning:** Fremtving punktum som separator
```python
# Brug altid punktum til MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Eller brug eksplicit formatering
formatted = "{:.{}f}".format(price, digits)
```

---

## Professionelle tips

**Tip 1: Hjælpemetode til kursformatering**
```python
async def format_price(sugar, symbol, price):
    """Formatér kurs med korrekt præcision for symbolet."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Brug
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tip 2: Kursvalidator**
```python
async def validate_price_precision(sugar, symbol, price):
    """Tjek, om kursen har gyldig præcision."""
    digits = await sugar.get_symbol_digits(symbol)

    # Afrund til gyldig præcision
    rounded = round(price, digits)

    # Tjek, om den blev ændret
    if rounded != price:
        print(f"Advarsel: Kurs {price} afrundet til {rounded:.{digits}f}")
        return rounded

    return price

# Brug
price = 1.084567890  # For mange decimaler
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tip 3: Kurstabel med flere symboler**
```python
async def price_table(sugar, symbols):
    """Vis formaterede kurser for flere symboler."""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Brug
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) - Hent komplet symbolinformation (inkluderer digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Hent aktuel BID-kurs
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Hent aktuel ASK-kurs
