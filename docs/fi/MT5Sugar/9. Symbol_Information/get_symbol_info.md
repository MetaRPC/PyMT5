# Hae symbolin tiedot (`get_symbol_info`)

> **Sugar-metodi:** Palauttaa symbolin täydelliset kaupankäyntiparametrit.

**API-tiedot:**

* **Metodi:** `sugar.get_symbol_info(symbol)`
* **Palauttaa:** `SymbolInfo`-dataluokan kaupankäyntiparametreineen
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Kyllä | - | Kaupankäyntisymboli (esim. "EURUSD") |

---

## Paluuarvo

`SymbolInfo`-dataluokka seuraavilla kentillä:

| Kenttä | Tyyppi | Kuvaus |
|-------|------|-------------|
| `name` | `str` | Symbolin nimi |
| `bid` | `float` | Nykyinen BID-hinta |
| `ask` | `float` | Nykyinen ASK-hinta |
| `spread` | `int` | Nykyinen spread points-yksiköissä |
| `digits` | `int` | Hinnan desimaalit |
| `point` | `float` | Pienin hinnanmuutos (0.00001 EURUSD:lle) |
| `volume_min` | `float` | Vähimmäisvolyymi lots-yksiköissä |
| `volume_max` | `float` | Enimmäisvolyymi lots-yksiköissä |
| `volume_step` | `float` | Volyymin askel (esim. 0.01) |
| `contract_size` | `float` | Sopimuskoko (100 000 vakioforexille) |

**Nostaa poikkeuksen:**

- `ValueError`, jos symbolia ei löydy

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Hakee symbolin täydelliset parametrit yhdellä kutsulla
- Palauttaa jäsennellyn SymbolInfo-olion
- Tehokkaampi kuin useat erilliset kutsut
- Sisältää nykyiset hinnat ja kaupankäyntirajoitukset

**Keskeinen käyttäytyminen:**

- Nostaa ValueError-poikkeuksen, jos symbolia ei ole olemassa
- Palauttaa nykyiset hinnat (bid/ask)
- Sisältää volyymirajoitukset validointia varten
- Sopimuskoko marginaali-/pip-laskelmiin

---

## ⚡ Konepellin alla

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_symbol_params_many() -metodia symbolisuodattimella
2. Service välittää kutsun Account.symbol_params_many() -metodille
3. Account lähettää gRPC-pyynnön terminaaliin
4. Sugar poimii 10 avainkenttää SymbolParamsista
5. Palauttaa SymbolInfo-dataluokan

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo-dataluokka: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Milloin käyttää

**Käytä `get_symbol_info()` -metodia, kun:**

- Tarvitset useita symbolin parametreja
- Validoit volyymin ennen kaupankäyntiä
- Lasket pip-arvoja
- Muotoilet hintoja oikeilla desimaaleilla
- Tarkistat kaupankäyntirajoituksia

**Älä käytä, kun:**

- Tarvitset vain nykyisen hinnan (käytä `get_bid()`/`get_ask()`)
- Tarvitset vain yhden parametrin (käytä erityismetodeja)
- Tarvitset kaikki symbolit (käytä `get_all_symbols()`)

---

## 🔗 Esimerkit

### Esimerkki 1: Symbolin perustiedot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hae EURUSD-tiedot
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Desimaalit: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volyymirajat: {info.volume_min} - {info.volume_max}")
    print(f"Volyymin askel: {info.volume_step}")
    print(f"Sopimuskoko: {info.contract_size}")

# Tuloste:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Desimaalit: 5
# Point: 0.00001
# Volyymirajat: 0.01 - 100.0
# Volyymin askel: 0.01
# Sopimuskoko: 100000.0
```

### Esimerkki 2: Volyymin validointi

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Hae symbolin tiedot
    info = await sugar.get_symbol_info(symbol)

    # Validoi volyymi
    if desired_volume < info.volume_min:
        print(f"Volyymi liian pieni (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volyymi liian suuri (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Pyöristä lähimpään askeleeseen
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volyymi säädetty: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Nyt turvallista käydä kauppaa
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Esimerkki 3: Laske pip-arvo

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Laske pip-arvo 1 lotille
    # Forexille: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} pip-arvo (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Sopimuskoko: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lotille
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Tuloste:
# EURUSD pip-arvo (1 lot):
#   Point: 1e-05
#   Sopimuskoko: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: ValueErroria ei käsitellä**
```python
# VIRHE: Symbolia ei ole olemassa
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Ratkaisu:** Kääri try-except-lohkoon tai tarkista ensin
```python
# Tarkista ensin, onko olemassa
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Sudenkuoppa 2: Vanhentuneiden hintojen käyttö**
```python
# SymbolInfon hinnat ovat tilannevedos
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid ja info.ask ovat nyt 60 sekuntia vanhoja!
```

**Ratkaisu:** Päivitä tiedot tai käytä get_bid()/get_ask()
```python
# Nykyiseen hintaan käytä erityismetodeja
current_bid = await sugar.get_bid("EURUSD")

# Tai päivitä symbolin tiedot
info = await sugar.get_symbol_info("EURUSD")
```

**Sudenkuoppa 3: Point ja pip menevät sekaisin**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = pienin hinnanmuutos (0.00001)
# Pip = 10 points (0.0001)

# Laske pips pointseista
spread_pips = info.spread / 10  # Muunna points pipseiksi
```

---

## Ammattilaisvinkit

**Vinkki 1: Muotoile hinnat oikein**
```python
info = await sugar.get_symbol_info("EURUSD")

# Käytä desimaaleja muotoiluun
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Hinta: {formatted}")  # 1.08432 (5 desimaalia)
```

**Vinkki 2: Validoi ja säädä volyymi**
```python
def adjust_volume(desired, info):
    """Säädä volyymi symbolin rajoituksiin."""
    # Rajaa min/max-väliin
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Pyöristä askeleeseen
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Vinkki 3: Välimuistita symbolin tiedot**
```python
# Välimuistita usein käytetyt symbolit
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Hae symbolin tiedot välimuistituksella."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Käytä välimuistitettuja tietoja
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Katso myös

- [get_all_symbols](get_all_symbols.md) - Listaa kaikki saatavilla olevat symbolit
- [is_symbol_available](is_symbol_available.md) - Tarkista, onko symboli olemassa
- [get_symbol_digits](get_symbol_digits.md) - Hae vain desimaalit
- [get_min_stop_level](get_min_stop_level.md) - Hae SL/TP:n vähimmäisetäisyys
