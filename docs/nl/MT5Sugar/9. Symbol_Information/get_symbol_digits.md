# Aantal decimalen van een symbool ophalen (`get_symbol_digits`)

> **Sugar-methode:** retourneert het aantal decimalen in de prijs van een symbool.

**API-informatie:**

* **Methode:** `sugar.get_symbol_digits(symbol)`
* **Retourneert:** aantal cijfers achter de komma (integer)
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbool (bijv. "EURUSD") |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `int` | Aantal decimalen (bijv. 5 voor EURUSD, 3 voor USDJPY, 2 voor XAUUSD) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt de decimale precisie voor symboolprijzen op
- Essentieel voor prijsopmaak
- Wordt gebruikt bij prijsberekeningen
- Brokerspecifieke waarde

**Belangrijkste gedrag:**

- Forex-majors doorgaans 5 decimalen (EURUSD: 1.08432)
- JPY-paren doorgaans 3 decimalen (USDJPY: 149.385)
- Metalen doorgaans 2 decimalen (XAUUSD: 2043.50)
- Vereist voor een correcte prijsweergave
- Wordt gebruikt bij afrondingsberekeningen

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_symbol_digits()
    ↓ roept aan
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ roept aan
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5-terminal
    ↓ retourneert de digits-waarde
```

**Aanroepketen:**

1. Sugar roept Service.get_symbol_integer() aan met de eigenschap SYMBOL_DIGITS
2. Service stuurt door naar Account.symbol_info_integer()
3. Account verstuurt een gRPC-verzoek met de eigenschap-enum
4. De terminal haalt de digits-waarde voor het symbool op
5. Retourneert een integer (aantal decimalen)

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Wanneer te gebruiken

**Gebruik `get_symbol_digits()` wanneer:**

- Je prijzen opmaakt voor weergave
- Je prijzen afrondt naar een geldige precisie
- Je prijsverschillen berekent
- Je prijswaarden logt
- Je validatie van prijsinvoer bouwt

**Gebruik het niet wanneer:**

- Je al SymbolInfo hebt (gebruik info.digits)
- Hardgecodeerde symbolen met bekende digits
- Je geen precieze opmaak nodig hebt
- Je met volumes werkt (geen prijzen)

---

## 🔗 Voorbeelden

### Voorbeeld 1: prijzen correct opmaken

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
        # Haal de digits op
        digits = await sugar.get_symbol_digits(symbol)

        # Haal de huidige prijs op
        bid = await sugar.get_bid(symbol)

        # Maak op met de juiste precisie
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} decimalen)")

# Uitvoer:
# EURUSD: 1.08432 (5 decimalen)
# USDJPY: 149.385 (3 decimalen)
# XAUUSD: 2043.50 (2 decimalen)
```

### Voorbeeld 2: een prijs afronden naar een geldige precisie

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

    # De gebruiker berekent een eigen prijs
    calculated_price = 1.084567890123  # Te veel decimalen

    # Haal de geldige precisie op
    digits = await sugar.get_symbol_digits(symbol)

    # Rond af naar een geldige precisie
    valid_price = round(calculated_price, digits)

    print(f"Berekend: {calculated_price}")
    print(f"Afgerond ({digits} decimalen): {valid_price:.{digits}f}")

    # Nu veilig om in een order te gebruiken
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Uitvoer:
# Berekend: 1.084567890123
# Afgerond (5 decimalen): 1.08457
```

### Voorbeeld 3: pipwaarde berekenen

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

    # Haal twee prijzen op
    price1 = 1.08432
    price2 = 1.08567

    # Haal de digits op om de pipgrootte te bepalen
    digits = await sugar.get_symbol_digits(symbol)

    # Bereken het verschil
    diff = abs(price2 - price1)

    # Converteer naar pips op basis van digits
    if digits == 5 or digits == 3:
        # 5-cijferige prijsstelling: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-cijferige prijsstelling: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} decimalen):")
    print(f"Prijs 1: {price1:.{digits}f}")
    print(f"Prijs 2: {price2:.{digits}f}")
    print(f"Verschil: {pips:.1f} pips")

# Uitvoer:
# EURUSD (5 decimalen):
# Prijs 1: 1.08432
# Prijs 2: 1.08567
# Verschil: 13.5 pips
```

---

## Veelgemaakte fouten

**Fout 1: digits hardcoden**
```python
# FOUT: digits kunnen per broker verschillen
price = 1.08432
formatted = f"{price:.5f}"  # Gaat uit van 5 decimalen

# Werkt voor sommige brokers, faalt voor andere
```

**Oplossing:** haal het altijd dynamisch op
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Fout 2: digits verwarren met point**
```python
# FOUT: digits != point-waarde
digits = await sugar.get_symbol_digits("EURUSD")  # Retourneert 5

# Dit is NIET hetzelfde als point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Oplossing:** gebruik SymbolInfo voor point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Fout 3: het verkeerde decimaalteken gebruiken**
```python
# De systeemlocale gebruikt mogelijk een komma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Print in sommige locales mogelijk "1,08432"

# MT5 verwacht een punt, geen komma
```

**Oplossing:** forceer het puntteken
```python
# Gebruik altijd een punt voor MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Of gebruik expliciete opmaak
formatted = "{:.{}f}".format(price, digits)
```

---

## Pro-tips

**Tip 1: hulpfunctie voor prijsopmaak**
```python
async def format_price(sugar, symbol, price):
    """Maak een prijs op met de juiste precisie voor het symbool."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Gebruik
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tip 2: prijsvalidator**
```python
async def validate_price_precision(sugar, symbol, price):
    """Controleer of een prijs een geldige precisie heeft."""
    digits = await sugar.get_symbol_digits(symbol)

    # Rond af naar een geldige precisie
    rounded = round(price, digits)

    # Controleer of het is veranderd
    if rounded != price:
        print(f"Waarschuwing: prijs {price} afgerond naar {rounded:.{digits}f}")
        return rounded

    return price

# Gebruik
price = 1.084567890  # Te veel decimalen
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tip 3: prijstabel voor meerdere symbolen**
```python
async def price_table(sugar, symbols):
    """Toon opgemaakte prijzen voor meerdere symbolen."""
    print(f"{'Symbool':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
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

# Gebruik
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Uitvoer:
# Symbool    BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Zie ook

- [get_symbol_info](get_symbol_info.md) - Volledige symboolinfo ophalen (inclusief digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Huidige BID-prijs ophalen
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Huidige ASK-prijs ophalen
