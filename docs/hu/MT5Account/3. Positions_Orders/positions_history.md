# Lezárt pozíciók előzményei

> **Kérés:** lezárt pozíciók előzményei időtartományban, rendezéssel és lapozással.

**API információk:**

* **Alacsony szintű API:** `MT5Account.positions_history(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `PositionsHistory` (definiálva: `mt5-term-api-account-helper.proto`)
* **Enumok ebben a metódusban:** 2 enum, összesen 13 konstans (1 bemenet, 1 kimenet)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Lezárt pozíciók előzményei nyitási idő szerinti szűréssel.
* **Miért kell.** Teljesítményelemzés, statisztika lezárt pozíciókról.
* **Mikor használd.** Lezárt pozíciókhoz. Megbízás/deal előzményhez `order_history()`.

---

## 🎯 Cél

Lezárt pozíciók előzményeinek lekérése:

* Lezárt pozíciók dátumtartományban
* Pozíció teljesítmény elemzése
* Profit/loss pozíciónként
* Lezárt kereskedések áttekintése
* Szűrés nyitási idő szerint
* Lapozás nagy adathalmazoknál

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [positions_history – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Metódus szignatúra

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

**Kérés üzenet:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter       | Típus                                        | Leírás                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, kötelező) | Rendezési mód pozíciókhoz                 |
| `open_from`     | `datetime` (opcionális)                       | Nyitási idő szűrő kezdete (UTC)                      |
| `open_to`       | `datetime` (opcionális)                       | Nyitási idő szűrő vége (UTC)                        |
| `page`          | `int` (opcionális)                            | Lap szám lapozáshoz (alapértelmezett 0)               |
| `size`          | `int` (opcionális)                            | Tétel oldalanként (alapértelmezett 0 = mind)                     |
| `deadline`      | `datetime` (opcionális)                       | A gRPC hívás határideje (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (opcionális)             | Művelet megszakítására szolgáló esemény                        |

**Használat:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Az utolsó 7 napban nyitott pozíciók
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

## ⬆️ Kimenet – `PositionsHistoryData`

| Mező               | Típus                           | Python típus                  | Leírás                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Előzmény pozíció rekordok listája      |
| `total_count`       | `int32`                        | `int`                        | Összes illeszkedő pozíció (minden lap) |
| `next_page_token`   | `string`                       | `str`                        | Következő lap kurzor (utolsónál üres) |

**Minden PositionHistoryInfo tartalmazza:**

| Mező              | Típus               | Leírás                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index az eredményben                              |
| `position_ticket`  | `uint64`           | Pozíció ticket ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Megbízás típus (BUY, SELL, stb.)          |
| `open_time`        | `Timestamp`        | Pozíció nyitási ideje (szerver idő)                     |
| `open_time_utc`    | `Timestamp`        | Pozíció nyitási ideje (UTC)                             |
| `close_time`       | `Timestamp`        | Pozíció zárási ideje (szerver idő)                    |
| `close_time_utc`   | `Timestamp`        | Pozíció zárási ideje (UTC)                            |
| `volume`           | `double`           | Pozíció volumen lotban                              |
| `open_price`       | `double`           | Nyitó ár                                           |
| `close_price`      | `double`           | Záró ár                                          |
| `stop_loss`        | `double`           | Stop loss szint                                      |
| `take_profit`      | `double`           | Take profit szint                                    |
| `market_value`     | `double`           | Piaci érték                                         |
| `commission`       | `double`           | Felszámított jutalék                                   |
| `fee`              | `double`           | További díjak                                      |
| `profit`           | `double`           | Pozíció profit/loss                                 |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Megjegyzés                                              |
| `symbol`           | `string`           | Szimbólumnév                                          |
| `magic`            | `int64`            | Magic number (EA azonosító)                         |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Nyitási idő szerint növekvő |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Nyitási idő szerint csökkenő |
| `AH_POSITION_TICKET_ASC` | 2 | Ticket ID szerint növekvő |
| `AH_POSITION_TICKET_DESC` | 3 | Ticket ID szerint csökkenő |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`. A `PositionHistoryInfo.order_type` mezőhöz.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Piaci Buy megbízás |
| `AH_ORDER_TYPE_SELL` | 1 | Piaci Sell megbízás |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit függő megbízás |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit függő megbízás |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop függő megbízás |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop függő megbízás |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit függő megbízás |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit függő megbízás |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Ellentétes pozícióval zárás |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy pozíciók szűrése
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy position: {pos.position_ticket}")
```

---

## 🧩 Megjegyzések és tippek

* **Szűrés nyitási időre:** `open_from` és `open_to` a nyitás idejére szűr, nem a záráséra.
* **Lapozás:** Nagy adathalmaznál `page` és `size`. `size=0` → minden eredmény.
* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Szálbiztonság:** Párhuzamos asyncio hívások engedélyezettek.
* **UUID:** Szerver generálja; streameléshez explicit `id_=uuid4()`.

---

## 🔗 Használati példák

### 1) Utolsó 30 nap lezárt pozíciói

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
        # Utolsó 30 nap
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Closed positions: {len(data.history_positions)}")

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

### 2) Összes profit lezárt pozíciókból

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Összes profit lezárt pozíciókból"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Mind
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Closed positions statistics:")
    print(f"  Total positions: {len(data.history_positions)}")
    print(f"  Gross profit: ${total_profit:+.2f}")
    print(f"  Commission: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Net profit: ${net_profit:+.2f}")

    return net_profit

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Nyerési arány elemzése

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Lezárt pozíciók teljesítménye"""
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

    print(f"\nPosition Analysis:")
    print(f"  Total: {total}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Avg Win: ${avg_win:.2f}")
    print(f"  Avg Loss: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Legjobb és legrosszabb pozíciók

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Legjobb és legrosszabb pozíciók"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Profit szerinti rendezés
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBest {limit} positions:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Pozíciók szimbólum szerint

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Lezárt pozíciók adott szimbólumhoz"""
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

    print(f"\n{symbol} closed positions: {len(symbol_positions)}")
    print(f"Total profit: ${total_profit:+.2f}")

    return symbol_positions

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Export CSV-be

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Lezárt pozíciók exportja CSV-be"""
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

    print(f"[OK] Exported {len(data.history_positions)} positions to {filename}")

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## 🔧 Gyakori minták

### Napi profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Napi profit lezárt pozíciókból"""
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

### Összes pozíció lapozással

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Minden pozíció lapozással"""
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

## 📚 Lásd még

* [order_history](./order_history.md) – megbízás és deal előzmények
* [opened_orders](./opened_orders.md) – jelenleg nyitott pozíciók
* [positions_total](./positions_total.md) – nyitott pozíciók száma