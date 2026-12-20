## order_calc_profit — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodilla `order_calc_profit()` **lasketaan mahdollinen voitto tai tappio ennen kaupan suorittamista**.

Tärkeää: tässä esimerkissä **ei suoriteta mitään kaupankäyntioperaatiota**. Metodia käytetään ainoastaan laskentaan — laskimena, ei toimintona.

Esimerkin päätehtävä:

> laskea riski/tuotto-suhde kaupan elinkelpoisuuden arvioimiseksi ennen position avaamista.

---

## Metodin signature

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Keskeiset kohdat:

* metodi on asynkroninen
* ei avaa kauppoja
* ei varaa varoja
* ei muuta tilin tilaa
* palauttaa vain lasketun voitto-/tappioarvon

---

## 🧩 Koodiesimerkki — Riski/tuotto-laskenta

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pipsin SL
        take_profit = 1.10100  # 100 pipsin TP

        # Lasketaan mahdollinen tappio (SL osuu)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Lasketaan mahdollinen voitto (TP osuu)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISKI/TUOTTO-ANALYYSI]")
        print(f"  Sisääntulo: {entry}")
        print(f"  SL: {stop_loss} (Riski: ${risk:.2f})")
        print(f"  TP: {take_profit} (Tuotto: ${reward:.2f})")
        print(f"  R:R-suhde: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Yhteys ja alustus

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Tässä vaiheessa:

* luodaan MT5Account-instanssi yhteystiedoilla
* muodostetaan yhteys MetaTrader 5 -terminaaliin gRPC:n kautta
* määritetään kaavion perussymboli alustusta varten

Tämä on vakioyhteysmenettely, joka vaaditaan ennen mitään operaatioita.

---

### 2️⃣ Kaupan parametrien määrittäminen

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pipsin SL
take_profit = 1.10100  # 100 pipsin TP
```

Tässä:

* määritetään sisääntulohinta (suunniteltu avaushinta)
* Stop Loss -taso asetetaan 50 pips sisääntulon alapuolelle
* Take Profit -taso asetetaan 100 pips sisääntulon yläpuolelle

Nämä ovat **hypoteettisia arvoja** suunnittelua varten. Kauppaa ei vielä avata.

---

### 3️⃣ Mahdollisen tappion (riskin) laskenta

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Tärkeää ymmärtää:

* kauppaa **ei avata**
* laskemme, mitä tapahtuisi, jos Stop Loss osuu
* `open_price=entry` ja `close_price=stop_loss` simuloivat pahinta skenaariota
* `abs()` käytetään, koska tappio palautuu negatiivisena arvona

Pyyntö kuvaa *suunniteltua*, ei todellista operaatiota.

---

### 4️⃣ Mahdollisen voiton (tuoton) laskenta

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Tässä vaiheessa:

* palvelin laskee voiton, jos Take Profit osuu
* samat kaupan parametrit (symboli, volyymi, toimeksiannon tyyppi)
* vain `close_price` poikkeaa — nyt se on Take Profit -taso
* tulos on positiivinen arvo, joka edustaa mahdollista tuottoa

Prosessissa ei muuteta tilin tilaa.

---

### 5️⃣ Riski/tuotto-suhteen laskenta

```python
rr_ratio = reward / risk
```

Tässä käyttäjäkoodi:

* jakaa mahdollisen tuoton mahdollisella riskillä
* tuottaa riski/tuotto-suhteen
* esimerkki: jos reward=$100 ja risk=$50, R:R = 2.0 (eli 1:2)

API ei osallistu tähän vaiheeseen — se on puhdasta liiketoimintalogiikkaa.

---

### 6️⃣ Tulosten näyttäminen

```python
print(f"[RISKI/TUOTTO-ANALYYSI]")
print(f"  Sisääntulo: {entry}")
print(f"  SL: {stop_loss} (Riski: ${risk:.2f})")
print(f"  TP: {take_profit} (Tuotto: ${reward:.2f})")
print(f"  R:R-suhde: 1:{rr_ratio:.2f}")
```

Esimerkki tulosteesta:

```
[RISKI/TUOTTO-ANALYYSI]
  Sisääntulo: 1.1
  SL: 1.0995 (Riski: $50.00)
  TP: 1.101 (Tuotto: $100.00)
  R:R-suhde: 1:2.00
```

Tämä näyttää treidaajalle, että jokaista riskattua $1 kohden hän voisi saada $2 — suotuisa 1:2 riski/tuotto-suhde.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_calc_profit()`**:

* suorittaa voiton laskennan palvelimen puolella
* ottaa huomioon symbolin ominaisuudet, lot-koon ja hinnan liikkeen
* ei avaa mitään
* ei vaikuta tiliin

**Käyttäjäkoodi**:

* määrittää sisääntulon, Stop Loss- ja Take Profit -tasot
* tekee kaksi laskelmaa (riski ja tuotto)
* tulkitsee tuloksen
* tekee kaupankäyntipäätökset R:R-suhteen perusteella

---

## Yhteenveto

Tämä esimerkki havainnollistaa ammattimaisen kaupankäyntimallin:

> **suunnittele kauppa → laske riski → laske tuotto → arvioi suhde → tee päätös**

`order_calc_profit()`-metodi on tarkoitettu nimenomaan suunnitteluvaiheeseen, ja sitä tulee käyttää **ennen kaupan avaamista**, ei sen jälkeen.

Sen avulla voi tehdä perusteltuja päätöksiä vaarantamatta tilin tilaa.

**Tyypilliset käyttötapaukset:**

* Laske riski/tuotto-suhde ennen kauppaan menoa
* Määritä, täyttääkö kaupan asetelma kaupankäyntisääntösi (esim. vähintään 1:2 R:R)
* Laske pip-arvo eri lot-ko'oille
* Vertaa kannattavuutta eri symboleiden välillä
* Suunnittele poistumisstrategiat odotetun voiton/tappion perusteella
