## symbol_info_string — Miten se toimii (SYMBOL_PATH)

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbol_info_string()` haetaan symbolin merkkijono-ominaisuus ja jäsennetään se sovelluskoodin tasolla.

Esimerkissä käytetään `SYMBOL_PATH`-ominaisuutta, joka kuvaa symbolin sijaintia MetaTrader-terminaalin Market Watch -hierarkiassa.

---

## Metodin signature

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi
* `property` määrittää, mikä symbolin merkkijono-ominaisuus haetaan
* Metodi palauttaa objektin, joka sisältää merkkijono-ominaisuuden arvon

---

## 🧩 Koodiesimerkki — Symbolin polun hakeminen ja jäsentäminen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbolin polku: {path}")
print(f"Hierarkia: {' > '.join(folders)}")
```

Tässä esimerkissä `symbol_info_string()`-metodilla haetaan symbolin polku, minkä jälkeen merkkijono jäsennetään erillisiksi tasoiksi.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Symbolin merkkijono-ominaisuuden pyytäminen

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* terminaalille välitetään symbolin nimi ja merkkijono-ominaisuuden tyyppi
* palautetaan vastausobjekti

Metodi itse ei tulkitse arvoa — se vain palauttaa symboliin liittyvän merkkijonon.

---

### 2️⃣ Arvon poiminta

```python
path = result.value
```

Tässä:

* `result.value` — tavallinen Pythonin merkkijono
* esimerkkiarvo:

```
Forex\\Majors\\EURUSD
```

Tämän rivin jälkeen työskentely API:n kanssa on päättynyt, ja jatkossa käytetään vain paikallista arvoa.

---

### 3️⃣ Merkkijonon jäsentäminen tasoiksi

```python
folders = path.split("\\")
```

Tasojen erotinmerkki on `\\`.

Tulos on merkkijonolista:

```python
["Forex", "Majors", "EURUSD"]
```

Merkkijonon jäsentäminen tehdään kokonaan käyttäjäkoodin puolella.

---

### 4️⃣ Ihmisen luettavissa oleva esitys

```python
print(f"Hierarkia: {' > '.join(folders)}")
```

Tämä vaihe ei liity API:in.

Sitä tarvitaan vain:

* hierarkian visuaaliseen näyttämiseen
* virheenjäljitykseen
* käyttöliittymän tulosteeseen

---

## Mitä SYMBOL_PATH tarkoittaa

`SYMBOL_PATH` on merkkijonokuvaus siitä, **missä symboli sijaitsee MetaTrader-terminaalin Market Watch -puussa**.

Polun viimeinen elementti vastaa aina itse symbolia, kun taas kaikki aiemmat elementit ovat ryhmiä, joissa se näytetään.

Esimerkiksi:

```
Forex\\Majors\\EURUSD
```

tarkoittaa:

> symboli `EURUSD` sijaitsee `Majors`-ryhmässä, joka on `Forex`-ryhmässä

---

## Tärkeä huomautus

`SYMBOL_PATH`-rakenne:

* ei ole standardoitu
* voi vaihdella brokerien välillä
* voi olla eri syvyinen

Siksi polkua tulee pitää **kuvailevana metatietona**, ei tiukkana formaattina.

---

## Yhteenveto

Tässä esimerkissä `symbol_info_string()`-metodilla haetaan symbolin merkkijono-ominaisuus ja jäsennetään se sovelluskoodissa.

Metodi palauttaa merkkijonon tulkitsematta sitä, kun taas kaikki arvon analysointi- ja käyttölogiikka on kokonaan käyttäjän puolella.
