# Λήψη ιδιοτήτων double λογαριασμού

> **Αίτημα:** συγκεκριμένη ιδιότητα λογαριασμού τύπου double από το τερματικό **MT5** με χρήση αναγνωριστικού ιδιότητας.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.account_info_double(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountInformation`
* **Ορισμός Proto:** `AccountInfoDouble` (ορίζεται στο `mt5-term-api-account-information.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountInformation`
* **Μέθοδος:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανάκτηση συγκεκριμένης ιδιότητας λογαριασμού τύπου double βάσει ID (υπόλοιπο, equity, περιθώριο, κ.λπ.).
* **Γιατί το χρειάζεστε.** Λάβετε μεμονωμένες μετρικές λογαριασμού χωρίς να ανακτήσετε όλα τα δεδομένα. Χρήσιμο για στοχευμένους ελέγχους.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε `account_summary()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μεμονωμένης ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες αριθμητικές ιδιότητες λογαριασμού:

* Έλεγχος υπολοίπου λογαριασμού πριν τις συναλλαγές
* Παρακολούθηση χρήσης περιθωρίου και επιπέδου περιθωρίου
* Επαλήθευση διαθεσιμότητας ελεύθερου περιθωρίου
* Παρακολούθηση κυμαινόμενου κέρδους/ζημίας
* Παρακολούθηση επιπέδων margin call και stop out

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [account_info_double - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Μήνυμα αιτήματος:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                             | Περιγραφή                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Αναγνωριστικό ιδιότητας που καθορίζει ποια ιδιότητα θα ανακτηθεί |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                   |

**Επιλογές deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Με deadline (συνιστάται)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Με συμβάν ακύρωσης
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Αργότερα: cancel_event.set()

# 3. Χωρίς deadline (χρησιμοποιεί το προεπιλεγμένο timeout αν έχει ρυθμιστεί)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Έξοδος

| Πεδίο             | Τύπος     | Τύπος Python | Περιγραφή                                        |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Η τιμή της ζητούμενης ιδιότητας λογαριασμού       |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει απευθείας `float` (εξάγεται από `AccountInfoDoubleData.requested_value`).

---

## 🧱 Σχετικά enums (από proto)

> **💡 Σημείωση:** Οι πίνακες εμφανίζουν απλοποιημένα ονόματα σταθερών για ευκολία ανάγνωσης.
> Στον κώδικα Python, μπορείτε να χρησιμοποιήσετε είτε την πλήρη είτε τη σύντομη μορφή:
>
> **Πλήρης μορφή:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Σύντομη μορφή:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Και οι δύο μορφές είναι έγκυρες στο Python protobuf. Συνιστούμε τη **σύντομη μορφή** για απλότητα.

### `AccountInfoDoublePropertyType`

Ορίζεται στο `mt5-term-api-account-information.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Υπόλοιπο λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_CREDIT` | 1 | Πίστωση λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_PROFIT` | 2 | Τρέχον κέρδος λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_EQUITY` | 3 | Equity λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_MARGIN` | 4 | Χρησιμοποιημένο περιθώριο λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_MARGIN_FREE` | 5 | Ελεύθερο περιθώριο λογαριασμού στο νόμισμα κατάθεσης |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Επίπεδο περιθωρίου λογαριασμού σε ποσοστό |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Επίπεδο margin call (σε % ή νόμισμα κατάθεσης) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Επίπεδο margin stop out (σε % ή νόμισμα κατάθεσης) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Αρχικό περιθώριο (δεσμευμένο για εκκρεμείς εντολές) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Περιθώριο συντήρησης (ελάχιστο δεσμευμένο equity) |
| `ACCOUNT_ASSETS` | 11 | Τρέχοντα περιουσιακά στοιχεία λογαριασμού |
| `ACCOUNT_LIABILITIES` | 12 | Τρέχουσες υποχρεώσεις λογαριασμού |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Τρέχον δεσμευμένο ποσό προμήθειας |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Πρόσβαση στις σταθερές απευθείας
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# ή χρησιμοποιήστε το πλήρες όνομα enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Όλες οι μέθοδοι `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του server).
* **Τύποι ιδιοτήτων:** Τα επίπεδα margin call και stop out μπορεί να είναι σε ποσοστό ή νόμισμα κατάθεσης ανάλογα με τις ρυθμίσεις του λογαριασμού.
* **Ασφάλεια νημάτων:** Όλες οι ασύγχρονες μέθοδοι μπορούν να κληθούν με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη υπολοίπου λογαριασμού

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Δημιουργία στιγμιότυπου λογαριασμού
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Συνδεθείτε πρώτα
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ορισμός deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Λήψη υπολοίπου
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Υπόλοιπο λογαριασμού: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Λήψη τρέχοντος equity

```python
async def get_equity(account: MT5Account) -> float:
    """Λαμβάνει το τρέχον equity λογαριασμού"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Χρήση:
equity = await get_equity(account)
print(f"Τρέχον Equity: ${equity:.2f}")
```

### 3) Έλεγχος επιπέδου περιθωρίου πριν τις συναλλαγές

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Ελέγχει αν το επίπεδο περιθωρίου είναι πάνω από το ελάχιστο όριο.

    Args:
        account: στιγμιότυπο MT5Account
        min_level: Ελάχιστο απαιτούμενο επίπεδο περιθωρίου (%)

    Returns:
        True αν το επίπεδο περιθωρίου είναι επαρκές

    Raises:
        ValueError: Αν το επίπεδο περιθωρίου είναι κάτω από το ελάχιστο
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Επίπεδο περιθωρίου: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Το επίπεδο περιθωρίου {margin_level:.2f}% είναι κάτω από το ελάχιστο {min_level:.2f}%"
        )

    return True

# Χρήση:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Ασφαλές για συναλλαγές")
except ValueError as e:
    print(f"[ERROR] Δεν είναι δυνατή η συναλλαγή: {e}")
```

### 4) Λήψη ελεύθερου περιθωρίου

```python
async def get_free_margin(account: MT5Account) -> float:
    """Λαμβάνει το διαθέσιμο ελεύθερο περιθώριο"""
    # Χωρίς deadline - χρησιμοποιεί το προεπιλεγμένο timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Χρήση:
free_margin = await get_free_margin(account)
print(f"Ελεύθερο περιθώριο: ${free_margin:.2f}")
```

### 5) Παρακολούθηση κυμαινόμενου κέρδους/ζημίας

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Παρακολουθεί το κυμαινόμενο P/L κάθε N δευτερόλεπτα"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Κυμαινόμενο P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Σφάλμα: {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_profit(account, interval=5.0)  # Ενημέρωση κάθε 5 δευτερόλεπτα
```

### 6) Έλεγχος πολλαπλών ιδιοτήτων διαδοχικά

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Λαμβάνει πλήρεις πληροφορίες περιθωρίου"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Λήψη χρησιμοποιημένου περιθωρίου
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Λήψη ελεύθερου περιθωρίου
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Λήψη επιπέδου περιθωρίου
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Χρήση:
info = await get_margin_info(account)
print(f"Πληροφορίες περιθωρίου:")
print(f"  Χρησιμοποιημένο: ${info.used_margin:.2f}")
print(f"  Ελεύθερο: ${info.free_margin:.2f}")
print(f"  Επίπεδο: {info.margin_level:.2f}%")

# Σημείωση: Για καλύτερη απόδοση, χρησιμοποιήστε το account_summary()
# για να λάβετε όλες τις ιδιότητες σε μία κλήση
```

### 7) Με συμβάν ακύρωσης

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Λαμβάνει το υπόλοιπο με υποστήριξη ακύρωσης"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Η λειτουργία ακυρώθηκε")
        raise

# Χρήση:
cancel_event = asyncio.Event()

# Έναρξη λειτουργίας
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Ακύρωση μετά από 1 δευτερόλεπτο
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Ακυρώθηκε από τον χρήστη")
```

---

## 🔧 Συνήθη μοτίβα

### Έλεγχος ασφαλών συναλλαγών

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Ελέγχει αν ο λογαριασμός έχει αρκετό ελεύθερο περιθώριο για συναλλαγές.

    Args:
        account: στιγμιότυπο MT5Account
        required_margin: Απαιτούμενο περιθώριο για τη συναλλαγή

    Returns:
        True αν υπάρχει επαρκές διαθέσιμο περιθώριο
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Ανεπαρκές περιθώριο: απαιτούνται ${required_margin:.2f}, διαθέσιμα ${free_margin:.2f}")
        return False

    print(f"[OK] Επαρκές περιθώριο: ${free_margin:.2f} διαθέσιμα")
    return True
```

### Σύστημα προειδοποίησης επιπέδου περιθωρίου

```python
async def check_margin_warning(account: MT5Account):
    """Ελέγχει το επίπεδο περιθωρίου και προειδοποιεί αν είναι πολύ χαμηλό"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Επίπεδο περιθωρίου {level:.2f}% - Επικείμενο stop out!")
    elif level < 200:
        print(f"[WARNING] Επίπεδο περιθωρίου {level:.2f}% - Ζώνη margin call")
    elif level < 500:
        print(f"[CAUTION] Επίπεδο περιθωρίου {level:.2f}% - Παρακολουθήστε στενά")
    else:
        print(f"[OK] Επίπεδο περιθωρίου {level:.2f}%")
```

### Έλεγχος υγείας λογαριασμού

```python
async def check_account_health(account: MT5Account):
    """Πλήρης έλεγχος υγείας λογαριασμού"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Λήψη όλων των κρίσιμων μετρικών
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Αναφορά υγείας λογαριασμού:")
    print(f"  Υπόλοιπο: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Κυμαινόμενο P/L: ${profit:+.2f}")
    print(f"  Επίπεδο περιθωρίου: {margin_level:.2f}%")

    # Βαθμολογία υγείας
    if margin_level > 500 and equity >= balance:
        print("  Κατάσταση: [HEALTHY]")
    elif margin_level > 200:
        print("  Κατάσταση: [MODERATE]")
    else:
        print("  Κατάσταση: [RISKY]")
```

---

## 📚 Δείτε επίσης

* [account_summary](./account_summary.md) - Λήψη όλων των ιδιοτήτων λογαριασμού σε μία κλήση (ΣΥΝΙΣΤΑΤΑΙ)
* [account_info_integer](./account_info_integer.md) - Λήψη συγκεκριμένων ακέραιων ιδιοτήτων λογαριασμού
* [account_info_string](./account_info_string.md) - Λήψη συγκεκριμένων ιδιοτήτων string λογαριασμού
