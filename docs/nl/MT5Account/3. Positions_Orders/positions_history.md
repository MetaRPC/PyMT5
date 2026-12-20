# Historische gesloten posities ophalen

> **Verzoek:** historische gesloten posities binnen een tijdsbereik, met ondersteuning voor sortering en paginering.

**API-informatie:**

* **Low-level API:** `MT5Account.positions_history(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `PositionsHistory` (gedefinieerd in `mt5-term-api-account-helper.proto`)
* **Enums in deze methode:** 2 enums met in totaal 13 constanten (1 invoer, 1 uitvoer)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Vraag historische gesloten posities op, gefilterd op openingstijdbereik.
* **Waarom je het nodig hebt.** Handelsprestaties analyseren, statistieken over gesloten posities berekenen.
* **Wanneer te gebruiken.** Gebruik dit voor gesloten posities. Gebruik `order_history()` voor order-/dealhistorie.

---

## 🎯 Doel

Gebruik het om historische gesloten posities op te halen:

* Gesloten posities binnen een datumbereik ophalen
* Positieprestaties analyseren
* Winst/verlies per positie berekenen
* Gesloten trades beoordelen
* Filteren op openingstijd
* Ondersteuning voor paginering bij grote datasets

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Methodehandtekening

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

**Verzoekbericht:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter       | Type                                        | Beschrijving                                         |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, verplicht) | Sorteermodus voor posities              |
| `open_from`     | `datetime` (optioneel)                      | Begin van het openingstijdfilter (UTC)               |
| `open_to`       | `datetime` (optioneel)                      | Einde van het openingstijdfilter (UTC)               |
| `page`          | `int` (optioneel)                           | Paginanummer voor paginering (standaard 0)           |
| `size`          | `int` (optioneel)                           | Items per pagina (standaard 0 = alle)                |
| `deadline`      | `datetime` (optioneel)                      | Deadline voor de gRPC-aanroep (UTC-datetime)         |
| `cancellation_event` | `asyncio.Event` (optioneel)            | Event om de operatie te annuleren                    |

**Gebruik:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# De posities die in de afgelopen 7 dagen zijn geopend ophalen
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

## ⬆️ Uitvoer - `PositionsHistoryData`

| Veld                | Type                           | Python-type                  | Beschrijving                             |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Lijst met historische positierecords     |
| `total_count`       | `int32`                        | `int`                        | Totaal aantal overeenkomende posities over alle pagina's |
| `next_page_token`   | `string`                       | `str`                        | Cursor voor de volgende pagina (leeg bij laatste) |

**Elke PositionHistoryInfo bevat:**

| Veld               | Type               | Beschrijving                                         |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index in de resultaatset                             |
| `position_ticket`  | `uint64`           | Ticket-ID van de positie                             |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Ordertype (BUY, SELL, enz.)          |
| `open_time`        | `Timestamp`        | Openingstijd van de positie (servertijd)             |
| `open_time_utc`    | `Timestamp`        | Openingstijd van de positie (UTC)                    |
| `close_time`       | `Timestamp`        | Sluitingstijd van de positie (servertijd)            |
| `close_time_utc`   | `Timestamp`        | Sluitingstijd van de positie (UTC)                   |
| `volume`           | `double`           | Positievolume in lots                                |
| `open_price`       | `double`           | Openingsprijs                                        |
| `close_price`      | `double`           | Sluitingsprijs                                       |
| `stop_loss`        | `double`           | Stop loss-niveau                                     |
| `take_profit`      | `double`           | Take profit-niveau                                   |
| `market_value`     | `double`           | Marktwaarde                                          |
| `commission`       | `double`           | In rekening gebrachte commissie                      |
| `fee`              | `double`           | Aanvullende kosten                                   |
| `profit`           | `double`           | Winst/verlies van de positie                         |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Commentaar                                           |
| `symbol`           | `string`           | Symboolnaam                                          |
| `magic`            | `int64`            | Magic number (EA-identifier)                         |

---

## 🧱 Gerelateerde enums (uit proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sorteren op openingstijd, oplopend |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sorteren op openingstijd, aflopend |
| `AH_POSITION_TICKET_ASC` | 2 | Sorteren op ticket-ID, oplopend |
| `AH_POSITION_TICKET_DESC` | 3 | Sorteren op ticket-ID, aflopend |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Gedefinieerd in `mt5-term-api-account-helper.proto`. Wordt in `PositionHistoryInfo` gebruikt om het ordertype aan te geven.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Market Buy-order |
| `AH_ORDER_TYPE_SELL` | 1 | Market Sell-order |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit pending order |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit pending order |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Sluiten met een tegenovergestelde positie |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-posities filteren
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy-positie: {pos.position_ticket}")
```

---

## 🧩 Opmerkingen & tips

* **Filteren op openingstijd:** `open_from` en `open_to` filteren posities op wanneer ze zijn geopend, niet gesloten.
* **Paginering:** gebruik `page` en `size` voor grote datasets. Stel `size=0` in om alle resultaten op te halen.
* **Automatische herverbinding:** ingebouwde bescherming tegen tijdelijke gRPC-fouten.
* **Verbinding vereist:** roep eerst `connect_by_host_port()` of `connect_by_server_name()` aan.
* **Thread-veiligheid:** veilig om gelijktijdig aan te roepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** de UUID van de terminalinstantie wordt automatisch door de server gegenereerd als die niet wordt opgegeven. Voor expliciete controle (bijv. in streaming-scenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) De gesloten posities van de afgelopen 30 dagen ophalen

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
        # Afgelopen 30 dagen
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Gesloten posities: {len(data.history_positions)}")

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

### 2) De totale winst van gesloten posities berekenen

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """De totale winst van gesloten posities berekenen"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Alles ophalen
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistieken van gesloten posities:")
    print(f"  Totaal aantal posities: {len(data.history_positions)}")
    print(f"  Brutowinst: ${total_profit:+.2f}")
    print(f"  Commissie: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettowinst: ${net_profit:+.2f}")

    return net_profit

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) De winstratio analyseren

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """De prestaties van gesloten posities analyseren"""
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

    print(f"\nPositieanalyse:")
    print(f"  Totaal: {total}")
    print(f"  Winnend: {wins} ({win_rate:.1f}%)")
    print(f"  Verliezend: {losses}")
    print(f"  Gem. winst: ${avg_win:.2f}")
    print(f"  Gem. verlies: ${avg_loss:.2f}")
    print(f"  Profit factor: {result['profit_factor']:.2f}")

    return result

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) De beste en slechtste posities ophalen

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """De posities met de beste en slechtste prestaties ophalen"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sorteren op winst
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBeste {limit} posities:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nSlechtste {limit} posities:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Posities op symbool ophalen

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Gesloten posities voor een specifiek symbool ophalen"""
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

    print(f"\nGesloten posities van {symbol}: {len(symbol_positions)}")
    print(f"Totale winst: ${total_profit:+.2f}")

    return symbol_positions

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Exporteren naar CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Gesloten posities exporteren naar CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbool', 'Openingstijd', 'Sluitingstijd',
            'Volume', 'Openingsprijs', 'Sluitingsprijs',
            'Winst', 'Commissie', 'Swap', 'Totaal'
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

    print(f"[OK] {len(data.history_positions)} posities geëxporteerd naar {filename}")

# Gebruik:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Veelvoorkomende patronen

### Dagelijkse winst berekenen

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """De dagelijkse winst uit gesloten posities berekenen"""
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

### Posities ophalen met paginering

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Alle posities ophalen met paginering"""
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

## 📚 Zie ook

* [order_history](./order_history.md) - Historische orders en deals ophalen
* [opened_orders](./opened_orders.md) - Momenteel open posities ophalen
* [positions_total](./positions_total.md) - Het aantal open posities ophalen
