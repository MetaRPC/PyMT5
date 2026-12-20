## on_position_profit — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason streaming-metodia `on_position_profit()` käytetään **avointen positioiden voittomuutoksiin reagoimiseen reaaliajassa** ja automaattisten kaupankäyntitoimien suorittamiseen, kun määritetty ehto täyttyy.

Tässä tapauksessa toteutetaan looginen Take Profit:

> jos position voitto saavuttaa määritetyn arvon — positio suljetaan automaattisesti.

Tärkeää: tämä **ei ole palvelimen puolen TP**, vaan käyttäjän logiikkaa, joka on rakennettu päivitysvirran päälle.

---

## Metodin signature

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Keskeiset kohdat:

* metodi on asynkroninen ja striimaava (`async for`)
* toimii ajan myötä, ei kertaluonteisena kutsuna
* palauttaa **päivityksiä**, ei täydellistä tilan tilannevedosta
* ei tee kaupankäyntipäätöksiä

---

## 🧩 Koodiesimerkki — Automaattinen Take Profit voittotavoitteen täyttyessä

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Positio #{pos.ticket} suljettu")
            else:
                print(f"[FAILED] Koodi: {result.returned_code}")
                print(f"Kuvaus: {result.returned_code_description}")
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Voittopäivitysten virtaan tilaaminen

```python
async for update in account.on_position_profit(...):
```

Tässä vaiheessa:

* luodaan tilaus voittopäivityksiin
* palvelin lähettää dataa säännöllisesti
* silmukka jatkuu, kunnes se nimenomaisesti pysäytetään

Tämä on **virta**, ei tavallinen pyyntö.

---

### 2️⃣ Päivitysväli

```python
interval_ms=500
```

Parametri asettaa:

* palvelimen kyselytiheyden
* tasapainon tuoreuden ja kuormituksen välillä

Metodi ei toimi "markkinatapahtuman mukaan", vaan määritetyllä aikavälillä.

---

### 3️⃣ Tyhjien päivitysten suodatus

```python
ignore_empty=True
```

Kun käytössä:

* muutoksettomat kehykset ohitetaan
* käyttäjäkoodi vastaanottaa vain merkityksellisiä tapahtumia

Tämä yksinkertaistaa käsittelyä ja vähentää kohinaa.

---

### 4️⃣ Vain muuttuneiden positioiden käsittely

```python
for pos in update.updated_positions:
```

Tärkeää:

* kaikki positiot eivät tule jokaisessa päivityksessä
* vain ne, joiden voitto on muuttunut
* tämä on tyypillinen tapahtumapohjainen malli

---

### 5️⃣ Käyttäjän ehdon tarkistus

```python
if pos.profit >= target_profit:
```

Tässä suoritetaan **käyttäjän liiketoimintalogiikka**:

* API ei tiedä, mikä voittotavoite on
* API ei vertaa arvoja
* API vain raportoi faktat

---

### 6️⃣ Kaupankäyntitoimen käynnistäminen

```python
result = await account.order_close(close_req)
```

Kun ehto täyttyy:

* lähetetään position sulkemiskomento
* tilin tila voi muuttua
* suoritetaan todellinen kaupankäyntioperaatio

---

### 7️⃣ Sulkemisen tuloksen tarkistus

```python
if result.returned_code == 10009:
```

Edes automaattista sulkemista:

* ei oletusarvoisesti katsota onnistuneeksi
* edellyttää tuloksen varmistamista (koodi 10009 = onnistunut suoritus)
* palvelin voi hylätä sen

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`on_position_profit()`**:

* tuottaa voittopäivitysten virran
* ei tee päätöksiä
* ei sulje positioita

**`order_close()`**:

* suorittaa kaupankäyntitoimen
* yrittää sulkea position
* palauttaa tuloksen

**Käyttäjäkoodi**:

* asettaa voittotavoitteen
* tekee sulkemispäätöksen
* yhdistää tapahtuman ja toiminnon

---

## Arkkitehtuurimalli

Tämä esimerkki havainnollistaa perustavanlaatuisen mallin:

> **virta → ehto → toiminto**

Tai kaupankäyntistrategian termein:

> **tarkkailu → laukaisin → suoritus**

---

## Yhteenveto

`on_position_profit()`-metodi on suunniteltu **positioiden tilan reaktiiviseen hallintaan**.

Sen avulla voi rakentaa mukautettuja hallintastrategioita:

* Take Profit
* trailing-logiikka
* riskiperusteiset poistumiset

samalla kun se pysyy tiukasti matalan tason datalähteenä, ei päätöksentekomekanismina.
