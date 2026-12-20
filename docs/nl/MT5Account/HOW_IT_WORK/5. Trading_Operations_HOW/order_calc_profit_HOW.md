## order_calc_profit — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_calc_profit()` gebruikt om **de potentiële winst of het potentiële verlies te berekenen voordat een trade wordt uitgevoerd**.

Belangrijk: in dit voorbeeld wordt **geen trading-operatie uitgevoerd**. De methode wordt uitsluitend gebruikt voor berekening — als rekenmachine, niet als actie.

De hoofdtaak van het voorbeeld:

> de risico/beloning-verhouding berekenen om de levensvatbaarheid van een trade te beoordelen voordat een positie wordt geopend.

---

## Methodesignatuur

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Belangrijkste punten:

* de methode is asynchroon
* opent geen trades
* reserveert geen gelden
* wijzigt de accountstatus niet
* geeft alleen de berekende winst-/verlieswaarde terug

---

## 🧩 Codevoorbeeld — Risk/Reward-berekening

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
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # Potentieel verlies berekenen (SL geraakt)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Potentiële winst berekenen (TP geraakt)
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

        print(f"[RISICO/BELONING-ANALYSE]")
        print(f"  Instap: {entry}")
        print(f"  SL: {stop_loss} (Risico: ${risk:.2f})")
        print(f"  TP: {take_profit} (Beloning: ${reward:.2f})")
        print(f"  R:R-verhouding: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Verbinding en configuratie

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

Bij deze stap:

* wordt een MT5Account-instance gemaakt met de verbindingsgegevens
* wordt de verbinding met de MetaTrader 5-terminal tot stand gebracht via gRPC
* wordt het basis-chartsymbool opgegeven voor de initialisatie

Dit is de standaard verbindingsprocedure die vereist is vóór elke operatie.

---

### 2️⃣ De trade-parameters definiëren

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Hier:

* wordt de instapkoers gedefinieerd (de geplande openingskoers)
* wordt het stop loss-niveau 50 pips onder de instap gezet
* wordt het take profit-niveau 100 pips boven de instap gezet

Dit zijn **hypothetische waarden** voor planningsdoeleinden. Er wordt nog geen trade geopend.

---

### 3️⃣ Het potentiële verlies berekenen (Risico)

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

Belangrijk om te begrijpen:

* de trade **wordt niet geopend**
* we berekenen wat er zou gebeuren als de stop loss wordt geraakt
* `open_price=entry` en `close_price=stop_loss` simuleren het worstcasescenario
* `abs()` wordt gebruikt omdat een verlies een negatieve waarde teruggeeft

Het verzoek beschrijft een *geplande*, geen echte operatie.

---

### 4️⃣ De potentiële winst berekenen (Beloning)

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

Bij deze stap:

* berekent de server de winst als de take profit wordt geraakt
* dezelfde trade-parameters (symbool, volume, ordertype)
* alleen `close_price` verschilt — nu is het het take profit-niveau
* het resultaat is een positieve waarde die de potentiële winst weergeeft

Er wordt in dit proces geen accountstatus gewijzigd.

---

### 5️⃣ De Risk/Reward-verhouding berekenen

```python
rr_ratio = reward / risk
```

Hier doet de gebruikerscode het volgende:

* de potentiële beloning delen door het potentiële risico
* de Risk/Reward-verhouding produceren
* voorbeeld: als beloning=$100 en risico=$50, dan is R:R = 2.0 (of 1:2)

De API neemt niet deel aan deze stap — het is pure bedrijfslogica.

---

### 6️⃣ De resultaten weergeven

```python
print(f"[RISICO/BELONING-ANALYSE]")
print(f"  Instap: {entry}")
print(f"  SL: {stop_loss} (Risico: ${risk:.2f})")
print(f"  TP: {take_profit} (Beloning: ${reward:.2f})")
print(f"  R:R-verhouding: 1:{rr_ratio:.2f}")
```

Voorbeelduitvoer:

```
[RISICO/BELONING-ANALYSE]
  Instap: 1.1
  SL: 1.0995 (Risico: $50.00)
  TP: 1.101 (Beloning: $100.00)
  R:R-verhouding: 1:2.00
```

Dit laat de trader zien dat hij voor elke $1 die hij riskeert $2 kan verdienen — een gunstige 1:2 risk/reward-verhouding.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_calc_profit()`**:

* voert de winstberekening aan de serverkant uit
* houdt rekening met de symbooleigenschappen, de lot-grootte en de koersbeweging
* opent niets
* heeft geen invloed op het account

**Gebruikerscode**:

* definieert de instap-, stop loss- en take profit-niveaus
* voert twee berekeningen uit (risico en beloning)
* interpreteert het resultaat
* neemt trading-beslissingen op basis van de R:R-verhouding

---

## Samenvatting

Dit voorbeeld illustreert een professioneel trading-patroon:

> **trade plannen → risico berekenen → beloning berekenen → verhouding beoordelen → beslissing nemen**

De methode `order_calc_profit()` is juist bedoeld voor de planningsfase en moet worden gebruikt **voordat een trade wordt geopend**, niet daarna.

Ze maakt het mogelijk om weloverwogen beslissingen te nemen zonder de accountstatus te riskeren.

**Typische gebruiksscenario's:**

* De risk/reward-verhouding berekenen voordat je een trade aangaat
* Bepalen of de trade-setup aan je trading-regels voldoet (bijv. minimaal 1:2 R:R)
* De pip-waarde berekenen voor verschillende lot-groottes
* De winstgevendheid vergelijken tussen verschillende symbolen
* Exit-strategieën plannen op basis van de verwachte winst/het verwachte verlies
