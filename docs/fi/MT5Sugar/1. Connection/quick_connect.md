# Yhdistä nopeasti MT5-klusteriin (`quick_connect`)

> **Sugar-metodi:** Helpoin tapa yhdistää MT5-palvelimeen klusterin nimellä.

**API-tiedot:**

* **Metodi:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Palauttaa:** None (nostaa poikkeuksen epäonnistuessa)
* **Kerros:** KORKEA (MT5Sugar)

---

## Metodin signatuuri

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Syöteparametrit

| Parametri | Tyyppi | Pakollinen | Oletus | Kuvaus |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Kyllä | - | MT5-klusterin tunniste (esim. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Ei | `30` | Sekunnit, joita odotetaan terminaalin valmistumista |
| `**kwargs` | - | Ei | - | Varattu yhteensopiville tuleville yhteysvaihtoehdoille |

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `None` | Ei palauta mitään onnistuessaan, nostaa poikkeuksen epäonnistuessaan |

**Nostaa:**

- `RuntimeError`, jos tunnistetiedot eivät ole käytettävissä MT5Accountissa
- `Exception`, jos yhteys klusteriin epäonnistuu

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Yhdistää MT5-palvelimeen klusterin nimellä
- Käyttää MT5Accountin tunnistetietoja
- Validoi yhteyden terminaaliin
- Odottaa jopa 30 sekuntia terminaalin valmistumista
- Päivittää istunnon GUIDin palvelimelta

**Keskeinen toiminta:**

- Yksinkertaisin yhteysmetodi (pelkkä klusterin nimi)
- Käyttää sisäisesti connect_by_server_name-metodia
- Estää, kunnes terminaali on valmis tai aikakatkaisu umpeutuu
- Täydellinen uudelleenyhdistämiseen tai tilien vaihtamiseen

---

## ⚡ Konepellin alla

```
MT5Sugar.quick_connect()
    ↓ validoi tunnistetiedot
    ↓ kutsuu
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5-terminaali
    ↓ odottaa terminaalin valmistumista (30 s aikakatkaisu)
    ↓ päivittää istunnon GUIDin
```

**Kutsuketju:**

1. Sugar käyttää taustalla olevaa MT5Account-oliota
2. Validoi, että user- ja password-attribuutit ovat olemassa
3. Kutsuu Account.connect_by_server_name() klusterin nimellä
4. Account lähettää ConnectEx-gRPC-pyynnön terminaaliin
5. Terminaali validoi tunnistetiedot ja muodostaa yhteyden
6. Odottaa terminal_is_alive-vastausta 30 sekunnin aikakatkaisulla
7. Päivittää istunnon GUIDin palvelimen vastauksesta
8. Palaa onnistuessaan tai nostaa poikkeuksen

**Liittyvät tiedostot:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Milloin käyttää

**Käytä `quick_connect()`, kun:**

- Muodostat ensimmäisen yhteyden MT5-palvelimeen
- Yhdistät uudelleen katkoksen jälkeen
- Vaihdat demo- ja live-klustereiden välillä
- Haluat yksinkertaisen yhteyden ilman monimutkaista asetusta

**Älä käytä, kun:**

- Tarvitset mukautettuja yhteysparametreja
- Et tiedä klusterin nimeä
- Haluat ei-estävän yhteyden

---

## 🔗 Esimerkit

### Esimerkki 1: Perustason yhteys

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Luo tili tunnistetiedoilla
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Yhdistä FxPro-demoklusteriin
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Yhteys muodostettu onnistuneesti")

    # Tarkista yhteys
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Esimerkki 2: Yhdistä mukautetulla aikakatkaisulla

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Salli jopa 60 sekuntia terminaalin valmistumiselle
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Yhteys muodostettu")
```

### Esimerkki 3: Automaattinen uudelleenyhdistäminen epäonnistuessa

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Yhteysyritys {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Yhteys muodostettu onnistuneesti")
            break

        except Exception as e:
            print(f"Yritys {attempt} epäonnistui: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 sekuntia
                print(f"Yritetään uudelleen {wait_time} sekunnin kuluttua...")
                await asyncio.sleep(wait_time)
            else:
                print("Kaikki yhteysyritykset epäonnistuivat")
                raise

    # Varmista yhteys
    if await sugar.ping():
        print("Palvelin vastaa")
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Väärä klusterin nimi**
```python
# VIRHE: Klusterin nimeä ei ole olemassa tai siinä on kirjoitusvirhe
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Väärä viiva
except Exception as e:
    print(e)  # Yhteys epäonnistui
```

**Ratkaisu:** Käytä brokerin ilmoittamaa tarkkaa klusterin nimeä
```python
# Hae klusterin nimi brokerisi dokumentaatiosta
await sugar.quick_connect("FxPro-MT5 Demo")  # Oikein
```

**Sudenkuoppa 2: Tunnistetietoja ei ole asetettu**
```python
# VIRHE: MT5Account luotu ilman tunnistetietoja
account = MT5Account(id_=uuid4())  # Ei user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Ratkaisu:** Käytä aina create()-metodia tunnistetietojen kanssa
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Sudenkuoppa 3: Yhteysvirheen käsittelemättä jättäminen**

```python
# Ei virheenkäsittelyä
await sugar.quick_connect("FxPro-MT5 Demo")
# Jos epäonnistuu, ohjelma kaatuu
```

**Ratkaisu:** Kääri try-except-lohkoon
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Yhteys muodostettu")
except Exception as e:
    print(f"Yhteys epäonnistui: {e}")
    # Käsittele hallitusti
```

---

## Vinkit

**Vinkki 1: Tallenna klusterin nimi konfiguraatioon**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Vinkki 2: Varmista yhteys yhdistämisen jälkeen**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Tarkista sekä kanava että palvelin
assert sugar.is_connected(), "Kanava ei ole yhdistetty"
assert await sugar.ping(), "Palvelin ei vastaa"

print("Täysin yhdistetty ja varmistettu")
```

**Vinkki 3: Vaihda demon ja liven välillä**
```python
# Yhdistä demoon
await sugar.quick_connect("FxPro-MT5 Demo")
print("Kaupankäynti DEMOssa")

# Myöhemmin: vaihda liveen (jos käytät eri tiliä)
# Huom: Täytyy luoda uusi MT5Account live-tunnistetiedoilla
# quick_connect() käyttää olemassa olevia tunnistetietoja
```

**Vinkki 4: Käytä kontekstia automaattiseen siivoukseen**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Suorita kaupankäyntioperaatiot
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Siivoa tarvittaessa
        print("Istunto päättyi")
```

---

## 📚 Katso myös

- [is_connected](is_connected.md) - Tarkista yhteyden tila
- [ping](ping.md) - Testaa palvelimen vastaamista
