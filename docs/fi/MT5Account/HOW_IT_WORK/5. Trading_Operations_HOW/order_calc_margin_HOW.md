## order_calc_margin — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodilla `order_calc_margin()` **arvioidaan hyväksyttävä position koko määritetyn riskin perusteella**.

Tärkeää: tässä esimerkissä **ei suoriteta mitään kaupankäyntioperaatiota**. Metodia käytetään ainoastaan laskentaan — laskimena, ei toimintona.

Esimerkin päätehtävä:

> ymmärtää, mikä position volyymi voidaan avata ylittämättä määritettyä tilin riskiä.

---

## Metodin signature

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Keskeiset kohdat:

* metodi on asynkroninen
* ei avaa kauppoja
* ei varaa varoja
* ei muuta tilin tilaa
* palauttaa vain lasketun marginaaliarvon

---

## 🧩 Koodiesimerkki — Riskiperusteinen position mitoitus

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Lasketaan position koko riskiprosentin perusteella"""

    # Haetaan tilin yhteenvetotiedot
    summary = await account.account_summary()

    # Suurin hyväksyttävä riski rahana
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Riskiperusteinen position koko kohteelle {symbol}:")
    print(f"  Tilin saldo: ${summary.account_balance:,.2f}")
    print(f"  Riski: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Tarkistetaan useita mahdollisia volyymeja
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volyymi':<10} {'Marginaali':<15} {'% saldosta':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # laskennallinen hinta
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Tilin saldon hakeminen

```python
summary = await account.account_summary()
```

Tässä vaiheessa:

* haetaan tilin nykyinen saldo
* sitä käytetään riskilaskennan perustana

Tämä on lähdedataa, joka ei liity kaupankäyntiin.

---

### 2️⃣ Riskin muuntaminen prosentista rahaksi

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Esimerkki:

* saldo = $10,000
* riski = 2%
* hyväksyttävä riski = $200

Tämä on **puhtaasti käyttäjän liiketoimintalogiikkaa**, ei osa API:a.

---

### 3️⃣ Hypoteettisen kaupan muodostaminen

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Tärkeää ymmärtää:

* kauppaa **ei avata**
* parametreja käytetään vain laskentaan
* `open_price` voi olla ehdollinen arvo

Pyyntö kuvaa *suunniteltua*, ei todellista operaatiota.

---

### 4️⃣ Tarvittavan marginaalin laskenta

```python
result = await account.order_calc_margin(request)
```

Tässä vaiheessa:

* palvelin laskee marginaalin
* tilin asetukset, symboli ja toimeksiannon tyyppi otetaan huomioon
* palautetaan yksi luku — `result.margin`

Prosessissa ei muuteta tilin tilaa.

---

### 5️⃣ Vertaaminen hyväksyttävään riskiin

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Tässä käyttäjäkoodi:

* vertaa laskettua marginaalia hyväksyttävään riskiin
* päättää, onko tämä volyymi hyväksyttävä

API ei osallistu tähän vaiheeseen.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_calc_margin()`**:

* suorittaa marginaalilaskennan palvelimen puolella
* ei avaa mitään
* ei vaikuta tiliin

**Käyttäjäkoodi**:

* määrittää riskin
* valitsee volyymit
* tulkitsee tuloksen
* tekee kaupankäyntipäätökset

---

## Yhteenveto

Tämä esimerkki havainnollistaa turvallisen ja oikean mallin:

> **suunnittele kauppa → laske marginaali → arvioi riski → tee päätös**

`order_calc_margin()`-metodi on tarkoitettu nimenomaan suunnitteluvaiheeseen, ja sitä tulee käyttää **ennen kaupan avaamista**, ei sen jälkeen.

Sen avulla voi tehdä perusteltuja päätöksiä vaarantamatta tilin tilaa.
