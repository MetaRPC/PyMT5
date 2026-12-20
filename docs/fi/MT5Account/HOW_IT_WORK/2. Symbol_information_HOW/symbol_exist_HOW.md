## symbol_exist — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten tarkistetaan, **onko kaupankäyntisymboli olemassa terminaalissa**, matalan tason asynkronisella metodilla `symbol_exist()`.

Metodia käytetään syötetietojen perusvalidointiin: ennen tilausta, ennen kaupankäyntiä tai ennen symbolin parametrien lataamista.

Se vastaa vain yhteen kysymykseen:

> *Tunteeko terminaali tämännimisen symbolin?*

---

## Metodin signature

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `symbol` — symbolin nimi merkkijonona (esim. `"EURUSD"`)
* `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Metodi palauttaa objektin, joka sisältää tiedon symbolin olemassaolosta

---

## 🧩 Koodiesimerkki — Useiden symbolien tarkistus

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'on olemassa' if exists else 'ei löydy'}")

    return results
```

Tässä esimerkissä `symbol_exist()`-metodilla tarkistetaan symbolilista peräkkäin.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Symbolilistan läpikäynti

```python
for symbol in symbols:
```

Funktio käy läpi merkkijonolistan, jossa jokainen merkkijono on kaupankäyntisymbolin nimi.

Tarkistukset tehdään **peräkkäin**, kullekin symbolille erikseen.

---

### 2️⃣ Symbolin olemassaolon tarkistus

```python
data = await account.symbol_exist(symbol=symbol)
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

* Symbolin nimi välitetään metodille
* Terminaali tarkistaa, tunteeko se tällaisen symbolin
* Tulos palautetaan vastausobjektina

Metodi ei heitä virhettä, jos symbolia ei löydy — tämä tieto palautetaan vastausdatassa.

---

### 3️⃣ Tarkistuksen tuloksen poiminta

```python
results[symbol] = data.exists
```

Vastausobjekti sisältää `exists`-kentän.

* `True` — symboli on olemassa
* `False` — symbolia ei löytynyt

Sanakirjaan tallennetaan vain tämä tieto, ilman symbolin lisätietoja.

---

### 4️⃣ Tulosten käsittely

```python
for symbol, exists in results.items():
```

Kun kaikki tarkistukset on tehty, tulokset käsitellään erikseen.

Tämä mahdollistaa:

* Ensin datan keräämisen
* Sitten päätösten teon tai tiedon näyttämisen

---

### 5️⃣ Tiedon näyttäminen

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'on olemassa' if exists else 'ei löydy'}")
```

Tässä käytetään tavanomaista sovelluslogiikkaa:

* Muodostetaan ihmisen luettavissa oleva tila
* Näytetään symbolin nimi ja tarkistuksen tulos

Tämä koodi ei vaikuta itse tarkistukseen — se on vain mukavuussyistä.

---

## Yhteenveto

Tässä esimerkissä `symbol_exist()` tarjoaa yksinkertaisen tavan varmistaa symbolien nimien oikeellisuus.

Metodia kutsutaan kullekin symbolille erikseen, se palauttaa tiedon symbolin olemassaolosta, ja kaikki tulosten käsittelylogiikka jää kutsuvan koodin puolelle.
