## symbol_info_session_quote — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan kaupankäyntisymbolin **noteeraussessiot** matalan tason asynkronisella metodilla `symbol_info_session_quote()`.

Metodia käytetään selvittämään, **mihin aikoihin terminaali julkaisee noteerauksia** tietylle symbolille tiettynä viikonpäivänä.

Tärkeää:

* Tämä koskee *noteerauksia*, ei kaupankäynnin saatavuutta
* Sessiot voivat vaihdella viikonpäivän mukaan
* Yhdellä päivällä voi olla useita sessioita

---

## Metodin signature

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi (esim. `"EURUSD"`)
* `day_of_week` — tietty viikonpäivä
* `session_index` — session indeksi päivän sisällä (numerointi alkaa arvosta `0`)
* Metodi palauttaa objektin, joka sisältää session alku- ja loppuajan

---

## 🧩 Koodiesimerkki — Kaikkien viikon noteeraussessioiden hakeminen

```python
days = {
    market_info_pb2.SUNDAY: "sunnuntai",
    market_info_pb2.MONDAY: "maanantai",
    market_info_pb2.TUESDAY: "tiistai",
    market_info_pb2.WEDNESDAY: "keskiviikko",
    market_info_pb2.THURSDAY: "torstai",
    market_info_pb2.FRIDAY: "perjantai",
    market_info_pb2.SATURDAY: "lauantai"
}

print("EURUSD noteeraussessiot:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Ei sessiota")
```

Tässä esimerkissä pyydetään jokaiselle viikonpäivälle **ensimmäinen noteeraussessio (`session_index = 0`)**.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Viikonpäivien läpikäynti

```python
for day_enum, day_name in days.items():
```

Koodi käy läpi peräkkäin kaikki viikonpäivät.

* `day_enum` käytetään API:a kutsuttaessa
* `day_name` käytetään vain muotoillussa tulosteessa

Jokainen päivä käsitellään erikseen.

---

### 2️⃣ Noteeraussession pyytäminen

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

Metodi vastaa kysymykseen:

> *Onko tällä symbolilla tänä päivänä noteeraussessio, jonka indeksi on 0?*

Jos sessio on olemassa:

* Palautetaan objekti, joka sisältää alku- ja loppuajan

Jos sessiota ei ole:

* Palvelin palauttaa virheen
* Suoritus siirtyy `except`-lohkoon

---

### 3️⃣ Session ajan muoto

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Session alku- ja loppuaika palautetaan **sekuntien määränä päivän alusta laskettuna**.

Muunnos `HH:MM`-muotoon tehdään kokonaan käyttäjäkoodin puolella.

API palauttaa vain käsittelemättömät aika-arvot.

---

### 4️⃣ Session tietojen näyttäminen

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Jos sessio on olemassa:

* Näytetään viikonpäivä
* Näytetään noteerausväli

Tämä on puhtaasti datan visuaalista esittämistä.

---

### 5️⃣ Puuttuvan session käsittely

```python
except Exception:
    print(f"  {day_name:10s} Ei sessiota")
```

Jos annetulle päivälle ei ole noteeraussessiota indeksillä `0`:

* Poikkeus napataan kiinni
* Näytetään viesti `No session`

Session puuttuminen käsitellään normaalina tilanteena.

---

## Yhteenveto

Tässä esimerkissä `symbol_info_session_quote()`-metodilla haetaan tietoa kaupankäyntisymbolin noteeraussessioista.

Metodi palauttaa yhden session alku- ja loppuajan määritetylle viikonpäivälle ja indeksille, ja kaikki logiikka päivien läpikäyntiin, ajan muotoiluun ja puuttuvien sessioiden käsittelyyn jää käyttäjäkoodin puolelle.
