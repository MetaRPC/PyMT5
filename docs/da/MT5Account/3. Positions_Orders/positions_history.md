# Hent historiske lukkede positioner

> **Anmodning:** historiske lukkede positioner inden for et tidsinterval med understøttelse af sortering og paginering.

**API-oplysninger:**

* **Lav-niveau-API:** `MT5Account.positions_history(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `PositionsHistory` (defineret i `mt5-term-api-account-helper.proto`)
* **Enums i denne metode:** 2 enums med 13 konstanter i alt (1 input, 1 output)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Lav-niveau-klient (genereret):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent historiske lukkede positioner filtreret efter åbningstidsinterval.
* **Hvorfor du har brug for det.** Analyser handelsresultater, beregn statistik på lukkede positioner.
* **Hvornår det skal bruges.** Brug dette til lukkede positioner. Brug `order_history()` til ordre-/handelshistorik.

---

## 🎯 Formål

Brug det til at hente historiske lukkede positioner:

* Hent lukkede positioner inden for et datointerval
* Analyser positioners resultater
* Beregn profit/tab pr. position
* Gennemgå lukkede handler
* Filtrer efter åbningstidspunkt
* Understøttelse af paginering til store datasæt

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metodesignatur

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

**Anmodningsbesked:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Svarbesked:**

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

| Parameter       | Type                                        | Beskrivelse                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, påkrævet) | Sorteringstilstand for positioner       |
| `open_from`     | `datetime` (valgfri)                        | Start på åbningstidsfilter (UTC)                     |
| `open_to`       | `datetime` (valgfri)                        | Slut på åbningstidsfilter (UTC)                      |
| `page`          | `int` (valgfri)                             | Sidenummer til paginering (standard 0)               |
| `size`          | `int` (valgfri)                             | Elementer pr. side (standard 0 = alle)               |
| `deadline`      | `datetime` (valgfri)                        | Deadline for gRPC-kaldet (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri)              | Event til at annullere operationen                   |

**Brug:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent positioner åbnet i de seneste 7 dage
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

| Felt                | Type                           | Python-type                  | Beskrivelse                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Liste af historiske positionsposter      |
| `total_count`       | `int32`                        | `int`                        | Samlet antal matchende positioner på tværs af alle sider |
| `next_page_token`   | `string`                       | `str`                        | Markør til næste side (tom hvis sidste)  |

**Hver PositionHistoryInfo indeholder:**

| Felt               | Type               | Beskrivelse                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Indeks i resultatsættet                              |
| `position_ticket`  | `uint64`           | Positionens ticket-ID                                |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Ordretype (BUY, SELL osv.)           |
| `open_time`        | `Timestamp`        | Positionens åbningstidspunkt (servertid)             |
| `open_time_utc`    | `Timestamp`        | Positionens åbningstidspunkt (UTC)                   |
| `close_time`       | `Timestamp`        | Positionens lukketidspunkt (servertid)               |
| `close_time_utc`   | `Timestamp`        | Positionens lukketidspunkt (UTC)                     |
| `volume`           | `double`           | Positionsvolumen i lots                              |
| `open_price`       | `double`           | Åbningspris                                          |
| `close_price`      | `double`           | Lukkepris                                            |
| `stop_loss`        | `double`           | Stop loss-niveau                                     |
| `take_profit`      | `double`           | Take profit-niveau                                   |
| `market_value`     | `double`           | Markedsværdi                                         |
| `commission`       | `double`           | Opkrævet kommission                                  |
| `fee`              | `double`           | Yderligere gebyrer                                   |
| `profit`           | `double`           | Positionens profit/tab                               |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Kommentar                                            |
| `symbol`           | `string`           | Symbolnavn                                           |
| `magic`            | `int64`            | Magic number (EA-identifikator)                      |

---

## 🧱 Relaterede enums (fra proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sorter efter åbningstid stigende |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sorter efter åbningstid faldende |
| `AH_POSITION_TICKET_ASC` | 2 | Sorter efter ticket-ID stigende |
| `AH_POSITION_TICKET_DESC` | 3 | Sorter efter ticket-ID faldende |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Defineret i `mt5-term-api-account-helper.proto`. Bruges i `PositionHistoryInfo` til at angive ordretype.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Market Buy-ordre |
| `AH_ORDER_TYPE_SELL` | 1 | Market Sell-ordre |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit afventende ordre |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit afventende ordre |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop afventende ordre |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop afventende ordre |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit afventende ordre |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit afventende ordre |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Luk med modsat position |

**Brug:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer buy-positioner
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy-position: {pos.position_ticket}")
```

---

## 🧩 Noter og tips

* **Filtrer efter åbningstid:** `open_from` og `open_to` filtrerer positioner efter, hvornår de blev åbnet, ikke lukket.
* **Paginering:** Brug `page` og `size` til store datasæt. Sæt `size=0` for at hente alle resultater.
* **Automatisk genopkobling:** Indbygget beskyttelse mod forbigående gRPC-fejl.
* **Forbindelse påkrævet:** Kald `connect_by_host_port()` eller `connect_by_server_name()` først.
* **Trådsikkerhed:** Sikker at kalde samtidigt fra flere asyncio-opgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives. For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.

---

## 🔗 Brugseksempler

### 1) Hent lukkede positioner for de seneste 30 dage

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
        # Seneste 30 dage
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Lukkede positioner: {len(data.history_positions)}")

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

### 2) Beregn samlet profit fra lukkede positioner

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beregn samlet profit fra lukkede positioner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Hent alle
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistik for lukkede positioner:")
    print(f"  Positioner i alt: {len(data.history_positions)}")
    print(f"  Bruttoprofit: ${total_profit:+.2f}")
    print(f"  Kommission: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettoprofit: ${net_profit:+.2f}")

    return net_profit

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analyser win rate

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser resultater for lukkede positioner"""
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

    print(f"\nPositionsanalyse:")
    print(f"  I alt: {total}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tab: {losses}")
    print(f"  Gns. gevinst: ${avg_win:.2f}")
    print(f"  Gns. tab: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Hent de bedste og dårligste positioner

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Hent de bedst og dårligst præsterende positioner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sorter efter profit
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nDe {limit} bedste positioner:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nDe {limit} dårligste positioner:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Hent positioner efter symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Hent lukkede positioner for et bestemt symbol"""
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

    print(f"\n{symbol} lukkede positioner: {len(symbol_positions)}")
    print(f"Samlet profit: ${total_profit:+.2f}")

    return symbol_positions

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Eksporter til CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Eksporter lukkede positioner til CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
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

    print(f"[OK] Eksporterede {len(data.history_positions)} positioner til {filename}")

# Brug:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Almindelige mønstre

### Beregn daglig profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beregn profit pr. dag fra lukkede positioner"""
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

### Hent positioner med paginering

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hent alle positioner ved hjælp af paginering"""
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

## 📚 Se også

* [order_history](./order_history.md) - Hent historiske ordrer og handler
* [opened_orders](./opened_orders.md) - Hent aktuelt åbne positioner
* [positions_total](./positions_total.md) - Hent antal åbne positioner
