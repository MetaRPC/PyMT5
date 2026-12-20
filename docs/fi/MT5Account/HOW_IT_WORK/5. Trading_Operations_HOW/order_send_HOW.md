## order_send — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodia `order_send()` käytetään **kaupankäyntitoimeksiannon todelliseen lähettämiseen** palvelimelle tuloksen käsittelyn ja uudelleenyrityslogiikan kanssa.

`order_send()`-metodi on koko kaupankäyntiketjun keskeinen piste:

* ennen sitä suoritetaan laskelmat ja tarkistukset
* sen jälkeen tilin tila voi muuttua

Tässä kohdassa kaupankäyntipäätös muuttuu toiminnaksi.

---

## Metodin signature

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Keskeiset kohdat:

* metodi on asynkroninen
* suorittaa todellisen kaupankäyntioperaation
* lähettää toimeksiannon palvelimelle
* palauttaa suorituksen tuloksen

---

## 🧩 Koodiesimerkki — Toimeksianto uudelleenyrityslogiikalla

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[YRITYS {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Toimeksianto suoritettu yrityksellä {attempt}")
        print(f"Kauppa: #{result.deal}, Hinta: {result.price}")
        break
    else:
        print(f"[FAILED] Koodi: {result.returned_code}")
        print(f"Syy: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Kauppapyynnön muodostaminen

```python
request = OrderSendRequest(...)
```

Tässä vaiheessa:

* muodostetaan täydellinen kaupankäyntitoimeksianto
* kaikki vaaditut parametrit määritetään
* pyyntö kuvaa täysin tulevan kaupan

Tämä on sama objekti, jota käytetään todellisessa kaupankäynnissä.

---

### 2️⃣ Toimeksiannon lähettäminen palvelimelle

```python
result = await account.order_send(request)
```

Jokaisella kutsulla:

* pyyntö lähetetään kaupankäyntipalvelimelle
* palvelin yrittää suorittaa toimeksiannon
* suorituksen tulos palautetaan

Tärkeää: poikkeuksen puuttuminen **ei tarkoita onnistumista**.

---

### 3️⃣ Suorituksen tuloksen tarkistus

```python
result.returned_code
```

Paluukoodi määrittää operaation lopputuloksen:

* `10009` — toimeksianto suoritettu onnistuneesti
* mikä tahansa muu arvo — hylkäys

Lisäksi palvelin palauttaa:

* kaupan numeron (`deal`)
* suoritushinnan (`price`)
* tekstimuotoisen kuvauksen hylkäyksen syystä

---

### 4️⃣ Uudelleenyrityslogiikka

```python
for attempt in range(...)
```

Uudelleenyrityslogiikka toteutetaan **kokonaan käyttäjäkoodissa**:

* API ei yritä uudelleen automaattisesti
* käyttäjä päättää, kuinka monta kertaa yritetään
* yritysten välillä pidetään tauko

Tämä mahdollistaa mukautumisen muuttuviin markkinaolosuhteisiin.

---

### 5️⃣ Silmukan päättyminen

Silmukka päättyy:

* kun toimeksianto suoritetaan onnistuneesti
* tai kun kaikki yritykset on käytetty

Molemmissa tapauksissa käyttäjäkoodi tietää tarkalleen operaation lopputuloksen.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_send()`**:

* lähettää kaupankäyntitoimeksiannon
* yrittää suorittaa sen palvelimella
* palauttaa teknisen tuloksen
* ei takaa onnistumista
* ei yritä uudelleen

**Käyttäjäkoodi**:

* muodostaa kaupankäyntipäätöksen
* määrittää uudelleenyritysstrategian
* analysoi tuloksen
* hallitsee toistuvien lähetysten riskiä

---

## Yhteenveto

`order_send()`-metodi on kaupankäyntiketjun viimeinen vaihe:

> **laskenta → validointi → lähetys → tulos**

Oikea käyttö edellyttää aina:

* `returned_code`-koodin tarkistamista
* hylkäysten käsittelyä
* uudelleenyritysten tietoista hallintaa

Tämä lähestymistapa tekee kaupankäyntijärjestelmistä kestäviä ja ennustettavia todellisissa markkinaolosuhteissa.
