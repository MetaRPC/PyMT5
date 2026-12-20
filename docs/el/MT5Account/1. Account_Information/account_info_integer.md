# Λήψη ακέραιων ιδιοτήτων λογαριασμού

> **Αίτημα:** συγκεκριμένη ιδιότητα λογαριασμού τύπου integer από το τερματικό **MT5** με χρήση αναγνωριστικού ιδιότητας.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.account_info_integer(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountInformation`
* **Ορισμός Proto:** `AccountInfoInteger` (ορίζεται στο `mt5-term-api-account-information.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountInformation`
* **Μέθοδος:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανάκτηση συγκεκριμένης ιδιότητας λογαριασμού τύπου integer βάσει ID (login, μόχλευση, λειτουργία συναλλαγών, κ.λπ.).
* **Γιατί το χρειάζεστε.** Λάβετε μεμονωμένες ρυθμίσεις λογαριασμού χωρίς να ανακτήσετε όλα τα δεδομένα. Χρήσιμο για ελέγχους διαμόρφωσης.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε `account_summary()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μεμονωμένης ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες ακέραιες ιδιότητες λογαριασμού:

* Λήψη αριθμού login λογαριασμού
* Έλεγχος μόχλευσης λογαριασμού
* Επαλήθευση δικαιωμάτων συναλλαγών (επιτρεπόμενες συναλλαγές, επιτρεπόμενος expert)
* Έλεγχος λειτουργίας συναλλαγών λογαριασμού (demo/real/contest)
* Λήψη ορίου μέγιστων εκκρεμών εντολών
* Επαλήθευση λειτουργίας υπολογισμού περιθωρίου
* Έλεγχος ρυθμίσεων FIFO close και hedge

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [account_info_integer - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Μήνυμα αιτήματος:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                             | Περιγραφή                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Αναγνωριστικό ιδιότητας που καθορίζει ποια ιδιότητα θα ανακτηθεί |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                   |

**Επιλογές deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Με deadline (συνιστάται)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Με συμβάν ακύρωσης
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Χωρίς deadline (χρησιμοποιεί το προεπιλεγμένο timeout αν έχει ρυθμιστεί)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Έξοδος

| Πεδίο             | Τύπος   | Τύπος Python | Περιγραφή                                        |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Η τιμή της ζητούμενης ιδιότητας λογαριασμού       |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει απευθείας `int` (εξάγεται από `AccountInfoIntegerData.requested_value`).

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Οι πίνακες εμφανίζουν απλοποιημένα ονόματα σταθερών για ευκολία ανάγνωσης.
> Στον κώδικα Python, μπορείτε να χρησιμοποιήσετε είτε την πλήρη είτε τη σύντομη μορφή:
>
> **Πλήρης μορφή:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Σύντομη μορφή:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Και οι δύο μορφές είναι έγκυρες στο Python protobuf. Συνιστούμε τη **σύντομη μορφή** για απλότητα.

### `AccountInfoIntegerPropertyType`

Ορίζεται στο `mt5-term-api-account-information.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Αριθμός λογαριασμού |
| `ACCOUNT_TRADE_MODE` | 1 | Λειτουργία συναλλαγών λογαριασμού (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Μόχλευση λογαριασμού |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Μέγιστος επιτρεπόμενος αριθμός ενεργών εκκρεμών εντολών |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Λειτουργία για τον ορισμό του ελάχιστου επιτρεπόμενου περιθωρίου |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Επιτρεπόμενη συναλλαγή για τον τρέχοντα λογαριασμό |
| `ACCOUNT_TRADE_EXPERT` | 6 | Επιτρεπόμενη συναλλαγή για ένα Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Λειτουργία υπολογισμού περιθωρίου |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Αριθμός ψηφίων μετά την υποδιαστολή για το νόμισμα λογαριασμού |
| `ACCOUNT_FIFO_CLOSE` | 9 | Σημαία ότι μια θέση μπορεί να κλείσει μόνο με τον κανόνα FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Το hedging επιτρέπεται |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Πρόσβαση στις σταθερές απευθείας
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# ή χρησιμοποιήστε το πλήρες όνομα enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Αυτόματη επανασύνδεση:** Όλες οι μέθοδοι `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** Αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του server).
* **Προτιμήστε το account_summary:** Για πολλαπλές ιδιότητες, χρησιμοποιήστε το `account_summary()` για να αποφύγετε πολλαπλές διαδρομές μετ' επιστροφής.
* **Απαιτείται σύνδεση:** Πρέπει να καλέσετε `connect_by_host_port()` ή `connect_by_server_name()` πριν χρησιμοποιήσετε αυτή τη μέθοδο.
* **Τιμές boolean:** Ιδιότητες όπως `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` επιστρέφουν 1 (true) ή 0 (false).
* **Ασφάλεια νημάτων:** Όλες οι ασύγχρονες μέθοδοι μπορούν να κληθούν με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.
* **Χειρισμός UUID:** Το UUID του στιγμιότυπου τερματικού δημιουργείται αυτόματα από τον server αν δεν παρέχεται. 
  Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη μόχλευσης λογαριασμού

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

        # Λήψη μόχλευσης
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Μόχλευση λογαριασμού: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Λήψη αριθμού login λογαριασμού

```python
async def get_account_login(account: MT5Account) -> int:
    """Λαμβάνει τον αριθμό login του λογαριασμού"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Χρήση:
login = await get_account_login(account)
print(f"Login λογαριασμού: {login}")
```

### 3) Έλεγχος αν επιτρέπονται οι συναλλαγές

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Ελέγχει αν επιτρέπονται οι συναλλαγές για αυτόν τον λογαριασμό.

    Returns:
        True αν επιτρέπονται οι συναλλαγές, False διαφορετικά
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Επιστρέφει 1 (true) ή 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Οι συναλλαγές επιτρέπονται")
    else:
        print("[ERROR] Οι συναλλαγές είναι απενεργοποιημένες")

    return is_allowed

# Χρήση:
if await is_trading_allowed(account):
    # Τοποθέτηση εντολών
    pass
else:
    print("Δεν είναι δυνατή η συναλλαγή σε αυτόν τον λογαριασμό")
```

### 4) Έλεγχος δικαιωμάτων Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Ελέγχει αν επιτρέπεται στα Expert Advisors να κάνουν συναλλαγές"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Χρήση:
if await is_ea_allowed(account):
    print("[OK] Τα Expert Advisors μπορούν να κάνουν συναλλαγές")
else:
    print("[ERROR] Τα Expert Advisors είναι απενεργοποιημένα")
```

### 5) Λήψη ορίου μέγιστων εκκρεμών εντολών

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Λαμβάνει τον μέγιστο επιτρεπόμενο αριθμό εκκρεμών εντολών"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Χρήση:
max_orders = await get_max_pending_orders(account)
print(f"Μέγιστες εκκρεμείς εντολές: {max_orders}")

if max_orders == 0:
    print("[WARNING] Χωρίς όριο στις εκκρεμείς εντολές (ή απεριόριστες)")
```

### 6) Έλεγχος τύπου λογαριασμού (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Λαμβάνει τη λειτουργία συναλλαγών του λογαριασμού.

    Returns:
        "DEMO", "CONTEST", ή "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Αντιστοίχιση σε αναγνώσιμα ονόματα
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Τύπος λογαριασμού: {mode_name}")

    return mode_name

# Χρήση:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Εκτέλεση σε demo λογαριασμό")
elif account_type == "REAL":
    print("[CRITICAL] Εκτέλεση σε real λογαριασμό - προσοχή!")
```

### 7) Έλεγχος ρυθμίσεων hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Ελέγχει αν είναι ενεργοποιημένα το hedging και το FIFO close"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Έλεγχος αν επιτρέπεται το hedging
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Έλεγχος κανόνα FIFO close
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Ρυθμίσεις hedging:")
    print(f"  Hedging επιτρέπεται: {'Ναι' if hedge_allowed else 'Όχι'}")
    print(f"  FIFO close: {'Ενεργοποιημένο' if fifo_close else 'Απενεργοποιημένο'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Χρήση:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Μπορείτε να ανοίξετε αντίθετες θέσεις στο ίδιο σύμβολο")
else:
    print("[INFO] Δεν είναι δυνατό το hedging - μόνο λειτουργία netting")
```

---

## Συνήθη μοτίβα

### Επικύρωση πριν τη συναλλαγή

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Επικυρώνει ότι ο λογαριασμός είναι έτοιμος για συναλλαγές.

    Returns:
        True αν ο λογαριασμός είναι έτοιμος για συναλλαγές
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Έλεγχος αν επιτρέπονται οι συναλλαγές
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Οι συναλλαγές είναι απενεργοποιημένες σε αυτόν τον λογαριασμό")
        return False

    # Έλεγχος αν η μόχλευση είναι λογική
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Μη έγκυρη ρύθμιση μόχλευσης")
        return False

    print(f"[OK] Ο λογαριασμός είναι έτοιμος για συναλλαγές (Μόχλευση: 1:{leverage})")
    return True
```

### Έλεγχος τύπου λογαριασμού

```python
async def require_demo_account(account: MT5Account):
    """Διασφαλίζει ότι εκτελούμαστε σε demo λογαριασμό (έλεγχος ασφαλείας)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Αυτό το script απαιτεί λογαριασμό DEMO! Τρέχουσα λειτουργία: {trade_mode}"
        )

    print("[OK] Επιβεβαιώθηκε: Εκτέλεση σε λογαριασμό DEMO")
```

---

## 📚 Δείτε επίσης

* [account_summary](./account_summary.md) - Λήψη όλων των ιδιοτήτων λογαριασμού σε μία κλήση (ΣΥΝΙΣΤΑΤΑΙ)
* [account_info_double](./account_info_double.md) - Λήψη συγκεκριμένων ιδιοτήτων double λογαριασμού
* [account_info_string](./account_info_string.md) - Λήψη συγκεκριμένων ιδιοτήτων string λογαριασμού
