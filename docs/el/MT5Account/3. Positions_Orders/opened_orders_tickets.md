# Λήψη των αναγνωριστικών ticket ανοιχτών εντολών και θέσεων

> **Αίτημα:** αναγνωριστικά ticket όλων των εντολών και θέσεων που είναι τη δεδομένη στιγμή ανοιχτές (ελαφριά εναλλακτική των πλήρων λεπτομερειών).

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.opened_orders_tickets(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `OpenedOrdersTickets` (ορίζεται στο `mt5-term-api-account-helper.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Client χαμηλού επιπέδου (generated):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε μόνο τα αναγνωριστικά ticket των ανοιχτών εντολών και θέσεων χωρίς πλήρεις λεπτομέρειες.
* **Γιατί το χρειάζεστε.** Ελαφρύς έλεγχος για το ποιες εντολές/θέσεις υπάρχουν. Πιο αποδοτικό από το `opened_orders()`.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το όταν χρειάζεστε μόνο αναγνωριστικά ticket. Χρησιμοποιήστε το `opened_orders()` για πλήρεις λεπτομέρειες.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε μόνο τα αναγνωριστικά ticket:

* Ελέγξτε ποιες εντολές/θέσεις είναι ανοιχτές τη δεδομένη στιγμή
* Παρακολουθήστε τα αναγνωριστικά ticket για μεταγενέστερα ερωτήματα
* Παρακολουθήστε αποδοτικά νέες/κλειστές εντολές
* Ελαφρύτερο φορτίο από το πλήρες `opened_orders()`
* Γρήγορος έλεγχος ύπαρξης πριν ανακτήσετε τις πλήρεις λεπτομέρειες

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [opened_orders_tickets - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Μήνυμα αιτήματος:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Μήνυμα απάντησης:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Είσοδος

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (προαιρετικό)   | Προθεσμία για την κλήση gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (προαιρετικό) | Event για την ακύρωση της λειτουργίας                    |

**Καμία επιπλέον παράμετρος** - αυτή η μέθοδος επιστρέφει μόνο τα αναγνωριστικά ticket.

**Επιλογές προθεσμίας:**

```python
from datetime import datetime, timedelta, timezone

# With deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Without deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Έξοδος - `OpenedOrdersTicketsData`

| Field                       | Type                | Python Type    | Description                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Λίστα αναγνωριστικών ticket εκκρεμών εντολών      |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Λίστα αναγνωριστικών ticket ανοιχτών θέσεων       |

**Τιμή επιστροφής:** η μέθοδος επιστρέφει ένα αντικείμενο `OpenedOrdersTicketsData` με αμφότερες τις λίστες προσβάσιμες ως attributes.

---

## 🧱 Σχετικά enums (από το proto)

Δεν χρησιμοποιούνται enums από αυτή τη μέθοδο.

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Ελαφρύ:** επιστρέφονται μόνο τα αναγνωριστικά ticket - πολύ μικρότερο φορτίο από το `opened_orders()`.
* **Δύο ξεχωριστές λίστες:** τα tickets εντολών και τα tickets θέσεων βρίσκονται σε ξεχωριστές λίστες.
* **Απαιτείται σύνδεση:** πρέπει να καλέσετε πρώτα `connect_by_host_port()` ή `connect_by_server_name()`.
* **Thread safety:** μπορεί να κληθεί με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται. Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη όλων των αναγνωριστικών ticket

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Tickets εντολών: {data.opened_orders_tickets}")
        print(f"Tickets θέσεων: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Έλεγχος αν υπάρχει ένα ticket

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Έλεγχος αν το αναγνωριστικό ticket υπάρχει στις ανοιχτές εντολές/θέσεις"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Το ticket #{ticket} βρέθηκε")
    else:
        print(f"[INFO] Το ticket #{ticket} δεν βρέθηκε")

    return exists

# Χρήση:
if await ticket_exists(account, 123456):
    print("Η εντολή/θέση είναι ακόμη ανοιχτή")
```

### 3) Παρακολούθηση των αλλαγών στα tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Παρακολούθηση των αλλαγών στα αναγνωριστικά ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Νέο ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Κλειστό ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_tickets(account, interval=5.0)
```

### 4) Λήψη όλων των tickets συνδυασμένων

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Λήψη όλων των tickets εντολών και θέσεων συνδυασμένων"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Σύνολο tickets: {len(all_tickets)}")
    return all_tickets

# Χρήση:
tickets = await get_all_tickets(account)
print(f"Όλα τα tickets: {tickets}")
```

### 5) Σύγκριση με προηγούμενο στιγμιότυπο

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Σύγκριση των τρεχόντων tickets με προηγούμενο στιγμιότυπο"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Νέες εντολές: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Κλειστές εντολές: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Νέες θέσεις: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Κλειστές θέσεις: {result['closed_positions']}")

    return result

# Χρήση:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Συνήθη μοτίβα

### Γρήγορος έλεγχος πλήθους

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Λήψη του πλήθους εντολών και θέσεων"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Λειτουργίες με σύνολα ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Λήψη των αναγνωριστικών ticket ως σύνολα για εύκολη σύγκριση"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Δείτε επίσης

* [opened_orders](./opened_orders.md) - Λήψη πλήρων λεπτομερειών εντολών και θέσεων
* [positions_total](./positions_total.md) - Λήψη μόνο του πλήθους (ακόμη ελαφρύτερο)
* [positions_history](./positions_history.md) - Λήψη ιστορικών κλειστών θέσεων
