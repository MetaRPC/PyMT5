# Hae symbolin desimaalit (`get_symbol_digits`)

> **Sugar-metodi:** Palauttaa symbolin hinnan desimaalien lukumäärän.

**API-tiedot:**

* **Metodi:** `sugar.get_symbol_digits(symbol)`
* **Palauttaa:** Desimaalipilkun jälkeisten numeroiden lukumäärä (kokonaisluku)
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `int` | Desimaalien lukumäärä (esim. 5 EURUSD:lle, 3 USDJPY:lle, 2 XAUUSD:lle) |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Hakee symbolin hintojen desimaalitarkkuuden
- Olennainen hintojen muotoilussa
- Käytetään hintalaskelmissa
- Brokerikohtainen arvo

**Keskeinen käyttäytyminen:**

- Forex-majorit tyypillisesti 5 desimaalia (EURUSD: 1.08432)
- JPY-parit tyypillisesti 3 desimaalia (USDJPY: 149.385)
- Metallit tyypillisesti 2 desimaalia (XAUUSD: 2043.50)
- Vaaditaan oikeaan hinnan näyttöön
- Käytetään pyöristyslaskelmissa

---

## ⚡ Konepellin alla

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

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_integer() -metodia SYMBOL_DIGITS-ominaisuudella
2. Service välittää kutsun Account.symbol_info_integer() -metodille
3. Account lähettää gRPC-pyynnön ominaisuus-enumin kanssa
4. Terminal hakee symbolin desimaaliarvon
5. Palauttaa kokonaisluvun (desimaalien lukumäärä)

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Milloin käyttää

**Käytä `get_symbol_digits()` -metodia, kun:**

- Muotoilet hintoja näyttöä varten
- Pyöristät hintoja kelvolliseen tarkkuuteen
- Lasket hintaeroja
- Lokitat hinta-arvoja
- Rakennat hintasyötteen validointia

**Älä käytä, kun:**

- Sinulla on jo SymbolInfo (käytä info.digits)
- Symbolit on kovakoodattu ja desimaalit tunnetaan
- Et tarvitse tarkkaa muotoilua
- Työskentelet volyymien (et hintojen) kanssa

---

## 🔗 Esimerkit

### Esimerkki 1: Muotoile hinnat oikein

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
        # Hae desimaalit
        digits = await sugar.get_symbol_digits(symbol)

        # Hae nykyinen hinta
        bid = await sugar.get_bid(symbol)

        # Muotoile oikealla tarkkuudella
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} desimaalia)")

# Tuloste:
# EURUSD: 1.08432 (5 desimaalia)
# USDJPY: 149.385 (3 desimaalia)
# XAUUSD: 2043.50 (2 desimaalia)
```

### Esimerkki 2: Pyöristä hinta kelvolliseen tarkkuuteen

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

    # Käyttäjä laskee mukautetun hinnan
    calculated_price = 1.084567890123  # Liian monta desimaalia

    # Hae kelvollinen tarkkuus
    digits = await sugar.get_symbol_digits(symbol)

    # Pyöristä kelvolliseen tarkkuuteen
    valid_price = round(calculated_price, digits)

    print(f"Laskettu: {calculated_price}")
    print(f"Pyöristetty ({digits} desimaalia): {valid_price:.{digits}f}")

    # Nyt turvallista käyttää toimeksiannossa
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Tuloste:
# Laskettu: 1.084567890123
# Pyöristetty (5 desimaalia): 1.08457
```

### Esimerkki 3: Laske pip-arvo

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

    # Hae kaksi hintaa
    price1 = 1.08432
    price2 = 1.08567

    # Hae desimaalit pip-koon määrittämiseksi
    digits = await sugar.get_symbol_digits(symbol)

    # Laske erotus
    diff = abs(price2 - price1)

    # Muunna pipseiksi desimaalien perusteella
    if digits == 5 or digits == 3:
        # 5-desimaalinen hinnoittelu: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-desimaalinen hinnoittelu: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} desimaalia):")
    print(f"Hinta 1: {price1:.{digits}f}")
    print(f"Hinta 2: {price2:.{digits}f}")
    print(f"Erotus: {pips:.1f} pips")

# Tuloste:
# EURUSD (5 desimaalia):
# Hinta 1: 1.08432
# Hinta 2: 1.08567
# Erotus: 13.5 pips
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Desimaalien kovakoodaus**
```python
# VIRHE: Desimaalit voivat vaihdella brokerin mukaan
price = 1.08432
formatted = f"{price:.5f}"  # Olettaa 5 desimaalia

# Toimii joillakin brokereilla, epäonnistuu toisilla
```

**Ratkaisu:** Hae aina dynaamisesti
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Sudenkuoppa 2: Desimaalit ja point menevät sekaisin**
```python
# VIRHE: digits != point-arvo
digits = await sugar.get_symbol_digits("EURUSD")  # Palauttaa 5

# Tämä EI ole sama kuin point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Ratkaisu:** Käytä SymbolInfoa pointille
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Sudenkuoppa 3: Väärän desimaalierottimen käyttö**
```python
# Järjestelmän maa-asetus saattaa käyttää pilkkua
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Saattaa tulostaa "1,08432" joissakin maa-asetuksissa

# MT5 odottaa pistettä, ei pilkkua
```

**Ratkaisu:** Pakota piste-erotin
```python
# Käytä aina pistettä MT5:ssä
formatted = f"{price:.{digits}f}".replace(',', '.')

# Tai käytä eksplisiittistä muotoilua
formatted = "{:.{}f}".format(price, digits)
```

---

## Ammattilaisvinkit

**Vinkki 1: Hinnan muotoilun apufunktio**
```python
async def format_price(sugar, symbol, price):
    """Muotoile hinta symbolin oikealla tarkkuudella."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Käyttö
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Vinkki 2: Hinnan validoija**
```python
async def validate_price_precision(sugar, symbol, price):
    """Tarkista, onko hinnalla kelvollinen tarkkuus."""
    digits = await sugar.get_symbol_digits(symbol)

    # Pyöristä kelvolliseen tarkkuuteen
    rounded = round(price, digits)

    # Tarkista, muuttuiko se
    if rounded != price:
        print(f"Varoitus: Hinta {price} pyöristetty arvoon {rounded:.{digits}f}")
        return rounded

    return price

# Käyttö
price = 1.084567890  # Liian monta desimaalia
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Vinkki 3: Monisymbolinen hintataulukko**
```python
async def price_table(sugar, symbols):
    """Näytä muotoillut hinnat usealle symbolille."""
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

# Käyttö
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Tuloste:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Katso myös

- [get_symbol_info](get_symbol_info.md) - Hae täydelliset symbolin tiedot (sisältää desimaalit)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Hae nykyinen BID-hinta
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Hae nykyinen ASK-hinta
