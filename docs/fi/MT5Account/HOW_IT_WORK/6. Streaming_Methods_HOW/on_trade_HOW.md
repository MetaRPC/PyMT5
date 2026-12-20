## on_trade — Kuinka se toimii

---

## 📌 Yleiskatsaus

`on_trade()` on matalan tason streaming-metodi, jolla tilataan **kaikki tilin kaupankäyntitapahtumat** reaaliajassa.

Se tarjoaa yhtenäisen muutosvirran, joka liittyy seuraaviin:

* positiot
* toimeksiannot
* kaupat

Metodi ei erottele tapahtumia eri virtoihin eikä suorita liiketoimintalogiikkaa. Se vain **kirjaa kaupankäyntitilan muutoksen tosiasian**, jättäen tulkinnan ja reagoinnin kokonaan käyttäjän puolelle.

Tässä esimerkissä `on_trade()`-metodia käytetään **yleiskäyttöisenä kaupankäyntilokina**, joka seuraa ja näyttää kaikentyyppisiä kaupankäyntitapahtumia.

---

## Metodin allekirjoitus

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Keskeiset ominaisuudet:

* asynkroninen streaming-metodi (`async for`)
* palauttaa tilin kaupankäyntitapahtumien virran
* yhdistää positiot, toimeksiannot ja kaupat
* ei sisäänrakennettua aikakatkaisua
* voidaan pysäyttää `cancellation_event`-tapahtumalla tai ulkoisella keskeytyksellä

---

## 🧩 Koodiesimerkki — Kaupankäyntitapahtumien loki

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] UUSI_POSITIO | Indeksi: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] SULJETTU_POSITIO | Indeksi: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] PÄIVITETTY_POSITIO | Indeksi: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] UUSI_TOIMEKSIANTO | Indeksi: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] TOIMEKSIANNON_TILAN_MUUTOS | Indeksi: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] UUSI_KAUPPA | Indeksi: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Kirjattuja tapahtumia yhteensä: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nPysäytetään loki. Tapahtumia yhteensä: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Kaupankäyntitapahtumien tilaaminen

```python
async for trade_data in account.on_trade():
```

Luodaan tilaus kaupankäynnin muutosvirtaan:

* palvelin lähettää päivityksiä mistä tahansa kaupankäyntitapahtumasta
* virta toimii jatkuvasti
* jokainen iteraatio on **muutosten erä**, ei yksittäinen tapahtuma

---

### 2️⃣ Tapahtumasäiliö `event_data`

```python
event = trade_data.event_data
```

`event_data` sisältää tyypeittäin ryhmitellyt muutoslistat:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Jokainen lista voi olla tyhjä tai sisältää useita elementtejä.

---

### 3️⃣ Tapahtumien käsittely listoina

```python
for pos in event.new_positions:
```

Yksittäinen kaupankäyntipäivitys voi sisältää **useita saman tyypin tapahtumia**.

Siksi:

* käsittely tehdään aina silmukoiden kautta
* ei voida olettaa yhtä objektia per päivitys
* koodi kestää vilkkaan kaupankäyntiaktiivisuuden

---

### 4️⃣ Tapahtumien tosiasioiden kirjaaminen

Jokaiselle havaitulle tapahtumalle:

* kirjataan paikallinen aika
* tapahtumalaskuria kasvatetaan
* näytetään tapahtuman tyyppi ja sen indeksi

Lokiesimerkki:

```
[2026-02-05 12:01:22] UUSI_POSITIO | Indeksi: 123456
```

---

### 5️⃣ Tapahtumalaskuri

```python
event_count += 1
```

Laskuria käytetään seuraaviin:

* virran aktiivisuuden seuranta
* vianetsinnän tilastot
* lokin tilan jaksoittainen tulostus

```python
if event_count % 10 == 0:
```

Joka 10. tapahtuman kohdalla näytetään välitiivistelmä.

---

### 6️⃣ Virran lopettaminen

Tässä esimerkissä virtaa pidetään äärettömänä:

* lopetus tehdään manuaalisesti (`Ctrl+C`)
* `KeyboardInterrupt` napataan eksplisiittisesti
* yhteys suljetaan asianmukaisesti

---

## Lopullinen vastuumalli

**`on_trade()`**:

* toimittaa kaupankäyntitapahtumat
* yhdistää positiot, toimeksiannot ja kaupat
* ei tulkitse muutoksia
* ei tee kaupankäyntipäätöksiä

**Käyttäjän koodi**:

* valitsee, mitä tapahtumia käsitellään
* toteuttaa reagointi- tai kirjauslogiikan
* hallitsee virran elinkaarta

---

## Yhteenveto

Tämä esimerkki havainnollistaa yhtenäistä kaupankäyntitapahtumien streaming-mallia:

**tilaa → vastaanota kaupankäyntitapahtumat → luokittele tyypeittäin → käsittele kukin kategoria**

Keskeiset kohdat:

* `on_trade()` toimittaa yhtenäisen virran kaikesta kaupankäyntiaktiivisuudesta (positiot, toimeksiannot, kaupat)
* jokainen päivitys voi sisältää useita tapahtumatyyppejä samanaikaisesti
* käyttäjän koodi vastaa seuraavista:
  * tapahtumalistojen läpikäynti (`new_positions`, `disappeared_positions` jne.)
  * tapahtumatyyppien luokittelu
  * liiketoimintalogiikan toteutus kutakin tapahtumatyyppiä kohti
  * muutosten kirjaaminen tai niihin reagoiminen

API toimii kattavana kaupankäyntitapahtumien lähteenä, yhdistäen positiot, toimeksiannot ja kaupat yhteen virtaan, kun taas kaikki tapahtumien käsittely ja liiketoimintalogiikka jäävät kokonaan käyttäjän puolelle.
