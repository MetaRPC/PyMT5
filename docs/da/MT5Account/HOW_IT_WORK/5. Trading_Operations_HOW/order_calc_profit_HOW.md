## order_calc_profit — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_calc_profit()` til at **beregne potentiel profit eller tab, før en handel udføres**.

Vigtigt: i dette eksempel **udføres ingen handelsoperation**. Metoden bruges udelukkende til beregning — som en lommeregner, ikke som en handling.

Eksemplets hovedopgave:

> at beregne risk/reward-forholdet for at vurdere handlens levedygtighed, før en position åbnes.

---

## Metodesignatur

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Nøglepunkter:

* metoden er asynkron
* åbner ingen handler
* reserverer ingen midler
* ændrer ikke kontoens state
* returnerer kun den beregnede profit/tab-værdi

---

## 🧩 Kodeeksempel — Risk/reward-beregning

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

        # Beregn potentielt tab (hvis SL rammes)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Beregn potentiel profit (hvis TP rammes)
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

        print(f"[RISK/REWARD-ANALYSE]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R-forhold: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Forbindelse og opsætning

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

På dette trin:

* oprettes en MT5Account-instans med forbindelsesoplysninger
* etableres forbindelse til MetaTrader 5-terminalen via gRPC
* angives basis-chartsymbolet til initialisering

Dette er standard-forbindelsesproceduren, der kræves før enhver operation.

---

### 2️⃣ Definition af handelsparametre

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Her:

* defineres entry-prisen (den planlagte åbningspris)
* sættes stop loss-niveauet 50 pips under entry
* sættes take profit-niveauet 100 pips over entry

Dette er **hypotetiske værdier** til planlægningsformål. Ingen handel er åbnet endnu.

---

### 3️⃣ Beregning af potentielt tab (risiko)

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

Vigtigt at forstå:

* handlen **åbnes ikke**
* vi beregner, hvad der ville ske, hvis stop loss rammes
* `open_price=entry` og `close_price=stop_loss` simulerer worst case-scenariet
* `abs()` bruges, fordi tab returnerer en negativ værdi

Anmodningen beskriver en *planlagt*, ikke en reel operation.

---

### 4️⃣ Beregning af potentiel profit (reward)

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

På dette trin:

* beregner serveren profitten, hvis take profit rammes
* samme handelsparametre (symbol, volumen, ordretype)
* kun `close_price` er forskellig — nu er det take profit-niveauet
* resultatet er en positiv værdi, der repræsenterer den potentielle gevinst

Ingen kontostate ændres i processen.

---

### 5️⃣ Beregning af risk/reward-forholdet

```python
rr_ratio = reward / risk
```

Her gør brugerkoden følgende:

* dividerer den potentielle reward med den potentielle risiko
* producerer risk/reward-forholdet
* eksempel: hvis reward=$100 og risk=$50, R:R = 2,0 (eller 1:2)

API'et deltager ikke i dette trin — det er ren forretningslogik.

---

### 6️⃣ Visning af resultaterne

```python
print(f"[RISK/REWARD-ANALYSE]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risiko: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R-forhold: 1:{rr_ratio:.2f}")
```

Outputeksempel:

```
[RISK/REWARD-ANALYSE]
  Entry: 1.1
  SL: 1.0995 (Risiko: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R-forhold: 1:2.00
```

Dette viser handleren, at for hver $1 der risikeres, kan der tjenes $2 — et favorabelt 1:2 risk/reward-forhold.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_calc_profit()`**:

* udfører profit-beregningen på serversiden
* tager hensyn til symbolegenskaber, lot-størrelse og prisbevægelse
* åbner ingenting
* påvirker ikke kontoen

**Brugerkode**:

* definerer entry-, stop loss- og take profit-niveauer
* udfører to beregninger (risiko og reward)
* fortolker resultatet
* træffer handelsbeslutninger ud fra R:R-forholdet

---

## Opsummering

Dette eksempel illustrerer et professionelt handelsmønster:

> **planlæg handel → beregn risiko → beregn reward → vurder forhold → træf beslutning**

Metoden `order_calc_profit()` er netop beregnet til planlægningsfasen og bør bruges **før en handel åbnes**, ikke bagefter.

Den gør det muligt at træffe informerede beslutninger uden at risikere kontoens state.

**Typiske anvendelsestilfælde:**

* Beregn risk/reward-forholdet, før du indgår i en handel
* Afgør, om handelsopsætningen opfylder dine handelsregler (f.eks. minimum 1:2 R:R)
* Beregn pip-værdien for forskellige lot-størrelser
* Sammenlign rentabilitet på tværs af forskellige symboler
* Planlæg exit-strategier ud fra forventet profit/tab
