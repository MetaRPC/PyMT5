# Ροή ticket θέσεων και εκκρεμών εντολών

> **Αίτημα:** εγγραφείτε σε περιοδικές ενημερώσεις των αναγνωριστικών ticket θέσεων και εκκρεμών εντολών.

**Πληροφορίες API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.SubscriptionService`
* **Ορισμός Proto:** `OnPositionsAndPendingOrdersTickets` (ορίζεται στο `mt5-term-api-subscriptions.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.SubscriptionService`
* **Μέθοδος:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Client χαμηλού επιπέδου (generated):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Μόνο τα βασικά

* **Τι είναι.** Περιοδικό stream αναγνωριστικών ticket για ανοιχτές θέσεις και εκκρεμείς εντολές.
* **Γιατί το χρειάζεστε.** Ελαφριά παρακολούθηση θέσεων/εντολών, εντοπισμός αλλαγών χωρίς πλήρη δεδομένα.
* **Περιοδικές ενημερώσεις.** Στιγμιότυπο που αποστέλλεται σε καθορισμένα διαστήματα (π.χ. κάθε 1000ms).

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Παρακολουθείτε τις αλλαγές στο πλήθος θέσεων και εντολών
* Εντοπίζετε πότε ανοίγουν νέες θέσεις (εμφανίζονται νέα tickets)
* Εντοπίζετε πότε κλείνουν θέσεις (εξαφανίζονται tickets)
* Το χρησιμοποιείτε ως ελαφριά εναλλακτική του `on_trade` όταν χρειάζεστε μόνο τα αναγνωριστικά ticket
* Παρακολουθείτε τον κύκλο ζωής των ticket χωρίς να ανακτάτε πλήρη δεδομένα θέσεων
* Δημιουργείτε αποδοτικά συστήματα εντοπισμού αλλαγών


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to updates of position and pending order ticket IDs.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot of tickets.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Διάστημα αναζήτησης σε milliseconds              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του streaming (προαιρετικό)          |

---

## ⬆️ Έξοδος - Async Generator

Επιστρέφει έναν async generator που παράγει αντικείμενα `OnPositionsAndPendingOrdersTicketsData`.

**Πεδία OnPositionsAndPendingOrdersTicketsData:**

| Field                         | Type                          | Description                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Λίστα αναγνωριστικών ticket ανοιχτών θέσεων     |
| `pending_order_tickets`       | `repeated uint64`             | Λίστα αναγνωριστικών ticket εκκρεμών εντολών     |
| `server_time`                 | `google.protobuf.Timestamp`   | Χρονοσήμανση του server               |
| `terminal_instance_guid_id`   | `str`                         | Αναγνωριστικό της instance του terminal |


---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OnPositionsAndPendingOrdersTickets - Πώς λειτουργεί](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι streaming του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_stream_with_reconnect`.
* **Async generator:** η μέθοδος επιστρέφει έναν async generator - χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Περιοδικά στιγμιότυπα:** κάθε ενημέρωση είναι ένα πλήρες στιγμιότυπο (όχι σταδιακές αλλαγές).
* **Ελαφρύ:** επιστρέφει μόνο αναγνωριστικά ticket - χρησιμοποιήστε το όταν δεν χρειάζεστε πλήρη δεδομένα θέσεων/εντολών.
* **Εντοπισμός αλλαγών:** συγκρίνετε τις λίστες ticket μεταξύ των ενημερώσεων για να εντοπίσετε νέες/κλειστές θέσεις.
* **Διάστημα αναζήτησης:** επιλέξτε το διάστημα ανάλογα με τις ανάγκες σας - μικρότερο = πιο συχνές ενημερώσεις.
* **Αποδοτικό σε πόρους:** πολύ ελαφρύτερο από το `on_trade` ή το `on_position_profit`.

---

## 🔗 Παραδείγματα χρήσης

### 1) Παρακολούθηση αλλαγών στα ticket

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Αναζήτηση κάθε δευτερόλεπτο
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Εντοπισμός νέων θέσεων
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Θέσεις: {new_positions}")

            # Εντοπισμός κλειστών θέσεων
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Θέσεις: {closed_positions}")

            # Εντοπισμός νέων εκκρεμών εντολών
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Εντολές: {new_orders}")

            # Εντοπισμός εκκρεμών εντολών που αφαιρέθηκαν
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Εντολές: {removed_orders}")

            # Εμφάνιση της τρέχουσας κατάστασης
            print(f"[STATUS] Θέσεις: {len(current_positions)}, "
                  f"Εντολές: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Διακοπή του monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Ειδοποίηση σε αλλαγές του πλήθους θέσεων

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Ειδοποίηση σε αλλαγές
            if current_count > prev_count:
                print(f"\n[ALERT] ΑΝΟΙΞΑΝ {current_count - prev_count} θέση(εις)")
                print(f"   Σύνολο θέσεων: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] ΕΚΛΕΙΣΑΝ {prev_count - current_count} θέση(εις)")
                print(f"   Υπολειπόμενες θέσεις: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nΔιακοπή των ειδοποιήσεων...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Παρακολούθηση στατιστικών θέσεων/εντολών

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Ενημέρωση των μέγιστων πληθών
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Καταμέτρηση ανοιχτών/κλειστών
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Εκτύπωση στατιστικών
        print("\n" + "=" * 60)
        print("ΑΝΑΦΟΡΑ ΣΤΑΤΙΣΤΙΚΩΝ TICKET")
        print("=" * 60)
        print(f"Διάρκεια:          {duration_seconds} δευτερόλεπτα")
        print(f"Ενημερώσεις που ελήφθησαν:  {stats['updates']}")
        print(f"Μέγιστο θέσεων:     {stats['max_positions']}")
        print(f"Μέγιστο εντολών:        {stats['max_orders']}")
        print(f"Σύνολο ανοιγμάτων:      {stats['total_opened']}")
        print(f"Σύνολο κλεισιμάτων:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Παρακολούθηση για 5 λεπτά
asyncio.run(track_ticket_statistics(300))
```

### 4) Περιοριστής πλήθους θέσεων

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Επιτεύχθηκε το όριο θέσεων!")
                print(f"   Τρέχουσες θέσεις: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Οι νέες θέσεις πρέπει να αποκλειστούν\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Θέσεις: {position_count}/{max_positions} "
                      f"({available} διαθέσιμες θέσεις)")

    except KeyboardInterrupt:
        print("\nΔιακοπή του περιοριστή...")

    finally:
        await account.channel.close()

# Ειδοποίηση όταν είναι ανοιχτές 5 ή περισσότερες θέσεις
asyncio.run(position_count_limiter(5))
```

### 5) Καταγραφή αλλαγών ticket σε αρχείο

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Καταγραφή νέων θέσεων
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Άνοιξε θέση: {ticket}")

                # Καταγραφή κλειστών θέσεων
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Έκλεισε θέση: {ticket}")

                # Καταγραφή νέων εντολών
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Δημιουργήθηκε εντολή: {ticket}")

                # Καταγραφή εντολών που αφαιρέθηκαν
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Αφαιρέθηκε εντολή: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nΔιακοπή του logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Ελαφρύ dashboard παρακολούθησης θέσεων

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Καθαρισμός οθόνης
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD ΠΑΡΑΚΟΛΟΥΘΗΣΗΣ ΘΕΣΕΩΝ")
            print("=" * 70)
            print(f"Χρόνος εκτέλεσης:     {runtime}")
            print(f"Ώρα server: {server_time}")
            print(f"Τελευταία ενημέρωση: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nΑνοιχτές θέσεις: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (καμία)")

            print(f"\nΕκκρεμείς εντολές: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (καμία)")

            print("\n" + "=" * 70)
            print("Πατήστε Ctrl+C για διακοπή")

    except KeyboardInterrupt:
        print("\n\nΔιακοπή του dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Δείτε επίσης

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Λήψη στιγμιότυπου ticket (μία φορά)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Λήψη πλήρων δεδομένων θέσεων (μία φορά)
* [OnTrade](./on_trade.md) - Ροή λεπτομερών συμβάντων συναλλαγών
* [OnPositionProfit](./on_position_profit.md) - Ροή ενημερώσεων κέρδους θέσεων
