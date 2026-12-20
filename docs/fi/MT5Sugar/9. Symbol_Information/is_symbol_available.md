# Onko symboli saatavilla (`is_symbol_available`)

> **Sugar-metodi:** Tarkistaa, onko kaupankäyntisymboli olemassa ja saatavilla.

**API-tiedot:**

* **Metodi:** `sugar.is_symbol_available(symbol)`
* **Palauttaa:** Totuusarvo, joka ilmaisee, onko symboli olemassa
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Tarkistettava kaupankäyntisymboli (esim. "EURUSD") |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos symboli on olemassa ja saatavilla, muuten `False` |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Tarkistaa, onko symboli olemassa brokerilla
- Varmistaa, että symboli on tällä hetkellä saatavilla
- Nopea validointi ennen kaupankäyntiä
- Palauttaa totuusarvon (True/False)

**Keskeinen käyttäytyminen:**

- Palauttaa False, jos symbolia ei ole olemassa
- Palauttaa False, jos symboli on poistettu käytöstä
- Symbolin nimi on kirjainkoon suhteen merkitsevä
- Nopea yksittäiskysely (ei erä)
- EI tarkista, onko symbolilla voitava kauppaa (vain onko se olemassa)

---

## ⚡ Konepellin alla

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

**Kutsuketju:**

1. Sugar kutsuu Service.symbol_exist() -metodia symbolin nimellä
2. Service välittää kutsun Account.symbol_exist() -metodille
3. Account lähettää gRPC-pyynnön terminaaliin
4. Terminal tarkistaa, onko symboli olemassa
5. Palauttaa monikon (exists: bool, unknown)
6. Sugar poimii ja palauttaa exists-totuusarvon

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Milloin käyttää

**Käytä `is_symbol_available()` -metodia, kun:**

- Validoit käyttäjän syötteen ennen kaupankäyntiä
- Tarkistat symbolin olemassaolon ennen tietojen hakemista
- Estät virheitä kaupankäyntisilmukoissa
- Validoit symboleja konfiguraatiossa
- Rakennat turvallisia kaupankäyntisovelluksia

**Älä käytä, kun:**

- Tiedät jo, että symboli on olemassa (ohita tarkistus)
- Tarvitset symbolin täydelliset tiedot (käytä `get_symbol_info()`)
- Listaat kaikki symbolit (käytä `get_all_symbols()`)
- Symboli on kovakoodattu ja tiedetään kelvolliseksi

---

## 🔗 Esimerkit

### Esimerkki 1: Validoi symboli ennen kaupankäyntiä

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

    # Tarkista, onko symboli olemassa
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} on saatavilla")

        # Turvallista käydä kauppaa
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Toimeksianto sijoitettu: {ticket}")
    else:
        print(f"{symbol} ei ole saatavilla tällä brokerilla")

# Tuloste:
# EURUSD on saatavilla
# Toimeksianto sijoitettu: 123456789
```

### Esimerkki 2: Validoi käyttäjän syöte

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

    # Käyttäjä antaa symbolin
    user_symbol = input("Syötä symboli: ").upper()

    # Validoi
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Virhe: '{user_symbol}' ei ole saatavilla")
        print("Tarkista symbolin nimi ja yritä uudelleen")
        return

    # Jatka kelvollisella symbolilla
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Esimerkki vuorovaikutuksesta:
# Syötä symboli: FAKEUSD
# Virhe: 'FAKEUSD' ei ole saatavilla
# Tarkista symbolin nimi ja yritä uudelleen
```

### Esimerkki 3: Validoi symbolilista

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

    # Käyttäjän seurantalista
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validoi kaikki symbolit
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Kelvolliset symbolit ({len(valid_symbols)}): {valid_symbols}")
    print(f"Virheelliset symbolit ({len(invalid_symbols)}): {invalid_symbols}")

# Tuloste:
# Kelvolliset symbolit (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Virheelliset symbolit (1): ['FAKEUSD']
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Kirjainkoon merkitsevyys**
```python
# VIRHE: Symbolin kirjainkoolla on merkitystä
exists = await sugar.is_symbol_available("eurusd")
# Palauttaa False, jos broker käyttää muotoa "EURUSD"
```

**Ratkaisu:** Käytä aina isoja kirjaimia
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Sudenkuoppa 2: Oletetaan saatavuuden tarkoittavan kaupankäyntikelpoisuutta**
```python
# Symboli on olemassa, mutta sillä ei välttämättä voi käydä kauppaa juuri nyt
if await sugar.is_symbol_available("EURUSD"):
    # Symboli on olemassa, mutta voi olla:
    # - Markkina suljettu
    # - Kaupankäynti pois käytöstä
    # - Riittämätön marginaali
    await sugar.buy_market("EURUSD", volume=0.1)  # Voi silti epäonnistua
```

**Ratkaisu:** Käsittele kauppavirheet erikseen
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Kauppa epäonnistui: {e}")
```

**Sudenkuoppa 3: Tarkistus ennen jokaista operaatiota**
```python
# Turhat tarkistukset
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Validoi jo

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Validoi myös
```

**Ratkaisu:** Tarkista kerran, jatka sitten
```python
# Yksittäinen validointi
if await sugar.is_symbol_available("EURUSD"):
    # Kaikki seuraavat kutsut toimivat
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Ammattilaisvinkit

**Vinkki 1: Validointi varasymbolilla**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Kokeile ensisijaista symbolia, käytä varasymbolia jos ei saatavilla."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} ei saatavilla, käytetään {fallback}")
        return fallback
    else:
        raise ValueError(f"Kumpikaan ei saatavilla: {primary} tai {fallback}")

# Käyttö
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Vinkki 2: Erävalidoinnin apufunktio**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validoi useita symboleja tehokkaasti."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Käyttö
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Kelvolliset: {valid}")
print(f"Virheelliset: {invalid}")
```

**Vinkki 3: Turvallinen symbolin haku**
```python
async def get_symbol_info_safe(symbol: str):
    """Hae symbolin tiedot olemassaolon tarkistuksella."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symboli '{symbol}' ei ole saatavilla")

    return await sugar.get_symbol_info(symbol)

# Käyttö
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Tiedot haettu: {info.name}")
except ValueError as e:
    print(f"Virhe: {e}")
```

---

## 📚 Katso myös

- [get_symbol_info](get_symbol_info.md) - Hae symbolin täydelliset tiedot
- [get_all_symbols](get_all_symbols.md) - Listaa kaikki saatavilla olevat symbolit
- [get_symbol_digits](get_symbol_digits.md) - Hae desimaalit
