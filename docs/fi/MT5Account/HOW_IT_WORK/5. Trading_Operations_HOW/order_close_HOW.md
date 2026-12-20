## order_close — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodia `order_close()` käytetään **jo avatun kaupankäyntiposition todelliseen sulkemiseen**.

Toisin kuin laskenta- ja validointimetodit, `order_close()` käynnistää **todellisen kaupankäyntioperaation**, joka:

* muuttaa tilin tilaa
* sulkee position
* lukitsee taloudellisen tuloksen

Metodia käytetään, kun positio on jo olemassa ja sen `ticket` tunnetaan.

---

## Metodin signature

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Keskeiset kohdat:

* metodi on asynkroninen
* suorittaa kaupankäyntioperaation
* toimii tietyn ticketin kanssa
* palauttaa suorituksen tuloksen

---

## 🧩 Koodiesimerkki — Koko position sulkeminen

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = sulje positio kokonaan
    slippage=20      # suurin hyväksyttävä liukuma
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Positio suljettu")
else:
    print(f"[FAILED] Koodi: {result.returned_code}")
    print(f"Kuvaus: {result.returned_code_description}")
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Position ticketin määrittäminen

```python
ticket=123456
```

Ticket yksilöi position yksiselitteisesti:

* metodi ei etsi positiota automaattisesti
* ei tarkista sen olemassaoloa etukäteen
* vastuu ticketin oikeellisuudesta on käyttäjällä

Jos ticket on virheellinen — palvelin palauttaa virheen.

---

### 2️⃣ Position täysi sulkeminen `volume = 0` -arvolla

```python
volume=0
```

Parametrin ominaisuus:

* `0` tarkoittaa **position sulkemista kokonaan**
* palvelin määrittää itse position nykyisen volyymin
* todellista kokoa ei tarvitse tietää

Jos määrität `volume > 0`, suoritetaan **osittainen sulkeminen**.

---

### 3️⃣ Liukuman hallinta

```python
slippage=20
```

Tämä parametri asettaa:

* suurimman hyväksyttävän hinnan poikkeaman
* suojan epäedullista suoritusta vastaan
* kaupankäyntirajoituksen, ei API-logiikkaa

Jos hinta liikkui hyväksyttävän alueen ulkopuolelle — sulkeminen voidaan hylätä.

---

### 4️⃣ Kaupankäyntioperaation suorittaminen

```python
result = await account.order_close(request)
```

Tässä vaiheessa:

* palvelimelle lähetetään kaupankäyntikomento
* yritetään sulkea positio markkinahintaan
* tilin tila voi muuttua

Tämä on **ei-turvallinen operaatio** siinä mielessä, että se vaikuttaa kaupankäynnin tulokseen.

---

### 5️⃣ Suorituksen tuloksen tarkistus

```python
result.returned_code
```

Paluukoodi määrittää operaation lopputuloksen:

* `10009` — onnistunut suoritus
* mikä tahansa muu arvo — hylkäys

Lisäksi palautetaan tekstimuotoinen kuvaus hylkäyksen syystä.

Tuloksen tarkistaminen on pakollinen osa metodin oikeaa käyttöä.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_close()`**:

* lähettää position sulkemiskomennon
* yrittää suorittaa sen palvelimella
* palauttaa teknisen tuloksen

**Käyttäjäkoodi**:

* valitsee suljettavan position
* määrittää sulkemisen volyymin
* asettaa hyväksyttävän liukuman
* analysoi tuloksen
* tekee jatkopäätökset

---

## Yhteenveto

`order_close()`-metodia käytetään **positioiden nimenomaiseen ja hallittuun sulkemiseen**.

Oikea käyttömalli:

> **muodosta pyyntö → lähetä → tarkista tulos → toimi edelleen**

Tämä on perusrakennuspalikka automatisoiduille kaupankäyntijärjestelmille, riskienhallinnalle ja markkinoilta poistumisen strategioille.
