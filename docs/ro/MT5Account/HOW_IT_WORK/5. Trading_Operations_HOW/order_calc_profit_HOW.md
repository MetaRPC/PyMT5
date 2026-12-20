## order_calc_profit — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de nivel jos `order_calc_profit()` pentru a **estima profitul sau pierderea înainte de executarea unei tranzacții**.

Apelul face doar un calcul. Contul și pozițiile rămân neafectate.

Scopul exemplului:

> Calculează raportul dintre riscul și câștigul potențial înainte de a deschide o poziție.

---

## Semnătura metodei

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Caracteristici:

* metoda este asincronă
* nu deschide poziții
* nu blochează fonduri
* nu modifică starea contului
* returnează profitul sau pierderea calculată

---

## 🧩 Exemplu de cod — Calculul raportului risc/câștig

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
        stop_loss = 1.09950  # SL la 5 pips sub intrare
        take_profit = 1.10100  # TP la 10 pips peste intrare

        # Calculează pierderea potențială la nivelul SL
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculează câștigul potențial la nivelul TP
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

        print(f"[ANALIZA RAPORTULUI RISC/CÂȘTIG]")
        print(f"  Preț de intrare: {entry}")
        print(f"  SL: {stop_loss} (Pierdere potențială: ${risk:.2f})")
        print(f"  TP: {take_profit} (Câștig potențial: ${reward:.2f})")
        print(f"  Raport risc/câștig: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Configurarea conexiunii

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

La acest pas:

* se creează o instanță `MT5Account` cu datele de conectare
* se stabilește conexiunea la terminalul MetaTrader 5 prin gRPC
* se indică simbolul graficului de bază pentru inițializare

Conexiunea trebuie stabilită înainte de a cere calculele.

---

### 2️⃣ Stabilirea parametrilor tranzacției

```python
entry = 1.10000
stop_loss = 1.09950  # SL la 5 pips sub intrare
take_profit = 1.10100  # TP la 10 pips peste intrare
```

Pentru ordinul de cumpărare din exemplu:

* se alege prețul de intrare
* nivelul Stop Loss se plasează la 5 pips sub intrare
* nivelul Take Profit se plasează la 10 pips peste intrare

Acestea sunt **valori ipotetice**, folosite pentru estimare.

---

### 3️⃣ Calculul pierderii potențiale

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

Primul apel folosește prețul de ieșire corespunzător nivelului Stop Loss:

* poziția rămâne nedeschisă
* calculul estimează rezultatul unei închideri la nivelul SL
* `open_price=entry` și `close_price=stop_loss` fixează prețurile de intrare și ieșire
* `abs()` transformă rezultatul negativ într-o valoare pozitivă

Cererea descrie un scenariu ipotetic.

---

### 4️⃣ Calculul câștigului potențial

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

La al doilea apel:

* serverul estimează câștigul la nivelul Take Profit
* simbolul, volumul și tipul ordinului rămân aceleași
* numai `close_price` se schimbă și primește nivelul TP
* rezultatul pozitiv reprezintă câștigul potențial

Calculul nu modifică starea contului.

---

### 5️⃣ Calculul raportului risc/câștig

```python
rr_ratio = reward / risk
```

Codul clientului:

* împarte câștigul potențial la valoarea pierderii potențiale
* exprimă rezultatul sub forma `1:N`
* de exemplu, la un câștig de 100 USD și o pierdere de 50 USD, câtul este 2, iar raportul risc/câștig este 1:2

Raportul se calculează în aplicația client.

---

### 6️⃣ Afișarea rezultatelor

```python
print(f"[ANALIZA RAPORTULUI RISC/CÂȘTIG]")
print(f"  Preț de intrare: {entry}")
print(f"  SL: {stop_loss} (Pierdere potențială: ${risk:.2f})")
print(f"  TP: {take_profit} (Câștig potențial: ${reward:.2f})")
print(f"  Raport risc/câștig: 1:{rr_ratio:.2f}")
```

Exemplu de afișare pentru un cont în USD, cu valori orientative:

```
[ANALIZA RAPORTULUI RISC/CÂȘTIG]
  Preț de intrare: 1.1
  SL: 1.0995 (Pierdere potențială: $5.00)
  TP: 1.101 (Câștig potențial: $10.00)
  Raport risc/câștig: 1:2.00
```

În acest scenariu, unui dolar de pierdere potențială îi corespund doi dolari de câștig potențial.

---

## Rolul metodei de nivel jos

Serverul calculează rezultatul fiecărui scenariu, iar aplicația compară cele două valori:

**`order_calc_profit()`**:

* calculează profitul sau pierderea pe server
* ia în calcul proprietățile simbolului, volumul în loturi și diferența de preț
* folosește prețurile date în cerere
* returnează rezultatul calculului

**Codul clientului**:

* stabilește prețul de intrare și nivelurile SL și TP
* cere două calcule, pentru pierdere și pentru câștig
* interpretează rezultatul
* folosește raportul risc/câștig în decizia de tranzacționare

---

## Rezumat

Poți evalua scenariul înainte de a trimite ordinul:

> **planifică tranzacția → estimează pierderea → estimează câștigul → calculează raportul → ia o decizie**

Folosește `order_calc_profit()` în etapa de planificare, înainte de a deschide poziția.

Poți compara astfel mai multe prețuri de ieșire folosind aceiași parametri ai ordinului.

**Utilizări frecvente:**

* calcularea raportului risc/câștig înainte de intrare
* verificarea regulilor proprii de tranzacționare, de exemplu dacă potențialul câștig este de cel puțin două ori mai mare decât pierderea
* calcularea valorii unui pip pentru volume diferite
* compararea rezultatelor potențiale pentru simboluri diferite
* planificarea ieșirii în funcție de profitul sau pierderea estimată
