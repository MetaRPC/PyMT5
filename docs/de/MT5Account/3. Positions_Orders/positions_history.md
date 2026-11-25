# Historische geschlossene Positionen abrufen

> **Anfrage:** historische geschlossene Positionen innerhalb eines Zeitbereichs mit Unterstützung für Sortierung und Pagination.

**API-Informationen:**

* **Low-Level-API:** `MT5Account.positions_history(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `PositionsHistory` (definiert in `mt5-term-api-account-helper.proto`)
* **Enums in dieser Methode:** 2 Enums mit insgesamt 13 Konstanten (1 Eingabe, 1 Ausgabe)

### RPC

* **Dienst:** `mt5_term_api.AccountHelper`
* **Methode:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Was es ist.** Historische geschlossene Positionen abrufen, gefiltert nach dem Zeitbereich der Eröffnung.
* **Warum Sie es brauchen.** Handelsleistung analysieren, Statistiken zu geschlossenen Positionen berechnen.
* **Wann verwenden.** Verwenden Sie dies für geschlossene Positionen. Verwenden Sie `order_history()` für die Order-/Deal-Historie.

---

## 🎯 Zweck

Verwenden Sie es, um historische geschlossene Positionen abzurufen:

* Geschlossene Positionen innerhalb eines Datumsbereichs abrufen
* Positionsleistung analysieren
* Gewinn/Verlust je Position berechnen
* Geschlossene Trades überprüfen
* Nach Eröffnungszeit filtern
* Pagination-Unterstützung für große Datensätze

---

## 📚 Anleitung

Eine ausführliche zeilenweise Erklärung mit Beispielen finden Sie hier:
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Methodensignatur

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

**Anfragenachricht:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Antwortnachricht:**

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

## 🔽 Eingabe

| Parameter       | Typ                                         | Beschreibung                                         |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, erforderlich) | Sortiermodus für Positionen             |
| `open_from`     | `datetime` (optional)                       | Beginn des Filters für die Eröffnungszeit (UTC)      |
| `open_to`       | `datetime` (optional)                       | Ende des Filters für die Eröffnungszeit (UTC)        |
| `page`          | `int` (optional)                            | Seitennummer für die Pagination (Standard 0)         |
| `size`          | `int` (optional)                            | Elemente pro Seite (Standard 0 = alle)               |
| `deadline`      | `datetime` (optional)                       | Frist für den gRPC-Aufruf (UTC-datetime)             |
| `cancellation_event` | `asyncio.Event` (optional)             | Ereignis zum Abbrechen der Operation                 |

**Verwendung:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Positionen abrufen, die in den letzten 7 Tagen eröffnet wurden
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

## ⬆️ Ausgabe - `PositionsHistoryData`

| Feld                | Typ                            | Python-Typ                   | Beschreibung                             |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Liste historischer Positionsdatensätze    |
| `total_count`       | `int32`                        | `int`                        | Alle übereinstimmenden Positionen über alle Seiten |
| `next_page_token`   | `string`                       | `str`                        | Cursor für die nächste Seite (leer, wenn letzte) |

**Jede PositionHistoryInfo enthält:**

| Feld               | Typ                | Beschreibung                                         |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index im Ergebnissatz                                |
| `position_ticket`  | `uint64`           | Ticket-ID der Position                               |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Order-Typ (BUY, SELL usw.)            |
| `open_time`        | `Timestamp`        | Eröffnungszeit der Position (Serverzeit)             |
| `open_time_utc`    | `Timestamp`        | Eröffnungszeit der Position (UTC)                    |
| `close_time`       | `Timestamp`        | Schließzeit der Position (Serverzeit)                |
| `close_time_utc`   | `Timestamp`        | Schließzeit der Position (UTC)                       |
| `volume`           | `double`           | Positionsvolumen in Lot                              |
| `open_price`       | `double`           | Eröffnungskurs                                       |
| `close_price`      | `double`           | Schlusskurs                                          |
| `stop_loss`        | `double`           | Stop-Loss-Niveau                                     |
| `take_profit`      | `double`           | Take-Profit-Niveau                                   |
| `market_value`     | `double`           | Marktwert                                            |
| `commission`       | `double`           | Berechnete Kommission                                |
| `fee`              | `double`           | Zusätzliche Gebühren                                 |
| `profit`           | `double`           | Gewinn/Verlust der Position                          |
| `swap`             | `double`           | Swap (Rollover)                                      |
| `comment`          | `string`           | Kommentar                                            |
| `symbol`           | `string`           | Symbolname                                           |
| `magic`            | `int64`            | Magic-Nummer (EA-Kennung)                            |

---

## 🧱 Zugehörige Enums (aus proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Definiert in `mt5-term-api-account-helper.proto`.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sortierung nach Eröffnungszeit aufsteigend |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sortierung nach Eröffnungszeit absteigend |
| `AH_POSITION_TICKET_ASC` | 2 | Sortierung nach Ticket-ID aufsteigend |
| `AH_POSITION_TICKET_DESC` | 3 | Sortierung nach Ticket-ID absteigend |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Definiert in `mt5-term-api-account-helper.proto`. Wird in `PositionHistoryInfo` verwendet, um den Order-Typ anzugeben.

| Constant | Value | Beschreibung |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Market-Buy-Order |
| `AH_ORDER_TYPE_SELL` | 1 | Market-Sell-Order |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy-Limit-Pending-Order |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell-Limit-Pending-Order |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy-Stop-Pending-Order |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell-Stop-Pending-Order |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy-Stop-Limit-Pending-Order |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell-Stop-Limit-Pending-Order |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Schließen durch Gegenposition |

**Verwendung:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy-Positionen filtern
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy-Position: {pos.position_ticket}")
```

---

## 🧩 Hinweise & Tipps

* **Filter nach Eröffnungszeit:** `open_from` und `open_to` filtern Positionen danach, wann sie eröffnet wurden, nicht wann sie geschlossen wurden.
* **Pagination:** Verwenden Sie `page` und `size` für große Datensätze. Setzen Sie `size=0`, um alle Ergebnisse zu erhalten.
* **Automatische Wiederverbindung:** Eingebauter Schutz gegen vorübergehende gRPC-Fehler.
* **Verbindung erforderlich:** Rufen Sie zuerst `connect_by_host_port()` oder `connect_by_server_name()` auf.
* **Thread-Sicherheit:** Kann sicher gleichzeitig aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Handhabung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, wenn sie nicht angegeben wird. Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Geschlossene Positionen der letzten 30 Tage abrufen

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
        # Letzte 30 Tage
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Geschlossene Positionen: {len(data.history_positions)}")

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

### 2) Gesamtgewinn aus geschlossenen Positionen berechnen

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Gesamtgewinn aus geschlossenen Positionen berechnen"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Alle abrufen
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistik geschlossener Positionen:")
    print(f"  Positionen gesamt: {len(data.history_positions)}")
    print(f"  Bruttogewinn: ${total_profit:+.2f}")
    print(f"  Provision: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Nettogewinn: ${net_profit:+.2f}")

    return net_profit

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Trefferquote analysieren

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Leistung geschlossener Positionen analysieren"""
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
    print(f"  Gesamt: {total}")
    print(f"  Treffer: {wins} ({win_rate:.1f}%)")
    print(f"  Verluste: {losses}")
    print(f"  Durchschn. Gewinn: ${avg_win:.2f}")
    print(f"  Durchschn. Verlust: ${avg_loss:.2f}")
    print(f"  Profit-Faktor: {result['profit_factor']:.2f}")

    return result

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Beste und schlechteste Positionen abrufen

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Positionen mit der besten und schlechtesten Leistung abrufen"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sortierung nach Gewinn
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBeste {limit} Positionen:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nSchlechteste {limit} Positionen:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Positionen nach Symbol abrufen

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Geschlossene Positionen für ein bestimmtes Symbol abrufen"""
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

    print(f"\n{symbol} geschlossene Positionen: {len(symbol_positions)}")
    print(f"Gesamtgewinn: ${total_profit:+.2f}")

    return symbol_positions

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Export nach CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Geschlossene Positionen nach CSV exportieren"""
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

    print(f"[OK] {len(data.history_positions)} Positionen nach {filename} exportiert")

# Verwendung:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Typische Muster

### Täglichen Gewinn berechnen

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Gewinn pro Tag aus geschlossenen Positionen berechnen"""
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

### Positionen mit Pagination abrufen

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Alle Positionen mithilfe von Pagination abrufen"""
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

## 📚 Siehe auch

* [order_history](./order_history.md) - Historische Orders und Deals abrufen
* [opened_orders](./opened_orders.md) - Aktuell offene Positionen abrufen
* [positions_total](./positions_total.md) - Anzahl offener Positionen abrufen
