## symbol_name — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten haetaan **kaupankäyntisymbolien nimet indeksin perusteella** matalan tason asynkronisella metodilla `symbol_name()` ja miten sen pohjalta rakennetaan turvallisesti symbolilista virheenkäsittelyineen.

`symbol_name()`-metodi itsessään on hyvin yksinkertainen — se palauttaa symbolin nimen annetun indeksin perusteella. Käytännössä sitä kuitenkin käytetään lähes aina **yhdessä `symbols_total()`-metodin kanssa** ja silmukan sisällä.

---

## Metodin signature

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `index` — symbolin indeksi (numerointi alkaa arvosta `0`)
* `selected` määrittää, mistä symbolilista otetaan:

  * `True` — vain Market Watch -ikkunan symbolit
  * `False` — kaikki saatavilla olevat symbolit
* Metodi palauttaa objektin, joka sisältää symbolin nimen

---

## 🧩 Koodiesimerkki — Symbolilistan turvallinen hakeminen

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Virhe haettaessa symbolia indeksistä {i}: {e}")
                continue

        print(f"Haettiin onnistuneesti {len(symbols)} / {total} symbolia")

    except Exception as e:
        print(f"Virhe haettaessa symbolien määrää: {e}")

    return symbols
```

Tämä esimerkki havainnollistaa virheitä sietävän tavan käydä läpi symbolilista.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Symbolien määrän hakeminen

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Tässä vaiheessa:

* suoritetaan erillinen matalan tason kutsu
* palvelin palauttaa symbolien kokonaismäärän
* tätä arvoa käytetään silmukan rajana

Ilman tätä vaihetta `symbol_name()`-metodia ei voi käyttää oikein.

---

### 2️⃣ Indeksien läpikäynti

```python
for i in range(total):
```

Koodi käy läpi kaikki mahdolliset indeksit:

* jokainen indeksi vastaa yhtä symbolia
* järjestyksen määrää palvelin

Indeksit eivät ole symbolien pysyviä tunnisteita.

---

### 3️⃣ Symbolin nimen hakeminen indeksin perusteella

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* palvelin palauttaa annetun indeksin symbolin nimen
* nimi on saatavilla `symbol_data.name`-kentässä

Metodi ei palauta symbolista mitään lisätietoja.

---

### 4️⃣ Paikallinen virheenkäsittely

```python
except Exception as e:
    print(f"Virhe haettaessa symbolia indeksistä {i}: {e}")
    continue
```

Tässä toteutetaan tärkeä suojaava logiikka:

* yhden symbolin hakuvirhe ei keskeytä koko prosessia
* ongelmallinen indeksi vain ohitetaan
* silmukka jatkuu

Tämä on erityisen tärkeää suurten symbolilistojen kanssa työskenneltäessä.

---

### 5️⃣ Symbolien määrän hakuvirheen käsittely

```python
except Exception as e:
    print(f"Virhe haettaessa symbolien määrää: {e}")
```

Jos symbolien kokonaismäärää ei saatu haettua:

* läpikäynnin jatkaminen on mahdotonta
* funktio palauttaa tyhjän listan

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbol_name()`**:

* palauttaa symbolin nimen indeksin perusteella
* ei tiedä symbolien kokonaismäärää
* ei hallitse listan läpikäyntiä
* ei käsittele läpikäynnin virheitä

**`get_symbols_safe()`**:

* hakee symbolien määrän
* hallitsee silmukan
* käsittelee virheet
* muodostaa lopullisen listan

---

## Yhteenveto

Tämä esimerkki havainnollistaa vakiomallin indeksipohjaisten matalan tason metodien kanssa työskentelyyn:

> **hae koko → käy läpi → käsittele virheet → kerää tulos**

`symbol_name()`-metodi tarjoaa minimaalisen pääsyn dataan, kun taas kaikki läpikäynti- ja kestävyyslogiikka toteutetaan käyttäjäkoodin puolella.
