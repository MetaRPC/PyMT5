## positions_total — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `positions_total()` haetaan **tilin avointen positioiden nykyinen määrä** ja verrataan sitä määritettyyn tavoitearvoon.

Tämä skenaario on tyypillinen riskienhallinnassa ja kaupankäyntitilan hallinnassa:

* positioiden enimmäismäärän rajoittaminen
* tietyn kauppojen määrän ylläpitäminen
* tilin ylikuormituksen hallinta

Metodia käytetään ainoastaan todellisen tilan lähteenä.

---

## Metodin signature

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* ei ota vastaan suodattimia tai parametreja
* palauttaa **vain avointen positioiden määrän**
* ei suorita tarkistuksia tai vertailuja

---

## 🧩 Koodiesimerkki — Positioiden määrän vertaaminen tavoitearvoon

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Täsmälleen tavoitteessa: {current} positiota")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} yli tavoitteen ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} alle tavoitteen ({current}/{target_positions})")

    return result
```

Tämä esimerkki havainnollistaa kaupankäyntitilan sovellettua tarkistusta määritettyä rajaa vasten.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Positioiden nykyisen määrän hakeminen

```python
data = await account.positions_total()
current = data.total_positions
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen pyyntö
* palvelin palauttaa **avointen** positioiden määrän
* mitään lisätietoa ei välitetä

Metodi palauttaa nykyisen tilan, ei historiaa.

---

### 2️⃣ Vertaaminen tavoitearvoon

```python
difference = current - target_positions
```

Tässä alkaa käyttäjän logiikka:

* lasketaan poikkeama tavoitearvosta
* positiivinen arvo tarkoittaa rajan ylittämistä
* negatiivinen arvo tarkoittaa positioiden riittämättömyyttä

---

### 3️⃣ Statuksen muodostaminen

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status on kokonaan käyttäjän määrittämä:

* `exact` — nykyinen määrä vastaa tavoitetta
* `above` — positioita on enemmän kuin tarvitaan
* `below` — positioita on vähemmän kuin vaaditaan

API ei tulkitse tulosta.

---

### 4️⃣ Tulokseen reagointi

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Tässä vaiheessa:

* tehdään päätös
* suoritetaan lokiin kirjaaminen
* tarvittaessa tässä voi olla kaupankäyntilogiikkaa (positioiden sulkeminen / avaaminen)

---

### 5️⃣ Kootun tuloksen palauttaminen

```python
return result
```

Funktio palauttaa rakenteen, jossa tila on jo tulkittu.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`positions_total()`**:

* palauttaa vain avointen positioiden määrän
* ei tiedä, mitä "tavoite" tai "raja" tarkoittaa
* ei tee päätöksiä

**Käyttäjäkoodi**:

* asettaa tavoitearvon
* vertaa nykyistä tilaa tavoitteeseen
* tulkitsee tuloksen
* tekee jatkotoimet

---

## Yhteenveto

Tämä esimerkki havainnollistaa yksinkertaisen mutta tärkeän tilan hallinnan mallin:

> **hae nykyinen arvo → vertaa tavoitteeseen → tee päätös**

`positions_total()`-metodi tarjoaa tilin todellisen tilan, kun taas kaikki hallinta- ja ohjauslogiikka toteutetaan käyttäjän puolella.
