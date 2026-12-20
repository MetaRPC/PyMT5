## symbol_info_integer — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan **kaupankäyntisymbolin kokonaislukuominaisuuksia** matalan tason asynkronisella metodilla `symbol_info_integer()`.

Metodia käytetään lukemaan symbolin parametreja, jotka MetaTrader esittää kokonaislukuina: desimaalien määrä, spread, kaupankäyntitilat ja muut numeeriset ominaisuudet.

Jokainen metodin kutsu pyytää **yhden tietyn kokonaislukuominaisuuden yhdeltä symbolilta**.

---

## Metodin signature

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi (esim. `"EURUSD"`)
* `property` määrittää, **mikä symbolin kokonaislukuominaisuus** haetaan
* `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Metodi palauttaa objektin, joka sisältää kokonaislukuominaisuuden arvon

---

## 🧩 Koodiesimerkki — Desimaalien ja spreadin hakeminen

```python
# Haetaan desimaalien määrä
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Desimaalit: {result.value}")

# Haetaan spread points-yksikköinä
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Tässä esimerkissä `symbol_info_integer()`-metodilla haetaan parametreja, jotka vaikuttavat suoraan hintalaskelmiin ja symbolin kaupankäyntiehtoihin.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Desimaalien määrän pyytäminen

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

* Symbolin nimi välitetään metodille
* Toinen argumentti määrittää kokonaislukuominaisuuden tyypin (`SYMBOL_DIGITS`)
* Terminaali palauttaa vastausobjektin tuloksineen

Itse numeerinen arvo sijaitsee `result.value`-kentässä.

---

### 2️⃣ Haetun arvon käyttö

```python
print(f"Desimaalit: {result.value}")
```

* `result.value` — desimaalien määrä
* Arvon tyyppi — `int`
* Arvoa voi käyttää suoraan hintalaskelmissa

Tässä vaiheessa ei tapahdu lisää API-kutsuja.

---

### 3️⃣ Spreadin pyytäminen

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metodia kutsutaan uudelleen samalle symbolille, mutta eri ominaisuudella.

Tärkeää:

* Jokainen kutsu hakee **tasan yhden ominaisuuden**
* Arvoja ei tallenneta automaattisesti välimuistiin
* Jokainen ominaisuus pyydetään erillisellä kutsulla

---

### 4️⃣ Spread-arvon käsittely

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread points-yksikköinä
* Arvo on kokonaisluku
* Käytetään suoraan, ilman muunnoksia

---

## Yhteenveto

Tässä esimerkissä `symbol_info_integer()` toimii kaupankäyntisymbolin kokonaislukuparametrien lähteenä.

Metodia kutsutaan erikseen kullekin tarvittavalle ominaisuudelle, ja kaikki haettujen arvojen käyttölogiikka jää kutsuvan koodin puolelle.
