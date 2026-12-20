## symbol_params_many — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbol_params_many()` haetaan **kaikkien symbolien parametrit** sivutetulla latauksella.

`symbol_params_many()`-metodi on suunniteltu usean symbolin tietojen erähakuun kerralla. Koska symboleja voi olla paljon, API käyttää **sivutusta**.

---

## Metodin signature

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* Pyynnön parametrit välitetään `SymbolParamsManyRequest`-objektilla
* Sivutusasetukset määritetään pyynnössä
* Metodi palauttaa yhden datasivun kutsua kohden

---

## 🧩 Koodiesimerkki — Kaikkien sivujen läpikäynti

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Sivu {page_number}: haettu {len(data.symbol_infos)} symbolia")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Haettuja symboleja yhteensä: {len(all_symbols)}")
    return all_symbols
```

Tässä esimerkissä `symbol_params_many()`-metodia käytetään silmukan sisällä kaikkien sivujen hakemiseen peräkkäin.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Sivutusparametrien alustus

```python
page_number = 0
items_per_page = 100
```

* `page_number` määrittää sivunumeron (numerointi alkaa arvosta `0`)
* `items_per_page` määrittää symbolien enimmäismäärän sivua kohden

Käyttäjä valitsee sivun koon nopeuden ja datamäärän välisen tasapainon perusteella.

---

### 2️⃣ Pyynnön muodostaminen

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Jokaisessa silmukan vaiheessa:

* luodaan uusi request-objekti
* siihen asetetaan nykyisen sivun parametrit

Metodi ei säilytä sivutuksen tilaa — kaikki sivujen hallinta on käyttäjäkoodin puolella.

---

### 3️⃣ Yhden datasivun hakeminen

```python
data = await account.symbol_params_many(request)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* palvelin palauttaa yhden symbolisivun
* vastaus sisältää:

  * nykyisen sivun symbolien parametrien listan
  * symbolien kokonaismäärän (`symbols_total`)

---

### 4️⃣ Tulosten kerääminen

```python
all_symbols.extend(data.symbol_infos)
```

Haettu data lisätään kokonaislistaan.

API ei yhdistä sivuja automaattisesti — tämä tehdään manuaalisesti käyttäjäkoodissa.

---

### 5️⃣ Silmukan poistumisehdot

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Silmukka päättyy, kun:

* kerättyjen symbolien määrä saavuttaa kokonaismäärän

---

```python
if len(data.symbol_infos) == 0:
    break
```

Lisäturvatarkistus:

* jos palvelin palautti tyhjän sivun
* lisäpyynnöissä ei ole järkeä

---

### 6️⃣ Seuraavalle sivulle siirtyminen

```python
page_number += 1
```

Nykyisen sivun käsittelyn jälkeen numeroa kasvatetaan ja silmukka jatkuu.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbol_params_many()`**:

* palauttaa yhden symbolien parametrien sivun
* raportoi symbolien kokonaismäärän
* ei hallitse sivutusta
* ei yhdistä dataa

**`get_all_symbols()`**:

* hallitsee sivunumerot
* kerää tulokset
* määrittää päättymisehdot
* muodostaa lopullisen listan

---

## Yhteenveto

Tämä esimerkki havainnollistaa vakiomallin sivutettujen matalan tason metodien kanssa työskentelyyn:

> **pyydä sivu → käsittele data → tarkista ehdot → pyydä seuraava sivu**

`symbol_params_many()`-metodi tarjoaa pääsyn dataan sivuittain, kun taas kaikki läpikäynti- ja yhdistelylogiikka toteutetaan käyttäjäkoodin puolella.
