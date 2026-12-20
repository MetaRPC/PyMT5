## symbol_info_session_trade — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten selvitetään, **onko symbolilla kaupankäynti sallittu tällä hetkellä**, matalan tason asynkronisella metodilla `symbol_info_session_trade()`.

Toisin kuin noteeraussessiot, kaupankäyntisessiot vastaavat eri kysymykseen:

> *Voitko **avata ja sulkea kauppoja** tällä symbolilla juuri nyt?*

Tämä on tyypillinen turvatarkistus, jota käytetään ennen toimeksiantojen lähettämistä.

---

## Metodin signature

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi
* `day_of_week` — viikonpäivä, jolle kaupankäyntisessio tarkistetaan
* `session_index` — kaupankäyntisession indeksi päivän sisällä (numerointi alkaa arvosta `0`)
* Metodi palauttaa objektin, joka sisältää kaupankäyntisession alku- ja loppuajat

---

## 🧩 Koodiesimerkki — Tarkistetaan, onko kaupankäynti sallittu nyt

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # sunnuntai
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

Tässä esimerkissä metodia käytetään tarkistamaan **yksi kaupankäyntisessio** nykyhetkellä.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Nykyisen viikonpäivän määrittäminen

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Tässä valmistellaan data API-kutsua varten.

* `datetime.weekday()` palauttaa numeron `0` (maanantai) – `6` (sunnuntai)
* MT5:n `DayOfWeek`-enum käyttää:

  * `0` — sunnuntai
  * `1` — maanantai
  * …

Koodi muuntaa arvon muotoon, jota `symbol_info_session_trade()`-metodi odottaa.

---

### 2️⃣ Kaupankäyntisession pyytäminen

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

Metodi vastaa kysymykseen:

> *Onko tällä symbolilla tänä päivänä kaupankäyntisessio, jonka indeksi on 0?*

Jos sessio on olemassa:

* palautetaan objekti, joka sisältää kaupankäynnin alku- ja loppuajat

Jos sessiota ei ole:

* palvelin palauttaa virheen
* suoritus siirtyy `except`-lohkoon

---

### 3️⃣ Nykyisen ajan muuntaminen API-muotoon

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Kaupankäyntisession aika palautetaan **sekuntien määränä päivän alusta laskettuna**.

Jotta nykyistä aikaa voidaan verrata oikein session rajoihin, se muunnetaan samaan muotoon.

---

### 4️⃣ Aikavälin osumisen tarkistus

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Tämä on esimerkin keskeinen tarkistus.

* jos nykyinen aika on kaupankäyntisession sisällä
* kaupankäynti katsotaan sallituksi

Jos nykyinen aika osuu välin ulkopuolelle — kaupankäynti on suljettu.

---

### 5️⃣ Kaupankäyntisession puuttumisen käsittely

```python
except Exception:
    return False
```

Jos:

* kaupankäyntisessiota ei ole
* päivä on ei-kaupankäyntipäivä
* session indeksiä ei ole

funktio palauttaa `False`.

Kaupankäyntisession puuttuminen käsitellään normaalina tilanteena.

---

## Yhteenveto

Tässä esimerkissä `symbol_info_session_trade()`-metodilla tarkistetaan, onko symbolilla kaupankäynti sallittu nykyhetkellä.

Metodi palauttaa yhden kaupankäyntisession aikarajat, kun taas kaikki logiikka nykyajan määrittämiseen, vertailuun ja tuloksen tulkintaan suoritetaan käyttäjäkoodin puolella.
