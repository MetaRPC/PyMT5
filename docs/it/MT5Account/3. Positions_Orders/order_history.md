# Ottenere gli ordini storici

> **Richiesta:** dati storici degli ordini entro un intervallo di tempo specificato, con supporto alla paginazione.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.order_history(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `OrderHistory` (definito in `mt5-term-api-account-helper.proto`)
* **Enum in questo metodo:** 8 enum con un totale di 66 costanti (1 di input, 7 di output)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Client di basso livello (generato):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni ordini e operazioni storici entro un intervallo di tempo con ordinamento e paginazione.
* **Perché ti serve.** Analizza lo storico di trading, calcola statistiche, verifica gli ordini.
* **Quando usarlo.** Usalo per lo storico degli ordini. Usa `positions_history()` per le posizioni chiuse.

---

## 🎯 Scopo

Usalo per recuperare dati storici di trading:

* Ottenere ordini e operazioni passati entro un intervallo di date
* Analizzare le performance di trading
* Calcolare statistiche di profitto/perdita
* Verificare l'attività di trading
* Esportare lo storico di trading
* Supporto alla paginazione per grandi insiemi di dati

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [order_history - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Firma del metodo

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Messaggio di richiesta:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Messaggio di risposta:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Input

| Parametro       | Tipo                                 | Descrizione                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (obbligatorio)            | Orario di inizio della query dello storico (orario del server) |
| `to_dt`         | `datetime` (obbligatorio)            | Orario di fine della query dello storico (orario del server) |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Modalità di ordinamento (per orario o per ID di ticket) |
| `page_number`   | `int` (opzionale)                    | Numero di pagina per la paginazione (predefinito 0)  |
| `items_per_page`| `int` (opzionale)                    | Elementi per pagina (predefinito 0 = tutti)          |
| `deadline`      | `datetime` (opzionale)               | Scadenza per la chiamata gRPC (datetime UTC)         |
| `cancellation_event` | `asyncio.Event` (opzionale)     | Evento per annullare l'operazione                    |

**Utilizzo:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni lo storico degli ultimi 7 giorni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Output - `OrdersHistoryData`

| Campo           | Tipo                    | Tipo Python           | Descrizione                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Numero totale di record (tutte le pagine) |
| `pageNumber`    | `int32`                 | `int`                 | Numero della pagina attuale              |
| `itemsPerPage`  | `int32`                 | `int`                 | Elementi per pagina                      |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Lista dei record storici di ordini/operazioni |
| `next_page_token` | `string`              | `str`                 | Cursor per la pagina successiva (vuoto se è l'ultima) |

**Ogni HistoryData contiene:**

| Campo           | Tipo               | Descrizione                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Indice nel set di risultati                          |
| `history_order` | `OrderHistoryData` | Dettagli dell'ordine (se applicabile)                |
| `history_deal`  | `DealHistoryData`  | Dettagli dell'operazione (se applicabile)            |

**Campi di OrderHistoryData:**

- `ticket` (uint64) - Numero di ticket dell'ordine
- `setup_time` (Timestamp) - Orario di creazione dell'ordine
- `done_time` (Timestamp) - Orario di esecuzione dell'ordine
- `state` (BMT5_ENUM_ORDER_STATE) - Stato dell'ordine
- `price_current` (double) - Prezzo attuale
- `price_open` (double) - Prezzo di apertura dell'ordine
- `stop_limit` (double) - Prezzo stop limit
- `stop_loss` (double) - Livello di Stop Loss
- `take_profit` (double) - Livello di Take Profit
- `volume_current` (double) - Volume attuale
- `volume_initial` (double) - Volume iniziale
- `magic_number` (int64) - ID dell'Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Tipo di ordine
- `time_expiration` (Timestamp) - Orario di scadenza dell'ordine
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Tipo di esecuzione
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Durata dell'ordine
- `position_id` (uint64) - Ticket della posizione
- `symbol` (string) - Nome del simbolo
- `external_id` (string) - ID esterno
- `comment` (string) - Commento dell'ordine
- `account_login` (int64) - Login del conto
- `setup_time_utc` (Timestamp) - Orario di creazione dell'ordine (UTC)
- `done_time_utc` (Timestamp) - Orario di esecuzione dell'ordine (UTC)
- `time_expiration_utc` (Timestamp) - Orario di scadenza dell'ordine (UTC)

**Campi di DealHistoryData:**

- `ticket` (uint64) - Numero di ticket dell'operazione
- `profit` (double) - Profitto dell'operazione
- `commission` (double) - Commissione
- `fee` (double) - Costo aggiuntivo
- `price` (double) - Prezzo dell'operazione
- `stop_loss` (double) - Livello di Stop Loss al momento dell'operazione
- `take_profit` (double) - Livello di Take Profit al momento dell'operazione
- `swap` (double) - Swap
- `volume` (double) - Volume dell'operazione
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Tipo di entrata
- `time` (Timestamp) - Orario dell'operazione
- `type` (BMT5_ENUM_DEAL_TYPE) - Tipo di operazione
- `reason` (BMT5_ENUM_DEAL_REASON) - Motivo dell'operazione
- `position_id` (uint64) - ID della posizione
- `comment` (string) - Commento dell'operazione
- `symbol` (string) - Nome del simbolo
- `external_id` (string) - ID esterno
- `account_login` (int64) - Login del conto
- `time_utc` (Timestamp) - Orario dell'operazione (UTC)
- `order` (uint64) - Ticket dell'ordine che ha generato l'operazione
- `magic` (int64) - Magic number dell'Expert Advisor

---

## 🧱 Enum correlati (da proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definito in `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Ordina per orario di apertura ascendente |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Ordina per orario di apertura discendente |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Ordina per orario di chiusura ascendente |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Ordina per orario di chiusura discendente |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Ordina per ID di ticket ascendente |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Ordina per ID di ticket discendente |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definito in `mt5-term-api-account-helper.proto`. Usato in `OrderHistoryData` per indicare lo stato dell'ordine.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordine controllato, ma non ancora accettato dal broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordine accettato |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordine annullato dal client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordine eseguito parzialmente |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordine eseguito completamente |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordine rifiutato |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordine scaduto |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | L'ordine è in fase di registrazione (inserimento nel sistema di trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | L'ordine è in fase di modifica (cambio dei suoi parametri) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | L'ordine è in fase di eliminazione (rimozione dal sistema di trading) |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla lo stato dell'ordine nello storico
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"L'ordine {item.history_order.ticket} è stato eseguito")
```

### `BMT5_ENUM_ORDER_TYPE`

Definito in `mt5-term-api-account-helper.proto`. Usato in `OrderHistoryData` per indicare il tipo di ordine.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordine Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordine Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordine pendente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordine pendente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordine pendente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordine pendente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordine pendente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordine pendente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Chiusura tramite posizione opposta |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra gli ordini buy
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Ordine buy: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definito in `mt5-term-api-account-helper.proto`. Usato in `OrderHistoryData` per indicare il tipo di esecuzione dell'ordine.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di esecuzione
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordine FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definito in `mt5-term-api-account-helper.proto`. Usato in `OrderHistoryData` per indicare la durata dell'ordine.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di durata
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordine GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definito in `mt5-term-api-account-helper.proto`. Usato in `DealHistoryData` per indicare il tipo di entrata dell'operazione.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entrata (apertura) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Uscita (chiusura) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Inversione |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Chiusura tramite posizione opposta |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il tipo di entrata dell'operazione
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Operazione di apertura: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definito in `mt5-term-api-account-helper.proto`. Usato in `DealHistoryData` per indicare il tipo di operazione.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Saldo |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credito |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Addebito aggiuntivo |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Correzione |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Commissione aggiuntiva |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Commissione giornaliera |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Commissione mensile |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Commissione giornaliera dell'agente |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Commissione mensile dell'agente |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Tasso di interesse |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Operazione buy annullata |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Operazione sell annullata |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividendo |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividendo con credito d'imposta |
| `BMT5_DEAL_TAX` | 17 | Imposta |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra le operazioni buy/sell
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Operazione buy: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Operazione di saldo: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definito in `mt5-term-api-account-helper.proto`. Usato in `DealHistoryData` per indicare il motivo dell'operazione.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Operazione effettuata manualmente |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Operazione effettuata da dispositivo mobile |
| `BMT5_DEAL_REASON_WEB` | 2 | Operazione effettuata da web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Operazione effettuata da un Expert Advisor |
| `BMT5_DEAL_REASON_SL` | 4 | Operazione effettuata a causa di uno Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Operazione effettuata a causa di un Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Operazione effettuata a causa di uno Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Operazione dovuta a rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Operazione dovuta al margine di variazione |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Operazione dovuta a uno split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Operazione dovuta a un'azione societaria |

**Utilizzo:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Controlla il motivo dell'operazione
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Operazione Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Operazione EA: {item.history_deal.ticket}")
```

---

## 🧩 Note e consigli

* **Orario del server:** i parametri `from_dt` e `to_dt` usano l'orario del server, non UTC.
* **Paginazione:** usa `page_number` e `items_per_page` per grandi insiemi di dati. Imposta `items_per_page=0` per ottenere tutti i risultati.
* **Conteggio totale:** il campo `arrayTotal` mostra il numero totale di record di tutte le pagine.
* **Riconnessione automatica:** protezione integrata contro gli errori gRPC transitori.
* **Connessione necessaria:** chiama prima `connect_by_host_port()` o `connect_by_server_name()`.
* **Thread safety:** è sicuro chiamarlo in modo simultaneo da più task asyncio.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito. 
  Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.
  
---

## 🔗 Esempi di utilizzo

### 1) Ottenere lo storico degli ultimi 7 giorni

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
        # Ultimi 7 giorni
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Record totali: {data.arrayTotal}")
        print(f"Restituiti: {len(data.history_data)} record")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Operazione #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ottenere lo storico con paginazione

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Ottieni tutti i record dello storico usando la paginazione"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Pagina {page + 1}: {len(data.history_data)} record")

        all_records.extend(data.history_data)

        # Controlla se abbiamo ottenuto tutti i record
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Record totali recuperati: {len(all_records)}")
    return all_records

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Calcolare il profitto totale di un periodo

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calcola il profitto totale per il periodo di tempo"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Ottieni tutti
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Profitto totale ({from_dt.date()} a {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Utilizzo:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Ottenere lo storico di trading di oggi

```python
async def get_today_history(account: MT5Account):
    """Ottieni tutte le operazioni di oggi"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nAttività di trading di oggi:")
    print(f"Record totali: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Utilizzo:
await get_today_history(account)
```

### 5) Esportare lo storico in CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Esporta lo storico degli ordini in un file CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Ora', 'Simbolo', 'Tipo', 'Volume',
            'Prezzo', 'Profitto', 'Commissione', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Esportati {data.arrayTotal} record in {filename}")

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Ottenere operazioni vincenti e perdenti

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizza le operazioni vincenti e perdenti"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nStatistiche di trading:")
    print(f"  Operazioni totali: {total_trades}")
    print(f"  Vincenti: {wins} ({win_rate:.1f}%)")
    print(f"  Perdenti: {losses}")
    print(f"  Profitto delle vincenti: ${total_win_profit:.2f}")
    print(f"  Perdita delle perdenti: ${total_loss_profit:.2f}")
    print(f"  Profitto netto: ${result['net_profit']:+.2f}")

    return result

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Pattern comuni

### Ottenere lo storico di un simbolo specifico

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtra lo storico per simbolo"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Calcolare il profitto giornaliero

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calcola il profitto per giorno"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Vedi anche

* [positions_history](./positions_history.md) - Ottieni le posizioni storiche chiuse
* [opened_orders](./opened_orders.md) - Ottieni gli ordini attualmente aperti
* [positions_total](./positions_total.md) - Ottieni il numero di posizioni aperte
