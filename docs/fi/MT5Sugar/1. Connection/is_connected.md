# Tarkista yhteyden tila (`is_connected`)

> **Sugar-metodi:** Tarkistaa, onko gRPC-yhteys MT5-palvelimeen aktiivinen.

**API-tiedot:**

* **Metodi:** `sugar.is_connected()`
* **Palauttaa:** `True`, jos yhteys on muodostettu, muuten `False`
* **Kerros:** KORKEA (MT5Sugar)
* **Tyyppi:** Synkroninen metodi (ei async/await)

---

## Metodin signatuuri

```python
def is_connected(self) -> bool
```

---

## 🔽 Syöteparametrit

Ei mitään

---

## Paluuarvo

| Tyyppi | Kuvaus |
|------|-------------|
| `bool` | `True`, jos gRPC-kanava on READY tai IDLE, muuten `False` |

---

## 🏛️ Perusasiat

**Mitä se tekee:**

- Tarkistaa gRPC-kanavan yhteystilan
- Palauttaa True READY- tai IDLE-tiloille
- Palauttaa False, jos kanava ei ole käytettävissä tai on virhetilassa
- Ei yritä muodostaa yhteyttä (ei-estävä tarkistus)

**Keskeinen toiminta:**

- Synkroninen metodi (ei vaadi await-kutsua)
- Turvallista kutsua milloin tahansa (ottaa poikkeukset kiinni)
- Ei muuta yhteyden tilaa
- Palauttaa False minkä tahansa poikkeuksen sattuessa

---

## ⚡ Konepellin alla

```
MT5Sugar.is_connected()
    ↓ käyttää
MT5Service.get_account()
    ↓ tarkistaa kanavan tilan
grpc.Channel.get_state(try_to_connect=False)
    ↓ palauttaa
ChannelConnectivity enum (READY/IDLE/...)
```

**Kutsuketju:**

1. Sugar käyttää palvelun taustalla olevaa MT5Account-oliota
2. Tarkistaa, onko tilillä channel-attribuutti
3. Kutsuu channel.get_state() arvolla try_to_connect=False
4. Vertaa tilaa arvoihin READY tai IDLE
5. Palauttaa True, jos yhteys on muodostettu, muuten False
6. Ottaa kaikki poikkeukset kiinni ja palauttaa False

**Liittyvät tiedostot:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Milloin käyttää

**Käytä `is_connected()`, kun:**

- Tarkistat yhteyden ennen operaatioita
- Toteutat yhteyden kunnon seurantaa
- Validoit tilan ennen kriittisiä operaatioita
- Rakennat yhteyden uudelleenyrityslogiikkaa

**Älä käytä, kun:**

- Haluat pingata palvelinta (käytä `ping()`)
- Sinun on testattava, vastaako palvelin todella
- Haluat muodostaa yhteyden (käytä quick_connect())

---

## 🔗 Esimerkit

### Esimerkki 1: Perustason yhteystarkistus

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Luo MT5Sugar-instanssi
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Tarkista yhteys (ei vaadi await - synkroninen)
if sugar.is_connected():
    print("Yhteys MT5-palvelimeen muodostettu")
else:
    print("Ei yhteyttä")

# Tuloste:
# Yhteys MT5-palvelimeen muodostettu
```

### Esimerkki 2: Ehdolliset operaatiot

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Yhdistä ensin
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Tarkista ennen operaatiota
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Saldoa ei voi hakea - ei yhteyttä")
```

### Esimerkki 3: Yhteyden seurantasilmukka

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Seuraa yhteyttä 10 sekunnin välein
    while True:
        if sugar.is_connected():
            print("Yhteys OK")
        else:
            print("Yhteys katkesi - yhdistetään uudelleen...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Yleiset sudenkuopat

**Sudenkuoppa 1: Sekoittaminen pingiin**
```python
# is_connected() tarkistaa vain kanavan tilan, ei palvelimen kuntoa
if sugar.is_connected():
    # Kanava on auki, mutta palvelin ei välttämättä vastaa
    pass
```

**Ratkaisu:** Käytä ping()-metodia palvelimen todellisen kunnon tarkistamiseen
```python
# Tarkista kanavan tila
channel_ok = sugar.is_connected()

# Tarkista palvelimen vastaaminen
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Täysin yhdistetty ja vastaa")
```

**Sudenkuoppa 2: await-kutsun käyttö (metodi on synkroninen)**
```python
# VIRHE: is_connected() EI ole asynkroninen
connected = await sugar.is_connected()  # SyntaxError
```

**Ratkaisu:** Kutsu ilman await-kutsua
```python
# Oikein: synkroninen kutsu
connected = sugar.is_connected()
```

**Sudenkuoppa 3: Oletetaan, että False tarkoittaa pysyvää vikaa**
```python
if not sugar.is_connected():
    print("Yhteys menetetty pysyvästi")
    # Ei välttämättä totta - saattaa olla vasta alustumassa
```

**Ratkaisu:** Yhdistä uudelleenyrityslogiikkaan
```python
if not sugar.is_connected():
    print("Ei yhteyttä - yritetään yhdistää")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Vinkit

**Vinkki 1: Nopea esitarkistus**
```python
# Tarkista ennen kriittisiä operaatioita
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Jatka operaatioilla
balance = await sugar.get_balance()
```

**Vinkki 2: Käytä assertiossa virheenjäljitykseen**
```python
# Varmista yhteys testeissä
assert sugar.is_connected(), "Yhteyden on oltava muodostettu ennen testiä"

# Suorita testioperaatiot
await sugar.buy_market(volume=0.01)
```

**Vinkki 3: Kirjaa yhteyden tilan muutokset**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Yhteys palautettu")
        else:
            print("Yhteys katkesi")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Katso myös

- [ping](ping.md) - Testaa palvelimen vastaamista
- [quick_connect](quick_connect.md) - Yhdistä MT5-klusteriin
