## account_info_double — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten haetaan **tietty numeerinen tilin ominaisuus** matalan tason asynkronisella metodilla `account_info_double()`.

Metodi on suunniteltu pyytämään **tasan yhtä tilin arvoa**, joka on tallennettu liukulukuna (esimerkiksi saldo, equity tai marginaalitaso).

Se tekee **yhden pyynnön** ja palauttaa **yhden `float`-tyyppisen arvon**.

Metodi ei suorita yhdistelyä, validointia eikä kaupankäyntilogiikkaa.

Yksinkertaisesti sanottuna:

> Metodi pyytää vain *"anna minulle tämä numeerinen tilin ominaisuus"*
> ja palauttaa tuloksen tavallisena Pythonin `float`-arvona.

---

## Metodin signature

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Keskeiset kohdat:**

* Metodi on **asynkroninen** ja sitä on kutsuttava `await`-avainsanalla.
* `property_id` määrittää, **mikä tilin ominaisuus** pyydetään.
* `deadline` ja `cancellation_event` ohjaavat **kutsun suoritusaikaa**.
* Paluuarvo on **tavallinen Pythonin `float`**.

---

## 🧩 Koodiesimerkki — Marginaalitason tarkistus ennen kaupankäyntiä

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Marginaalitaso: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

Tässä esimerkissä `account_info_double()` toimii **rakennuspalikkana** yksinkertaisessa turvatarkistuksessa ennen kauppojen avaamista.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Metodin kutsu

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Tämä rivi tekee **yhden pyynnön** yhdestä numeerisesta tilin ominaisuudesta.

* `ACCOUNT_MARGIN_LEVEL` määrittää, **mikä arvo haetaan**
* metodi odottaa asynkronisesti terminaalin vastausta
* onnistuneen suorituksen jälkeen palautetaan `float`

Tässä vaiheessa:

* validointia ei suoriteta
* arvoa ei tulkita
* numero palautetaan täsmälleen sellaisena kuin terminaali sen antaa

---

### 2️⃣ Paluuarvon käsittely

```python
print(f"Marginaalitaso: {margin_level:.2f}%")
```

Paluuarvo on **tavallinen Pythonin numero**.

* ei protobuf-objekteja
* ei sisäkkäisiä rakenteita
* ei tarvetta lisätiedon jäsentämiseen

Arvoa voi käyttää välittömästi laskelmissa, lokeissa tai ehdoissa.

---

### 3️⃣ Liiketoimintalogiikan soveltaminen

```python
if margin_level < min_level:
    raise ValueError(...)
```

Numeerisen arvon vastaanottamisen jälkeen alkaa **sovelluksen oma tavanomainen logiikka**.

Tässä esimerkissä:

* `margin_level` on arvo, jonka `account_info_double()` palauttaa
* `min_level` on strategialogiikan tai riskienhallinnan määrittämä kynnysarvo

Koodi vain vertaa kahta numeroa ja tekee päätöksen:

* jos marginaalitaso on hyväksyttävän rajan alapuolella — suoritus keskeytetään
* jos ehto täyttyy — funktio päättyy onnistuneesti

On tärkeää ymmärtää vastuun raja:

* `account_info_double()` **palauttaa vain numeron**
* vertailu, tulkinta ja arvoon reagointi **eivät kuulu API:in**

Juuri näin matalan tason metodeja on tarkoitus käyttää — datalähteenä, jonka päälle rakennat oman strategialogiikkasi.

---

## Mitä tämä metodi tekee

* Pyytää **yhden numeerisen tilin ominaisuuden**
* Suorittaa **yhden asynkronisen kutsun**
* Palauttaa **yhden `float`-tyyppisen arvon**

Tyypilliset käyttötapaukset:

* saldon tarkistus
* equityn seuranta
* marginaalin ja vapaan marginaalin hallinta
* riskienhallinnan ehdot


---

## Yhteenveto

* `account_info_double()` on **matalan tason getter** numeerisille tilin ominaisuuksille.
* Se hakee **tasan yhden ominaisuuden** kutsua kohden.
* Metodi palauttaa **puhtaan Pythonin `float`-arvon**, joka on heti käyttövalmis.
* Kaikki päätöksentekologiikka jää kutsuvan koodin puolelle.
