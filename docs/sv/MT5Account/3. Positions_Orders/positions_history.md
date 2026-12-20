# Hämta historiska stängda positioner

> **Begäran:** historiska stängda positioner inom ett tidsintervall med stöd för sortering och paginering.

**API-information:**

* **Lågnivå-API:** `MT5Account.positions_history(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `PositionsHistory` (definierad i `mt5-term-api-account-helper.proto`)
* **Enums i den här metoden:** 2 enums med totalt 13 konstanter (1 indata, 1 utdata)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta historiska stängda positioner filtrerade efter öppningstidsintervall.
* **Varför du behöver det.** Analysera trading-prestanda, beräkna statistik för stängda positioner.
* **När du ska använda det.** Använd detta för stängda positioner. Använd `order_history()` för order-/affärshistorik.

---

## 🎯 Syfte

Använd det för att hämta historiska stängda positioner:

* Hämta stängda positioner inom ett datumintervall
* Analysera positioners prestanda
* Beräkna vinst/förlust per position
* Granska stängda affärer
* Filtrera efter öppningstid
* Stöd för paginering av stora datamängder

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [positions_history - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metodsignatur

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

**Begäranmeddelande:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter       | Typ                                         | Beskrivning                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, obligatorisk) | Sorteringsläge för positioner           |
| `open_from`     | `datetime` (valfri)                         | Start för öppningstidsfiltret (UTC)                  |
| `open_to`       | `datetime` (valfri)                         | Slut för öppningstidsfiltret (UTC)                   |
| `page`          | `int` (valfri)                              | Sidnummer för paginering (standard 0)                |
| `size`          | `int` (valfri)                              | Element per sida (standard 0 = alla)                 |
| `deadline`      | `datetime` (valfri)                         | Tidsgräns för gRPC-anropet (UTC-datetime)            |
| `cancellation_event` | `asyncio.Event` (valfri)               | Händelse för att avbryta operationen                 |

**Användning:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta positioner som öppnats de senaste 7 dagarna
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

## ⬆️ Utdata - `PositionsHistoryData`

| Fält                | Typ                            | Python-typ                   | Beskrivning                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lista med historiska positionsposter     |
| `total_count`       | `int32`                        | `int`                        | Totalt antal matchande positioner över alla sidor |
| `next_page_token`   | `string`                       | `str`                        | Cursor för nästa sida (tom om sista)     |

**Varje PositionHistoryInfo innehåller:**

| Fält               | Typ                | Beskrivning                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index i resultatuppsättningen                        |
| `position_ticket`  | `uint64`           | Positionens ticket-ID                                |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Ordertyp (BUY, SELL, etc.)           |
| `open_time`        | `Timestamp`        | Positionens öppningstid (servertid)                  |
| `open_time_utc`    | `Timestamp`        | Positionens öppningstid (UTC)                        |
| `close_time`       | `Timestamp`        | Positionens stängningstid (servertid)                |
| `close_time_utc`   | `Timestamp`        | Positionens stängningstid (UTC)                      |
| `volume`           | `double`           | Positionens volym i lots                             |
| `open_price`       | `double`           | Öppningspris                                         |
| `close_price`      | `double`           | Stängningspris                                       |
| `stop_loss`        | `double`           | Stop Loss-nivå                                       |
| `take_profit`      | `double`           | Take Profit-nivå                                     |
| `market_value`     | `double`           | Marknadsvärde                                        |
| `commission`       | `double`           | Debiterad kommission                                 |
| `fee`              | `double`           | Ytterligare avgifter                                 |
| `profit`           | `double`           | Positionens vinst/förlust                            |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Kommentar                                            |
| `symbol`           | `string`           | Symbolnamn                                           |
| `magic`            | `int64`            | Magic number (EA-identifierare)                      |

---

## 🧱 Relaterade enums (från proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definierad i `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sortera efter öppningstid stigande |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sortera efter öppningstid fallande |
| `AH_POSITION_TICKET_ASC` | 2 | Sortera efter ticket-ID stigande |
| `AH_POSITION_TICKET_DESC` | 3 | Sortera efter ticket-ID fallande |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definierad i `mt5-term-api-account-helper.proto`. Används i `PositionHistoryInfo` för att ange ordertyp.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Market Buy-order |
| `AH_ORDER_TYPE_SELL` | 1 | Market Sell-order |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Väntande Buy Limit-order |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Väntande Sell Limit-order |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Väntande Buy Stop-order |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Väntande Sell Stop-order |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Väntande Buy Stop Limit-order |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Väntande Sell Stop Limit-order |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Stängning med motsatt position |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrera köppositioner
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Köpposition: {pos.position_ticket}")
```

---

## 🧩 Anteckningar och tips

* **Filtrera efter öppningstid:** `open_from` och `open_to` filtrerar positioner efter när de öppnades, inte stängdes.
* **Paginering:** Använd `page` och `size` för stora datamängder. Sätt `size=0` för att hämta alla resultat.
* **Automatisk återanslutning:** Inbyggt skydd mot tillfälliga gRPC-fel.
* **Anslutning krävs:** Anropa `connect_by_host_port()` eller `connect_by_server_name()` först.
* **Trådsäkerhet:** Säker att anropa samtidigt från flera asyncio-tasks.
* **UUID-hantering:** Terminalinstansens UUID genereras automatiskt av servern om det inte anges. För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Hämta stängda positioner för de senaste 30 dagarna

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
        # Senaste 30 dagarna
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Stängda positioner: {len(data.history_positions)}")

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

### 2) Beräkna total vinst från stängda positioner

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Beräkna total vinst från stängda positioner"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Hämta alla
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistik för stängda positioner:")
    print(f"  Totalt antal positioner: {len(data.history_positions)}")
    print(f"  Bruttovinst: ${total_profit:+.2f}")
    print(f"  Kommission: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettovinst: ${net_profit:+.2f}")

    return net_profit

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analysera träffsäkerhet

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysera stängda positioners prestanda"""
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

    print(f"\nPositionsanalys:")
    print(f"  Totalt: {total}")
    print(f"  Vinster: {wins} ({win_rate:.1f}%)")
    print(f"  Förluster: {losses}")
    print(f"  Genomsnittlig vinst: ${avg_win:.2f}")
    print(f"  Genomsnittlig förlust: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Hämta bästa och sämsta positioner

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Hämta positionerna med bäst och sämst prestanda"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sortera efter vinst
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nDe {limit} bästa positionerna:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nDe {limit} sämsta positionerna:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Hämta positioner efter symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Hämta stängda positioner för en specifik symbol"""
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

    print(f"\nStängda positioner för {symbol}: {len(symbol_positions)}")
    print(f"Total vinst: ${total_profit:+.2f}")

    return symbol_positions

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Exportera till CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exportera stängda positioner till CSV"""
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

    print(f"[OK] Exporterade {len(data.history_positions)} positioner till {filename}")

# Användning:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Vanliga mönster

### Beräkna daglig vinst

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Beräkna vinst per dag från stängda positioner"""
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

### Hämta positioner med paginering

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Hämta alla positioner med paginering"""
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

## 📚 Se även

* [order_history](./order_history.md) - Hämta historiska order och affärer
* [opened_orders](./opened_orders.md) - Hämta för närvarande öppna positioner
* [positions_total](./positions_total.md) - Hämta antal öppna positioner
