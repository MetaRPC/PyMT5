## opened_orders — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `opened_orders()` haetaan **kaupankäyntitilin nykyisen tilan tilannevedos**:

* odottavien toimeksiantojen lista
* avointen positioiden lista

Metodia käytetään tilin valvontaan, kaupankäynnin tilan näyttämiseen ja myöhempien päätösten tekemiseen.

---

## Metodin signature

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `sort_mode` vaikuttaa **vain odottavien toimeksiantojen järjestykseen**
* positiot palautetaan lajittelematta
* Metodi palauttaa yhden kootun tilaobjektin

---

## 🧩 Koodiesimerkki — Avointen toimeksiantojen ja positioiden hakeminen

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Odottavat toimeksiannot: {len(data.opened_orders)}")
print(f"Avoimet positiot: {len(data.position_infos)}")

# Näytetään positiot
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Näytetään toimeksiannot
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Tämä esimerkki havainnollistaa tuloksen käsittelyä ilman lisäsuodatusta tai muunnoksia.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ opened_orders-metodin kutsu

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen pyyntö
* palvelin muodostaa tilin nykyisen kaupankäyntitilan
* data palautetaan yhtenä objektina

Tämä objekti edustaa **tilan tilannevedosta tiettynä ajanhetkenä**.

---

### 2️⃣ Tuloksen rakenne

Vastaus sisältää kaksi itsenäistä listaa:

```python
data.opened_orders     # odottavat toimeksiannot
data.position_infos    # avoimet positiot
```

Nämä ovat perustavalla tavalla erilaisia entiteettejä:

* positiot — jo avatut kaupat
* toimeksiannot — suoritusta odottavat ohjeet

Ne palautetaan yhdessä, koska ne heijastavat samaa tilin tilaa.

---

### 3️⃣ Toimeksiantojen ja positioiden laskeminen

```python
len(data.opened_orders)
len(data.position_infos)
```

Tässä:

* palvelin on jo muodostanut listat
* asiakas vain laskee elementit

Metodi ei suodata eikä piilota dataa.

---

### 4️⃣ Avointen positioiden läpikäynti

```python
for pos in data.position_infos:
```

Jokainen positiolistan elementti sisältää joukon kenttiä, kuten:

* `ticket` — position tunniste
* `symbol` — kaupankäynti-instrumentti
* `volume` — position volyymi
* `price_open` — avaushinta
* `profit` — nykyinen voitto tai tappio

Käyttäjäkoodi:

* valitsee tarvittavat kentät
* muotoilee tulosteen
* päättää, mitä pitää tärkeänä

---

### 5️⃣ Odottavien toimeksiantojen läpikäynti

```python
for order in data.opened_orders:
```

Odottavilla toimeksiannoilla:

* ei ole nykyistä voittoa
* käytetään `volume_initial`-kenttää `volume`-kentän sijaan
* ne ovat olemassa erillään positioista

Tämä korostaa, miksi metodi palauttaa kaksi eri listaa.

---

### 6️⃣ sort_mode-parametrin rooli

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Tärkeää:

* lajittelu koskee **vain odottavia toimeksiantoja**
* positioita ei lajitella
* lajittelu suoritetaan palvelimen puolella

Asiakas vastaanottaa jo järjestetyn toimeksiantolistan.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`opened_orders()`**:

* palauttaa toimeksiantojen ja positioiden nykyisen tilan
* kokoaa datan palvelimen puolella
* ei suodata eikä analysoi niitä
* ei tee kaupankäyntipäätöksiä

**Käyttäjäkoodi**:

* päättää, mitä kenttiä käytetään
* miten data näytetään
* mitä toimia tehdään seuraavaksi

---

## Yhteenveto

Tämä esimerkki havainnollistaa perusmallin kokoavien matalan tason metodien kanssa työskentelyyn:

> **hae tilan tilannevedos → jäsennä data → tee päätös**

`opened_orders()`-metodi tarjoaa nykyisen kaupankäyntitilan, kun taas kaikki analyysilogiikka ja myöhemmät toimet jäävät käyttäjäkoodin puolelle.
