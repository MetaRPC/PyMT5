# Stream degli eventi di transazioni di trading

> **Richiesta:** sottoscrivere gli eventi di transazioni di trading in tempo reale (registro di audit dettagliato).

**Informazioni sull'API:**

* **API Python:** `MT5Account.on_trade_transaction(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.SubscriptionService`
* **Definizione Proto:** `OnTradeTransaction` (definita in `mt5-term-api-subscriptions.proto`)

### RPC

* **Servizio:** `mt5_term_api.SubscriptionService`
* **Metodo:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Client di basso livello (generato):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Sottoscrive gli eventi di transazioni di trading in tempo reale.

        Yields:
            OnTradeTransactionData: Dati della transazione di trading.
        """
```

**Messaggio di richiesta:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Solo l'essenziale

* **Cos'è.** Stream in tempo reale di eventi dettagliati di transazioni di trading (il più completo).
* **Perché ti serve.** Registro di audit completo, logging dettagliato delle transazioni, verifica delle operazioni.
* **Basato sugli eventi.** Gli aggiornamenti vengono attivati immediatamente a ogni evento di transazione.

---

## 🎯 Scopo

Usalo per:

* Costruire log di audit di trading completi
* Seguire il ciclo di vita dettagliato delle transazioni
* Monitorare in dettaglio i cambiamenti di stato degli ordini
* Verificare l'esecuzione delle operazioni
* Eseguire il debug delle operazioni di trading
* Implementare logica basata sulle transazioni
* Creare diari di trading dettagliati

---

## 🔽 Input

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare lo streaming (opzionale) |

---

## ⬆️ Output - Generatore asincrono

Restituisce un generatore asincrono che produce oggetti `OnTradeTransactionData`.

**Campi di OnTradeTransactionData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Tipo di transazione                  |
| `trade_transaction`           | `MqlTradeTransaction`     | Informazioni dettagliate sulla transazione |
| `trade_request`               | `MqlTradeRequest`         | Richiesta di trading originale       |
| `trade_result`                | `MqlTradeResult`          | Risultato dell'esecuzione dell'operazione |
| `account_info`                | `OnEventAccountInfo`      | Stato attuale dell'account           |
| `terminal_instance_guid_id`   | `str`                     | Identificatore dell'istanza del terminale |

**Enum del tipo di ordine (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ordine di acquisto a mercato         |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ordine di vendita a mercato          |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ordine pendente buy limit            |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ordine pendente sell limit           |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ordine pendente buy stop             |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ordine pendente sell stop            |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ordine pendente buy stop limit       |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ordine pendente sell stop limit      |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Chiusura con posizione opposta       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum dello stato dell'ordine (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordine verificato, ma non ancora accettato |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordine accettato                     |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordine annullato dal cliente         |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordine eseguito parzialmente         |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordine eseguito completamente        |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordine rifiutato                     |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordine scaduto                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordine in fase di registrazione      |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordine in fase di modifica           |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordine in fase di eliminazione       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum del tipo di operazione (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Operazione di acquisto               |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Operazione di vendita                |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Operazione di saldo                  |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Operazione di credito                |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Addebito aggiuntivo                  |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Correzione                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Commissione                          |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Commissione giornaliera              |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Commissione mensile                  |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Commissione giornaliera dell'agente  |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Commissione mensile dell'agente      |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Tasso di interesse                   |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Operazione di acquisto annullata     |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Operazione di vendita annullata      |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum dell'entrata dell'operazione (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrata in una posizione             |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Uscita da una posizione              |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Inversione di una posizione          |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Chiusura con posizione opposta       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum del motivo dell'operazione (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Operazione eseguita dal terminale desktop |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Operazione eseguita dall'app mobile  |
| `SUB_DEAL_REASON_WEB`                 | 2     | Operazione eseguita dal terminale web |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Operazione eseguita da un Expert Advisor |
| `SUB_DEAL_REASON_SL`                  | 4     | Operazione dovuta all'attivazione dello Stop Loss |
| `SUB_DEAL_REASON_TP`                  | 5     | Operazione dovuta all'attivazione del Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Operazione dovuta a uno Stop Out     |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Operazione dovuta al rollover        |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Operazione dovuta al margine di variazione |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Operazione dovuta a uno split        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Operazione dovuta a un'azione societaria |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum del tipo di tempo dell'ordine (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Valido fino all'annullamento         |
| `SUB_ORDER_TIME_DAY`           | 1     | Valido fino alla fine della giornata di trading corrente |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Valido fino alla data specificata    |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Valido fino al giorno specificato    |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum del tipo di esecuzione dell'ordine (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum del motivo dell'ordine (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordine inviato dal terminale desktop |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordine inviato dall'app mobile       |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordine inviato dal terminale web     |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordine inviato da un Expert Advisor  |
| `SUB_ORDER_REASON_SL`        | 5     | Ordine attivato dallo Stop Loss      |
| `SUB_ORDER_REASON_TP`        | 6     | Ordine attivato dal Take Profit      |
| `SUB_ORDER_REASON_SO`        | 7     | Ordine attivato da uno Stop Out      |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum del tipo di posizione (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Posizione di acquisto                |
| `SUB_POSITION_TYPE_SELL`   | 1     | Posizione di vendita                 |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum del motivo della posizione (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Posizione dal terminale desktop      |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Posizione dall'app mobile            |
| `SUB_POSITION_REASON_WEB`      | 3     | Posizione dal terminale web          |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Posizione da un Expert Advisor       |

**Uso:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Campi di MqlTradeTransaction (elenco parziale):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Numero di ticket dell'operazione         |
| `order_ticket`             | `uint64` | Numero di ticket dell'ordine             |
| `symbol`                   | `string` | Simbolo di trading                       |
| `type`                     | `enum`   | Tipo di transazione                      |
| `order_type`               | `enum`   | Tipo di ordine (market, limit, stop, ecc.) |
| `order_state`              | `enum`   | Stato dell'ordine (started, placed, ecc.) |
| `deal_type`                | `enum`   | Tipo di operazione (buy, sell)           |
| `order_time_type`          | `enum`   | Tipo di tempo dell'ordine (GTC, DAY, ecc.) |
| `price`                    | `double` | Prezzo                                   |
| `price_stop_loss`          | `double` | Prezzo dello Stop Loss                   |
| `price_take_profit`        | `double` | Prezzo del Take Profit                   |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Ticket della posizione                   |

**Campi di MqlTradeRequest:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Tipo di operazione di trading            |
| `magic`       | `uint64` | ID dell'Expert Advisor                   |
| `order`       | `uint64` | Ticket dell'ordine                       |
| `symbol`      | `string` | Simbolo di trading                       |
| `volume`      | `double` | Volume richiesto                         |
| `price`       | `double` | Prezzo                                   |

**Campi di MqlTradeResult:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Codice di ritorno interno                |
| `trade_return_code`            | `uint32` | Codice di ritorno dell'operazione        |
| `deal_ticket`                  | `uint64` | Ticket dell'operazione                   |
| `order_ticket`                 | `uint64` | Ticket dell'ordine                       |
| `deal_volume`                  | `double` | Volume dell'operazione                   |
| `deal_price`                   | `double` | Prezzo dell'operazione                   |
| `current_bid`                  | `double` | Prezzo Bid attuale                       |
| `current_ask`                  | `double` | Prezzo Ask attuale                       |
| `broker_comment_to_operation`  | `string` | Commento del broker                      |
| `terminal_dispatch_request_id` | `uint32` | ID di richiesta del terminale            |
| `return_code_external`         | `int32`  | Codice di ritorno esterno (del broker)   |

---


## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, vedi:
**[OnTradeTransaction - Come funziona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di streaming di `MT5Account` dispongono di una protezione integrata contro gli errori gRPC transitori, con riconnessione automatica tramite `execute_stream_with_reconnect`.
* **Generatore asincrono:** il metodo restituisce un generatore asincrono: usa `async for` per consumare i dati.
* **Il più dettagliato:** questo è lo stream di transazioni più completo: include tutti i dati di richiesta/risultato.
* **Senza parametri:** si sottoscrive automaticamente a TUTTE le transazioni di trading.
* **Basato sugli eventi:** gli aggiornamenti arrivano immediatamente quando si verificano le transazioni (non in modo periodico).
* **Ciclo di vita completo:** segue il piazzamento, la modifica, l'esecuzione e l'annullamento degli ordini.
* **Include gli errori:** riceve eventi sia per le transazioni riuscite sia per quelle fallite.
* **Dispendioso in termini di risorse:** è lo stream più dettagliato: usa `on_trade` se non ti serve questo livello di dettaglio.

---

## 🔗 Esempi di utilizzo

### 1) Monitor base delle transazioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[EVENTO TRANSAZIONE]")
            print(f"   Tipo: {tx.type}")
            print(f"   Simbolo: {tx.symbol}")
            print(f"   Ordine: #{tx.order_ticket}")
            print(f"   Operazione: #{tx.deal_ticket}")
            print(f"   Posizione: #{tx.position_ticket}")
            print(f"   Prezzo: {tx.price}")
            print(f"   Volume: {tx.volume}")
            print(f"   Stato dell'ordine: {tx.order_state}")

            # Mostra la richiesta se disponibile
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Richiesta:")
                print(f"     Simbolo: {req.symbol}")
                print(f"     Volume: {req.volume}")
                print(f"     Prezzo: {req.price}")

            # Mostra il risultato se disponibile
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Risultato:")
                print(f"     Codice di ritorno: {res.trade_return_code}")
                print(f"     Commento: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nArresto del monitor delle transazioni...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Registro di audit completo delle transazioni

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Marca temporale,Tipo,Simbolo,Ordine,Operazione,Posizione,Prezzo,Volume,Stato\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Scrivi nel registro di audit
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transazione registrata: "
                      f"Ordine #{tx.order_ticket}, Operazione #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nArresto del registro di audit...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Tracciamento del ciclo di vita degli ordini

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> elenco di stati

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Registra i cambiamenti di stato dell'ordine
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CICLO DI VITA] Ordine #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Stato: {state['state']}, "
                          f"Tipo: {state['type']}, "
                          f"Prezzo: {state['price']}")

    except KeyboardInterrupt:
        print("\nArresto del tracciamento del ciclo di vita...")
        print(f"\nOrdini tracciati: {len(order_states)}")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor delle transazioni fallite

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Controlla le transazioni fallite
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Non DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[TRANSAZIONE FALLITA #{failed_count}]")
                print(f"   Codice di ritorno: {res.trade_return_code}")
                print(f"   Commento: {res.broker_comment_to_operation}")
                print(f"   Simbolo: {tx.symbol}")
                print(f"   Ordine: #{tx.order_ticket}")
                print(f"   Volume richiesto: {tx.volume}")
                print(f"   Prezzo: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Richiesta originale:")
                    print(f"     Azione: {req.action}")
                    print(f"     Simbolo: {req.symbol}")
                    print(f"     Volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nArresto del monitor. Totale falliti: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Raccoglitore di statistiche sulle transazioni

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Controlla successo/fallimento
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Stampa le statistiche
        print("\n" + "=" * 70)
        print("REPORT DELLE STATISTICHE SULLE TRANSAZIONI")
        print("=" * 70)
        print(f"Totale transazioni:  {stats['total_transactions']:>6,}")
        print(f"Riuscite:            {stats['successful']:>6,}")
        print(f"Fallite:             {stats['failed']:>6,}")

        print("\nPer tipo:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Tipo {tx_type}: {count:>6,}")

        print("\nPer stato:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Stato {state}: {count:>6,}")

        print("\nPer simbolo:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Raccogli le statistiche per 5 minuti
asyncio.run(collect_transaction_stats(300))
```

### 6) Diario di trading in tempo reale

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Crea una voce del diario
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Aggiungi le informazioni sul risultato se disponibili
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Aggiungi il saldo dell'account
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Visualizza la voce
            print(f"\n{'=' * 70}")
            print(f"VOCE DEL DIARIO #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Ora:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Simbolo:    {entry['symbol']}")
            print(f"Tipo:       {entry['type']}")
            print(f"Ordine:     #{entry['order_ticket']}")
            print(f"Operazione: #{entry['deal_ticket']}")
            print(f"Posizione:  #{entry['position_ticket']}")
            print(f"Prezzo:     {entry['price']}")
            print(f"Volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Stato:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Saldo:      ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Salva il diario periodicamente
            if len(journal_entries) % 10 == 0:
                print(f"\n[SALVATO] {len(journal_entries)} voci nel diario")

    except KeyboardInterrupt:
        print(f"\n\nArresto del diario. Totale voci: {len(journal_entries)}")

        # Esporta il diario
        with open('trade_journal.txt', 'w') as f:
            f.write("DIARIO DI TRADING\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Voce #{i}\n")
                f.write(f"  Ora: {entry['timestamp']}\n")
                f.write(f"  Simbolo: {entry['symbol']}\n")
                f.write(f"  Ordine: #{entry['order_ticket']}\n")
                f.write(f"  Prezzo: {entry['price']}\n")
                f.write("\n")

        print(f"Diario esportato in trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Vedi anche

* [OnTrade](./on_trade.md) - Stream di eventi di trading più semplice (meno dettagliato)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Inviare ordini di trading
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Verificare un ordine prima dell'invio
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Ottenere gli ordini storici
