# Αναφορά MT5 Return Codes (RetCodes) - Python

## 🛡️ Τι είναι το RetCode;

Το **RetCode** (Return Code) είναι ένας κωδικός κατάστασης που επιστρέφει το terminal MT5 μετά την εκτέλεση μιας λειτουργίας trading. Ο κωδικός υποδεικνύει επιτυχία ή τον λόγο αποτυχίας.

Τα RetCodes **εμφανίζονται μόνο σε μεθόδους trading** επειδή μόνο οι λειτουργίες trading περνούν από τον broker και μπορούν να απορριφθούν για διάφορους λόγους (ανεπαρκές περιθώριο, μη έγκυρη τιμή, κλειστή αγορά, κ.λπ.).

### Γρήγορο παράδειγμα: Σωστός χειρισμός RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Τοποθέτηση εντολής
result = await service.place_order(request)

# ✅ ΠΑΝΤΑ ελέγχετε ρητά το returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Επιτυχής συναλλαγή! Εντολή #{result.order}")
else:
    print(f"✗ Η συναλλαγή απέτυχε: {get_retcode_message(result.returned_code)}")
    # Παράδειγμα: "Insufficient funds" (10019) ή "Market closed" (10018)
```

**Βασικό σημείο:** Κανένα exception = το API δούλεψε, αλλά **ελέγξτε το RetCode** για να ξέρετε αν **η συναλλαγή πέτυχε**.

---

## Πηγή του RetCode

Τα RetCodes είναι **τυπικοί κωδικοί MQL5** που ορίζονται στην επίσημη τεκμηρίωση της MetaQuotes:

**Τεκμηρίωση MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Αυτοί οι κωδικοί είναι:

- **Ενοποιημένοι σε όλες τις γλώσσες** (C#, Python, Java, Node.js, Go, PHP)
- **Ενοποιημένοι με το terminal MT5** - επιστρέφονται απευθείας από τον trading server
- **Ορισμένοι σε protobuf** - επιστρέφονται ως `uint32` field `returned_code` στις δομές αποτελέσματος trading
- **Διαθέσιμοι ως σταθερές Python** - ορισμένοι στο `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Πού χρησιμοποιείται το RetCode στο API;

Το RetCode επιστρέφεται σε **όλες τις λειτουργίες trading** που τροποποιούν θέσεις ή εντολές:

### 1. OrderSend (Άνοιγμα εντολών)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Χρήση Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Η εντολή άνοιξε: #{ticket}")
except ApiError as e:
    # Έλεγχος αν είναι trade σφάλμα με RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Περιγραφή: {e.mql_error_trade_description()}")

# Χρήση Service API (μεσαίο επίπεδο)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Η εντολή άνοιξε! Ticket: {result.order}")
else:
    print(f"[X] Η εντολή απέτυχε: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (Τροποποίηση SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Χρήση Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP τροποποιήθηκαν με επιτυχία")
except ApiError as e:
    print(f"[X] Η τροποποίηση απέτυχε: {e.mql_error_trade_description()}")

# Χρήση Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP τροποποιήθηκαν με επιτυχία")
else:
    print(f"[X] Η τροποποίηση απέτυχε: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (Κλείσιμο θέσεων)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Χρήση Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Η θέση έκλεισε")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Η θέση έχει ήδη κλείσει")
    else:
        print(f"[X] Το κλείσιμο απέτυχε: {e}")

# Χρήση Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Η θέση έκλεισε")
```

---

## 👁️ Γιατί το RetCode μόνο στις μεθόδους Trading;

**Οι ενημερωτικές μέθοδοι** (λήψη τιμών, symbols, υπολοίπου) **ΔΕΝ επιστρέφουν RetCode** επειδή:

- Δεν περνούν από τον broker
- Δεν μπορούν να «απορριφθούν» - είτε υπάρχουν δεδομένα είτε υπάρχει σφάλμα gRPC
- Δουλεύουν με τοπικά δεδομένα του terminal

**Οι μέθοδοι trading** επιστρέφουν RetCode επειδή:

- Το request στέλνεται στον broker μέσω του trading server
- Ο broker επικυρώνει: περιθώριο, κανόνες symbol, ώρες trading, όρια
- Ο broker μπορεί να απορρίψει το request για δεκάδες λόγους
- Κάθε λόγος έχει τον δικό του μοναδικό κωδικό

---

## Πλήρης λίστα RetCode

### Κωδικοί επιτυχίας

| Κωδικός | Σταθερά Python | Περιγραφή | Πότε επιστρέφεται |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Το request ολοκληρώθηκε με επιτυχία** | Market order άνοιξε/έκλεισε |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Μερική εκτέλεση** | Εκτελέστηκε μόνο μέρος του όγκου |
| **10008** | `TRADE_RETCODE_PLACED` | **Η pending εντολή τοποθετήθηκε** | Εντολή Limit/Stop τοποθετήθηκε |

### Κωδικοί Requote (Συνιστάται επανάληψη)

| Κωδικός | Σταθερά Python | Περιγραφή | Ενέργεια |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Η τιμή άλλαξε, επαναλάβετε το request |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Η τιμή άλλαξε** | Παρόμοιο με requote, επαναλάβετε |

**Βοηθητική συνάρτηση:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Επανάληψη με ενημερωμένη τιμή
    pass
```

### ⚠️ Σφάλματα επικύρωσης request

| Κωδικός | Σταθερά Python | Περιγραφή | Συνηθισμένη αιτία |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Μη έγκυρο request** | Λανθασμένες παράμετροι |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Μη έγκυρος όγκος** | Όγκος < MinVolume ή > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Μη έγκυρη τιμή** | Η τιμή δεν ταιριάζει με τους κανόνες του symbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Μη έγκυρα stops** | SL/TP πολύ κοντά στην τιμή (ελέγξτε το StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Μη έγκυρη λήξη** | Λανθασμένη ώρα λήξης |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Μη έγκυρος τύπος filling εντολής** | Ο τύπος fill δεν επιτρέπεται |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Μη έγκυρος τύπος εντολής** | Ο τύπος εντολής απαγορεύεται για το symbol |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Μη έγκυρος όγκος κλεισίματος** | Ο όγκος κλεισίματος υπερβαίνει τον όγκο της θέσης |

### 🚫 Περιορισμοί Trading

| Κωδικός | Σταθερά Python | Περιγραφή | Λόγος |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Το trading είναι απενεργοποιημένο** | Το trading είναι απενεργοποιημένο για το symbol |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Η αγορά είναι κλειστή** | Εκτός ωρών trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Το autotrading απενεργοποιήθηκε από τον server** | Ο server απενεργοποίησε το auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Το autotrading απενεργοποιήθηκε από τον client** | Το terminal απενεργοποίησε το auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Μόνο real λογαριασμοί** | Η ενέργεια δεν είναι διαθέσιμη σε demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Επιτρέπονται μόνο long θέσεις** | Οι short θέσεις απαγορεύονται |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Επιτρέπονται μόνο short θέσεις** | Οι long θέσεις απαγορεύονται |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Επιτρέπεται μόνο κλείσιμο θέσεων** | Το άνοιγμα νέων θέσεων απαγορεύεται |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Κλείσιμο θέσης μόνο με κανόνα FIFO** | Εφαρμόζεται ο κανόνας FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Οι αντίθετες θέσεις απαγορεύονται** | Το hedging είναι απενεργοποιημένο |

### 💰 Όρια πόρων

| Κωδικός | Σταθερά Python | Περιγραφή | Λύση |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Ανεπαρκή κεφάλαια** | Ελέγξτε το ελεύθερο περιθώριο |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Όριο pending εντολών** | Κλείστε κάποιες pending εντολές |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Όριο όγκου** | Μειώστε τον όγκο της θέσης |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Όριο θέσεων** | Κλείστε κάποιες θέσεις |

### 🔄 Τεχνικά ζητήματα (Επαναλήψιμα)

| Κωδικός | Σταθερά Python | Περιγραφή | Επαναλήψιμο |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Σφάλμα επεξεργασίας** | Όχι |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout request** | Ναι |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Καμία τιμή** | Ναι |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Rate limiting** | Ναι (με καθυστέρηση) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Το request κλειδώθηκε για επεξεργασία** | Ναι |
| **10029** | `TRADE_RETCODE_FROZEN` | **Εντολή ή θέση παγωμένη** | Ναι |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Καμία σύνδεση** | Ναι |

**Βοηθητική συνάρτηση:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Ασφαλές για επανάληψη με exponential backoff
    await asyncio.sleep(2)
    # Επανάληψη λειτουργίας...
```

### Διαχείριση κατάστασης

| Κωδικός | Σταθερά Python | Περιγραφή | Σημασία |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Η κατάσταση της εντολής άλλαξε** | Η εντολή έχει ήδη τροποποιηθεί/κλείσει |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Καμία αλλαγή** | Νέες παράμετροι = τρέχουσες παράμετροι |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Η θέση έκλεισε** | Η θέση δεν υπάρχει |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Υπάρχει εντολή κλεισίματος** | Δεν μπορείτε να κλείσετε περισσότερο από τον όγκο της θέσης |

### ❌ Κωδικοί απόρριψης

| Κωδικός | Σταθερά Python | Περιγραφή | Λόγος |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Το request απορρίφθηκε** | Ο broker το απέρριψε |
| **10007** | `TRADE_RETCODE_CANCEL` | **Το request ακυρώθηκε** | Ακυρώθηκε από τον trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Η ενεργοποίηση pending εντολής απορρίφθηκε** | Η ενεργοποίηση απορρίφθηκε και ακυρώθηκε |

---

## Κεντρικός Error Handler (`package/MetaRpcMT5/helpers/errors.py`)

**Το PyMT5 παρέχει ένα κεντρικό module χειρισμού σφαλμάτων** που απλοποιεί την εργασία με τα RetCodes.

Αντί να ελέγχετε χειροκίνητα τους return codes και να γράφετε τα δικά σας μηνύματα σφάλματος, μπορείτε να χρησιμοποιήσετε τις ενσωματωμένες βοηθητικές συναρτήσεις από το `package/MetaRpcMT5/helpers/errors.py`:

### Τι περιέχει

Το module περιέχει:

- **Όλες τις σταθερές RetCode** (π.χ. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Βοηθητικές συναρτήσεις** για έλεγχο των return codes (`is_retcode_success`, `is_retcode_requote`, κ.λπ.)

- **Αναγνώσιμα μηνύματα σφάλματος** για όλα τα RetCodes

- **Έτοιμη λογική χειρισμού σφαλμάτων** για συνηθισμένα σενάρια

### Γιατί να το χρησιμοποιήσετε;

✅ **Χωρίς magic numbers** - Χρησιμοποιήστε ονομασμένες σταθερές αντί για `10009`, `10019`

✅ **Αυτόματες περιγραφές σφαλμάτων** - Λάβετε αναγνώσιμα μηνύματα για οποιοδήποτε RetCode

✅ **Έξυπνη κατηγοριοποίηση** - Αναγνωρίστε εύκολα requotes, επαναλήψιμα σφάλματα, κ.λπ.

✅ **Συνεπής χειρισμός σφαλμάτων** - Χρησιμοποιήστε την ίδια λογική σε ολόκληρο το έργο σας

### Πότε να ελέγχετε ρητά το RetCode

**ΚΡΙΣΙΜΟ:** **ΠΡΕΠΕΙ να ελέγχετε ρητά** το `returned_code` μετά από κάθε λειτουργία trading:

```python
# ❌ ΛΑΘΟΣ - Το να πιάνετε μόνο exceptions ΔΕΝ αρκεί!
try:
    result = await service.place_order(request)
    print(f"Η εντολή τοποθετήθηκε: {result.order}")  # ← Αυτό δεν σημαίνει επιτυχία!
except ApiError as e:
    print(f"Σφάλμα: {e}")

# ✅ ΣΩΣΤΟ - Πάντα ελέγχετε το returned_code
try:
    result = await service.place_order(request)

    # ΠΡΕΠΕΙ να ελέγξετε ρητά το RetCode
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Η εντολή τοποθετήθηκε: {result.order}")
    else:
        print(f"✗ Η εντολή απέτυχε: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Σφάλμα API: {e}")
```

**Γιατί;** Επειδή:

- Κανένα exception σημαίνει ότι **η κλήση API πέτυχε** (σύνδεση OK, το terminal απάντησε)

- Αλλά **ΔΕΝ** σημαίνει ότι **η συναλλαγή πέτυχε** (ο broker μπορεί να την απέρριψε)

- Πρέπει να ελέγξετε το `returned_code` για να ξέρετε το **πραγματικό αποτέλεσμα της συναλλαγής**

---

## Βοηθητικές συναρτήσεις Python

Το module `package/MetaRpcMT5/helpers/errors.py` παρέχει βοηθητικές συναρτήσεις για εργασία με τα RetCodes:

### is_retcode_success()

Ελέγχει αν το RetCode υποδεικνύει επιτυχή εκτέλεση συναλλαγής.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Χρήση
if is_retcode_success(result.returned_code):
    print("Επιτυχής συναλλαγή!")

# Επιστρέφει True μόνο για retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Ελέγχει αν το RetCode υποδεικνύει αλλαγή τιμής (requote) - ασφαλές για άμεση επανάληψη.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Χρήση
if is_retcode_requote(result.returned_code):
    print("Η τιμή άλλαξε, επανάληψη...")
    # Επανάληψη με ενημερωμένη τιμή

# Επιστρέφει True για 10004 ή 10020
```

### is_retcode_retryable()

Ελέγχει αν το RetCode υποδεικνύει προσωρινό σφάλμα - ασφαλές για επανάληψη με καθυστέρηση.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Χρήση
if is_retcode_retryable(result.returned_code):
    # Αυτά τα σφάλματα είναι προσωρινά, επανάληψη με καθυστέρηση
    await asyncio.sleep(2)
    # Επανάληψη λειτουργίας

# Επιστρέφει True για: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Επιστρέφει μια αναγνώσιμη περιγραφή για οποιοδήποτε RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Χρήση
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Σφάλμα: {get_retcode_message(result.returned_code)}")

# Επιστρέφει αναγνώσιμη περιγραφή για οποιοδήποτε RetCode
```

### check_retcode()

Εκτυπώνει μορφοποιημένο μήνυμα με υποδείξεις και επιστρέφει `True` σε επιτυχία.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Χρήση
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket εντολής: {result.order}")

# Εκτυπώνει μορφοποιημένο μήνυμα και χρήσιμες υποδείξεις για συνηθισμένα σφάλματα
```

---

## Παραδείγματα χρήσης

### Παράδειγμα 1: Βασική τοποθέτηση εντολής με έλεγχο RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Δημιουργία instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Σύνδεση στον server MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Δημιουργία service και sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Τοποθέτηση buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Έλεγχος RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Η εντολή άνοιξε με επιτυχία!")
            print(f"   Ticket: #{result.order}")
            print(f"   Όγκος: {result.volume:.2f} lots")
            print(f"   Τιμή: {result.price:.5f}")
        else:
            print(f"[X] Η εντολή απέτυχε!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Περιγραφή: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Παράδειγμα 2: Χειρισμός συνηθισμένων σφαλμάτων (δήλωση if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Η εντολή #{ticket} άνοιξε")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Ανεπαρκή κεφάλαια!")
        print("   Λύση: Μειώστε τον όγκο ή προσθέστε περιθώριο")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Η αγορά είναι κλειστή")
        print("   Λύση: Δοκιμάστε κατά τις ώρες trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP πολύ κοντά στην τιμή αγοράς")
        print("   Λύση: Αυξήστε την απόσταση (ελέγξτε το StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Μη έγκυρος όγκος")
        # Λήψη ορίων symbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Η τιμή άλλαξε, επανάληψη...")
        await asyncio.sleep(0.1)
        # Επανάληψη εντολής

    else:
        print(f"[X] Σφάλμα: {e.mql_error_trade_description()}")
```

### Παράδειγμα 3: Λογική επανάληψης για προσωρινά σφάλματα

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Τοποθέτηση εντολής με αυτόματη λογική επανάληψης."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Επιτυχία
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - άμεση επανάληψη
            if is_retcode_requote(retcode):
                print(f"Requote στην προσπάθεια {attempt}, επανάληψη...")
                await asyncio.sleep(0.1)
                continue

            # Επαναλήψιμο σφάλμα - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Προσωρινό σφάλμα στην προσπάθεια {attempt}, "
                      f"αναμονή {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Μόνιμο σφάλμα - διακοπή επαναλήψεων
            raise RuntimeError(
                f"Μόνιμο σφάλμα: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Άλλο σφάλμα (δίκτυο, κ.λπ.)
            raise

    raise RuntimeError(f"Αποτυχία μετά από {max_retries} προσπάθειες")

# Χρήση
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Η εντολή τοποθετήθηκε: #{ticket}")
except Exception as e:
    print(f"Αποτυχία τοποθέτησης εντολής: {e}")
```

### Παράδειγμα 4: Χρήση του check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# το check_retcode εκτυπώνει μορφοποιημένο μήνυμα και επιστρέφει True σε επιτυχία
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket εντολής: {result.order}")

# Έξοδος σε επιτυχία:
#   [OK] Order placement successful (RetCode: 10009)

# Έξοδος σε αποτυχία (π.χ. αγορά κλειστή):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Παράδειγμα 5: Τροποποίηση SL/TP με επικύρωση

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP ενημερώθηκαν με επιτυχία")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Τα νέα SL/TP ίδια με τα τρέχοντα - καμία ενέργεια")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Η θέση έχει ήδη κλείσει από SL/TP ή χειροκίνητα")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Μη έγκυρη απόσταση SL/TP")
        # Λήψη stop level του symbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Ελάχιστη απόσταση: {symbol_info.spread} points")

    else:
        print(f"[X] Η τροποποίηση απέτυχε: {get_retcode_message(retcode)}")
```

---

## Βέλτιστες πρακτικές

### ΝΑ ΚΑΝΕΤΕ:

1. **Πάντα ελέγχετε το returned_code** μετά από λειτουργίες trading
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Επιτυχία
       pass
   ```

2. **Χρησιμοποιήστε βοηθητικές συναρτήσεις** για καθαρότερο κώδικα
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Επαναλάβετε τα requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Επανάληψη με ενημερωμένη τιμή
       pass
   ```

4. **Ελέγξτε το περιθώριο πριν το trading** για να αποφύγετε το 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Ανεπαρκές περιθώριο!")
   ```

### ❌ ΜΗΝ ΚΑΝΕΤΕ:

1. **Μην αγνοείτε το returned_code** - το να πιάνετε μόνο exceptions ΔΕΝ αρκεί!
   ```python
   # ❌ ΛΑΘΟΣ - Επικίνδυνο! Αυτό μοιάζει με επιτυχία αλλά η συναλλαγή μπορεί να απέτυχε!
   try:
       result = await service.place_order(request)
       print(f"Εντολή: {result.order}")  # ← ΟΧΙ! Αυτό μπορεί να είναι 0 αν η συναλλαγή απέτυχε
       # Έλλειψη ελέγχου RetCode = σιωπηλές αποτυχίες!
   except ApiError:
       pass

   # ✅ ΣΩΣΤΟ - Πάντα ελέγχετε το returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Τώρα ΞΕΡΟΥΜΕ ότι η συναλλαγή πέτυχε
           print(f"Εντολή: {result.order}")
       else:
           # Η συναλλαγή απέτυχε - χειριστείτε το σφάλμα
           print(f"Απέτυχε: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Χειρισμός σφάλματος API/σύνδεσης
       print(f"Σφάλμα API: {e}")
   ```

2. **Μην χρησιμοποιείτε magic numbers** - χρησιμοποιήστε σταθερές
   ```python
   # ΛΑΘΟΣ:
   if retcode == 10009: ...

   # ΣΩΣΤΟ:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Μην επαναλαμβάνετε μόνιμα σφάλματα** (ανεπαρκές περιθώριο, κλειστή αγορά)
   ```python
   # Χρησιμοποιήστε το is_retcode_retryable() για έλεγχο
   if is_retcode_retryable(retcode):
       # Ασφαλές για επανάληψη
       pass
   ```

4. **Μην υποθέτετε ότι κανένα exception = επιτυχία**
   ```python
   # Πρέπει να ελέγξετε και το exception ΚΑΙ το RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Η συναλλαγή απέτυχε: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Χειρισμός σφάλματος
       pass
   ```

---

## ℹ️ Πίνακας γρήγορης αναφοράς

| Κατηγορία | RetCodes | Ενέργεια |
|----------|----------|--------|
| **Επιτυχία** | 10008, 10009, 10010 | Συνεχίστε κανονικά |
| **Requote** | 10004, 10020 | Επαναλάβετε άμεσα |
| **Προσωρινά** | 10012, 10021, 10024, 10028, 10029, 10031 | Επαναλάβετε με καθυστέρηση |
| **Επικύρωση** | 10013-10016, 10022, 10030, 10035, 10038 | Διορθώστε τις παραμέτρους |
| **Περιορισμοί** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Ελέγξτε τις συνθήκες trading |
| **Όρια** | 10019, 10033, 10034, 10040 | Μειώστε όγκο/θέσεις |
| **Κατάσταση** | 10023, 10025, 10036, 10039 | Ελέγξτε την τρέχουσα κατάσταση |
| **Απόρριψη** | 10006, 10007, 10041 | Ελέγξτε το request |
| **Τεχνικά** | 10011 | Επικοινωνήστε με την υποστήριξη |

---

## Αναφορά σταθερών

Όλες οι σταθερές RetCode ορίζονται στο `package/MetaRpcMT5/helpers/errors.py`:

```python
# Κωδικοί επιτυχίας
TRADE_RETCODE_SUCCESS = 0           # Επιτυχία (γενικό, σπάνια χρησιμοποιείται - προτιμήστε το DONE)
TRADE_RETCODE_DONE = 10009          # Το request ολοκληρώθηκε με επιτυχία
TRADE_RETCODE_DONE_PARTIAL = 10010  # Ολοκληρώθηκε μόνο μέρος του request
TRADE_RETCODE_PLACED = 10008        # Η εντολή τοποθετήθηκε (pending εντολή ενεργοποιήθηκε)

# Κωδικοί requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (η τιμή άλλαξε, χρειάζεται επανάληψη)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Οι τιμές άλλαξαν (ίδιο με requote)

# Κωδικοί απόρριψης request
TRADE_RETCODE_REJECT = 10006        # Το request απορρίφθηκε από τον server
TRADE_RETCODE_CANCEL = 10007        # Το request ακυρώθηκε από τον trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Μη έγκυρο request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Μη έγκυρος όγκος στο request
TRADE_RETCODE_INVALID_PRICE = 10015         # Μη έγκυρη τιμή στο request
TRADE_RETCODE_INVALID_STOPS = 10016         # Μη έγκυρα stops (SL/TP πολύ κοντά στην τιμή)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Μη έγκυρη ημερομηνία λήξης εντολής
TRADE_RETCODE_INVALID_FILL = 10030          # Μη έγκυρος τύπος filling εντολής
TRADE_RETCODE_INVALID_ORDER = 10035         # Λανθασμένος ή απαγορευμένος τύπος εντολής
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Μη έγκυρος όγκος κλεισίματος

# Alias συμβατότητας προς τα πίσω
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Κωδικοί περιορισμού trading
TRADE_RETCODE_TRADE_DISABLED = 10017    # Το trading είναι απενεργοποιημένο
TRADE_RETCODE_MARKET_CLOSED = 10018     # Η αγορά είναι κλειστή
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Το autotrading απενεργοποιήθηκε από τον server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Το autotrading απενεργοποιήθηκε από το client terminal
TRADE_RETCODE_ONLY_REAL = 10032         # Η λειτουργία επιτρέπεται μόνο σε live λογαριασμούς
TRADE_RETCODE_LONG_ONLY = 10042         # Επιτρέπονται μόνο long θέσεις
TRADE_RETCODE_SHORT_ONLY = 10043        # Επιτρέπονται μόνο short θέσεις
TRADE_RETCODE_CLOSE_ONLY = 10044        # Επιτρέπονται μόνο λειτουργίες κλεισίματος θέσεων
TRADE_RETCODE_FIFO_CLOSE = 10045        # Κλείσιμο θέσης μόνο με κανόνα FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Οι αντίθετες θέσεις απαγορεύονται (hedging απενεργοποιημένο)

# Κωδικοί ορίων πόρων
TRADE_RETCODE_NO_MONEY = 10019          # Ανεπαρκή χρήματα (ανεπαρκές περιθώριο)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Ο αριθμός των pending εντολών έφτασε το όριο
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Ο όγκος εντολών και θέσεων έφτασε το όριο
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Ο αριθμός ανοιχτών θέσεων έφτασε το όριο

# Κωδικοί τεχνικών προβλημάτων
TRADE_RETCODE_ERROR = 10011             # Σφάλμα επεξεργασίας request
TRADE_RETCODE_TIMEOUT = 10012           # Το request ακυρώθηκε λόγω timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Καμία τιμή για την επεξεργασία του request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Πολύ συχνά requests
TRADE_RETCODE_LOCKED = 10028            # Το request κλειδώθηκε για επεξεργασία
TRADE_RETCODE_FROZEN = 10029            # Εντολή ή θέση παγωμένη
TRADE_RETCODE_NO_CONNECTION = 10031     # Καμία σύνδεση με τον trade server

# Aliases συμβατότητας προς τα πίσω
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Κωδικοί διαχείρισης κατάστασης
TRADE_RETCODE_ORDER_CHANGED = 10023     # Η κατάσταση της εντολής άλλαξε κατά το request
TRADE_RETCODE_NO_CHANGES = 10025        # Καμία αλλαγή στο request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Η θέση με το καθορισμένο ID έχει ήδη κλείσει
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Υπάρχει ήδη εντολή κλεισίματος για τη θέση
TRADE_RETCODE_REJECT_CANCEL = 10041     # Η ενεργοποίηση pending εντολής απορρίφθηκε και ακυρώθηκε
```


## Άγνωστο αποτέλεσμα συναλλαγής (αποτυχία transport)

Μια κλήση trade — `order_send`, `order_modify`, `order_close` — μπορεί να αποτύχει σε επίπεδο **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` ή `INTERNAL`) **αφού το request ίσως έχει ήδη φτάσει στο terminal**. Η επαναποστολή του θα μπορούσε να τοποθετήσει μια **διπλή** συναλλαγή, οπότε το SDK **δεν** την επαναλαμβάνει αυτόματα — αντ' αυτού πετά `TradeOutcomeUnknownError`. Οι μη-trade (μόνο για ανάγνωση) κλήσεις εξακολουθούν να επαναλαμβάνονται/επανασυνδέονται διαφανώς.

Το `TradeOutcomeUnknownError` είναι ταυτόχρονα ένα `ApiError` (το `error_code` του είναι `"TRADE_OUTCOME_UNKNOWN"`) και ένα `grpc.aio.AioRpcError` του οποίου τα `code()` / `details()` φέρουν το αρχικό transport status, οπότε και το `except ApiError` και το `except grpc.RpcError` το πιάνουν. Το attribute `operation` του ονομάζει την κλήση που απέτυχε.

**Μην επαναποστέλλετε στα τυφλά.** Η εντολή μπορεί να εκτελέστηκε ή όχι. Συμφιλιώστε πρώτα με την πραγματική κατάσταση (`order_history`, `opened_orders`) και επαναποστείλτε μόνο αν επιβεβαιώσετε ότι η συναλλαγή δεν πέρασε.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Το transport απέτυχε ΑΦΟΥ το request ίσως έφτασε στο terminal - ΜΗΝ επαναποστέλλετε.
    # Συμφιλιώστε με order_history / opened_orders πριν από οποιαδήποτε επανάληψη.
    print(f"Άγνωστο αποτέλεσμα για {e.operation}: {e.code()} {e.details()}")
```
