# Λήψη ιστορικών κλειστών θέσεων

> **Αίτημα:** ιστορικές κλειστές θέσεις εντός χρονικού διαστήματος με υποστήριξη ταξινόμησης και σελιδοποίησης.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.positions_history(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `PositionsHistory` (ορίζεται στο `mt5-term-api-account-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 2 enums με 13 συνολικά constants (1 είσοδος, 1 έξοδος)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Client χαμηλού επιπέδου (generated):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε ιστορικές κλειστές θέσεις φιλτραρισμένες κατά διάστημα χρόνου ανοίγματος.
* **Γιατί το χρειάζεστε.** Αναλύστε την απόδοση των συναλλαγών, υπολογίστε στατιστικά για κλειστές θέσεις.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το για κλειστές θέσεις. Χρησιμοποιήστε το `order_history()` για το ιστορικό εντολών/συναλλαγών.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να ανακτήσετε ιστορικές κλειστές θέσεις:

* Λάβετε κλειστές θέσεις εντός διαστήματος ημερομηνιών
* Αναλύστε την απόδοση των θέσεων
* Υπολογίστε το κέρδος/ζημία ανά θέση
* Ελέγξτε τις κλειστές συναλλαγές
* Φιλτράρετε κατά χρόνο ανοίγματος
* Υποστήριξη σελιδοποίησης για μεγάλα σύνολα δεδομένων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [positions_history - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Υπογραφή μεθόδου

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

**Μήνυμα αιτήματος:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Μήνυμα απάντησης:**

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

## 🔽 Είσοδος

| Parameter       | Type                                        | Description                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, υποχρεωτικό) | Λειτουργία ταξινόμησης για θέσεις                 |
| `open_from`     | `datetime` (προαιρετικό)                       | Αρχή του φίλτρου χρόνου ανοίγματος (UTC)                      |
| `open_to`       | `datetime` (προαιρετικό)                       | Τέλος του φίλτρου χρόνου ανοίγματος (UTC)                        |
| `page`          | `int` (προαιρετικό)                            | Αριθμός σελίδας για σελιδοποίηση (προεπιλογή 0)               |
| `size`          | `int` (προαιρετικό)                            | Στοιχεία ανά σελίδα (προεπιλογή 0 = όλα)                     |
| `deadline`      | `datetime` (προαιρετικό)                       | Προθεσμία για την κλήση gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (προαιρετικό)             | Event για την ακύρωση της λειτουργίας                        |

**Χρήση:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη θέσεων που άνοιξαν τις τελευταίες 7 ημέρες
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

## ⬆️ Έξοδος - `PositionsHistoryData`

| Field               | Type                           | Python Type                  | Description                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Λίστα ιστορικών εγγραφών θέσεων           |
| `total_count`       | `int32`                        | `int`                        | Σύνολο αντίστοιχων θέσεων σε όλες τις σελίδες |
| `next_page_token`   | `string`                       | `str`                        | Cursor για την επόμενη σελίδα (κενό αν είναι η τελευταία) |

**Κάθε PositionHistoryInfo περιέχει:**

| Field              | Type               | Description                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Δείκτης στο σύνολο αποτελεσμάτων                      |
| `position_ticket`  | `uint64`           | Ticket ID θέσης                                      |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Τύπος εντολής (BUY, SELL, κ.λπ.)          |
| `open_time`        | `Timestamp`        | Χρόνος ανοίγματος θέσης (χρόνος server)               |
| `open_time_utc`    | `Timestamp`        | Χρόνος ανοίγματος θέσης (UTC)                         |
| `close_time`       | `Timestamp`        | Χρόνος κλεισίματος θέσης (χρόνος server)              |
| `close_time_utc`   | `Timestamp`        | Χρόνος κλεισίματος θέσης (UTC)                        |
| `volume`           | `double`           | Όγκος θέσης σε lots                                   |
| `open_price`       | `double`           | Τιμή ανοίγματος                                       |
| `close_price`      | `double`           | Τιμή κλεισίματος                                      |
| `stop_loss`        | `double`           | Επίπεδο Stop Loss                                     |
| `take_profit`      | `double`           | Επίπεδο Take Profit                                   |
| `market_value`     | `double`           | Αξία αγοράς                                           |
| `commission`       | `double`           | Προμήθεια που χρεώθηκε                                |
| `fee`              | `double`           | Πρόσθετες χρεώσεις                                    |
| `profit`           | `double`           | Κέρδος/ζημία θέσης                                    |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Σχόλιο                                                |
| `symbol`           | `string`           | Όνομα συμβόλου                                        |
| `magic`            | `int64`            | Μαγικός αριθμός (αναγνωριστικό EA)                    |

---

## 🧱 Σχετικά enums (από το proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Ταξινόμηση κατά χρόνο ανοίγματος αύξουσα |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Ταξινόμηση κατά χρόνο ανοίγματος φθίνουσα |
| `AH_POSITION_TICKET_ASC` | 2 | Ταξινόμηση κατά ticket ID αύξουσα |
| `AH_POSITION_TICKET_DESC` | 3 | Ταξινόμηση κατά ticket ID φθίνουσα |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `PositionHistoryInfo` για να υποδείξει τον τύπο της εντολής.

| Constant | Value | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Εντολή Buy στην αγορά |
| `AH_ORDER_TYPE_SELL` | 1 | Εντολή Sell στην αγορά |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Εκκρεμής εντολή Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Εκκρεμής εντολή Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Εκκρεμής εντολή Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Εκκρεμής εντολή Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Εκκρεμής εντολή Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Εκκρεμής εντολή Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Κλείσιμο μέσω αντίθετης θέσης |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Φιλτράρισμα θέσεων buy
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Θέση buy: {pos.position_ticket}")
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Φιλτράρισμα κατά χρόνο ανοίγματος:** τα `open_from` και `open_to` φιλτράρουν τις θέσεις ανάλογα με το πότε άνοιξαν, όχι πότε έκλεισαν.
* **Σελιδοποίηση:** χρησιμοποιήστε τα `page` και `size` για μεγάλα σύνολα δεδομένων. Ορίστε `size=0` για να λάβετε όλα τα αποτελέσματα.
* **Αυτόματη επανασύνδεση:** ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Απαιτείται σύνδεση:** καλέστε πρώτα `connect_by_host_port()` ή `connect_by_server_name()`.
* **Thread safety:** ασφαλές να κληθεί ταυτόχρονα από πολλαπλά asyncio tasks.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται. Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη κλειστών θέσεων των τελευταίων 30 ημερών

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
        # Τελευταίες 30 ημέρες
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Κλειστές θέσεις: {len(data.history_positions)}")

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

### 2) Υπολογισμός του συνολικού κέρδους από κλειστές θέσεις

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Υπολογισμός του συνολικού κέρδους από κλειστές θέσεις"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Λήψη όλων
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Στατιστικά κλειστών θέσεων:")
    print(f"  Σύνολο θέσεων: {len(data.history_positions)}")
    print(f"  Μικτό κέρδος: ${total_profit:+.2f}")
    print(f"  Προμήθεια: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Καθαρό κέρδος: ${net_profit:+.2f}")

    return net_profit

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Ανάλυση του win rate

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Ανάλυση της απόδοσης των κλειστών θέσεων"""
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

    print(f"\nΑνάλυση θέσεων:")
    print(f"  Σύνολο: {total}")
    print(f"  Κερδοφόρες: {wins} ({win_rate:.1f}%)")
    print(f"  Ζημιογόνες: {losses}")
    print(f"  Μέσο κέρδος: ${avg_win:.2f}")
    print(f"  Μέση ζημία: ${avg_loss:.2f}")
    print(f"  Παράγοντας κέρδους: {result['profit_factor']:.2f}")

    return result

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Λήψη των καλύτερων και χειρότερων θέσεων

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Λήψη των θέσεων με την καλύτερη και χειρότερη απόδοση"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Ταξινόμηση κατά κέρδος
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nΟι {limit} καλύτερες θέσεις:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nΟι {limit} χειρότερες θέσεις:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Λήψη θέσεων κατά σύμβολο

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Λήψη κλειστών θέσεων για συγκεκριμένο σύμβολο"""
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

    print(f"\nΚλειστές θέσεις {symbol}: {len(symbol_positions)}")
    print(f"Συνολικό κέρδος: ${total_profit:+.2f}")

    return symbol_positions

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Εξαγωγή σε CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Εξαγωγή των κλειστών θέσεων σε CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Σύμβολο', 'Ώρα ανοίγματος', 'Ώρα κλεισίματος',
            'Όγκος', 'Τιμή ανοίγματος', 'Τιμή κλεισίματος',
            'Κέρδος', 'Προμήθεια', 'Swap', 'Total'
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

    print(f"[OK] Εξήχθησαν {len(data.history_positions)} θέσεις στο {filename}")

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Συνήθη μοτίβα

### Υπολογισμός του ημερήσιου κέρδους

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Υπολογισμός του κέρδους ανά ημέρα από τις κλειστές θέσεις"""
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

### Λήψη θέσεων με σελιδοποίηση

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Λήψη όλων των θέσεων με χρήση σελιδοποίησης"""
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

## 📚 Δείτε επίσης

* [order_history](./order_history.md) - Λήψη ιστορικών εντολών και συναλλαγών
* [opened_orders](./opened_orders.md) - Λήψη των τρεχουσών ανοιχτών θέσεων
* [positions_total](./positions_total.md) - Λήψη του πλήθους ανοιχτών θέσεων
