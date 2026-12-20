## market_book_release — Miten se toimii

---

## 📌 Yleiskatsaus

`market_book_release()`-metodi on suunniteltu **lopettamaan nimenomaisesti työskentely symbolin markkinasyvyyden (DOM) kanssa**.

Sitä ei ole olemassa datan hakemista tai markkina-analyysia varten, vaan **DOM:n elinkaaren oikeaa hallintaa varten resurssina**.

Tätä metodia on kutsuttava **aina**, kun työskentely tilauskirjan kanssa on päättynyt.

---

## Miksi market_book_release on olemassa

DOM **ei ole kertaluonteinen pyyntö**, vaan aktiivinen resurssi:

* se avataan kutsumalla `market_book_add()`
* palvelin ja terminaali ylläpitävät sitä
* se kuluttaa resursseja
* se on olemassa ajan myötä

`market_book_release()` tarvitaan **kertomaan järjestelmälle nimenomaisesti**, että:

> "Tätä tilauskirjaa ei enää tarvita, resurssit voidaan vapauttaa"

Ilman tätä kutsua DOM katsotaan aktiiviseksi.

---

## Metodin signature

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen
* toimii jo muodostetun yhteyden sisällä
* ei palauta markkinadataa
* ei sulje yhteyttä palvelimeen

---

## 🧩 Koodiesimerkki — Taattu tilauksen peruutus kontekstinhallinnalla

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Tämä esimerkki havainnollistaa `market_book_release()`-metodin oikeaa käyttömallia.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ DOM:n avaaminen

```python
await account.market_book_add(symbol)
```

DOM siirretään aktiiviseen tilaan:

* terminaali alkaa ylläpitää tilauskirjaa
* data tulee saataville `market_book_get()`-metodin kautta

---

### 2️⃣ Tilauskirjan käsittely kontekstin sisällä

```python
yield
```

Tässä lohkossa:

* DOM on taatusti avoinna
* voit turvallisesti pyytää sen tilaa
* käyttäjäkoodi voi päättyä millä tahansa tavalla

---

### 3️⃣ Automaattinen tilauksen peruutus

```python
await account.market_book_release(symbol)
```

Tämä koodi suoritetaan **aina**:

* normaalissa poistumisessa
* `return`-lauseessa
* poikkeuksen sattuessa

Tämä on keskeinen tae resurssin oikeasta vapauttamisesta.

---

## Mitä market_book_release tekee ja mitä EI tee

**Tekee:**

* sulkee symbolin DOM:n
* vapauttaa terminaalin ja palvelimen resurssit
* lopettaa tilauskirjan tilauksen

**EI tee:**

* ei sulje yhteyttä
* ei lopeta kaupankäyntisessiota
* ei vaikuta muihin symboleihin
* ei palauta dataa

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`market_book_release()`**:

* hallitsee DOM:n elinkaarta
* lopettaa resurssin käytön

**Käyttäjäkoodi**:

* päättää, milloin DOM:ia ei enää tarvita
* takaa release-kutsun
* määrittää arkkitehtuurin (try/finally, kontekstinhallinta jne.)

---

## Yhteenveto

`market_book_release()`-metodi luotiin yhtä tiettyä tarkoitusta varten:

> **lopettaa työskentely tilauskirjan kanssa nimenomaisesti ja turvallisesti**

Se ei ole valinnainen, ja sitä tulee pitää **pakollisena vaiheena** kaikessa DOM:n kanssa työskentelyssä.

Oikea käyttömalli:

> **avaa DOM → työskentele → vapauta resurssi aina**
