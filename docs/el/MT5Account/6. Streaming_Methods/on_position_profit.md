# Ροή κέρδους/ζημίας θέσεων σε πραγματικό χρόνο

> **Αίτημα:** εγγραφείτε σε ενημερώσεις κέρδους/ζημίας σε πραγματικό χρόνο για ανοιχτές θέσεις.

**Πληροφορίες API:**

* **Python API:** `MT5Account.on_position_profit(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.SubscriptionService`
* **Ορισμός Proto:** `OnPositionProfit` (ορίζεται στο `mt5-term-api-subscriptions.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.SubscriptionService`
* **Μέθοδος:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Client χαμηλού επιπέδου (generated):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Περιοδικό stream ενημερώσεων κέρδους/ζημίας θέσεων.
* **Γιατί το χρειάζεστε.** Παρακολούθηση P&L, υλοποίηση λογικής stop-loss, παρακολούθηση της απόδοσης του λογαριασμού.
* **Περιοδικές ενημερώσεις.** Οι ενημερώσεις αποστέλλονται σε καθορισμένα διαστήματα (π.χ. κάθε 500ms).

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Παρακολουθείτε το κέρδος/ζημία ανοιχτών θέσεων σε πραγματικό χρόνο
* Υλοποιήσετε δυναμική λογική stop-loss και take-profit
* Παρακολουθείτε την απόδοση του λογαριασμού σε πραγματικό χρόνο
* Ρυθμίσετε ειδοποιήσεις κέρδους/ζημίας
* Δημιουργήσετε dashboards P&L σε πραγματικό χρόνο
* Εντοπίζετε άμεσα τις αλλαγές στις θέσεις

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OnPositionProfit - Πώς λειτουργεί](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time profit updates for open positions.

        Yields:
            OnPositionProfitData: Profit update data.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Διάστημα σε milliseconds για την αναζήτηση στον server   |
| `ignore_empty`       | `bool`                         | Παράλειψη frames χωρίς αλλαγή (προεπιλογή: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του streaming (προαιρετικό)          |

---

## ⬆️ Έξοδος - Async Generator

Επιστρέφει έναν async generator που παράγει αντικείμενα `OnPositionProfitData`.

**Πεδία OnPositionProfitData:**

| Field                         | Type                                   | Description                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Τύπος ενημέρωσης                      |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Νέες ανοιχτές θέσεις                  |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Θέσεις με αλλαγές κέρδους             |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Κλειστές θέσεις                      |
| `account_info`                | `OnEventAccountInfo`                   | Τρέχουσες πληροφορίες λογαριασμού     |
| `terminal_instance_guid_id`   | `str`                                  | Αναγνωριστικό της instance του terminal |

**Πεδία OnPositionProfitPositionInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Δείκτης θέσης στη λίστα                   |
| `ticket`          | `uint64` | Αριθμός ticket της θέσης                  |
| `profit`          | `double` | Τρέχον κέρδος/ζημία                       |
| `position_symbol` | `string` | Σύμβολο συναλλαγής                        |

**Πεδία OnEventAccountInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Υπόλοιπο λογαριασμού                      |
| `equity`          | `double` | Equity λογαριασμού                       |
| `profit`          | `double` | Συνολικό κέρδος                           |
| `margin`          | `double` | Χρησιμοποιημένο περιθώριο                 |
| `margin_free`     | `double` | Ελεύθερο περιθώριο                        |

**Enum τύπου θέσης (SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | Description                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Θέση BUY (long)                      |
| `SUB_POSITION_TYPE_SELL`  | 1     | Θέση SELL (short)                    |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Access enum values
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι streaming του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_stream_with_reconnect`.
* **Async generator:** η μέθοδος επιστρέφει έναν async generator - χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Διάστημα αναζήτησης:** επιλέξτε το διάστημα ανάλογα με τις ανάγκες σας - μικρότερα διαστήματα = πιο συχνές ενημερώσεις αλλά υψηλότερο φορτίο.
* **Παράλειψη κενών:** ορίστε `ignore_empty=True` για να παραλείπετε τις ενημερώσεις όταν δεν άλλαξε τίποτα (συνιστάται).
* **Τρεις λίστες:** κάθε ενημέρωση περιέχει `new_positions`, `updated_positions` και `deleted_positions`.
* **Πληροφορίες λογαριασμού:** κάθε ενημέρωση περιλαμβάνει το τρέχον υπόλοιπο, το equity και το περιθώριο του λογαριασμού.
* **Διαχείριση πόρων:** ακυρώνετε πάντα τα streams όταν τελειώσετε, για να ελευθερώνετε πόρους.

---

## 🔗 Παραδείγματα χρήσης

### 1) Παρακολούθηση P&L όλων των θέσεων

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Αναζήτηση κάθε 500ms, παράλειψη κενών ενημερώσεων
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Νέες θέσεις
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Θέση #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Ενημερωμένες θέσεις (το κέρδος άλλαξε)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Θέση #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Κλειστές θέσεις
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Θέση #{pos.ticket} ({pos.position_symbol}): "
                          f"Τελικό P&L={pos.profit:.2f}")

            # Σύνοψη λογαριασμού
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Υπόλοιπο={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Κέρδος={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Διακοπή του stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard συνολικού P&L σε πραγματικό χρόνο

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Παρακολούθηση όλων των θέσεων
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Προσθήκη νέων θέσεων
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Ενημέρωση υπαρχουσών θέσεων
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Αφαίρεση κλειστών θέσεων
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Υπολογισμός του συνολικού P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Εμφάνιση του dashboard
            print("\033[2J\033[H")  # Καθαρισμός οθόνης
            print("=" * 60)
            print(f"DASHBOARD P&L ΣΕ ΠΡΑΓΜΑΤΙΚΟ ΧΡΟΝΟ")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Υπόλοιπο:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Περιθώριο:   ${acc.margin:,.2f}")
                print(f"Ελεύθερο:     ${acc.free_margin:,.2f}")
                print(f"Κέρδος:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nΑνοιχτές θέσεις: {len(positions)}")
            print(f"Συνολικό P&L: ${total_profit:,.2f}\n")

            # Εμφάνιση των μεμονωμένων θέσεων
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nΔιακοπή του dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Αυτόματο stop-loss σε στόχο κέρδους

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Έλεγχος των ενημερωμένων θέσεων για τον στόχο κέρδους
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Επιτεύχθηκε ο στόχος κέρδους για #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Κλείσιμο της θέσης
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Κλείσιμο όλων
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Επιτυχία
                        print(f"[SUCCESS] Η θέση #{pos.ticket} έκλεισε")
                    else:
                        print(f"[FAILED] Δεν ήταν δυνατό το κλείσιμο της #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nΔιακοπή του αυτόματου TP...")

    finally:
        await account.channel.close()

# Κλείσιμο θέσεων όταν φτάσουν κέρδος $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Προστασία με όριο ζημίας

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Έλεγχος για υπερβολικές ζημίες
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Υπέρβαση του ορίου ζημίας για #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Κλείσιμο έκτακτης ανάγκης
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Επιτρέπεται μεγαλύτερο slippage για έκτακτη ανάγκη
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Η θέση #{pos.ticket} έκλεισε")
                    else:
                        print(f"[FAILED] Δεν ήταν δυνατό το κλείσιμο: {result.error.description}")

    except KeyboardInterrupt:
        print("\nΔιακοπή της προστασίας ζημίας...")

    finally:
        await account.channel.close()

# Κλείσιμο θέσεων όταν χάσουν περισσότερα από $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Παρακολούθηση στατιστικών P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Αποθήκευση στατιστικών
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Προσθήκη νέων θέσεων
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Ενημέρωση στατιστικών
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Επισήμανση διαγραμμένων θέσεων
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Εκτύπωση στατιστικών
        print("\n" + "=" * 70)
        print("ΑΝΑΦΟΡΑ ΣΤΑΤΙΣΤΙΚΩΝ P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nΘέση #{ticket} ({s['symbol']}) - {status}")
            print(f"  Μέγιστο κέρδος:    ${s['max_profit']:>10,.2f}")
            print(f"  Μέγιστη ζημία:      ${s['max_loss']:>10,.2f}")
            print(f"  Ενημερώσεις:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Τελικό P&L:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Τρέχον P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Παρακολούθηση στατιστικών για 5 λεπτά
asyncio.run(track_pnl_stats(300))
```

### 6) Ειδοποίηση συνολικού κέρδους λογαριασμού

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Έλεγχος αν επιτεύχθηκε ο στόχος
                if total_profit >= target and not alerted:
                    print(f"\n[ΕΠΙΤΕΥΧΘΗΚΕ Ο ΣΤΟΧΟΣ]")
                    print(f"Συνολικό κέρδος λογαριασμού: ${total_profit:.2f}")
                    print(f"Υπόλοιπο: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Εμφάνιση προόδου
                progress = (total_profit / target) * 100
                print(f"\rΚέρδος: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% του στόχου)", end="")

    except KeyboardInterrupt:
        print("\nΔιακοπή της ειδοποίησης...")

    finally:
        await account.channel.close()

# Ειδοποίηση όταν το συνολικό κέρδος φτάσει $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Δείτε επίσης

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Λήψη πλήρων λεπτομερειών θέσεων (στιγμιότυπο)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Κλείσιμο θέσεων
* [OnSymbolTick](./on_symbol_tick.md) - Ροή ενημερώσεων τιμών
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Λήψη πληροφοριών λογαριασμού (στιγμιότυπο)
