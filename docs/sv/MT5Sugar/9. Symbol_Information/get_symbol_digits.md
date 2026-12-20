# Hämta antalet decimaler för en symbol (`get_symbol_digits`)

> **Sugar-metod:** Returnerar antalet decimaler i en symbols pris.

**API-information:**

* **Metod:** `sugar.get_symbol_digits(symbol)`
* **Returnerar:** Antal siffror efter decimaltecknet (heltal)
* **Lager:** HIGH (MT5Sugar)

---

## Metodsignatur

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Indataparametrar

| Parameter | Typ | Obligatorisk | Standard | Beskrivning |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ja | - | Trading-symbol (t.ex. "EURUSD") |

---

## Returvärde

| Typ | Beskrivning |
|------|-------------|
| `int` | Antal decimaler (t.ex. 5 för EURUSD, 3 för USDJPY, 2 för XAUUSD) |

---

## 🏛️ Grunderna

**Vad den gör:**

- Hämtar decimalprecisionen för en symbols priser
- Nödvändig för prisformatering
- Används i prisberäkningar
- Broker-specifikt värde

**Viktiga beteenden:**

- Större forex-par har vanligtvis 5 digits (EURUSD: 1.08432)
- JPY-par har vanligtvis 3 digits (USDJPY: 149.385)
- Metaller har vanligtvis 2 digits (XAUUSD: 2043.50)
- Krävs för korrekt prisvisning
- Används i avrundningsberäkningar

---

## ⚡ Under huven

```
MT5Sugar.get_symbol_digits()
    ↓ anropar
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ anropar
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returnerar digits-värdet
```

**Anropskedja:**

1. Sugar anropar Service.get_symbol_integer() med egenskapen SYMBOL_DIGITS
2. Service vidarebefordrar till Account.symbol_info_integer()
3. Account skickar en gRPC-begäran med property-enum
4. Terminalen hämtar digits-värdet för symbolen
5. Returnerar ett heltal (antal decimaler)

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## När du ska använda den

**Använd `get_symbol_digits()` när du:**

- Formaterar priser för visning
- Avrundar priser till giltig precision
- Beräknar prisdifferenser
- Loggar prisvärden
- Bygger validering av prisinmatning

**Undvik den när du:**

- Redan har SymbolInfo (använd info.digits)
- Har hårdkodade symboler med kända digits
- Inte behöver exakt formatering
- Arbetar med volymer (inte priser)

---

## 🔗 Exempel

### Exempel 1: Formatera priser korrekt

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
        # Hämta digits
        digits = await sugar.get_symbol_digits(symbol)

        # Hämta aktuellt pris
        bid = await sugar.get_bid(symbol)

        # Formatera med korrekt precision
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Exempel 2: Avrunda pris till giltig precision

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

    # Användaren beräknar ett eget pris
    calculated_price = 1.084567890123  # För många decimaler

    # Hämta giltig precision
    digits = await sugar.get_symbol_digits(symbol)

    # Avrunda till giltig precision
    valid_price = round(calculated_price, digits)

    print(f"Beräknat: {calculated_price}")
    print(f"Avrundat ({digits} digits): {valid_price:.{digits}f}")

    # Nu säkert att använda i en order
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Beräknat: 1.084567890123
# Avrundat (5 digits): 1.08457
```

### Exempel 3: Beräkna pip-värde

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

    # Hämta två priser
    price1 = 1.08432
    price2 = 1.08567

    # Hämta digits för att avgöra pip-storlek
    digits = await sugar.get_symbol_digits(symbol)

    # Beräkna differensen
    diff = abs(price2 - price1)

    # Konvertera till pips baserat på digits
    if digits == 5 or digits == 3:
        # Prissättning med 5 digits: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Prissättning med 4 digits: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Pris 1: {price1:.{digits}f}")
    print(f"Pris 2: {price2:.{digits}f}")
    print(f"Differens: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Pris 1: 1.08432
# Pris 2: 1.08567
# Differens: 13.5 pips
```

---

## Vanliga fallgropar

**Fallgrop 1: Att hårdkoda digits**
```python
# FEL: Digits kan variera mellan brokers
price = 1.08432
formatted = f"{price:.5f}"  # Antar 5 digits

# Fungerar för vissa brokers, misslyckas för andra
```

**Lösning:** Hämta alltid dynamiskt
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Fallgrop 2: Att blanda ihop digits med point**
```python
# FEL: digits != point-värde
digits = await sugar.get_symbol_digits("EURUSD")  # Returnerar 5

# Detta är INTE samma sak som point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Lösning:** Använd SymbolInfo för point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Fallgrop 3: Att använda fel decimalavgränsare**
```python
# Systemets locale kan använda komma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Kan skriva ut "1,08432" i vissa locales

# MT5 förväntar sig punkt, inte komma
```

**Lösning:** Framtvinga punkt som avgränsare
```python
# Använd alltid punkt för MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Eller använd explicit formatering
formatted = "{:.{}f}".format(price, digits)
```

---

## Proffstips

**Tips 1: Hjälpfunktion för prisformatering**
```python
async def format_price(sugar, symbol, price):
    """Formatera pris med korrekt precision för symbolen."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Användning
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tips 2: Prisvalidering**
```python
async def validate_price_precision(sugar, symbol, price):
    """Kontrollera om priset har giltig precision."""
    digits = await sugar.get_symbol_digits(symbol)

    # Avrunda till giltig precision
    rounded = round(price, digits)

    # Kontrollera om det ändrades
    if rounded != price:
        print(f"Varning: Priset {price} avrundades till {rounded:.{digits}f}")
        return rounded

    return price

# Användning
price = 1.084567890  # För många decimaler
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tips 3: Pristabell för flera symboler**
```python
async def price_table(sugar, symbols):
    """Visa formaterade priser för flera symboler."""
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

# Användning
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

## 📚 Se även

- [get_symbol_info](get_symbol_info.md) - Hämta fullständig symbolinformation (inkluderar digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Hämta aktuellt BID-pris
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Hämta aktuellt ASK-pris
