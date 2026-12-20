## order_calc_profit — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_calc_profit()` för att **beräkna potentiell vinst eller förlust innan en affär utförs**.

Viktigt: i detta exempel **utförs ingen handelsoperation**. Metoden används uteslutande för beräkning — som en kalkylator, inte som en handling.

Exemplets huvuduppgift:

> att beräkna risk/reward-förhållandet för att bedöma en affärs lönsamhet innan en position öppnas.

---

## Metodsignatur

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Viktiga punkter:

* metoden är asynkron
* öppnar inga affärer
* reserverar inga medel
* ändrar inte kontots tillstånd
* returnerar endast det beräknade värdet för vinst/förlust

---

## 🧩 Kodexempel — Beräkning av risk/reward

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
        stop_loss = 1.09950  # SL vid 50 pips
        take_profit = 1.10100  # TP vid 100 pips

        # Beräkna den potentiella förlusten (om SL nås)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beräkna den potentiella vinsten (om TP nås)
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

        print(f"[RISK/REWARD-ANALYS]")
        print(f"  Ingång: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R-förhållande: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Anslutning och konfiguration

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

I detta steg:

* skapas en MT5Account-instans med anslutningsuppgifter
* upprättas anslutningen till MetaTrader 5-terminalen via gRPC
* anges bassymbolen för diagrammet vid initieringen

Detta är standardproceduren för anslutning som krävs innan några operationer.

---

### 2️⃣ Definiera affärsparametrarna

```python
entry = 1.10000
stop_loss = 1.09950  # SL vid 50 pips
take_profit = 1.10100  # TP vid 100 pips
```

Här:

* definieras ingångspriset (det planerade öppningspriset)
* sätts stop loss-nivån 50 pips under ingången
* sätts take profit-nivån 100 pips över ingången

Detta är **hypotetiska värden** för planeringsändamål. Ingen affär öppnas ännu.

---

### 3️⃣ Beräkna den potentiella förlusten (risk)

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

Viktigt att förstå:

* affären **öppnas inte**
* vi beräknar vad som skulle hända om stop loss nås
* `open_price=entry` och `close_price=stop_loss` simulerar värsta tänkbara scenario
* `abs()` används eftersom en förlust returneras som ett negativt värde

Begäran beskriver en *planerad*, inte en verklig operation.

---

### 4️⃣ Beräkna den potentiella vinsten (reward)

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

I detta steg:

* servern beräknar vinsten om take profit nås
* samma affärsparametrar (symbol, volym, ordertyp)
* endast `close_price` skiljer sig — nu är det take profit-nivån
* resultatet är ett positivt värde som representerar den potentiella vinsten

Inget kontotillstånd ändras under processen.

---

### 5️⃣ Beräkna risk/reward-förhållandet

```python
rr_ratio = reward / risk
```

Här gör användarkoden följande:

* dividerar den potentiella belöningen med den potentiella risken
* producerar risk/reward-förhållandet
* exempel: om reward=$100 och risk=$50 blir R:R = 2.0 (eller 1:2)

API:et deltar inte i detta steg — det är ren affärslogik.

---

### 6️⃣ Visa resultaten

```python
print(f"[RISK/REWARD-ANALYS]")
print(f"  Ingång: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R-förhållande: 1:{rr_ratio:.2f}")
```

Exempel på utdata:

```
[RISK/REWARD-ANALYS]
  Ingång: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R-förhållande: 1:2.00
```

Detta visar för handlaren att för varje $1 som riskeras kan $2 vinnas — ett gynnsamt risk/reward-förhållande på 1:2.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_calc_profit()`**:

* utför vinstberäkning på serversidan
* tar hänsyn till symbolens egenskaper, lotstorlek och prisrörelse
* öppnar ingenting
* påverkar inte kontot

**Användarkoden**:

* definierar ingångs-, stop loss- och take profit-nivåer
* gör två beräkningar (risk och reward)
* tolkar resultatet
* fattar handelsbeslut utifrån R:R-förhållandet

---

## Sammanfattning

Detta exempel illustrerar ett professionellt handelsmönster:

> **planera affären → beräkna risken → beräkna belöningen → bedöm förhållandet → fatta beslut**

Metoden `order_calc_profit()` är avsedd just för planeringsstadiet och bör användas **innan en affär öppnas**, inte efteråt.

Den gör det möjligt att fatta välgrundade beslut utan att riskera kontots tillstånd.

**Typiska användningsfall:**

* Beräkna risk/reward-förhållandet innan du går in i en affär
* Avgöra om affärsuppställningen uppfyller dina handelsregler (t.ex. minst 1:2 R:R)
* Beräkna pip-värdet för olika lotstorlekar
* Jämföra lönsamheten mellan olika symboler
* Planera exitstrategier utifrån förväntad vinst/förlust
