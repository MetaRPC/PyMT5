# Hent desimaler for symbol (`get_symbol_digits`)

> **Sugar-metode:** returnerer antall desimaler i symbolprisen.

**API-informasjon:**

* **Metode:** `sugar.get_symbol_digits(symbol)`
* **Returverdi:** antall siffer etter desimaltegnet (heltall)
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `int` | Antall desimaler (f.eks. 5 for EURUSD, 3 for USDJPY, 2 for XAUUSD) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Henter desimalpresisjon for symbolpriser
- Nødvendig for prisformatering
- Brukes i prisberegninger
- Verdien er spesifikk for broker

**Viktig oppførsel:**

- Store valutapar har vanligvis 5 siffer (EURUSD: 1.08432)
- JPY-par har vanligvis 3 siffer (USDJPY: 149.385)
- Metaller har vanligvis 2 siffer (XAUUSD: 2043.50)
- Påkrevd for riktig prisvisning
- Brukes i avrundingsberegninger

---

## ⚡ Under panseret

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**Kallkjede:**

1. Sugar kaller Service.get_symbol_integer() med egenskapen SYMBOL_DIGITS
2. Service sender videre til Account.symbol_info_integer()
3. Account sender en gRPC-forespørsel med egenskaps-enum
4. Terminalen henter digits-verdien for symbolet
5. Returnerer heltall (antall desimaler)

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Når du bruker den

**Bruk `get_symbol_digits()` når:**

- du formaterer priser for visning
- du avrunder priser til gyldig presisjon
- du beregner prisforskjeller
- du logger prisverdier
- du bygger validering av prisinndata

**Ikke bruk den når:**

- du allerede har SymbolInfo (bruk info.digits)
- symbolene er hardkodet med kjente desimaler
- du ikke trenger presis formatering
- du jobber med volum (ikke priser)

---

## 🔗 Eksempler

### Eksempel 1: formater priser riktig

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
        # Hent desimaler
        digits = await sugar.get_symbol_digits(symbol)

        # Hent gjeldende pris
        bid = await sugar.get_bid(symbol)

        # Formater med riktig presisjon
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} desimaler)")

# Utdata:
# EURUSD: 1.08432 (5 desimaler)
# USDJPY: 149.385 (3 desimaler)
# XAUUSD: 2043.50 (2 desimaler)
```

### Eksempel 2: avrund pris til gyldig presisjon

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

    # Brukeren beregner egen pris
    calculated_price = 1.084567890123  # For mange desimaler

    # Hent gyldig presisjon
    digits = await sugar.get_symbol_digits(symbol)

    # Avrund til gyldig presisjon
    valid_price = round(calculated_price, digits)

    print(f"Beregnet: {calculated_price}")
    print(f"Avrundet ({digits} desimaler): {valid_price:.{digits}f}")

    # Nå trygt å bruke i ordre
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Utdata:
# Beregnet: 1.084567890123
# Avrundet (5 desimaler): 1.08457
```

### Eksempel 3: beregn pip-verdi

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

    # Hent to priser
    price1 = 1.08432
    price2 = 1.08567

    # Hent desimaler for å bestemme pip-størrelse
    digits = await sugar.get_symbol_digits(symbol)

    # Beregn differanse
    diff = abs(price2 - price1)

    # Konverter til pip ut fra desimaler
    if digits == 5 or digits == 3:
        # 5-sifret prising: 1 pip = 10 punkter
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-sifret prising: 1 pip = 1 punkt
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} desimaler):")
    print(f"Pris 1: {price1:.{digits}f}")
    print(f"Pris 2: {price2:.{digits}f}")
    print(f"Differanse: {pips:.1f} pip")

# Utdata:
# EURUSD (5 desimaler):
# Pris 1: 1.08432
# Pris 2: 1.08567
# Differanse: 13.5 pip
```

---

## Vanlige feil

**Feil 1: hardkode desimaler**
```python
# FEIL: Desimaler kan variere etter broker
price = 1.08432
formatted = f"{price:.5f}"  # Antar 5 desimaler

# Fungerer hos noen brokere, feiler hos andre
```

**Løsning:** hent alltid dynamisk
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Feil 2: forveksle digits med point**
```python
# FEIL: digits != point-verdi
digits = await sugar.get_symbol_digits("EURUSD")  # Returnerer 5

# Dette er IKKE det samme som point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Løsning:** bruk SymbolInfo for point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Feil 3: bruke feil desimalskilletegn**
```python
# Systemets locale kan bruke komma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Kan skrive ut "1,08432" i noen locale

# MT5 forventer punktum, ikke komma
```

**Løsning:** tving punktum som skilletegn
```python
# Bruk alltid punktum for MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Eller bruk eksplisitt formatering
formatted = "{:.{}f}".format(price, digits)
```

---

## Tips

**Tips 1: hjelpefunksjon for prisformatering**
```python
async def format_price(sugar, symbol, price):
    """Formater pris med riktig presisjon for symbolet."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Bruk
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tips 2: prisvalidator**
```python
async def validate_price_precision(sugar, symbol, price):
    """Sjekk om prisen har gyldig presisjon."""
    digits = await sugar.get_symbol_digits(symbol)

    # Avrund til gyldig presisjon
    rounded = round(price, digits)

    # Sjekk om den endret seg
    if rounded != price:
        print(f"Advarsel: Pris {price} avrundet til {rounded:.{digits}f}")
        return rounded

    return price

# Bruk
price = 1.084567890  # For mange desimaler
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tips 3: pristabell for flere symboler**
```python
async def price_table(sugar, symbols):
    """Vis formaterte priser for flere symboler."""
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

# Bruk
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Utdata:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Se også

- [get_symbol_info](get_symbol_info.md) — hent fullstendig symbolinfo (inkluderer digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — hent gjeldende BID-pris
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — hent gjeldende ASK-pris
