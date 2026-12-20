# Ottenere gli ordini pendenti e le posizioni aperte

> **Richiesta:** snapshot completo di tutti gli ordini e le posizioni attualmente aperti, con tutti i dettagli.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.opened_orders(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `OpenedOrders` (definito in `mt5-term-api-account-helper.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Client di basso livello (generato):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni dettagli completi di tutti gli ordini pendenti e delle posizioni aperte.
* **Perché ti serve.** Panoramica completa dello stato di trading attuale con tutti i dettagli di ordini/posizioni.
* **Quando usarlo.** Usa questo metodo per i dettagli completi. Usa `positions_total()` per i soli conteggi, `opened_orders_tickets()` per i soli ID dei ticket.

---

## 🎯 Scopo

Usalo per ottenere informazioni dettagliate sugli ordini e sulle posizioni attuali:

* Ottenere tutti gli ordini pendenti (Buy Limit, Sell Stop, ecc.)
* Ottenere tutte le posizioni aperte (Buy/Sell con P/L)
* Monitorare lo stato di trading attuale
* Implementare la logica di gestione delle posizioni
* Mostrare ordini/posizioni attuali nell'interfaccia utente
* Calcolare l'esposizione totale

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [opened_orders - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Firma del metodo

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Messaggio di richiesta:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Messaggio di risposta:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Input

| Parametro     | Tipo                              | Descrizione                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Modalità di ordinamento degli ordini (per orario o per ID di ticket) |
| `deadline`    | `datetime` (opzionale)            | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione                |

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Con modalità di ordinamento e deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Ordinamento predefinito (per orario di apertura, ascendente)
data = await account.opened_orders()
```

---

## ⬆️ Output - `OpenedOrdersData`

| Campo             | Tipo                        | Tipo Python               | Descrizione                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista degli ordini pendenti              |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista delle posizioni aperte             |

**Valore di ritorno:** il metodo restituisce un oggetto `OpenedOrdersData` con entrambe le liste accessibili come attributi.

### `OpenedOrderInfo` (elemento di `opened_orders`) — ordine pendente

| Campo                  | Tipo                          | Descrizione                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Indice a base zero nella lista dei risultati           |
| `ticket`               | `uint64`                      | Ticket dell'ordine (id univoco)                        |
| `price_current`        | `double`                      | Prezzo di mercato attuale                              |
| `price_open`           | `double`                      | Prezzo richiesto/di apertura dell'ordine               |
| `stop_limit`           | `double`                      | Prezzo di attivazione dello stop-limit                 |
| `stop_loss`            | `double`                      | Prezzo di Stop Loss                                    |
| `take_profit`          | `double`                      | Prezzo di Take Profit                                  |
| `volume_current`       | `double`                      | Volume residuo (non eseguito) in lots                 |
| `volume_initial`       | `double`                      | Volume iniziale in lots                               |
| `magic_number`         | `int64`                       | Magic number dell'Expert Advisor                       |
| `reason`               | `int32`                       | Codice del motivo di creazione dell'ordine             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Tipo di ordine (buy/sell/limit/stop/…)                 |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Stato dell'ordine (piazzato/eseguito/…)                |
| `time_expiration`      | `Timestamp`                   | Orario di scadenza (orario del server)                 |
| `time_setup`           | `Timestamp`                   | Orario di piazzamento (orario del server)              |
| `time_done`            | `Timestamp`                   | Orario di esecuzione/cancellazione (orario del server) |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Politica di esecuzione                                 |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Politica di scadenza                                   |
| `position_id`          | `int64`                       | ID della posizione a cui appartiene questo ordine      |
| `position_by_id`       | `int64`                       | ID della posizione opposta (per close-by)              |
| `symbol`               | `string`                      | Simbolo di trading                                     |
| `external_id`          | `string`                      | ID esterno lato broker                                 |
| `comment`              | `string`                      | Commento dell'ordine                                   |
| `account_login`        | `int64`                       | Login del conto (proprietario)                         |
| `time_expiration_utc`  | `Timestamp`                   | Orario di scadenza (UTC)                               |
| `time_setup_utc`       | `Timestamp`                   | Orario di piazzamento (UTC)                            |
| `time_done_utc`        | `Timestamp`                   | Orario di esecuzione/cancellazione (UTC)               |

### `PositionInfo` (elemento di `position_infos`) — posizione aperta

| Campo                   | Tipo                        | Descrizione                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Indice a base zero nella lista dei risultati |
| `ticket`                | `uint64`                    | Ticket della posizione (id univoco)         |
| `open_time`             | `Timestamp`                 | Orario di apertura della posizione (orario del server) |
| `volume`                | `double`                    | Volume della posizione in lots             |
| `price_open`            | `double`                    | Prezzo di apertura                          |
| `stop_loss`             | `double`                    | Prezzo di Stop Loss                         |
| `take_profit`           | `double`                    | Prezzo di Take Profit                       |
| `price_current`         | `double`                    | Prezzo di mercato attuale                   |
| `swap`                  | `double`                    | Swap accumulato                             |
| `profit`                | `double`                    | Profitto/perdita flottante attuale          |
| `last_update_time`      | `Timestamp`                 | Orario dell'ultimo aggiornamento (orario del server) |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Tipo di posizione (buy/sell)                |
| `magic_number`          | `int64`                     | Magic number dell'Expert Advisor            |
| `identifier`            | `int64`                     | Identificatore della posizione              |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Motivo per cui la posizione è stata aperta  |
| `symbol`                | `string`                    | Simbolo di trading                          |
| `comment`               | `string`                    | Commento della posizione                    |
| `external_id`           | `string`                    | ID esterno lato broker                      |
| `position_commission`   | `double`                    | Commissione per la posizione                |
| `account_login`         | `int64`                     | Login del conto (proprietario)              |
| `open_time_utc`         | `Timestamp`                 | Orario di apertura della posizione (UTC)    |
| `last_update_time_utc`  | `Timestamp`                 | Orario dell'ultimo aggiornamento (UTC)      |

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python puoi usare l'enum dal modulo `account_helper_pb2`. Questo metodo usa **7 enum** con un totale di **40 costanti**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Ordina per orario di apertura (prima i più vecchi) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Ordina per orario di apertura (prima i più recenti) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ordina per ID di ticket (ascendente) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ordina per ID di ticket (discendente) |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (per il campo `OpenedOrderInfo.type`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordine Market Buy (posizione long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordine Market Sell (posizione short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordine pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordine pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordine pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordine pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordine Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordine Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordine per chiudere tramite una posizione opposta |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di ordine
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Ordine Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (per il campo `OpenedOrderInfo.state`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordine controllato, ma non ancora accettato dal broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordine accettato |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordine annullato dal client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordine eseguito parzialmente |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordine eseguito completamente |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordine rifiutato |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordine scaduto |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | L'ordine è in fase di registrazione (inserimento nel sistema di trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | L'ordine è in fase di modifica (cambio dei parametri) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | L'ordine è in fase di eliminazione (rimozione dal sistema di trading) |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla lo stato dell'ordine
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"L'ordine {order.ticket} è attivo")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (per il campo `OpenedOrderInfo.type_filling`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - esegui completamente o annulla |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - esegui il volume disponibile |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Modalità di esecuzione Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - inserisci l'ordine nel book |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di esecuzione
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"L'ordine {order.ticket} usa Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (per il campo `OpenedOrderInfo.type_time`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (fino alla fine della giornata) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (fino alla fine del giorno specificato) |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di durata
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"L'ordine {order.ticket} è GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (per il campo `PositionInfo.type`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Posizione Buy (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Posizione Sell (short) |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di posizione
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Posizione long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (per il campo `PositionInfo.reason`)

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Posizione aperta manualmente dal client |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Posizione aperta tramite applicazione mobile |
| `BMT5_POSITION_REASON_WEB` | 2 | Posizione aperta tramite piattaforma web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Posizione aperta da un Expert Advisor |
| `ORDER_REASON_SL` | 4 | Posizione chiusa da Stop Loss |
| `ORDER_REASON_TP` | 5 | Posizione chiusa da Take Profit |
| `ORDER_REASON_SO` | 6 | Posizione chiusa da Stop Out |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il motivo di apertura della posizione
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"La posizione {pos.ticket} è stata aperta da un EA")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Due liste separate:** ordini e posizioni vengono restituiti in liste separate - controlla entrambe.
* **Connessione necessaria:** devi chiamare `connect_by_host_port()` o `connect_by_server_name()` prima di usare questo metodo.
* **Dettagli completi:** questo metodo restituisce informazioni complete su ordini/posizioni - usa `opened_orders_tickets()` per un payload più leggero.
* **Thread safety:** tutti i metodi async possono essere chiamati in modo sicuro e simultaneo da più task asyncio.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito. Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere tutti gli ordini e le posizioni aperti

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Ordini pendenti: {len(data.opened_orders)}")
        print(f"Posizioni aperte: {len(data.position_infos)}")

        # Mostra le posizioni
        for pos in data.position_infos:
            print(f"Posizione #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Mostra gli ordini
        for order in data.opened_orders:
            print(f"Ordine #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Contare separatamente ordini e posizioni

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Ottieni un riepilogo di ordini e posizioni aperti"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ordini pendenti: {summary['orders_count']}")
    print(f"[OK] Posizioni aperte: {summary['positions_count']}")
    print(f"[OK] Totale: {summary['total_count']}")

    return summary

# Utilizzo:
summary = await get_opened_summary(account)
```

### 3) Calcolare il P/L flottante totale

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calcola il profitto/perdita flottante totale di tutte le posizioni"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"P/L flottante totale: ${total_profit:+.2f}")
    return total_profit

# Utilizzo:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Conto in perdita: ${profit:.2f}")
```

### 4) Trovare posizioni per simbolo

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Ottieni tutte le posizioni aperte per un simbolo specifico"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Trovate {len(positions)} posizione/i per {symbol}")
    return positions

# Utilizzo:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Mostrare le posizioni con i dettagli

```python
async def display_positions(account: MT5Account):
    """Mostra tutte le posizioni con output formattato"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Nessuna posizione aperta")
        return

    print(f"\n{'='*80}")
    print(f"POSIZIONI APERTE ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Utilizzo:
await display_positions(account)
```

### 6) Monitorare nuovi ordini/posizioni

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitora i cambiamenti negli ordini/posizioni"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Raccogli tutti i ticket attuali
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Rileva i nuovi elementi
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Nuovo {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Chiuso {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilizzo:
# await monitor_opened(account, interval=5.0)
```

### 7) Ottenere le posizioni ordinate per profitto

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Ottieni le posizioni con le performance peggiori"""
    data = await account.opened_orders()

    # Ordina per profitto (prima le peggiori)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nLe {limit} posizioni peggiori:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Utilizzo:
worst = await get_worst_positions(account, limit=5)
```

### 8) Verificare se un simbolo ha una posizione aperta

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Controlla se un simbolo ha una posizione aperta"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Posizione trovata per {symbol}")
    else:
        print(f"[INFO] Nessuna posizione per {symbol}")

    return has_pos

# Utilizzo:
if not await has_position_for_symbol(account, "EURUSD"):
    print("È possibile aprire una nuova posizione EURUSD")
```

---

## Pattern comuni

### Ricerca rapida di una posizione

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Trova una posizione specifica tramite ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Calcolare l'esposizione per simbolo

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calcola il volume totale per simbolo"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Vedi anche

* [positions_total](./positions_total.md) - Ottieni solo il conteggio (più veloce)
* [opened_orders_tickets](./opened_orders_tickets.md) - Ottieni solo gli ID dei ticket
* [positions_history](./positions_history.md) - Ottieni le posizioni storiche chiuse
* [order_history](./order_history.md) - Ottieni gli ordini storici
