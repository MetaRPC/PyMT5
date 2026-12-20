## symbols_total — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbols_total()` haetaan **kaupankäyntisymbolien määrä** ja lasketaan sen pohjalta Market Watch -ikkunan käyttö.

`symbols_total()`-metodi palauttaa vain numeerisen arvon — symbolien kokonaismäärän. Kaikki analytiikka ja tulkinta suoritetaan käyttäjäkoodin puolella.

---

## Metodin signature

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `selected_only=True` — laske vain Market Watch -ikkunan symbolit
* `selected_only=False` — laske kaikki palvelimella saatavilla olevat symbolit
* Metodi palauttaa objektin, jossa on numeerinen arvo `total`

---

## 🧩 Koodiesimerkki — Market Watch -käytön laskenta

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch -käyttö:")
    print(f"  Käytössä {used} / {total} symbolia ({usage_pct:.1f}%)")

    return result
```

Tässä esimerkissä metodia kutsutaan kahdesti eri parametreilla, jotta voidaan verrata symbolien kokonaismäärää ja Market Watch -ikkunaan lisättyjen symbolien määrää.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Symbolien kokonaismäärän hakeminen

```python
all_data = await account.symbols_total(selected_only=False)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* palvelin palauttaa kaikkien alustalla saatavilla olevien symbolien määrän
* arvo on saatavilla `all_data.total`-kentässä

---

### 2️⃣ Market Watch -symbolien määrän hakeminen

```python
mw_data = await account.symbols_total(selected_only=True)
```

Tässä metodia käytetään uudelleen, mutta eri dataleikkaukselle:

* lasketaan vain Market Watch -ikkunaan lisätyt symbolit
* tulos palautetaan myös `mw_data.total`-kentässä

---

### 3️⃣ Numeeristen arvojen poiminta

```python
total = all_data.total
used = mw_data.total
```

Tässä vaiheessa:

* API:a ei enää käytetä
* seuraa tavanomainen numeroiden käsittely Pythonissa

---

### 4️⃣ Käyttöprosentin laskenta

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Käyttäjäkoodi:

* suojautuu nollalla jakamiselta
* laskee Market Watch -ikkunaan lisättyjen symbolien prosenttiosuuden

---

### 5️⃣ Tuloksen muodostaminen

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()`-metodi palauttaa vain numeron, kun taas tuloksen rakenne muodostetaan kokonaan käyttäjän puolella.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbols_total()`**:

* palauttaa symbolien määrän
* ei vertaa arvoja
* ei laske prosentteja
* ei tee johtopäätöksiä

**`calculate_mw_usage()`**:

* kutsuu metodia eri parametreilla
* vertaa tuloksia
* suorittaa laskelmat
* muodostaa tilastot

---

## Yhteenveto

Tämä esimerkki havainnollistaa yksinkertaisen mutta tärkeän mallin matalan tason API:n kanssa työskentelyyn:

> **hae numeeriset arvot → suorita laskenta → tulkitse tulos**

`symbols_total()`-metodi tarjoaa perusdatan, kun taas kaikki analytiikka ja johtopäätökset jäävät käyttäjäkoodin puolelle.
