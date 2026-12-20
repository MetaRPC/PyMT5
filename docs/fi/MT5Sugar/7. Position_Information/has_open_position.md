# Tarkista, onko positioita auki (`has_open_position`)

> **Sugar-metodi:** nopea tarkistus, onko positioita auki (valinnaisesti symbolin mukaan suodatettuna).

**API-tiedot:**

* **Metodi:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Palauttaa:** `True`, jos positioita on, muuten `False`
* **Kerros:** HIGH (MT5Sugar)

---

## Metodin signatuuri

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletusarvo | Kuvaus |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ei | `None` | Suodata symbolin mukaan (None = tarkista mikä tahansa symboli) |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos positioita on (suodatinta vastaavia), muuten `False` |

---

## 🏛️ Olennaiset asiat

**Mitä se tekee:**

- Tarkistaa, onko avoimia positioita
- Suodattaa valinnaisesti symbolin mukaan
- Palauttaa totuusarvon (True/False)
- Tehokas tarkistus ilman täysien tietojen hakemista

**Keskeinen toiminta:**

- Ei symbolia: tarkistaa MINKÄ TAHANSA avoimen position
- Symbolilla: tarkistaa vain kyseisen symbolin positiot
- Symbolin täsmäytys erottaa isot ja pienet kirjaimet
- Palauttaa False, jos positioita ei ole

---

## ⚡ Konepellin alla

```
MT5Sugar.has_open_position()
    ↓ kutsuu
MT5Service.get_opened_orders(sort_mode=0)
    ↓ tarkistaa len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ palauttaa totuusarvon
```

**Kutsuketju:**

1. Sugar kutsuu Service.get_opened_orders()
2. Jos ei symbolia: tarkistaa, onko position_infos-pituus > 0
3. Jos symboli on annettu: tarkistaa, vastaako jokin positio symbolia
4. Palauttaa True, jos löytyy, muuten False

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Milloin käyttää

**Käytä `has_open_position()`-metodia, kun:**

- Nopea olemassaolon tarkistus ennen operaatioita
- Varmistat, ettei positioita ole ennen toimintoa
- Ehtologiikka positioiden perusteella
- Esitarkistukset

**Älä käytä, kun:**

- Tarvitset positioiden määrän (käytä `count_open_positions()`)
- Tarvitset positioiden tiedot (käytä `get_open_positions()`)
- Tarvitset tietyn position (käytä `get_position_by_ticket()`)

---

## 🔗 Esimerkit

### Esimerkki 1: tarkista ennen avaamista

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Avaa vain, jos positioita ei ole
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Avattu positio #{ticket}")
    else:
        print("Avoimia positioita on jo, ohitetaan")
```

### Esimerkki 2: symbolikohtainen tarkistus

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tarkista tietty symboli
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD-positiot: {'Kyllä' if has_eurusd else 'Ei'}")
    print(f"GBPUSD-positiot: {'Kyllä' if has_gbpusd else 'Ei'}")

    # Avaa vain, jos EURUSD puuttuu
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Esimerkki 3: odota, kunnes kaikki suljettu

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sulje kaikki positiot
    await sugar.close_all_positions()

    print("Odotetaan, että kaikki positiot sulkeutuvat...")

    # Odota, kunnes positioita ei ole jäljellä
    while await sugar.has_open_position():
        print("Avoimia positioita on yhä...")
        await asyncio.sleep(2)

    print("Kaikki positiot suljettu")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: symboli erottaa isot ja pienet kirjaimet**
```python
# VIRHE: symbolin kirjainkoko vaikuttaa
has_pos = await sugar.has_open_position("eurusd")
# Palauttaa False, jos positiot ovat "EURUSD"
```

**Ratkaisu:** käytä isokirjaimisia symboleja
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Sudenkuoppa 2: sekoittaminen määrään**
```python
# has_open_position palauttaa totuusarvon, ei määrää
if await sugar.has_open_position():
    # Ei tiedä, KUINKA MONTA positiota
    pass
```

**Ratkaisu:** käytä count-metodia, jos tarvitset luvun
```python
count = await sugar.count_open_positions()
print(f"On {count} positiota")
```

**Sudenkuoppa 3: await puuttuu (async-metodi)**
```python
# VIRHE: await unohtuu
if sugar.has_open_position():  # await puuttuu
    pass
```

**Ratkaisu:** käytä aina await async-metodeille
```python
if await sugar.has_open_position():
    pass
```

---

## Vinkit

**Vinkki 1: nopea esitarkistuskuvio**
```python
# Yleinen kuvio: tarkista ennen toimintoa
if await sugar.has_open_position("EURUSD"):
    print("EURUSD on jo kaupankäynnissä")
else:
    # Turvallista avata uusi positio
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Vinkki 2: usean symbolin tarkistus**
```python
# Tarkista useita symboleja tehokkaasti
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: kaupankäynnissä")
    else:
        print(f"{symbol}: ei positioita")
```

**Vinkki 3: käytä assertiona**
```python
# Varmista, ettei positioita ole ennen testiä
assert not await sugar.has_open_position(), "Testin on alettava ilman positioita"

# Suorita testilogiikka
ticket = await sugar.buy_market(volume=0.01)

# Varmista, että positio avautui
assert await sugar.has_open_position(), "Position pitäisi olla auki"
```

---

## 📚 Katso myös

- [count_open_positions](count_open_positions.md) - Hae positioiden määrä
- [get_open_positions](get_open_positions.md) - Hae kaikki positiot
- [get_positions_by_symbol](get_positions_by_symbol.md) - Hae symbolin positiot
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Sulje kaikki
