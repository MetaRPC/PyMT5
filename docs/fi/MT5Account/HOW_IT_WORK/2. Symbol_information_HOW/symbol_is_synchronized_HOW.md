## symbol_is_synchronized — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbol_is_synchronized()` selvitetään, **onko symboli valmis käytettäväksi**, ja miten sen pohjalta toteutetaan symbolin synkronoinnin odottaminen palvelimen kanssa.

Symbolin synkronointi tarkoittaa, että:

* terminaali on ladannut instrumentin datan
* symboli on käytettävissä noteerausten, sessioiden ja tickien hakemiseen

Ennen kuin synkronointi on valmis, monet markkinametodit voivat palauttaa tyhjää tai virheellistä dataa.

---

## Metodin signature

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi
* Metodi palauttaa objektin, joka sisältää synkronointilipun
* Metodi ei käynnistä synkronointia, se vain raportoi nykyisen tilan

---

## 🧩 Koodiesimerkki — Symbolin synkronoinnin odottaminen

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} jo synkronoitu")
        return True

    print(f"Valitaan {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synkronoitu {attempt + 1} yrityksen jälkeen")
            return True

        print(f"Yritys {attempt + 1}/{max_retries}: odotetaan yhä...")

    print(f"{symbol} synkronointi epäonnistui {max_retries} yrityksen jälkeen")
    return False
```

Tämä esimerkki havainnollistaa tyypillistä mallia: **tarkista → käynnistä → odota → tarkista uudelleen**.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Nykyisen synkronointitilan tarkistus

```python
result = await account.symbol_is_synchronized(symbol)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* palvelin raportoi, onko symboli synkronoitu
* tulos on saatavilla `result.synchronized`-kentässä

Jos arvo on `True`, lisätoimia ei tarvita.

---

### 2️⃣ Symbolin valinta terminaalissa

```python
await account.symbol_select(symbol, True)
```

Jos symbolia ei ole vielä synkronoitu:

* se valitaan (lisätään) pakotetusti Market Watch -ikkunaan
* tämä käynnistää symbolin datan latausprosessin

Tärkeää: synkronointi ei tapahdu välittömästi.

---

### 3️⃣ Toistuvat tarkistukset odottamisen kanssa

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Odottaminen toteutetaan kasvavalla viiveellä:

* ensimmäinen yritys — 0,5 sekunnin kuluttua
* viive kasvaa sen jälkeen vähitellen

Tämä antaa palvelimelle aikaa saada datan lataus valmiiksi.

---

### 4️⃣ Tuloksen tarkistus odottamisen jälkeen

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Jokaisen tauon jälkeen:

* suoritetaan uusi tarkistus
* jos synkronointi on valmis, funktio palauttaa `True`

---

### 5️⃣ Epäonnistuneen synkronoinnin käsittely

```python
print(f"{symbol} synkronointi epäonnistui {max_retries} yrityksen jälkeen")
return False
```

Jos symbolia ei kaikkien yritysten jälkeen ole synkronoitu:

* se katsotaan ei-saatavilla olevaksi
* sen kanssa ei jatketa työskentelyä

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbol_is_synchronized()`**:

* raportoi symbolin nykyisen synkronointitilan
* ei käynnistä datan latausta
* ei odota synkronoinnin valmistumista

**`ensure_symbol_synchronized()`**:

* päättää, mitä tehdä, kun synkronointia ei ole
* käynnistää symbolin valinnan
* toteuttaa odottamisen ja uudelleenyritykset
* tekee lopullisen päätöksen

---

## Yhteenveto

Tämä esimerkki havainnollistaa tyypillistä mallia tilojen käsittelyyn matalan tason API:ssa:

> **tarkista tila → käynnistä toiminto → tarkista uudelleen → päätös**

`symbol_is_synchronized()`-metodi tarjoaa vain tietoa nykyisestä tilasta, kun taas kaikki odottamisen ja synkronointiprosessin hallinnan logiikka toteutetaan käyttäjäkoodin puolella.
