## order_calc_profit — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_calc_profit()` használatát **lehetséges profit vagy veszteség számítására** az ügylet végrehajtása előtt.

Fontos: ebben a példában **nem történik kereskedési művelet**. A metódus kizárólag számításra szolgál — kalkulátorként, nem műveletként.

A példa fő feladata:

> risk/reward arány számítása az ügylet megvalósíthatóságának értékeléséhez pozíciónyitás előtt.

---

## Metódus szignatúra

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Fontos:

* a metódus aszinkron
* nem nyit ügyletet
* nem foglal le forrást
* nem változtat számlaállapotot
* csak a kiszámolt profit/veszteség értéket adja vissza

---

## 🧩 Kódpélda — Risk/Reward számítás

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

        # Calculate potential loss (hitting SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculate potential profit (hitting TP)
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

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Kapcsolódás és beállítás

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

Ebben a lépésben:

* MT5Account példány készül a kapcsolati adatokkal
* gRPC-n keresztül kapcsolódás a MetaTrader 5 terminálhoz
* alap chart szimbólum megadása inicializáláshoz

Ez szokásos kapcsolódási eljárás minden művelet előtt.

---

### 2️⃣ Ügylet paramétereinek meghatározása

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Itt:

* belépő ár (tervezett nyitóár)
* stop loss 50 pipppel a belépő alatt
* take profit 100 pipppel a belépő felett

Ezek **hipotetikus értékek** tervezéshez. Még nincs nyitott ügylet.

---

### 3️⃣ Lehetséges veszteség (kockázat) számítása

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

Fontos:

* az ügylet **nem nyílik meg**
* szimuláljuk, mi történne SL elérésekor
* `open_price=entry` és `close_price=stop_loss` a legrosszabb eset
* `abs()` mert a veszteség negatív értékként jön

A kérés *tervezett*, nem valós művelet.

---

### 4️⃣ Lehetséges profit (jutalom) számítása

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

Ebben a lépésben:

* a szerver kiszámítja a profitot TP elérésekor
* ugyanazok a paraméterek (szimbólum, volumen, order típus)
* csak a `close_price` más — most a take profit szint
* az eredmény pozitív, a lehetséges nyereséget jelenti

A számlaállapot nem változik.

---

### 5️⃣ Risk/Reward arány számítása

```python
rr_ratio = reward / risk
```

Itt a felhasználói kód:

* elosztja a lehetséges jutalmat a kockázattal
* Risk/Reward arányt kap
* példa: jutalom=100 $, kockázat=50 $ → R:R = 2,0 (vagy 1:2)

Az API nem vesz részt — tiszta üzleti logika.

---

### 6️⃣ Eredmények megjelenítése

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R Ratio: 1:{rr_ratio:.2f}")
```

Kimenet példa:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

Ez mutatja, hogy minden 1 $ kockázatra 2 $ nyereség lehetséges — kedvező 1:2 arány.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_calc_profit()`**:

* szerver oldali profit számítást végez
* figyelembe veszi a szimbólum tulajdonságait, lot méretet és ármozgást
* semmit nem nyit
* nem befolyásolja a számlát

**Felhasználói kód**:

* meghatározza a belépő, SL és TP szinteket
* két számítást végez (kockázat és jutalom)
* értelmezi az eredményt
* kereskedési döntést hoz az R:R arány alapján

---

## Összefoglalás

Ez a példa professzionális kereskedési mintát mutat:

> **ügylet tervezése → kockázat számítása → jutalom számítása → arány értékelése → döntés**

Az `order_calc_profit()` a tervezési szakaszra való, és **ügyletnyitás előtt** használd, nem utána.

Tájékozott döntést tesz lehetővé a számlaállapot kockáztatása nélkül.

**Tipikus használat:**

* risk/reward arány belépés előtt
* ellenőrzés, hogy a setup megfelel-e a szabályaidnak (pl. minimum 1:2 R:R)
* pip érték különböző lot méretekhez
* profitabilitás összehasonlítása szimbólumok között
* kilépési stratégia tervezése várható P/L alapján