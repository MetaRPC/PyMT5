# Calcolare il Profit/Loss potenziale

> **Richiesta:** calcola il profitto o la perdita potenziale per un'operazione di trading pianificata.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_calc_profit(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradeFunctions`
* **Definizione Proto:** `OrderCalcProfit` (definito in `mt5-term-api-trade-functions.proto`)
* **Enum in questo metodo:** 1 enum con 9 costanti (1 input)

### RPC

* **Servizio:** `mt5_term_api.TradeFunctions`
* **Metodo:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Client di basso livello (generato):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Calcola il profitto/perdita potenziale per un'operazione senza eseguirla.
* **Perché ti serve.** Pianifica operazioni, calcola rapporti rischio/rendimento, dimensionamento delle posizioni.
* **Valuta del conto.** Restituisce il profitto/perdita nella valuta del tuo conto (USD, EUR, ecc.).

---

## 🎯 Scopo

Usalo per:

* Calcolare profitto/perdita prima di aprire un'operazione
* Determinare il rapporto rischio/rendimento
* Pianificare strategie di uscita
* Confrontare la redditività tra simboli
* Calcolare il valore del pip per diverse dimensioni di lotto
* Proiezioni di profitto/perdita del portafoglio

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderCalcProfit - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Calcola il profitto/perdita potenziale per un'operazione di trading pianificata.

        Returns:
            OrderCalcProfitData: il profitto/perdita potenziale nella valuta del conto.
        """
```

**Messaggio di richiesta:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Richiesta di calcolo del profitto             |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

**Campi di OrderCalcProfitRequest:**

| Campo         | Tipo                 | Descrizione                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Tipo di ordine (enum)                |
| `symbol`      | `string`             | Nome del simbolo (ad es. "EURUSD")   |
| `volume`      | `double`             | Volume dell'operazione in lots      |
| `open_price`  | `double`             | Prezzo di entrata                    |
| `close_price` | `double`             | Prezzo di uscita                     |

---

## ⬆️ Output

Restituisce un oggetto `OrderCalcProfitData`.

**Campi di OrderCalcProfitData:**

| Campo    | Tipo     | Descrizione                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Profitto/perdita nella valuta del conto (negativo = perdita) |

---

## 🧱 Enum correlati (da proto)

### `ENUM_ORDER_TYPE_TF`

Usato in `OrderCalcProfitRequest` per specificare il tipo di ordine.

| Nome della costante      | Valore | Descrizione                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Ordine Market Buy                    |
| `ORDER_TYPE_TF_SELL`        | 1     | Ordine Market Sell                   |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Ordine pendente Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Ordine pendente Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Ordine pendente Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Ordine pendente Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Ordine pendente Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordine pendente Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Codice di ritorno:** controlla `returned_code == 0` per il successo (i metodi di validazione usano 0, non 10009).
* **Positivo/Negativo:** profitto positivo = guadagno, profitto negativo = perdita.
* **Valuta del conto:** il risultato è sempre nella valuta del conto (USD, EUR, ecc.).
* **Spread non incluso:** questo calcola il profitto teorico - il profitto reale può differire a causa di spread e commissioni.
* **Usalo per la pianificazione:** ottimo per calcolare rischio/rendimento prima di aprire operazioni.
* **Valore del pip:** usalo per calcolare quanto vale 1 pip per la tua dimensione del lotto.

---

## 🔗 Esempi di utilizzo

### 1) Calcolare il profitto per un'operazione BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Calcola il profitto per un'operazione BUY di 0.10 lots di EURUSD
        # Entrata: 1.10000, Uscita: 1.10100 (profitto di 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  Entrata: 1.10000")
        print(f"  Uscita: 1.10100")
        print(f"  Volume: 0.10 lots")
        print(f"  Profitto: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Calcolare la perdita per un'operazione SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Calcola la perdita per un'operazione SELL di 0.01 lots di EURUSD
        # Entrata: 1.10000, Uscita: 1.10050 (perdita di 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Il prezzo si è mosso contro di noi
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  Entrata: 1.10000")
        print(f"  Uscita: 1.10050")
        print(f"  Volume: 0.01 lots")
        print(f"  Perdita: ${result.profit:.2f}")  # Sarà un valore negativo

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Calcolare il rapporto rischio/rendimento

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
        stop_loss = 1.09950  # SL di 5 pips
        take_profit = 1.10100  # TP di 10 pips

        # Calcola la perdita potenziale (se si raggiunge lo SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calcola il profitto potenziale (se si raggiunge il TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] Il rischio calcolato è 0; impossibile calcolare il rapporto R:R.")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Entrata: {entry}")
        print(f"  SL: {stop_loss} (Rischio: ${risk:.2f})")
        print(f"  TP: {take_profit} (Ricompensa: ${reward:.2f})")
        print(f"  Rapporto R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Calcolare il valore del pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Calcola il valore di 1 pip per 0.10 lots di EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Movimento di 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  Simbolo: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Confrontare la redditività tra simboli

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("Stesso movimento in pips (10 pips), stessa dimensione del lotto (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Dimensionamento della posizione in base al rischio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Rischio massimo di $100
        entry = 1.10000
        stop_loss = 1.09950  # SL di 5 pips

        # Prova diverse dimensioni di lotto per trovare quella adeguata
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Volume: {volume} lots -> Rischio: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Anche il volume minimo supera il rischio massimo di ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] Usa {recommended_size} lots per un rischio massimo di ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Vedi anche

* [OrderCalcMargin](./order_calc_margin.md) - Calcola il margine richiesto
* [OrderCheck](./order_check.md) - Valida l'ordine prima dell'invio
* [OrderSend](./order_send.md) - Invia ordini a mercato o pendenti
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Ottieni i prezzi attuali
