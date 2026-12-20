## order_check — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodilla `order_check()` **tarkistetaan kauppapyynnön suoritettavuus** ennen sen varsinaista lähettämistä palvelimelle.

Metodia käytetään *kauppaa edeltävän validoinnin* vaiheessa, ja se vastaa keskeiseen kysymykseen:

> "Hyväksyykö palvelin tällaisen kaupan juuri nyt vallitsevissa olosuhteissa?"

Tärkeää: `order_check()` **ei avaa kauppaa** eikä **muuta tilin tilaa**. Sitä käytetään ainoastaan tarkistamiseen.

---

## Metodin signature

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Keskeiset kohdat:

* metodi on asynkroninen
* ottaa vastaan lähes täydellisen kauppapyynnön
* suorittaa validoinnin palvelimen puolella
* ei luo toimeksiantoa eikä varaa varoja

---

## 🧩 Koodiesimerkki — Useiden volyymien tarkistus

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Tarkistetaan EURUSD BUY -volyymit:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Marginaali: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Vapaa: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Mahdollisten volyymien läpikäynti

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Tässä käyttäjäkoodi:

* määrittää mahdolliset position koot
* ei tiedä etukäteen, mitkä ovat hyväksyttäviä
* käyttää `order_check()`-metodia tarkistustyökaluna

---

### 2️⃣ Kauppapyynnön muodostaminen

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Tärkeää:

* pyynnön rakenne vastaa todellista toimeksiantoa
* kaikki kriittisen tärkeät parametrit asetetaan
* tämä on *suunniteltu*, ei todellinen kauppa

---

### 3️⃣ Toimeksiannon validointi palvelimen puolella

```python
result = await account.order_check(request)
```

Tässä vaiheessa palvelin tarkistaa:

* parametrien oikeellisuuden
* varojen riittävyyden
* brokerin kaupankäyntirajoitukset
* nykyiset markkinaolosuhteet
* suoritusmahdollisuuden (filling, deviation)

Tilin tilaan ei tehdä muutoksia.

---

### 4️⃣ Validoinnin tuloksen analysointi

```python
result.mql_trade_check_result.returned_code
```

Tulkinta:

* `0` — toimeksianto voidaan suorittaa
* nollasta poikkeava arvo — toimeksianto hylätään

Lisäksi palautetaan:

* laskettu marginaali
* vapaa marginaali kaupan jälkeen
* tekstimuotoinen kommentti, joka selittää hylkäyksen syyn

---

### 5️⃣ Hyväksyttävän volyymialueen tunnistaminen

Käymällä volyymit läpi käyttäjäkoodi:

* löytää suurimman hyväksyttävän volyymin
* näkee, mistä hylkäys alkaa
* saa tarkan syyn rajoitukselle

Tämä on viimeinen vaihe ennen varsinaista kaupankäyntiä.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_check()`**:

* validoi kauppapyynnön palvelimella
* palauttaa teknisen validointituloksen
* ei tee kaupankäyntipäätöksiä

**Käyttäjäkoodi**:

* muodostaa kaupan parametrit
* käy läpi volyymit
* tulkitsee tuloksen
* päättää, lähetetäänkö toimeksianto

---

## Yhteenveto

Tämä esimerkki havainnollistaa viimeisen turvallisen vaiheen ennen kaupankäyntiä:

> **tarkista suoritettavuus → analysoi tulos → tee päätös**

`order_check()`-metodi on suunniteltu tiukkaan kauppaa edeltävään validointiin, ja sitä tulee käyttää **ennen `order_send()`-kutsua**, erityisesti volyymia dynaamisesti valittaessa ja automatisoidussa kaupankäynnissä.
