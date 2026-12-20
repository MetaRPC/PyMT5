## symbol_select — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbol_select()` **hallitaan Market Watch -ikkunan sisältöä** — lisätään ja poistetaan symboleja.

Esimerkki toteuttaa käytännön tehtävän: Market Watch -ikkunan tyhjentämisen kaikista symboleista lukuun ottamatta ennalta määritettyä listaa.

---

## Metodin signature

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi
* `select=True` lisää symbolin Market Watch -ikkunaan
* `select=False` poistaa symbolin Market Watch -ikkunasta
* Metodi palauttaa operaation tuloksen

---

## 🧩 Koodiesimerkki — Market Watch -ikkunan siivous

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Poistettu: {symbol}")

    print(f"Poistettu {len(removed)} symbolia Market Watch -ikkunasta")
    return removed
```

Tämä esimerkki havainnollistaa `symbol_select()`-metodin käytännön käyttöä näytettävien symbolien listan hallintaan.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Valittujen symbolien määrän hakeminen

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Tässä vaiheessa:

* pyydetään Market Watch -ikkunan symbolien määrä
* tätä arvoa käytetään läpikäynnin rajana

---

### 2️⃣ Symbolien läpikäynti indeksin perusteella

```python
for i in range(total):
```

Koodi käy läpi peräkkäin kaikki symbolit, jotka on tällä hetkellä lisätty Market Watch -ikkunaan.

---

### 3️⃣ Symbolin nimen hakeminen

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Tässä vaiheessa:

* symbolin nimi haetaan indeksin perusteella
* nimen perusteella päätetään poistamisesta

---

### 4️⃣ Symbolin poistaminen Market Watch -ikkunasta

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Jos symboli ei ole `keep_symbols`-listalla:

* `symbol_select()` kutsutaan arvolla `select=False`
* terminaalille lähetetään komento poistaa symboli Market Watch -ikkunasta

---

### 5️⃣ Operaation tuloksen tarkistus

```python
if data.success:
```

Metodi palauttaa objektin, jossa on `success`-lippu:

* `True` — operaatio onnistui
* `False` — operaatiota ei suoritettu loppuun

Käyttäjäkoodi päättää, miten tulos tulkitaan.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbol_select()`**:

* lisää tai poistaa symbolin Market Watch -ikkunasta
* suorittaa yhden tietyn operaation
* palauttaa operaation tuloksen

**`cleanup_market_watch()`**:

* määrittää, mitkä symbolit säilytetään
* hallitsee listan läpikäyntiä
* päättää poistamisesta
* kokoaa tuloksen

---

## Yhteenveto

Tämä esimerkki havainnollistaa tilan hallinnan mallia matalan tason API:n kautta:

> **hae nykyinen tila → tee päätös → muuta tila → tarkista tulos**

`symbol_select()`-metodi suorittaa atomisen operaation symbolin lisäämiseksi tai poistamiseksi, kun taas kaikki Market Watch -ikkunan hallintalogiikka toteutetaan käyttäjäkoodin puolella.
