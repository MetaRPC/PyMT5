# Odota hintapäivitystä (`wait_for_price`)

> **Sugar-metodi:** odottaa kelvollista hintapäivitystä määritettävissä olevalla aikakatkaisulla.

**API-tiedot:**

* **Metodi:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Palauttaa:** `PriceInfo`-dataclass, kun hinta on vastaanotettu
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Symbolin nimi (käyttää oletusta, jos ei määritetty) |
| `timeout` | `float` | Ei | `5.0` | Enimmäisodotusaika sekunteina |

---

## Paluuarvo

| Kenttä | Tyyppi | Kuvaus |
|-------|------|-------------|
| `symbol` | `str` | Symbolin nimi |
| `bid` | `float` | Nykyinen BID-hinta (myyntihinta) |
| `ask` | `float` | Nykyinen ASK-hinta (ostohinta) |
| `spread` | `float` | Nykyinen spread (ask - bid) |
| `time` | `datetime` | Hinnan aikaleima |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Yrittää hakea hinnan aikakatkaisun sisällä
- Käyttää asyncio.timeout-mekanismia aikarajoitettuun toimintoon
- Nostaa TimeoutError-virheen, jos hintaa ei saada ajoissa
- Palauttaa PriceInfo-olion onnistuessa

**Keskeinen toiminta:**

- Nostaa `ValueError`-virheen, jos symbolia ei määritetä eikä oletusta ole asetettu
- Nostaa `TimeoutError`-virheen, jos aikakatkaisu umpeutuu ennen hinnan vastaanottamista
- Oletusaikakatkaisu on 5 sekuntia
- Kutsuu sisäisesti `get_price_info()`-metodia

---

## ⚡ Konepellin alla

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Kutsuketju:**

1. Sugar käärii get_price_info()-metodin asyncio.timeout-kontekstiin
2. Jos hinta saadaan aikakatkaisun sisällä, palauttaa PriceInfo
3. Jos aikakatkaisu umpeutuu, nostaa TimeoutError-virheen kuvaavalla viestillä
4. Aikakatkaisumekanismi estää loputtoman jumiutumisen

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Sisäinen kutsu get_price_info-metodiin: `src/pymt5/mt5_sugar.py:530`

---

## Milloin käyttää

**Käytä `wait_for_price()`-metodia, kun:**

- käynnistät ja sinun on varmistettava markkinayhteys
- varmistat, että symbolilla on live-noteerauksia
- tarvitset hinnan aikakatkaisutakuulla
- rakennat vankkoja käynnistyssekvenssejä

**Älä käytä, kun:**

- tiedät markkinan olevan auki (käytä `get_price_info()`)
- tarvitset striimaavia päivityksiä (käytä position voiton striimausta)
- aikakatkaisulla ei ole merkitystä (käytä `get_price_info()`)

---

## 🔗 Esimerkit

### Esimerkki 1: turvallinen yhteyden käynnistys

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Odota enintään 10 sekuntia kelvollista hintaa
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Yhteys varmennettu! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Hinnan hakeminen epäonnistui: {e}")
        await sugar.disconnect()
        return

    # Jatka kaupankäyntilogiikalla
    await sugar.disconnect()
```

### Esimerkki 2: usean symbolin validointi

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Ei noteerauksia saatavilla")

    await sugar.disconnect()
```

### Esimerkki 3: uudelleenyritys eksponentiaalisella viiveellä

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Onnistui yrityksellä {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Yritys {attempt + 1} epäonnistui, yritetään uudelleen...")
            timeout *= 2  # Eksponentiaalinen viive

            if attempt == max_attempts - 1:
                print("Kaikki yritykset epäonnistuivat")

    await sugar.disconnect()
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: liian lyhyt aikakatkaisu**
```python
# VIRHE: aikakatkaisu liian lyhyt hitaille yhteyksille
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Epäonnistuu jopa kelvollisella yhteydellä
    pass
```

**Ratkaisu:** käytä kohtuullista aikakatkaisua (5-10 sekuntia)
```python
# Anna tarpeeksi aikaa verkolle ja terminaalille
price = await sugar.wait_for_price(timeout=10.0)
```

**Sudenkuoppa 2: käyttö markkinoiden ollessa kiinni**
```python
# Markkina kiinni, aikakatkaisu tapahtuu aina
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Odotettavissa viikonloppuisin/pyhäpäivinä
    pass
```

**Ratkaisu:** tarkista ensin markkina-ajat tai käsittele aikakatkaisu hallitusti
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Markkina voi olla kiinni tai symboli ei ole saatavilla")
```

**Sudenkuoppa 3: TimeoutErrorin käsittelemättä jättäminen**
```python
# VIRHE: käsittelemätön poikkeus kaataa ohjelman
price = await sugar.wait_for_price(timeout=3.0)  # Voi nostaa virheen!
```

**Ratkaisu:** kääri aina try-except-rakenteeseen
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Käsittele aikakatkaisu hallitusti
    logger.error(f"Hinnan aikakatkaisu: {e}")
```

---

## Vinkit

**Vinkki 1: varmenna yhteys yhdistämisen jälkeen**
```python
await sugar.quick_connect("YourBroker-Demo")

# Varmista, että yhteys on täysin toiminnassa
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Yhteys valmis")
except TimeoutError:
    print("Yhteys muodostettu, mutta ei markkinadataa")
```

**Vinkki 2: käytä markkina-aikojen tunnistamiseen**
```python
# Nopea markkinan saatavuuden tarkistus
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Markkina {'auki' if market_open else 'kiinni'}")
```

**Vinkki 3: yhdistä symbolin valintaan**
```python
# Varmista, että symboli on valittu ja sillä on noteerauksia
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Odota hintaa vahvistaaksesi, että valinta onnistui
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} valittu ja vastaanottaa noteerauksia")
except TimeoutError:
    print(f"{symbol} valinta epäonnistui tai ei noteerauksia")
```

---

## 📚 Katso myös

- [get_price_info](get_price_info.md) - Hae hinta ilman aikakatkaisua
- [get_bid](get_bid.md) - Hae vain BID-hinta
- [get_ask](get_ask.md) - Hae vain ASK-hinta
- [get_spread](get_spread.md) - Hae vain spread
