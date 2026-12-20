# Verificare la validità dell'ordine

> **Richiesta:** convalida se una richiesta di trade può essere eseguita nelle condizioni di mercato attuali.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_check(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradeFunctions`
* **Definizione Proto:** `OrderCheck` (definito in `mt5-term-api-trade-functions.proto`)
* **Enum in questo metodo:** 4 enum con 23 costanti (4 di input)

### RPC

* **Servizio:** `mt5_term_api.TradeFunctions`
* **Metodo:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Client di basso livello (generato):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Convalida le richieste di trade prima dell'esecuzione.
* **Perché ti serve.** Verificare se il conto ha margine sufficiente e convalidare i parametri dell'ordine.
* **Usalo prima dell'invio.** Controlla sempre gli ordini prima di inviarli per evitare i rifiuti.

---

## 🎯 Scopo

Usalo per:

* Verificare che ci sia margine sufficiente prima di aprire posizioni
* Convalidare i parametri dell'ordine (prezzo, volume, SL/TP)
* Controllare le restrizioni del broker
* Calcolare i requisiti di margine
* Stimare le variazioni di balance/equity
* Prevenire gli ordini rifiutati


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Controlla se una richiesta di trade può essere eseguita con successo.

        Returns:
            OrderCheckData: Risultato del controllo della richiesta di trade.
        """
```

**Messaggio di richiesta:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Richiesta di trade da convalidare             |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `OrderCheckData` con i risultati della convalida.

**Campi di OrderCheckData:**

| Campo                    | Tipo                          | Descrizione                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struttura con il risultato della convalida |

**Campi di MrpcMqlTradeCheckResult:**

| Campo                | Tipo      | Descrizione                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Codice di ritorno (0 = successo)     |
| `balance_after_deal` | `double`  | Balance dopo l'esecuzione dell'ordine |
| `equity_after_deal`  | `double`  | Equity dopo l'esecuzione dell'ordine  |
| `profit`             | `double`  | Profitto/perdita stimato             |
| `margin`             | `double`  | Margine richiesto                    |
| `free_margin`        | `double`  | Margine libero dopo l'ordine         |
| `margin_level`       | `double`  | Livello di margine in percentuale    |
| `comment`            | `string`  | Commento o descrizione dell'errore   |

---

## 🧱 Enum correlati (da proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Usato in `MrpcMqlTradeRequest` per specificare il tipo di operazione di trade.

| Nome della costante     | Valore | Descrizione                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Piazza un ordine di mercato          |
| `TRADE_ACTION_PENDING`  | 1     | Piazza un ordine pendente            |
| `TRADE_ACTION_SLTP`     | 2     | Modifica SL/TP                       |
| `TRADE_ACTION_MODIFY`   | 3     | Modifica l'ordine                    |
| `TRADE_ACTION_REMOVE`   | 4     | Rimuovi l'ordine                     |
| `TRADE_ACTION_CLOSE_BY` | 5     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Usato in `MrpcMqlTradeRequest` per specificare il tipo di ordine.

| Nome della costante            | Valore | Descrizione                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Ordine Market Buy                    |
| `ORDER_TYPE_TF_SELL`           | 1     | Ordine Market Sell                   |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Ordine pendente Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Ordine pendente Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Ordine pendente Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Ordine pendente Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Ordine pendente Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Ordine pendente Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Usato in `MrpcMqlTradeRequest` per specificare il modo di esecuzione dell'ordine.

| Nome della costante     | Valore | Descrizione                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Esegui il volume disponibile, lascia il resto nel sistema                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Usato in `MrpcMqlTradeRequest` per specificare la durata dell'ordine.

| Nome della costante        | Valore | Descrizione                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderCheck - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Nessuna esecuzione:** questo metodo NON esegue l'ordine, lo convalida soltanto.
* **Struttura annidata:** la richiesta usa `OrderCheckRequest` che contiene `MrpcMqlTradeRequest`.
* **Controllo del margine:** restituisce il margine richiesto e il margine libero dopo l'ordine.
* **Codice di ritorno:** controlla il campo `returned_code` (0 = successo).
* **Buona pratica:** controlla sempre prima dell'invio, specialmente per i grandi volumi.
* **Non è una garanzia di esecuzione:** un controllo riuscito non garantisce il fill; le condizioni di mercato (prezzo, spread, margine) possono cambiare prima di `order_send`.

---

## 🔗 Esempi di utilizzo

### 1) Convalida base di un ordine

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Crea la richiesta di controllo dell'ordine
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Controlla ordine"

        # Controlla la validità dell'ordine
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valida
            print(f"[VALID] L'ordine può essere eseguito!")
            print(f"  Margine richiesto: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Margine libero dopo: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Balance dopo: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] L'ordine non può essere eseguito!")
            print(f"  Codice: {result.mql_trade_check_result.returned_code}")
            print(f"  Commento: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Pattern di controllo e invio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Crea la richiesta di controllo dell'ordine
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Ordine controllato"

        # Prima, controlla l'ordine
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] L'ordine è valido")
            print(f"  Margine: ${check_result.mql_trade_check_result.margin:.2f}")

            # Ora invia l'ordine come ordine di mercato.
            # OrderSendRequest è una struttura piatta (senza mql_trade_request) e si trova in trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Ordine controllato",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Ordine eseguito!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Prezzo: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Impossibile inviare l'ordine")
            print(f"  Motivo: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Controllare più volumi

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Controllo dei volumi per EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Margine: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Libero: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Trovare il volume massimo

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Ricerca binaria del volume massimo
        current = 0.01

        while current <= 10.0:  # Controlla fino a un massimo di 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Volume massimo: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calcolatore dell'uso del margine

> **Nota:** il margine richiesto non è la perdita massima dell'operazione. Questo misura l'**uso del margine**, non il rischio; per il rischio reale (perdita fino allo SL) usa `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Ottieni il balance attuale
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Controlla l'ordine
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Volume: {volume:.2f} lots")
            print(f"  Balance attuale: ${current_balance:,.2f}")
            print(f"  Margine richiesto: ${margin_required:,.2f}")
            print(f"  Uso del margine: {margin_use_percent:.2f}% del balance")
            print(f"  Margine libero dopo: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Convalidare un ordine prima del trading automatizzato

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Convalida l'ordine prima dell'esecuzione"""

        # Controlla l'ordine
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Controlla la soglia di margine libero (ad es. minimo 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Margine libero insufficiente (< 30%)'
            }

        # Esegui l'ordine. OrderSendRequest è una struttura piatta (senza mql_trade_request) e si trova
        # in trading_helper; trasferisci i campi validati (i tipi di ordine TF e TMT5
        # condividono gli stessi valori numerici, quindi order_type -> operation è sicuro).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Crea la richiesta di trade
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Prezzo: {result['price']}")
        else:
            print(f"[FAILED] Fase: {result['stage']}, Errore: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vedi anche

* [OrderSend](./order_send.md) - Invia gli ordini dopo la convalida
* [OrderCalcMargin](./order_calc_margin.md) - Calcola solo il margine
* [OrderCalcProfit](./order_calc_profit.md) - Calcola il profitto/perdita potenziale
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Ottieni balance/margine del conto
