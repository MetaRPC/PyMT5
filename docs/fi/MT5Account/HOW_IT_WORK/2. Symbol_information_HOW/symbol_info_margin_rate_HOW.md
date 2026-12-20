## symbol_info_margin_rate — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan **kaupankäyntisymbolin marginaalivaatimukset** kaupan suunnan mukaan matalan tason asynkronisella metodilla `symbol_info_margin_rate()`.

Toisin kuin symbolin parametrit, jotka eivät riipu suunnasta (digits, spread, swap jne.), marginaalivaatimukset **voivat poiketa toisistaan BUY- ja SELL-suunnissa**.

Metodia käytetään, kun on tarpeen ymmärtää:

* Kuinka paljon marginaalia position avaaminen vaatii
* Ovatko ehdot samat ostolle ja myynnille
* Miten tilin tyyppi tai instrumentti vaikuttaa marginaalilaskelmiin

---

## Metodin signature

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi (esim. `"XAUUSD"`)
* `order_type` määrittää kaupan suunnan (`BUY`, `SELL`, jne.)
* `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Metodi palauttaa objektin, joka sisältää marginaalikertoimet

---

## 🧩 Koodiesimerkki — Marginaalin vertailu BUY- ja SELL-suunnissa

```python
# Haetaan marginaalikertoimet BUY-suunnalle
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Haetaan marginaalikertoimet SELL-suunnalle
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD marginaalikertoimet:")
print(f"  BUY  - Alkumarginaali: {buy_rates.initial_margin_rate}, Ylläpitomarginaali: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Alkumarginaali: {sell_rates.initial_margin_rate}, Ylläpitomarginaali: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Samat marginaalikertoimet molempiin suuntiin (hedge-tili)")
else:
    print("  Eri marginaalikertoimet (tarkista tilin tyyppi)")
```

Tässä esimerkissä metodia kutsutaan kahdesti samalle symbolille, mutta eri kaupan suunnilla.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Marginaaliparametrien pyytäminen BUY-suunnalle

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Tässä vaiheessa:

* Suoritetaan yksi asynkroninen kutsu
* Terminaalille välitetään symbolin nimi ja BUY-toimeksiannon tyyppi
* Palautetaan objekti, joka sisältää ostoon liittyvät marginaaliparametrit

Palautettu objekti sisältää kertoimet, joita terminaali käyttää laskiessaan BUY-position marginaalia.

---

### 2️⃣ Marginaaliparametrien pyytäminen SELL-suunnalle

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metodia kutsutaan uudelleen:

* Sama symboli
* Sama metodi
* Eri kaupan suunta

Tulos on toinen objekti, joka sisältää marginaaliparametrit — nyt SELL-positiolle.

Jokainen kutsu:

* On itsenäinen
* Suoritetaan erillisellä pyynnöllä
* Palauttaa dataa vain määritetylle suunnalle

---

### 3️⃣ Haetun datan käsittely

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Molemmat objektit (`buy_rates` ja `sell_rates`) sisältävät samat kentät:

* `initial_margin_rate` — alkumarginaalin kerroin
* `maintenance_margin_rate` — ylläpitomarginaalin kerroin

Nämä ovat numeerisia arvoja, joita voi:

* Verrata
* Kirjata lokiin
* Käyttää omissa laskelmissa

---

### 4️⃣ Marginaalivaatimusten vertailu

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Tässä alkaa sovelluslogiikka.

Esimerkissä verrataan BUY- ja SELL-suuntien **alkumarginaalia**:

* Jos arvot ovat yhtä suuret — marginaaliehdot ovat symmetriset
* Jos ne poikkeavat — vaatimukset riippuvat kaupan suunnasta

Tämä vertailu ei kuulu API:in — se on käyttäjäkoodin päätös.

---

### 5️⃣ Tulosten tulkinta

```python
print("Samat marginaalikertoimet molempiin suuntiin (hedge-tili)")
```

Kun arvot täsmäävät, voidaan yleensä päätellä, että:

* Tili toimii hedge-tilassa
* Marginaalivaatimukset ovat samat BUY- ja SELL-suunnissa

---

```python
print("Eri marginaalikertoimet (tarkista tilin tyyppi)")
```

Jos arvot poikkeavat:

* Marginaali riippuu position suunnasta
* Tämä voi liittyä tilin tyyppiin tai instrumenttiin

Koodi ei tee oletuksia, vaan kirjaa vain eron olemassaolon.

---

## Yhteenveto

Tässä esimerkissä `symbol_info_margin_rate()`-metodilla haetaan ja verrataan yhden symbolin marginaalivaatimuksia eri kaupan suunnissa.

Metodi palauttaa marginaalikertoimet määritetylle symbolille ja toimeksiannon tyypille, ja kaikki analyysi- ja tulkintalogiikka jää kutsuvan koodin puolelle.
