## symbol_info_double — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan **kaupankäyntisymbolin numeerinen ominaisuus** matalan tason asynkronisella metodilla `symbol_info_double()`.

Metodia käytetään lukemaan symbolin parametreja, jotka MetaTrader esittää liukulukuina: swapit, spreadit, hinnan askel, minimietäisyydet ja muut kaupankäyntiominaisuudet.

Jokainen metodin kutsu pyytää **yhden tietyn numeerisen ominaisuuden yhdeltä symbolilta**.

---

## Metodin signature

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi (esim. `"GBPUSD"`)
* `property` määrittää, **mikä symbolin numeerinen ominaisuus** haetaan
* `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Metodi palauttaa objektin, joka sisältää numeerisen ominaisuuden arvon

---

## 🧩 Koodiesimerkki — Symbolin swap-arvojen hakeminen

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Haetaan swap pitkille positioille
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Haetaan swap lyhyille positioille
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap kohteelle {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Tässä esimerkissä `symbol_info_double()`-metodilla haetaan swap-arvot pitkille ja lyhyille positioille yhdeltä symbolilta.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Symbolin numeerisen ominaisuuden pyytäminen

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

* Symbolin nimi välitetään metodille
* Toinen argumentti määrittää numeerisen ominaisuuden tyypin
* Terminaalille suoritetaan pyyntö

Tulos on vastausobjekti, joka sisältää ominaisuuden arvon.

---

### 2️⃣ Toistettu kutsu toiselle ominaisuudelle

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metodia kutsutaan uudelleen, mutta eri `property`-arvolla.

Tärkeää:

* Jokainen kutsu pyytää **tasan yhden ominaisuuden**
* Arvoja ei tallenneta välimuistiin
* Jokainen parametri haetaan erillisellä pyynnöllä

---

### 3️⃣ Numeerisen arvon poiminta

```python
long_swap_data.value
short_swap_data.value
```

Palautettu objekti sisältää `value`-kentän.

* Tämä kenttä sisältää ominaisuuden numeerisen arvon
* Arvon tyyppi on `float`

`.value`-arvon poiminnan jälkeen numeroa voi käsitellä tavallisena Pythonin arvona.

---

### 4️⃣ Haetun datan käyttö

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Haetut arvot yhdistetään sanakirjaan.

Tämä tehdään ainoastaan kutsuvan koodin mukavuuden vuoksi — `symbol_info_double()`-metodi:

* Ei yhdistä ominaisuuksia
* Ei tulkitse arvoja
* Ei tiedä, miten niitä käytetään

---

## Yhteenveto

Tässä esimerkissä `symbol_info_double()` toimii kaupankäyntisymbolin numeeristen parametrien lähteenä.

Metodia kutsutaan yhtä monta kertaa kuin ominaisuuksia on haettava, ja kaikki käsittely- ja yhdistelylogiikka suoritetaan käyttäjän puolella.
