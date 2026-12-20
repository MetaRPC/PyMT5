# Λήψη του συνολικού αριθμού ανοιχτών θέσεων

> **Αίτημα:** συνολικό πλήθος των θέσεων που είναι τη δεδομένη στιγμή ανοιχτές στον λογαριασμό συναλλαγών.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.positions_total(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.TradeFunctions`
* **Ορισμός Proto:** `PositionsTotal` (ορίζεται στο `mt5-term-api-trade-functions.proto`)
* **Enums σε αυτή τη μέθοδο:** 0 enums (μόνο απλό πλήθος)

### RPC

* **Υπηρεσία:** `mt5_term_api.TradeFunctions`
* **Μέθοδος:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client χαμηλού επιπέδου (generated):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε το συνολικό πλήθος των ανοιχτών θέσεων χωρίς να ανακτήσετε αναλυτικά δεδομένα θέσεων.
* **Γιατί το χρειάζεστε.** Γρήγορος έλεγχος για ανοιχτές θέσεις. Χρήσιμο για τη διαχείριση κινδύνου και τη λογική των συναλλαγών.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το όταν χρειάζεστε μόνο το πλήθος. Χρησιμοποιήστε το `opened_orders()` για πλήρεις λεπτομέρειες θέσεων.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε ένα απλό πλήθος των ανοιχτών θέσεων:

* Ελέγξτε αν υπάρχουν ανοιχτές θέσεις
* Παρακολουθήστε το πλήθος των θέσεων πριν τοποθετήσετε νέες συναλλαγές
* Υλοποιήστε όρια θέσεων (μέγιστος αριθμός ταυτόχρονων θέσεων)
* Γρήγορος έλεγχος κατάστασης χωρίς φόρτωση πλήρων δεδομένων θέσεων
* Αποδοτικό - ελάχιστη μεταφορά δεδομένων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [positions_total - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Μήνυμα αιτήματος:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Μήνυμα απάντησης:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Είσοδος

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (προαιρετικό)   | Προθεσμία για την κλήση gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (προαιρετικό) | Event για την ακύρωση της λειτουργίας                    |

**Καμία επιπλέον παράμετρος** - αυτή η μέθοδος επιστρέφει μόνο το συνολικό πλήθος.

**Επιλογές προθεσμίας:**

```python
from datetime import datetime, timedelta, timezone

# 1. Με προθεσμία (συνιστάται)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Με event ακύρωσης
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Χωρίς προθεσμία (χρησιμοποιεί το προεπιλεγμένο timeout αν έχει ρυθμιστεί)
result = await account.positions_total()
```

---

## ⬆️ Έξοδος - `PositionsTotalData`

| Field             | Type    | Python Type | Description                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Συνολικός αριθμός των θέσεων που είναι τη δεδομένη στιγμή ανοιχτές |

**Τιμή επιστροφής:** η μέθοδος επιστρέφει ένα αντικείμενο `PositionsTotalData` με το πεδίο `total_positions` προσβάσιμο ως attribute.

**Πρόσβαση στο πλήθος:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Ανοιχτές θέσεις: {count}")
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του server).
* **Ελαφρύ:** αυτή η μέθοδος επιστρέφει μόνο ένα πλήθος - χρησιμοποιήστε το `opened_orders()` για να λάβετε πλήρεις λεπτομέρειες θέσεων.
* **Απαιτείται σύνδεση:** πρέπει να καλέσετε `connect_by_host_port()` ή `connect_by_server_name()` πριν χρησιμοποιήσετε αυτή τη μέθοδο.
* **Πλήθος σε πραγματικό χρόνο:** το πλήθος αντικατοπτρίζει την τρέχουσα κατάσταση τη στιγμή της κλήσης.
* **Thread safety:** όλες οι async μέθοδοι μπορούν να κληθούν με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται. Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη του συνολικού αριθμού ανοιχτών θέσεων

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Δημιουργία instance λογαριασμού
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Σύνδεση πρώτα
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Ορισμός προθεσμίας
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Λήψη του συνολικού αριθμού θέσεων
        data = await account.positions_total(deadline=deadline)

        print(f"Σύνολο ανοιχτών θέσεων: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Έλεγχος αν υπάρχουν ανοιχτές θέσεις

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Έλεγχος αν υπάρχουν ανοιχτές θέσεις.

    Returns:
        True αν υπάρχουν ανοιχτές θέσεις
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} ανοιχτή(ές) θέση(εις)")
    else:
        print("[OK] Δεν υπάρχουν ανοιχτές θέσεις")

    return has_positions

# Χρήση:
if await has_open_positions(account):
    print("Ο λογαριασμός έχει ενεργές θέσεις")
else:
    print("Ο λογαριασμός δεν έχει ανοιχτές θέσεις")
```

### 3) Ελεγκτής ορίου θέσεων

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Έλεγχος αν το τρέχον πλήθος θέσεων είναι κάτω από το όριο.

    Args:
        account: instance MT5Account
        max_positions: μέγιστος επιτρεπόμενος αριθμός ανοιχτών θέσεων

    Returns:
        True αν μπορούν να ανοιχτούν περισσότερες θέσεις
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Επιτεύχθηκε το όριο θέσεων: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Μπορείτε να ανοίξετε {remaining} ακόμη θέση(εις)")
    return True

# Χρήση:
if await check_position_limit(account, max_positions=5):
    # Τοποθέτηση νέας εντολής
    pass
else:
    print("Δεν μπορεί να ανοιχτεί νέα θέση - επιτεύχθηκε το όριο")
```

### 4) Παρακολούθηση του πλήθους θέσεων

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Παρακολούθηση του πλήθους θέσεων κάθε N δευτερόλεπτα.

    Args:
        account: instance MT5Account
        interval: διάστημα ενημέρωσης σε δευτερόλεπτα
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Άνοιξε θέση: {count} συνολικά")
                else:
                    print(f"[-] Έκλεισε θέση: {count} συνολικά")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Θέσεις: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_positions(account, interval=5.0)  # Ενημέρωση κάθε 5 δευτερόλεπτα
```

### 5) Έλεγχος πριν από τη συναλλαγή

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Επικύρωση ότι ο λογαριασμός μπορεί να δεχτεί νέες θέσεις.

    Args:
        account: instance MT5Account
        max_positions: μέγιστος επιτρεπόμενος αριθμός ταυτόχρονων θέσεων

    Returns:
        True αν επιτρέπεται η συναλλαγή
    """
    # Λήψη του πλήθους θέσεων
    data = await account.positions_total()
    count = data.total_positions

    # Έλεγχος του ορίου θέσεων
    if count >= max_positions:
        print(f"[ERROR] Υπέρβαση του ορίου θέσεων: {count}/{max_positions}")
        return False

    print(f"[OK] Τρέχουσες θέσεις: {count}/{max_positions}")
    return True

# Χρήση:
if await validate_can_trade(account, max_positions=10):
    # Τοποθέτηση εντολής
    pass
else:
    print("Η συναλλαγή αποκλείστηκε - υπάρχουν πολλές θέσεις")
```

### 6) Αναμονή για το κλείσιμο των θέσεων

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Αναμονή μέχρι να κλείσουν όλες οι θέσεις.

    Args:
        account: instance MT5Account
        timeout_seconds: μέγιστος χρόνος αναμονής
        check_interval: πόσο συχνά να γίνεται ο έλεγχος

    Raises:
        TimeoutError: αν οι θέσεις δεν κλείσουν εντός του χρονικού ορίου
    """
    import time
    start_time = time.time()

    print("Αναμονή για το κλείσιμο όλων των θέσεων...")

    while True:
        # Έλεγχος του timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} θέση(εις) ακόμη ανοιχτή(ές) μετά από {timeout_seconds}s"
            )

        # Λήψη του πλήθους θέσεων
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Όλες οι θέσεις έκλεισαν")
            return

        print(f"[INFO] Αναμονή... {count} θέση(εις) ακόμη ανοιχτή(ές)")
        await asyncio.sleep(check_interval)

# Χρήση:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Σύστημα ειδοποιήσεων για το πλήθος θέσεων

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Ειδοποίηση όταν το πλήθος των θέσεων φτάσει σε ορισμένα όρια.

    Args:
        account: instance MT5Account
        warning_threshold: ειδοποίηση σε αυτό το πλήθος
        critical_threshold: κρίσιμο σε αυτό το πλήθος
        interval: διάστημα ελέγχου σε δευτερόλεπτα
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} θέσεις - στο όριο!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} θέσεις - προσεγγίζεται το όριο")
            else:
                print(f"[OK] {count} θέσεις")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Σύγκριση του πλήθους θέσεων με τον στόχο

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Σύγκριση του τρέχοντος πλήθους θέσεων με τον στόχο.

    Args:
        account: instance MT5Account
        target_positions: ο στοχευόμενος αριθμός θέσεων

    Returns:
        Dictionary με τα δεδομένα σύγκρισης
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Ακριβώς στον στόχο: {current} θέσεις")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} πάνω από τον στόχο ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} κάτω από τον στόχο ({current}/{target_positions})")

    return result

# Χρήση:
result = await compare_with_target(account, target_positions=5)
print(f"Κατάσταση: {result['status']}")
```

---

## Συνήθη μοτίβα

### Γρήγορος έλεγχος θέσεων

```python
async def is_flat(account: MT5Account) -> bool:
    """Έλεγχος αν ο λογαριασμός δεν έχει ανοιχτές θέσεις"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Προστασία ορίου θέσεων

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Έλεγχος αν μπορεί να ανοιχτεί άλλη θέση"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Έλεγχος κινδύνου πριν από τη συναλλαγή

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Ολοκληρωμένος έλεγχος κινδύνου πριν από τη συναλλαγή"""
    data = await account.positions_total()

    # Όχι περισσότερες από 10 ταυτόχρονες θέσεις
    if data.total_positions >= 10:
        print("[ERROR] Υπάρχουν πολλές ανοιχτές θέσεις")
        return False

    print(f"[OK] Ο έλεγχος κινδύνου πέρασε ({data.total_positions} θέσεις)")
    return True
```

---

## 📚 Δείτε επίσης

* [opened_orders](./opened_orders.md) - Λήψη πλήρων λεπτομερειών όλων των ανοιχτών εντολών και θέσεων
* [opened_orders_tickets](./opened_orders_tickets.md) - Λήψη μόνο των αναγνωριστικών ticket (ελαφρύτερο από το opened_orders)
* [positions_history](./positions_history.md) - Λήψη ιστορικών κλειστών θέσεων
