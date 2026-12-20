# Hae täydelliset hintatiedot (`get_price_info`)

> **Sugar-metodi:** Palauttaa täydelliset hintatiedot (BID, ASK, spread, aikaleima) yhdellä kutsulla.

**API-tiedot:**

* **Metodi:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Palauttaa:** `PriceInfo`-dataclass, jossa bid, ask, spread, time, symbol
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Symbolin nimi (käyttää oletusta, jos ei määritetty) |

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

- Hakee täydelliset tick-tiedot MT5-terminaalista
- Laskee spreadin automaattisesti
- Palauttaa jäsennellyn PriceInfo-dataclassin
- Käyttää oletussymbolia, jos ei määritetty

**Keskeinen toiminta:**

- Nostaa `ValueError`-virheen, jos symbolia ei ole määritetty eikä oletusta ole asetettu
- Palauttaa reaaliaikaista markkinadataa
- Spread lasketaan (ei terminaalin spread-kentästä)

---

## ⚡ Konepellin alla

```
MT5Sugar.get_price_info()
    ↓ kutsuu
MT5Service.get_symbol_tick()
    ↓ kutsuu
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar validoi symbolin (käyttää oletusta tai nostaa virheen)
2. Service hakee tickin Account-kerroksen kautta
3. Account lähettää gRPC-pyynnön terminaaliin
4. Sugar käärii tuloksen PriceInfo-dataclassiin lasketulla spreadillä

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Milloin käyttää

**Käytä `get_price_info()`, kun:**

- Tarvitset täydellisen hinnan tilannekuvan aikaleimalla
- Rakennat hinnan seurantajärjestelmiä
- Sinun on kirjattava hintatiedot tarkalla ajalla
- Haluat jäsenneltyä dataa erillisten kutsujen sijaan

**Älä käytä, kun:**

- Tarvitset vain BIDin tai ASKin (käytä `get_bid()` tai `get_ask()`)
- Tarvitset vain spreadin (käytä `get_spread()`)
- Tarvitset striimattuja päivityksiä (käytä sen sijaan position voiton streamausta)

---

## 🔗 Esimerkit

### Esimerkki 1: Perustason hintatiedot

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Hae täydelliset hintatiedot
    price = await sugar.get_price_info()

    print(f"Symboli: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Aika: {price.time}")

    await sugar.disconnect()

# Tuloste:
# Symboli: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Aika: 2026-02-03 14:23:15
```

### Esimerkki 2: Tietyn symbolin hinta

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Hae usean symbolin hinnat
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Esimerkki 3: Hintojen lokitusjärjestelmä

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kirjaa hinnat 5 sekunnin välein
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Oletussymbolia ei asetettu**
```python
# VIRHE: Symbolia ei määritetty
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Nostaa ValueError-virheen
```

**Ratkaisu:** Määritä aina symboli tai aseta oletus
```python
# Vaihtoehto 1: Aseta oletus
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Vaihtoehto 2: Välitä eksplisiittisesti
price = await sugar.get_price_info("EURUSD")
```

**Sudenkuoppa 2: Vanhentuneen hintadatan käyttö**
```python
# Hinta on tilannekuva, ei reaaliaikaisesti päivittyvä
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Näyttää 60 sekuntia vanhan hinnan
```

**Ratkaisu:** Hae aina tuore data ennen käyttöä
```python
# Hae uusi tilannekuva tarvittaessa
price = await sugar.get_price_info()
print(price.bid)  # Nykyinen hinta
```

---

## Vinkit

**Vinkki 1: Jäsennelty data helppoon käyttöön**

```python
price = await sugar.get_price_info()

# Siisti pääsy kaikkiin kenttiin
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Vinkki 2: Käytä hinnan validointiin**

```python
price = await sugar.get_price_info()

# Tarkista, onko spread liian leveä
if price.spread > 0.0005:  # 5 pips EURUSD:lle
    print(f"Varoitus: Havaittu leveä spread ({price.spread})")
```

**Vinkki 3: Yhdistä symbolin tietoihin**

```python
# Hae hinta ja laske tilin valuutassa
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Käytä hintaa symbolin digits-arvon kanssa oikeaa muotoilua varten
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Katso myös

- [get_bid](get_bid.md) - Hae vain BID-hinta
- [get_ask](get_ask.md) - Hae vain ASK-hinta
- [get_spread](get_spread.md) - Hae vain spread
- [wait_for_price](wait_for_price.md) - Odota hinnan päivitystä aikakatkaisulla
