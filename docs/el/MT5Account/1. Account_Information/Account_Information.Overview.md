# MT5Account - Πληροφορίες λογαριασμού - Επισκόπηση

> Υπόλοιπο λογαριασμού, equity, περιθώριο, μόχλευση, νόμισμα και άλλες ιδιότητες λογαριασμού. Χρησιμοποιήστε αυτή τη σελίδα για να επιλέξετε το σωστό API για πρόσβαση στην κατάσταση του λογαριασμού.

## 📁 Τι βρίσκεται εδώ

* **[account_summary](./account_summary.md)** - **όλες οι πληροφορίες λογαριασμού** ταυτόχρονα (υπόλοιπο, equity, μόχλευση, πίστωση, ώρα server, κ.λπ.). **ΣΥΝΙΣΤΑΤΑΙ**
* **[account_info_double](./account_info_double.md)** - **μεμονωμένη τιμή double** από τον λογαριασμό (υπόλοιπο, equity, περιθώριο, κέρδος, πίστωση, επίπεδο περιθωρίου, κ.λπ.).
* **[account_info_integer](./account_info_integer.md)** - **μεμονωμένη ακέραια τιμή** από τον λογαριασμό (login, μόχλευση, λειτουργία συναλλαγών, εντολές ορίου, άδεια συναλλαγών, κ.λπ.).
* **[account_info_string](./account_info_string.md)** - **μεμονωμένη τιμή string** από τον λογαριασμό (όνομα, server, νόμισμα, εταιρεία).

---

## 📚 Οδηγοί βήμα προς βήμα

Θέλετε λεπτομερείς εξηγήσεις με ανάλυση του κώδικα γραμμή προς γραμμή; Δείτε αυτούς τους οδηγούς:

* **[account_summary - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Πώς λειτουργεί](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Με απλά λόγια

* **account_summary** - η **ολοκληρωμένη λύση** για πλήρες στιγμιότυπο λογαριασμού (υπόλοιπο, equity, μόχλευση, νόμισμα, κ.λπ.).
* **account_info_double** - λάβετε **μία αριθμητική ιδιότητα** όταν χρειάζεστε μόνο το υπόλοιπο ή το περιθώριο.
* **account_info_integer** - λάβετε **μία ακέραια ιδιότητα** όπως τον αριθμό login ή τη μόχλευση.
* **account_info_string** - λάβετε **μία ιδιότητα κειμένου** όπως το όνομα λογαριασμού ή το νόμισμα.

> Γενικός κανόνας: χρειάζεστε **πλήρες στιγμιότυπο** - `account_summary()`· χρειάζεστε **μία συγκεκριμένη τιμή** - `account_info_*` (double/integer/string).

---

## Γρήγορη επιλογή

| Αν χρειάζεστε                                         | Χρησιμοποιήστε            | Επιστρέφει                 | Βασικές είσοδοι                     |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Πλήρες στιγμιότυπο λογαριασμού (όλες οι τιμές)        | `account_summary`         | AccountSummaryData         | *(καμία)*                           |
| Μία αριθμητική τιμή (υπόλοιπο, equity, περιθώριο, κ.λπ.) | `account_info_double`  | Μία `float`                | Enum ιδιότητας (BALANCE, EQUITY, κ.λπ.) |
| Μία ακέραια τιμή (login, μόχλευση, κ.λπ.)             | `account_info_integer`    | Μία `int`                  | Enum ιδιότητας (LOGIN, LEVERAGE, κ.λπ.) |
| Μία τιμή κειμένου (όνομα, νόμισμα, server, κ.λπ.)     | `account_info_string`     | Μία `str`                  | Enum ιδιότητας (NAME, CURRENCY, κ.λπ.) |

---

## ℹ️ Παραπομπές & παγίδες

* **Επίπεδο περιθωρίου** - χρησιμοποιήστε `account_info_double(ACCOUNT_MARGIN_LEVEL)` για να το λάβετε ως ποσοστό.
* **Ελεύθερο περιθώριο** - χρησιμοποιήστε `account_info_double(ACCOUNT_MARGIN_FREE)` για το διαθέσιμο περιθώριο.
* **account_summary** περιλαμβάνει βασικές πληροφορίες (υπόλοιπο, equity, μόχλευση)· για το περιθώριο χρησιμοποιήστε `account_info_double`.
* Οι μέθοδοι **account_info_*** είναι ελαφρύτερες αν χρειάζεστε μόνο μία ιδιότητα.
* **Νόμισμα** - επηρεάζει τον τρόπο υπολογισμού των κερδών - ελέγχετε πάντα το νόμισμα του λογαριασμού.
* **Μόχλευση** - καθορίζει τις απαιτήσεις περιθωρίου - υψηλότερη μόχλευση = λιγότερο απαιτούμενο περιθώριο.
* **Deadline/timeout** - Θυμηθείτε να ορίσετε κατάλληλο deadline για τις ασύγχρονες κλήσεις.

---

## 🟢 Ελάχιστα παραδείγματα

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Λήψη πλήρους στιγμιότυπου λογαριασμού
summary = await account.account_summary()

print(f"Υπόλοιπο: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Μόχλευση: 1:{summary.account_leverage}")
```

```python
# Λήψη μεμονωμένης ιδιότητας - υπόλοιπο λογαριασμού
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Υπόλοιπο: ${balance:.2f}")
```

```python
# Λήψη μόχλευσης λογαριασμού
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Μόχλευση: 1:{leverage}")
```

```python
# Λήψη νομίσματος λογαριασμού
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Νόμισμα: {currency}")
```

```python
# Έλεγχος υγείας λογαριασμού
summary = await account.account_summary()

# Λήψη επιπέδου περιθωρίου (το account_summary δεν περιλαμβάνει περιθώριο, χρειάζεται ξεχωριστή κλήση)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Το επίπεδο περιθωρίου είναι κρίσιμο!")
elif margin_level < 200:
    print("[WARNING] Χαμηλό επίπεδο περιθωρίου")
else:
    print("[OK] Υγιές επίπεδο περιθωρίου")
```

```python
# Επικύρωση λογαριασμού πριν τις συναλλαγές
summary = await account.account_summary()

# Έλεγχος αν επιτρέπονται οι συναλλαγές
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Οι συναλλαγές είναι απενεργοποιημένες σε αυτόν τον λογαριασμό")

# Έλεγχος ελάχιστου υπολοίπου
if summary.account_balance < 100:
    raise ValueError(f"Το υπόλοιπο είναι πολύ χαμηλό: ${summary.account_balance:.2f}")

print(f"[OK] Ο λογαριασμός είναι έτοιμος για συναλλαγές")
print(f"   Υπόλοιπο: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Μόχλευση: 1:{summary.account_leverage}")
```

```python
# Παρακολούθηση του equity λογαριασμού σε πραγματικό χρόνο
async def monitor_equity(interval: float = 5.0):
    """Παρακολουθεί το equity κάθε N δευτερόλεπτα"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Κυμαινόμενο P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Λήψη όλων των στοιχείων λογαριασμού για καταγραφή
async def log_account_details():
    """Καταγράφει πλήρεις πληροφορίες λογαριασμού"""
    summary = await account.account_summary()

    # Λήψη πρόσθετων πληροφοριών περιθωρίου
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"ΣΤΟΙΧΕΙΑ ΛΟΓΑΡΙΑΣΜΟΥ")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Όνομα:          {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Λειτουργία:     {mode}")
    print(f"Νόμισμα:        {summary.account_currency}")
    print(f"Μόχλευση:       1:{summary.account_leverage}")
    print(f"")
    print(f"Υπόλοιπο:       ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Πίστωση:        ${summary.account_credit:,.2f}")
    print(f"Ελεύθερο περιθώριο: ${free_margin:,.2f}")
    print(f"Επίπεδο περιθωρίου: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Δείτε επίσης

* **Πληροφορίες συμβόλου:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - λήψη δεδομένων συμβόλου/αγοράς
* **Θέσεις & εντολές:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - διαχείριση θέσεων και εντολών
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - τοποθέτηση και διαχείριση συναλλαγών
