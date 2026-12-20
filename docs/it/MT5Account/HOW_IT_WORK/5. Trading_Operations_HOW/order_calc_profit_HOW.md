## order_calc_profit — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo di basso livello `order_calc_profit()` per **calcolare il profitto o la perdita potenziale prima di eseguire un'operazione**.

Importante: in questo esempio **non viene eseguita alcuna operazione di trading**. Il metodo viene usato esclusivamente per il calcolo — come una calcolatrice, non come un'azione.

L'obiettivo principale dell'esempio:

> calcolare il rapporto rischio/ricompensa per valutare la validità di un'operazione prima di aprire una posizione.

---

## Firma del metodo

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Punti chiave:

* il metodo è asincrono
* non apre operazioni
* non riserva fondi
* non modifica lo stato del conto
* restituisce solo il valore calcolato di profitto/perdita

---

## 🧩 Esempio di codice — Calcolo rischio/ricompensa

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
        stop_loss = 1.09950  # SL a 50 pips
        take_profit = 1.10100  # TP a 100 pips

        # Calcolare la perdita potenziale se si raggiunge l'SL
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calcolare il profitto potenziale se si raggiunge il TP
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

        print(f"[ANALISI RISCHIO/RICOMPENSA]")
        print(f"  Entrata: {entry}")
        print(f"  SL: {stop_loss} (Rischio: ${risk:.2f})")
        print(f"  TP: {take_profit} (Ricompensa: ${reward:.2f})")
        print(f"  Rapporto R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Connessione e configurazione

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

In questo passaggio:

* viene creata un'istanza di MT5Account con le credenziali di connessione
* viene stabilita la connessione al terminal MetaTrader 5 tramite gRPC
* viene specificato il simbolo base del grafico per l'inizializzazione

Questa è la procedura di connessione standard, necessaria prima di qualsiasi operazione.

---

### 2️⃣ Definire i parametri dell'operazione

```python
entry = 1.10000
stop_loss = 1.09950  # SL a 50 pips
take_profit = 1.10100  # TP a 100 pips
```

Qui:

* viene definito il prezzo di entrata (prezzo di apertura previsto)
* il livello di stop loss è impostato 50 pips sotto l'entrata
* il livello di take profit è impostato 100 pips sopra l'entrata

Questi sono **valori ipotetici** a scopo di pianificazione. Nessuna operazione viene ancora aperta.

---

### 3️⃣ Calcolare la perdita potenziale (rischio)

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

Importante da capire:

* l'operazione **non viene aperta**
* calcoliamo cosa accadrebbe se venisse raggiunto lo stop loss
* `open_price=entry` e `close_price=stop_loss` simulano lo scenario peggiore
* `abs()` viene usato perché la perdita restituisce un valore negativo

La richiesta descrive un'operazione *pianificata*, non reale.

---

### 4️⃣ Calcolare il profitto potenziale (ricompensa)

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

In questo passaggio:

* il server calcola il profitto se viene raggiunto il take profit
* stessi parametri dell'operazione (simbolo, volume, tipo di ordine)
* cambia solo `close_price` — ora è il livello di take profit
* il risultato è un valore positivo che rappresenta il guadagno potenziale

Durante il processo non viene modificato alcuno stato del conto.

---

### 5️⃣ Calcolare il rapporto rischio/ricompensa

```python
rr_ratio = reward / risk
```

Qui il codice dell'utente:

* divide la ricompensa potenziale per il rischio potenziale
* produce il rapporto rischio/ricompensa
* esempio: se reward=$100 e risk=$50, R:R = 2.0 (ovvero 1:2)

L'API non partecipa a questo passaggio — è pura logica di business.

---

### 6️⃣ Visualizzare i risultati

```python
print(f"[ANALISI RISCHIO/RICOMPENSA]")
print(f"  Entrata: {entry}")
print(f"  SL: {stop_loss} (Rischio: ${risk:.2f})")
print(f"  TP: {take_profit} (Ricompensa: ${reward:.2f})")
print(f"  Rapporto R:R: 1:{rr_ratio:.2f}")
```

Esempio di output:

```
[ANALISI RISCHIO/RICOMPENSA]
  Entrata: 1.1
  SL: 1.0995 (Rischio: $50.00)
  TP: 1.101 (Ricompensa: $100.00)
  Rapporto R:R: 1:2.00
```

Questo mostra al trader che per ogni $1 rischiato potrebbe guadagnare $2 — un favorevole rapporto rischio/ricompensa di 1:2.

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`order_calc_profit()`**:

* esegue il calcolo del profitto sul lato server
* tiene conto delle proprietà del simbolo, della dimensione del lotto e del movimento del prezzo
* non apre nulla
* non influisce sul conto

**Codice dell'utente**:

* definisce i livelli di entrata, stop loss e take profit
* esegue due calcoli (rischio e ricompensa)
* interpreta il risultato
* prende le decisioni di trading in base al rapporto R:R

---

## Riepilogo

Questo esempio illustra un pattern di trading professionale:

> **pianificare l'operazione → calcolare il rischio → calcolare la ricompensa → valutare il rapporto → decidere**

Il metodo `order_calc_profit()` è pensato proprio per la fase di pianificazione e dovrebbe essere usato **prima di aprire un'operazione**, non dopo.

Permette di prendere decisioni informate senza mettere a rischio lo stato del conto.

**Casi d'uso tipici:**

* Calcolare il rapporto rischio/ricompensa prima di entrare in un'operazione
* Determinare se la configurazione dell'operazione soddisfa le tue regole di trading (ad es. R:R minimo di 1:2)
* Calcolare il valore del pip per diverse dimensioni di lotto
* Confrontare la redditività tra diversi simboli
* Pianificare strategie di uscita in base al profitto/perdita atteso
