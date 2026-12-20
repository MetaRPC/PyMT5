# Pingaa MT5-palvelinta (`ping`)

> **Sugar-metodi:** Testaa palvelimen vastaamista kevyellä pyynnöllä.

**API-tiedot:**

* **Metodi:** `sugar.ping(timeout: float = 5.0)`
* **Palauttaa:** `True`, jos palvelin vastaa, muuten `False`
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Ei | `5.0` | Aikakatkaisu sekunteina ping-yritykselle |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos palvelin vastaa aikakatkaisun sisällä, muuten `False` |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Lähettää kevyen pyynnön MT5-palvelimelle
- Odottaa vastausta aikakatkaisun aikana
- Testaa palvelimen todellista kuntoa (ei pelkkää kanavan tilaa)
- Palauttaa False aikakatkaisun tai minkä tahansa virheen sattuessa

**Keskeinen toiminta:**

- Käyttää get_symbols_total()-metodia ping-pyyntönä
- Oletusaikakatkaisu 5 sekuntia
- Ottaa kiinni TimeoutError-virheen ja kaikki poikkeukset
- Ei muuta mitään tilaa

---

## ⚡ Konepellin alla

```
MT5Sugar.ping()
    ↓ kääritään asyncio.timeout-kontekstiin
MT5Service.get_symbols_total(selected_only=True)
    ↓ kutsuu
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5-terminaali
```

**Kutsuketju:**

1. Sugar käärii pyynnön asyncio.timeout-kontekstiin
2. Kutsuu Service.get_symbols_total() arvolla selected_only=True
3. Service välittää kutsun eteenpäin Account.symbols_total()-metodille
4. Account lähettää gRPC-pyynnön terminaaliin
5. Jos vastaus saapuu aikakatkaisun sisällä, palauttaa True
6. Jos aikakatkaisu tai poikkeus, palauttaa False

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Milloin käyttää

**Käytä `ping()`, kun:**

- Testaat palvelimen todellista vastaamista
- Validoit yhteyden aikakatkaisun jälkeen
- Teet kuntotarkistuksia valvontajärjestelmissä
- Toimit ennen kriittisiä operaatioita

**Älä käytä, kun:**

- Tarvitset vain kanavan tilan (käytä `is_connected()`)
- Suoritat varsinaisia operaatioita (ei tarvetta pingata ensin)
- Teet suuritaajuisia tarkistuksia (liikaa lisäkuormaa)

---

## 🔗 Esimerkit

### Esimerkki 1: Perustason palvelinping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pingaa palvelinta
    responsive = await sugar.ping()

    if responsive:
        print("Palvelin vastaa")
    else:
        print("Palvelin ei vastaa")

# Tuloste:
# Palvelin vastaa
```

### Esimerkki 2: Ping mukautetulla aikakatkaisulla

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Nopea ping 2 sekunnin aikakatkaisulla
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Palvelin vastasi alle 2 sekunnissa")
    else:
        print("Palvelin on hidas tai ei vastaa")
```

### Esimerkki 3: Yhteyden kunnon valvonta

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Tarkista sekä kanava että palvelin
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Kunto: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Kunto: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Yhdistetään uudelleen...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Käyttö jokaisen operaation yhteydessä**
```python
# HUONO: Pingataan ennen jokaista operaatiota
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Liikaa lisäkuormaa!
```

**Ratkaisu:** Pingaa säännöllisesti, ei ennen jokaista operaatiota
```python
# Pingaa kerran alussa
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Suorita sitten operaatiot ilman pingaamista
for _ in range(100):
    balance = await sugar.get_balance()
```

**Sudenkuoppa 2: Liian lyhyt aikakatkaisu**
```python
# VIRHE: 0.1 sekunnin aikakatkaisu on liian lyhyt
responsive = await sugar.ping(timeout=0.1)
# Voi epäonnistua jopa hyvällä yhteydellä
```

**Ratkaisu:** Käytä järkevää aikakatkaisua (2-5 sekuntia)
```python
# Anna tarpeeksi aikaa verkon edestakaiselle matkalle
responsive = await sugar.ping(timeout=3.0)
```

**Sudenkuoppa 3: False-tuloksen käsittelemättä jättäminen**
```python
# Ei toimenpiteitä, kun ping epäonnistuu
if not await sugar.ping():
    pass  # Mitä nyt?
```

**Ratkaisu:** Toteuta palautumislogiikka
```python
if not await sugar.ping():
    print("Ping epäonnistui - yritetään yhdistää uudelleen")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Uudelleenyhdistäminen epäonnistui: {e}")
```

---

## Vinkit

**Vinkki 1: Yhdistä is_connected-metodiin täyttä tarkistusta varten**

```python
# Täydellinen yhteystarkistus
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Nopea kanavan tarkistus
    server_ok = await sugar.ping()     # Varsinainen palvelimen testi

    return channel_ok and server_ok

# Käytä ennen kriittisiä operaatioita
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Vinkki 2: Käytä asteittaisia aikakatkaisuja**
```python
# Kokeile ensin nopeaa pingiä, sitten pidempää
async def smart_ping(sugar):
    # Nopea yritys (1 sekunti)
    if await sugar.ping(timeout=1.0):
        return True

    # Hitaampi yritys (5 sekuntia)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Vinkki 3: Kirjaa pingin latenssi**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: aikakatkaisu")

    return responsive
```

---

## 📚 Katso myös

- [is_connected](is_connected.md) - Tarkista kanavan tila
- [quick_connect](quick_connect.md) - Yhdistä MT5-klusteriin
