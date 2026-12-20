# Stream degli eventi di trade

> **Richiesta:** iscriviti a tutti gli eventi relativi al trading: ordini, operazioni, posizioni.

**Informazioni sull'API:**

* **API Python:** `MT5Account.on_trade(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.SubscriptionService`
* **Definizione Proto:** `OnTrade` (definito in `mt5-term-api-subscriptions.proto`)

### RPC

* **Servizio:** `mt5_term_api.SubscriptionService`
* **Metodo:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Client di basso livello (generato):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Si iscrive a tutti gli eventi relativi al trading: ordini, operazioni, posizioni.

        Yields:
            OnTradeData: Dati degli eventi di trade.
        """
```

**Messaggio di richiesta:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Solo l'essenziale

* **Che cos'è.** Stream in tempo reale di tutta l'attività di trading sul conto.
* **Perché ti serve.** Monitorare le operazioni, rilevare i cambiamenti nelle posizioni, seguire l'esecuzione degli ordini.
* **Guidato dagli eventi.** Aggiornamenti attivati immediatamente al verificarsi degli eventi di trading.

---

## 🎯 Scopo

Usalo per:

* Monitorare tutta l'attività di trading in tempo reale
* Rilevare quando le posizioni vengono aperte o chiuse
* Seguire il ciclo di vita degli ordini pendenti
* Costruire sistemi di logging degli eventi di trading
* Implementare notifiche di trading
* Sincronizzare lo stato locale con MT5


---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare lo streaming (opzionale) |

---

## ⬆️ Output - Generatore async

Restituisce un generatore async che produce oggetti `OnTradeData`.

**Campi di OnTradeData:**

| Campo                         | Tipo                      | Descrizione                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipo di evento                       |
| `event_data`                  | `OnTradeEventData`        | Informazioni dettagliate dell'evento |
| `account_info`                | `OnEventAccountInfo`      | Stato attuale del conto              |
| `terminal_instance_guid_id`   | `str`                     | Identificatore dell'istanza del terminal |

**Campi di OnTradeEventData (tutti sono repeated/liste):**

| Campo                         | Tipo                              | Descrizione                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nuovi ordini pendenti creati         |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Ordini pendenti rimossi              |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordini con cambiamenti di stato      |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nuove posizioni aperte               |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Posizioni chiuse                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Posizioni modificate                 |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nuovi ordini storici                 |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Ordini storici rimossi               |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Ordini storici aggiornati          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nuove operazioni nello storico       |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Operazioni rimosse dallo storico     |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Operazioni aggiornate nello storico |

**Struttura e uso degli ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Tipo di gruppo di eventi
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Usa: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Usa: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Usa: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Usa: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Usa: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Usa: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Usa: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Usa: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum del tipo di gruppo di eventi (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Usato nel campo `OnTradeData.type`:

| Nome           | Valore | Descrizione                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Evento di profitto dell'ordine       |
| `OrderUpdate`  | 1     | Evento di aggiornamento dell'ordine  |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum usati nelle strutture annidate:**

I seguenti enum sono usati dai tipi di messaggio annidati all'interno di `OnTradeEventData`:

| Struttura annidata            | Campi dove è usato                                | Enum usati                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum del tipo di posizione (SUB_ENUM_POSITION_TYPE):**

| Nome                       | Valore | Descrizione                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posizione Buy                        |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posizione Sell                       |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum del motivo della posizione (SUB_ENUM_POSITION_REASON):**

| Nome                           | Valore | Descrizione                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posizione aperta dal terminal desktop|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Posizione aperta dall'app mobile     |
| `SUB_POSITION_REASON_WEB`      | 2     | Posizione aperta dal terminal web    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Posizione aperta da un Expert Advisor|
| `SUB_POSITION_REASON_SL`       | 4     | Posizione chiusa da Stop Loss        |
| `SUB_POSITION_REASON_TP`       | 5     | Posizione chiusa da Take Profit      |
| `SUB_POSITION_REASON_SO`       | 6     | Posizione chiusa da Stop Out         |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum del tipo di ordine (SUB_ENUM_ORDER_TYPE):**

| Nome                              | Valore | Descrizione                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ordine Market Buy                    |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ordine Market Sell                   |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ordine pendente Buy Limit            |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ordine pendente Sell Limit           |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ordine pendente Buy Stop             |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ordine pendente Sell Stop            |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ordine pendente Buy Stop Limit       |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ordine pendente Sell Stop Limit      |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum dello stato dell'ordine (SUB_ENUM_ORDER_STATE):**

| Nome                              | Valore | Descrizione                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordine controllato, ma non ancora accettato |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordine accettato                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordine annullato dal client          |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordine eseguito parzialmente         |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordine eseguito completamente        |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordine rifiutato                     |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordine scaduto                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordine in fase di registrazione      |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordine in fase di modifica           |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordine in fase di eliminazione       |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum del tipo di operazione (SUB_ENUM_DEAL_TYPE):**

| Nome                                  | Valore | Descrizione                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Operazione di acquisto               |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Operazione di vendita                |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Operazione di saldo                  |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Operazione di credito                |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Addebito aggiuntivo                  |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Correzione                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Commissione                          |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum del tipo di durata dell'ordine (SUB_ENUM_ORDER_TYPE_TIME):**

| Nome                           | Valore | Descrizione                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Good till cancel                     |
| `SUB_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum del tipo di esecuzione dell'ordine (SUB_ENUM_ORDER_TYPE_FILLING):**

| Nome                         | Valore | Descrizione                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum del motivo dell'ordine (SUB_ENUM_ORDER_REASON):**

| Nome                         | Valore | Descrizione                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordine piazzato dal terminal desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordine piazzato dall'app mobile      |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordine piazzato dal terminal web     |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordine piazzato da un Expert Advisor |
| `SUB_ORDER_REASON_SL`        | 5     | Ordine attivato da Stop Loss         |
| `SUB_ORDER_REASON_TP`        | 6     | Ordine attivato da Take Profit       |
| `SUB_ORDER_REASON_SO`        | 7     | Ordine attivato da Stop Out          |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum del tipo di entrata dell'operazione (SUB_ENUM_DEAL_ENTRY):**

| Nome                       | Valore | Descrizione                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrata nel mercato                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Uscita dal mercato                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Inversione                           |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum del motivo dell'operazione (SUB_ENUM_DEAL_REASON):**

| Nome                                 | Valore | Descrizione                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Operazione dal terminal desktop      |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Operazione dall'app mobile           |
| `SUB_DEAL_REASON_WEB`                | 2     | Operazione dal terminal web          |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Operazione da un Expert Advisor      |
| `SUB_DEAL_REASON_SL`                 | 4     | Operazione da Stop Loss              |
| `SUB_DEAL_REASON_TP`                 | 5     | Operazione da Take Profit            |
| `SUB_DEAL_REASON_SO`                 | 6     | Operazione da Stop Out               |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Operazione da rollover               |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Operazione da margine di variazione  |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Operazione da split                  |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Operazione da azione societaria      |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OnTrade - Come funziona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di streaming di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_stream_with_reconnect`.
* **Generatore async:** il metodo restituisce un generatore async - usa `async for` per consumare i dati.
* **Nessun parametro:** questo stream si iscrive automaticamente a TUTTI gli eventi di trade.
* **Completo:** traccia ordini, posizioni e operazioni (sia attivi che storici).
* **Guidato dagli eventi:** gli aggiornamenti arrivano immediatamente al verificarsi degli eventi (non periodicamente).
* **Più liste:** ogni aggiornamento può contenere più tipi di eventi simultaneamente.
* **Gestione delle risorse:** cancella sempre gli stream quando hai finito per liberare le risorse.

---

## 🔗 Esempi di utilizzo

### 1) Monitorare tutti gli eventi di trade

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Posizioni nuove
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NUOVA POSIZIONE] #{pos.index}")

            # Posizioni chiuse
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[POSIZIONE CHIUSA] #{pos.index}")

            # Posizioni aggiornate
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[POSIZIONE AGGIORNATA] #{pos.index}")

            # Nuovi ordini pendenti
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NUOVO ORDINE] #{order.index}")

            # Ordini pendenti rimossi
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ORDINE RIMOSSO] #{order.index}")

            # Info del conto
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Saldo: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Arresto del monitor di trade...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger degli eventi di trade

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Registra le posizioni nuove
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NUOVA_POSIZIONE | Indice: {pos.index}")

            # Registra le posizioni chiuse
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POSIZIONE_CHIUSA | Indice: {pos.index}")

            # Registra le posizioni aggiornate
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POSIZIONE_AGGIORNATA | Indice: {pos.index}")

            # Registra i nuovi ordini pendenti
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NUOVO_ORDINE | Indice: {order.index}")

            # Registra i cambiamenti di stato degli ordini
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] CAMBIO_STATO_ORDINE | Indice: {order.index}")

            # Registra le operazioni nuove
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NUOVA_OPERAZIONE | Indice: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Totale eventi registrati: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nArresto del logger. Totale eventi: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Tracker di apertura/chiusura delle posizioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Traccia le posizioni nuove
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[APERTA] Posizione #{pos.index}")
                print(f"   Attive: {len(active_positions)}, "
                      f"Totale aperte: {total_opened}")

            # Traccia le posizioni chiuse
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CHIUSA] Posizione #{pos.index}")
                print(f"   Attive: {len(active_positions)}, "
                      f"Totale chiuse: {total_closed}")

            # Mostra lo stato attuale
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATISTICHE] Stato attuale:")
                print(f"   Posizioni attive: {len(active_positions)}")
                print(f"   Totale aperte: {total_opened}")
                print(f"   Totale chiuse: {total_closed}")
                print(f"   Tasso di operazioni chiuse: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nArresto del tracker...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Notifiche di trade in tempo reale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Notifica le posizioni nuove
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICA] {count} nuova/e posizione/i aperta/e")

                if trade_data.account_info:
                    print(f"   Saldo attuale: ${trade_data.account_info.balance:.2f}")
                    print(f"   Equity attuale: ${trade_data.account_info.equity:.2f}")

            # Notifica le posizioni chiuse
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICA] {count} posizione/i chiusa/e")

                if trade_data.account_info:
                    print(f"   Saldo attuale: ${trade_data.account_info.balance:.2f}")
                    print(f"   Profitto totale: ${trade_data.account_info.profit:.2f}")

            # Notifica gli ordini pendenti
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICA] {count} ordine/i pendente/i creato/i")

            # Notifica l'esecuzione degli ordini
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICA] {count} ordine/i pendente/i eseguito/i/annullato/i")

    except KeyboardInterrupt:
        print("\nArresto delle notifiche...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Raccoglitore di statistiche di trading

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Mostra le statistiche finali
        print("\n" + "=" * 60)
        print("REPORT DELLE STATISTICHE DI TRADING")
        print("=" * 60)
        print(f"Posizioni aperte:     {stats['positions_opened']:>6,}")
        print(f"Posizioni chiuse:     {stats['positions_closed']:>6,}")
        print(f"Posizioni modificate: {stats['positions_modified']:>6,}")
        print(f"Ordini creati:        {stats['orders_created']:>6,}")
        print(f"Ordini rimossi:       {stats['orders_removed']:>6,}")
        print(f"Operazioni eseguite:  {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Raccogli le statistiche per 5 minuti
asyncio.run(collect_trade_statistics(300))
```

### 6) Sincronizzatore di trade in tempo reale

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> dati della posizione
        self.orders = {}     # index -> dati dell'ordine

    async def sync_trades(self, account):
        """Sincronizza lo stato locale con il conto MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sincronizza le posizioni
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SINCRONIZZAZIONE] Posizione aggiunta #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SINCRONIZZAZIONE] Posizione rimossa #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Aggiorna i dati della posizione
                    print(f"[SINCRONIZZAZIONE] Posizione aggiornata #{pos.index}")

            # Sincronizza gli ordini
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SINCRONIZZAZIONE] Ordine aggiunto #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SINCRONIZZAZIONE] Ordine rimosso #{order.index}")

            # Mostra lo stato attuale
            print(f"\n[STATO] Stato locale: {len(self.positions)} posizioni, "
                  f"{len(self.orders)} ordini\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nArresto del sincronizzatore...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vedi anche

* [OnTradeTransaction](./on_trade_transaction.md) - Eventi di transazione più dettagliati
* [OnPositionProfit](./on_position_profit.md) - Stream degli aggiornamenti di profitto delle posizioni
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Ottieni uno snapshot delle posizioni attuali
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Ottieni gli ordini storici
