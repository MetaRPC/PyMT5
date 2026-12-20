# Λήψη ιδιοτήτων string λογαριασμού

> **Αίτημα:** συγκεκριμένη ιδιότητα λογαριασμού τύπου string από το τερματικό **MT5** με χρήση αναγνωριστικού ιδιότητας.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.account_info_string(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountInformation`
* **Ορισμός Proto:** `AccountInfoString` (ορίζεται στο `mt5-term-api-account-information.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountInformation`
* **Μέθοδος:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Πελάτης χαμηλού επιπέδου (generated):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Μόνο τα απαραίτητα

* **Τι είναι.** Ανάκτηση συγκεκριμένης ιδιότητας λογαριασμού τύπου string βάσει ID (όνομα, διακομιστής, νόμισμα, εταιρεία).
* **Γιατί το χρειάζεστε.** Λάβετε μεμονωμένες ιδιότητες κειμένου λογαριασμού χωρίς να ανακτήσετε όλα τα δεδομένα. Χρήσιμο για καταγραφή και διαμόρφωση.
* **Πότε να το χρησιμοποιείτε.** Χρησιμοποιήστε `account_summary()` για πολλαπλές ιδιότητες. Χρησιμοποιήστε αυτή τη μέθοδο για ερωτήματα μεμονωμένης ιδιότητας.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να υποβάλετε ερωτήματα για συγκεκριμένες ιδιότητες string λογαριασμού:

* Λήψη ονόματος κατόχου λογαριασμού
* Λήψη ονόματος διακομιστή συναλλαγών
* Λήψη νομίσματος λογαριασμού (USD, EUR, κ.λπ.)
* Λήψη ονόματος broker/εταιρείας
* Επαλήθευση σύνδεσης διακομιστή
* Καταγραφή στοιχείων λογαριασμού

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [account_info_string - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Μήνυμα αιτήματος:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Είσοδος

| Παράμετρος    | Τύπος                             | Περιγραφή                                               |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Αναγνωριστικό ιδιότητας που καθορίζει ποια ιδιότητα θα ανακτηθεί |
| `deadline`    | `datetime` (optional)             | Deadline για την κλήση gRPC (UTC datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Συμβάν για την ακύρωση της λειτουργίας                   |

**Επιλογές deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Με deadline (συνιστάται)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Με συμβάν ακύρωσης
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Χωρίς deadline (χρησιμοποιεί το προεπιλεγμένο timeout αν έχει ρυθμιστεί)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Έξοδος

| Πεδίο             | Τύπος    | Τύπος Python | Περιγραφή                                        |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Η τιμή της ζητούμενης ιδιότητας λογαριασμού       |

**Επιστρεφόμενη τιμή:** Η μέθοδος επιστρέφει απευθείας `str` (εξάγεται από `AccountInfoStringData.requested_value`).

---

## 🧱 Σχετικά enums (από proto)

> **Σημείωση:** Στον κώδικα Python, θα πρέπει να χρησιμοποιείτε την πλήρη διαδρομή κλάσης enum για ασφάλεια τύπων και σαφήνεια:
>
> **Συνιστάται:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Επίσης έγκυρο:** `account_info_pb2.ACCOUNT_CURRENCY` (άμεση πρόσβαση)
>
> Συνιστούμε την **πλήρη μορφή** για καλύτερη υποστήριξη IDE και για να αποφύγετε σύγχυση μεταξύ διαφορετικών τύπων ιδιοτήτων.

### `AccountInfoStringPropertyType`

Ορίζεται στο `mt5-term-api-account-information.proto`.

| Σταθερά | Τιμή | Περιγραφή |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Όνομα πελάτη |
| `ACCOUNT_SERVER` | 1 | Όνομα διακομιστή συναλλαγών |
| `ACCOUNT_CURRENCY` | 2 | Νόμισμα λογαριασμού (USD, EUR, κ.λπ.) |
| `ACCOUNT_COMPANY` | 3 | Όνομα της εταιρείας που εξυπηρετεί τον λογαριασμό |

**Χρήση σε Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Συνιστάται: χρησιμοποιήστε την πλήρη διαδρομή κλάσης enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Επίσης έγκυρο: άμεση πρόσβαση (αλλά λιγότερο σαφές)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Σημειώσεις & συμβουλές

* **Προτιμήστε το account_summary:** Για πολλαπλές ιδιότητες, χρησιμοποιήστε το `account_summary()` για να αποφύγετε πολλαπλές διαδρομές μετ' επιστροφής.
* **Απαιτείται σύνδεση:** Πρέπει να καλέσετε `connect_by_host_port()` ή `connect_by_server_name()` πριν χρησιμοποιήσετε αυτή τη μέθοδο.
* **Μορφή νομίσματος:** Το νόμισμα επιστρέφεται ως κωδικός 3 γραμμάτων (USD, EUR, GBP, κ.λπ.).

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη νομίσματος λογαριασμού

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

        # Λήψη νομίσματος
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Νόμισμα λογαριασμού: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Λήψη ονόματος κατόχου λογαριασμού

```python
async def get_account_name(account: MT5Account) -> str:
    """Λαμβάνει το όνομα κατόχου του λογαριασμού"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Χρήση:
name = await get_account_name(account)
print(f"Όνομα λογαριασμού: {name}")
```

### 3) Λήψη ονόματος διακομιστή συναλλαγών

```python
async def get_server_name(account: MT5Account) -> str:
    """Λαμβάνει το όνομα του διακομιστή συναλλαγών"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Χρήση:
server = await get_server_name(account)
print(f"Διακομιστής συναλλαγών: {server}")
```

### 4) Λήψη ονόματος εταιρείας broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Λαμβάνει το όνομα broker/εταιρείας"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Χρήση:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Καταγραφή στοιχείων λογαριασμού

```python
async def log_account_details(account: MT5Account):
    """Καταγράφει όλες τις ιδιότητες string του λογαριασμού"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Λήψη όλων των ιδιοτήτων string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Καταγραφή στοιχείων
    print(f"=" * 50)
    print(f"Στοιχεία λογαριασμού:")
    print(f"  Κάτοχος: {name}")
    print(f"  Διακομιστής: {server}")
    print(f"  Νόμισμα: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Χρήση:
await log_account_details(account)
```

### 6) Επαλήθευση σύνδεσης διακομιστή

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Επαληθεύει ότι είμαστε συνδεδεμένοι στον αναμενόμενο διακομιστή.

    Args:
        account: στιγμιότυπο MT5Account
        expected_server: Αναμενόμενο όνομα διακομιστή

    Returns:
        True αν είναι συνδεδεμένο στον σωστό διακομιστή
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Συνδεδεμένο στο {server}, αναμενόταν {expected_server}")
        return False

    print(f"[OK] Επιβεβαιώθηκε: Συνδεδεμένο στο {server}")
    return True

# Χρήση:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Λάθος διακομιστής!")
```

### 7) Μορφοποίηση βάσει νομίσματος

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Μορφοποιεί το υπόλοιπο με το σύμβολο νομίσματος του λογαριασμού.

    Args:
        account: στιγμιότυπο MT5Account
        balance: Ποσό υπολοίπου

    Returns:
        Μορφοποιημένη συμβολοσειρά υπολοίπου
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Αντιστοίχιση κωδικών νομίσματος σε σύμβολα
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Μορφοποίηση βάσει νομίσματος
    if currency == "JPY":
        # Το JPY δεν χρησιμοποιεί δεκαδικά ψηφία
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Χρήση:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Υπόλοιπο: {formatted}")  # Έξοδος: Υπόλοιπο: $10000.50
```

### 8) Δημιουργία κεφαλίδας συνεδρίας

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Λαμβάνει πλήρεις πληροφορίες συνεδρίας για καταγραφή"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Λήψη όλων των ιδιοτήτων string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Χρήση:
session = await get_session_info(account)
print(f"Η συνεδρία ξεκίνησε: {session.timestamp}")
print(f"Λογαριασμός: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Νόμισμα: {session.currency}")
```

---

## Συνήθη μοτίβα

### Αναγνώριση λογαριασμού

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Δημιουργεί μοναδικό αναγνωριστικό λογαριασμού για καταγραφή.

    Returns:
        Συμβολοσειρά αναγνωριστικού: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Χρήση:
account_id = await get_account_identifier(account)
print(f"Συναλλαγές ως: {account_id}")
# Έξοδος: Συναλλαγές ως: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Επικυρωτής νομίσματος

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Επικυρώνει ότι το νόμισμα λογαριασμού βρίσκεται στη λίστα επιτρεπόμενων.

    Args:
        account: στιγμιότυπο MT5Account
        allowed_currencies: Λίστα επιτρεπόμενων κωδικών νομίσματος (π.χ. ["USD", "EUR"])

    Returns:
        True αν το νόμισμα επιτρέπεται
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Το νόμισμα {currency} δεν επιτρέπεται. Επιτρεπόμενα: {allowed_currencies}")
        return False

    print(f"[OK] Το νόμισμα {currency} είναι έγκυρο")
    return True

# Χρήση:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Το νόμισμα λογαριασμού δεν υποστηρίζεται")
```

### Έλεγχος περιβάλλοντος διακομιστή

```python
async def get_environment(account: MT5Account) -> str:
    """
    Προσδιορίζει το περιβάλλον (production/demo) βάσει του ονόματος διακομιστή.

    Returns:
        "PRODUCTION", "DEMO", ή "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Χρήση:
env = await get_environment(account)
print(f"Περιβάλλον: {env}")

if env == "PRODUCTION":
    print("[WARNING] Συναλλαγές σε διακομιστή PRODUCTION!")
```

---

## 📚 Δείτε επίσης

* [account_summary](./account_summary.md) - Λήψη όλων των ιδιοτήτων λογαριασμού σε μία κλήση (ΣΥΝΙΣΤΑΤΑΙ)
* [account_info_double](./account_info_double.md) - Λήψη συγκεκριμένων ιδιοτήτων double λογαριασμού
* [account_info_integer](./account_info_integer.md) - Λήψη συγκεκριμένων ακέραιων ιδιοτήτων λογαριασμού
