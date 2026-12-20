## tick_value_with_size — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `tick_value_with_size()` haetaan **instrumentin tick value ja tick size** ja käytetään näitä tietoja **hyväksyttävän Stop Loss -etäisyyden laskemiseen** annetulle enimmäistappiolle.

Metodia käytetään instrumentin markkinaparametrien lähteenä, kun taas kaikki riskilaskelmat suoritetaan käyttäjäkoodin puolella.

---

## Metodin signature

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* ottaa vastaan symbolilistan (vaikka tarvittaisiin vain yksi)
* palauttaa tick value- ja tick size -parametrit
* ei suorita mitään riski- tai SL-laskelmia

---

## 🧩 Koodiesimerkki — Stop Loss -etäisyyden laskenta

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Lasketaan suurin SL-etäisyys annetulle enimmäistappiolle"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Lasketaan sallittu pips-määrä
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss -laskenta kohteelle {symbol}:")
    print(f"  Volyymi: {lots} lots")
    print(f"  Maksimitappio: ${max_loss:.2f}")
    print(f"  Tuotto per pip: ${profit_per_pip:.2f}")
    print(f"  SL:n maksimietäisyys: {max_pips:.1f} pips")

    return max_pips
```

Tämä esimerkki havainnollistaa täydellisen käyttäjätason Stop Loss -parametrin laskennan markkinadataan perustuen.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Instrumentin tick-parametrien hakeminen

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen pyyntö
* palvelin palauttaa instrumentin parametrit
* data saapuu `symbol_tick_size_infos`-listana

Metodi ei tiedä, miten näitä arvoja käytetään.

---

### 2️⃣ Symbolin datan saatavuuden tarkistus

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Tämä on käyttäjätason suojaus:

* tarkistaa, palauttiko palvelin dataa
* pysäyttää laskennan, jos data puuttuu

---

### 3️⃣ Symbolin datan poiminta

```python
info = data.symbol_tick_size_infos[0]
```

Jokainen elementti sisältää:

* `TradeTickValue` — yhden tickin arvo
* tick size- ja sopimusparametrit

Käyttäjä valitsee, mitä kenttiä käytetään.

---

### 4️⃣ Pip-arvon laskenta

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Tässä alkaa liiketoimintalogiikka:

* tick value skaalataan
* position volyymi lots-yksiköissä otetaan huomioon
* käytetään oletusta pipin koosta

API ei suorita tätä laskelmaa.

---

### 5️⃣ Hyväksyttävän Stop Loss -etäisyyden laskenta

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Tässä vaiheessa:

* suurin hyväksyttävä tappio muunnetaan pipeiksi
* lisätään suojaus nollalla jakamista vastaan

Tämä on kokonaan käyttäjätason päätös.

---

### 6️⃣ Tulostus ja tuloksen palautus

```python
return max_pips
```

Funktio palauttaa jo tulkitun arvon, joka on valmis käytettäväksi kaupankäyntipäätöksissä.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`tick_value_with_size()`**:

* palauttaa tick value- ja tick size -parametrit
* ei tiedä position volyymia
* ei tiedä hyväksyttävää riskiä
* ei laske Stop Lossia

**Käyttäjäkoodi**:

* asettaa volyymin ja riskin
* suorittaa kaikki laskelmat
* tekee kaupankäyntipäätökset

---

## Yhteenveto

Tämä esimerkki havainnollistaa riskienhallinnan perusmallin:

> **hae markkinaparametrit → laske riski → määritä kaupankäyntitasot**

`tick_value_with_size()`-metodi tarjoaa lähdedatan, kun taas kaikki riskienhallintalogiikka toteutetaan käyttäjän puolella.
