# Ottenere le posizioni storiche chiuse

> **Richiesta:** posizioni storiche chiuse entro un intervallo di tempo con supporto all'ordinamento e alla paginazione.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.positions_history(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `PositionsHistory` (definito in `mt5-term-api-account-helper.proto`)
* **Enum in questo metodo:** 2 enum con un totale di 13 costanti (1 di input, 1 di output)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Client di basso livello (generato):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni posizioni storiche chiuse filtrate per intervallo orario di apertura.
* **Perché ti serve.** Analizza le performance di trading, calcola statistiche sulle posizioni chiuse.
* **Quando usarlo.** Usalo per le posizioni chiuse. Usa `order_history()` per lo storico di ordini/operazioni.

---

## 🎯 Scopo

Usalo per recuperare posizioni storiche chiuse:

* Ottenere posizioni chiuse entro un intervallo di date
* Analizzare le performance delle posizioni
* Calcolare profitto/perdita per posizione
* Rivedere le operazioni chiuse
* Filtrare per orario di apertura
* Supporto alla paginazione per grandi insiemi di dati

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [positions_history - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Firma del metodo

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Messaggio di richiesta:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Messaggio di risposta:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Input

| Parametro       | Tipo                                        | Descrizione                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, obbligatorio) | Modalità di ordinamento delle posizioni |
| `open_from`     | `datetime` (opzionale)                      | Inizio del filtro per orario di apertura (UTC)       |
| `open_to`       | `datetime` (opzionale)                      | Fine del filtro per orario di apertura (UTC)         |
| `page`          | `int` (opzionale)                           | Numero di pagina per la paginazione (predefinito 0)  |
| `size`          | `int` (opzionale)                           | Elementi per pagina (predefinito 0 = tutti)          |
| `deadline`      | `datetime` (opzionale)                      | Scadenza per la chiamata gRPC (datetime UTC)         |
| `cancellation_event` | `asyncio.Event` (opzionale)            | Evento per annullare l'operazione                    |

**Utilizzo:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Ottieni le posizioni aperte negli ultimi 7 giorni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Output - `PositionsHistoryData`

| Campo               | Tipo                           | Tipo Python                  | Descrizione                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista dei record storici delle posizioni |
| `total_count`       | `int32`                        | `int`                        | Posizioni corrispondenti totali su tutte le pagine |
| `next_page_token`   | `string`                       | `str`                        | Cursor per la pagina successiva (vuoto se è l'ultima) |

**Ogni PositionHistoryInfo contiene:**

| Campo              | Tipo               | Descrizione                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indice nel set di risultati                          |
| `position_ticket`  | `uint64`           | ID del ticket della posizione                        |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Tipo di ordine (BUY, SELL, ecc.)     |
| `open_time`        | `Timestamp`        | Orario di apertura della posizione (orario del server) |
| `open_time_utc`    | `Timestamp`        | Orario di apertura della posizione (UTC)             |
| `close_time`       | `Timestamp`        | Orario di chiusura della posizione (orario del server) |
| `close_time_utc`   | `Timestamp`        | Orario di chiusura della posizione (UTC)             |
| `volume`           | `double`           | Volume della posizione in lots                      |
| `open_price`       | `double`           | Prezzo di apertura                                   |
| `close_price`      | `double`           | Prezzo di chiusura                                   |
| `stop_loss`        | `double`           | Livello di Stop Loss                                 |
| `take_profit`      | `double`           | Livello di Take Profit                               |
| `market_value`     | `double`           | Valore di mercato                                    |
| `commission`       | `double`           | Commissione addebitata                               |
| `fee`              | `double`           | Costi aggiuntivi                                     |
| `profit`           | `double`           | Profitto/perdita della posizione                     |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Commento                                             |
| `symbol`           | `string`           | Nome del simbolo                                     |
| `magic`            | `int64`            | Magic number (identificatore EA)                     |

---

## 🧱 Enum correlati (da proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definito in `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Ordina per orario di apertura ascendente |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Ordina per orario di apertura discendente |
| `AH_POSITION_TICKET_ASC` | 2 | Ordina per ID di ticket ascendente |
| `AH_POSITION_TICKET_DESC` | 3 | Ordina per ID di ticket discendente |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definito in `mt5-term-api-account-helper.proto`. Usato in `PositionHistoryInfo` per indicare il tipo di ordine.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Ordine Market Buy |
| `AH_ORDER_TYPE_SELL` | 1 | Ordine Market Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Ordine pendente Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Ordine pendente Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Ordine pendente Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Ordine pendente Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordine pendente Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordine pendente Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Chiusura tramite posizione opposta |

**Utilizzo:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtra le posizioni buy
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Posizione buy: {pos.position_ticket}")
```

---

## 🧩 Note e consigli

* **Filtra per orario di apertura:** `open_from` e `open_to` filtrano le posizioni in base a quando sono state aperte, non chiuse.
* **Paginazione:** usa `page` e `size` per grandi insiemi di dati. Imposta `size=0` per ottenere tutti i risultati.
* **Riconnessione automatica:** protezione integrata contro gli errori gRPC transitori.
* **Connessione necessaria:** chiama prima `connect_by_host_port()` o `connect_by_server_name()`.
* **Thread safety:** è sicuro chiamarlo in modo simultaneo da più task asyncio.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito. Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere le posizioni chiuse degli ultimi 30 giorni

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
        # Ultimi 30 giorni
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Posizioni chiuse: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calcolare il profitto totale dalle posizioni chiuse

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calcola il profitto totale dalle posizioni chiuse"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Ottieni tutte
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistiche delle posizioni chiuse:")
    print(f"  Posizioni totali: {len(data.history_positions)}")
    print(f"  Profitto lordo: ${total_profit:+.2f}")
    print(f"  Commissione: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Profitto netto: ${net_profit:+.2f}")

    return net_profit

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analizzare il win rate

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analizza le performance delle posizioni chiuse"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nAnalisi delle posizioni:")
    print(f"  Totale: {total}")
    print(f"  Vincenti: {wins} ({win_rate:.1f}%)")
    print(f"  Perdenti: {losses}")
    print(f"  Vincita media: ${avg_win:.2f}")
    print(f"  Perdita media: ${avg_loss:.2f}")
    print(f"  Fattore di profitto: {result['profit_factor']:.2f}")

    return result

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Ottenere le migliori e le peggiori posizioni

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Ottieni le posizioni con le migliori e le peggiori performance"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Ordina per profitto
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nLe {limit} posizioni migliori:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nLe {limit} posizioni peggiori:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Ottenere le posizioni per simbolo

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Ottieni le posizioni chiuse per un simbolo specifico"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nPosizioni chiuse di {symbol}: {len(symbol_positions)}")
    print(f"Profitto totale: ${total_profit:+.2f}")

    return symbol_positions

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Esportare in CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Esporta le posizioni chiuse in CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Simbolo', 'Ora di apertura', 'Ora di chiusura',
            'Volume', 'Prezzo di apertura', 'Prezzo di chiusura',
            'Profitto', 'Commissione', 'Swap', 'Totale'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Esportate {len(data.history_positions)} posizioni in {filename}")

# Utilizzo:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Pattern comuni

### Calcolare il profitto giornaliero

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calcola il profitto per giorno dalle posizioni chiuse"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Ottenere le posizioni con paginazione

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Ottieni tutte le posizioni usando la paginazione"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Vedi anche

* [order_history](./order_history.md) - Ottieni gli ordini e le operazioni storici
* [opened_orders](./opened_orders.md) - Ottieni le posizioni attualmente aperte
* [positions_total](./positions_total.md) - Ottieni il numero di posizioni aperte
