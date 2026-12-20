# Λήψη πληροφοριών λογαριασμού (`get_account_info`)

> **Μέθοδος Sugar:** Επιστρέφει πλήρεις πληροφορίες λογαριασμού ως δομημένο dataclass.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_account_info()`
* **Επιστρέφει:** dataclass `AccountInfo` με 10 πεδία
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| *Καμία* | - | Δεν απαιτούνται παράμετροι |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Πλήρεις πληροφορίες λογαριασμού |

**Πεδία του AccountInfo:**

- `login` (int) - Αριθμός λογαριασμού
- `balance` (float) - Υπόλοιπο λογαριασμού
- `equity` (float) - Τρέχον equity
- `profit` (float) - Κυμαινόμενο P/L
- `margin` (float) - Χρησιμοποιημένο περιθώριο
- `free_margin` (float) - Ελεύθερο περιθώριο
- `margin_level` (float) - Επίπεδο περιθωρίου %
- `leverage` (int) - Μόχλευση λογαριασμού
- `currency` (str) - Νόμισμα λογαριασμού
- `company` (str) - Όνομα broker

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Μία μέθοδος για τη λήψη ΟΛΩΝ των δεδομένων λογαριασμού με μία φορά.
* **Γιατί το χρειάζεστε:** Πιο αποδοτικό από την κλήση 10+ ξεχωριστών μεθόδων.
* **Πλεονέκτημα:** Μία κλήση API αντί για πολλαπλά αιτήματα.

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_account_info()
    ↓ καλεί
MT5Service.get_account_summary()
    ↓ καλεί πολλαπλά
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 κλήσεις εσωτερικά)
AccountHelperService + AccountInformationService
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Καλεί την υπηρεσία, περικλείει το αποτέλεσμα σε dataclass AccountInfo
2. **Επίπεδο Service:** Κάνει 5 εσωτερικές κλήσεις gRPC, επιστρέφει AccountSummary
3. **Επίπεδο Account:** Συνδυάζει account_summary() + 4 κλήσεις account_info_double()
4. **Αποτέλεσμα:** Πλήρες στιγμιότυπο λογαριασμού σε ένα dataclass

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Πότε να το χρησιμοποιείτε

**Πίνακας ελέγχου λογαριασμού** - Εμφάνιση όλων των μετρικών λογαριασμού

**Έλεγχοι κινδύνου** - Επαλήθευση πολλαπλών παραμέτρων με μία φορά

**Καταγραφή** - Αποτύπωση της πλήρους κατάστασης λογαριασμού

**Λήψη αποφάσεων** - Πρόσβαση σε όλα τα δεδομένα για τη λογική συναλλαγών

**Αποδοτικότητα** - Αντικατάσταση πολλαπλών μεμονωμένων κλήσεων

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη όλων των δεδομένων λογαριασμού με μία φορά

```python
info = await sugar.get_account_info()

print(f"Λογαριασμός:  {info.login}")
print(f"Υπόλοιπο:     ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Κέρδος:       ${info.profit:+.2f}")
print(f"Ελεύθερο περιθώριο:  ${info.free_margin:.2f}")
print(f"Επίπεδο περιθωρίου: {info.margin_level:.2f}%")
print(f"Μόχλευση:     1:{info.leverage}")
print(f"Νόμισμα:      {info.currency}")
```

---

### 2) Αποδοτική έναντι μη αποδοτικής προσέγγισης

```python
# ΜΗ ΑΠΟΔΟΤΙΚΟ - 6 ξεχωριστές κλήσεις
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# ΑΠΟΔΟΤΙΚΟ - 1 κλήση τα φέρνει όλα
info = await sugar.get_account_info()
# Πρόσβαση: info.balance, info.equity, info.margin, κ.λπ.
```

---

### 3) Πλήρης έλεγχος υγείας λογαριασμού

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ΑΝΑΦΟΡΑ ΥΓΕΙΑΣ ΛΟΓΑΡΙΑΣΜΟΥ")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Λογαριασμός:   {info.login}")
print(f"Νόμισμα:       {info.currency}")
print(f"Μόχλευση:      1:{info.leverage}")
print("-" * 50)
print(f"Υπόλοιπο:      ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Κέρδος/Ζημία:  ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Χρησιμοποιημένο περιθώριο: ${info.margin:>12,.2f}")
print(f"Ελεύθερο περιθώριο:        ${info.free_margin:>12,.2f}")
print(f"Επίπεδο περιθωρίου:        {info.margin_level:>11.2f}%")
print("=" * 50)

# Αξιολόγηση υγείας
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "ΧΑΜΗΛΟ ΠΕΡΙΘΩΡΙΟ"
else:
    status = "HEALTHY"

print(f"Κατάσταση: {status}")
```

---

## Σχετικές μέθοδοι

**Μεμονωμένοι getters (λιγότερο αποδοτικοί):**

* `get_balance()` - Μόνο το υπόλοιπο
* `get_equity()` - Μόνο το equity
* `get_margin()` - Μόνο το περιθώριο
* `get_free_margin()` - Μόνο το ελεύθερο περιθώριο
* `get_margin_level()` - Μόνο το επίπεδο περιθωρίου
* `get_floating_profit()` - Μόνο το κυμαινόμενο P/L

**Βέλτιστη πρακτική:**

```python
# Αν χρειάζεστε 1-2 τιμές:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Αν χρειάζεστε 3+ τιμές:
info = await sugar.get_account_info()
# Χρησιμοποιήστε info.balance, info.equity, info.margin, κ.λπ.
```

---

## Συνήθη λάθη

### 1) Πολλαπλές κλήσεις όταν αρκεί μία

```python
# ΛΑΘΟΣ - σπάταλο
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 ξεχωριστές διαδρομές μετ' επιστροφής gRPC!

# ΣΩΣΤΟ - αποδοτικό
info = await sugar.get_account_info()
# 1 κλήση, πρόσβαση σε όλα τα πεδία
```

### 2) Μη σωστή χρήση του dataclass

```python
# ΛΑΘΟΣ - αναδημιουργία αυτού που υπάρχει ήδη
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Απλώς χρησιμοποιήστε το info απευθείας!

# ΣΩΣΤΟ - χρήση του dataclass ως έχει
info = await sugar.get_account_info()
print(f"Υπόλοιπο: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

---

## Συμβουλές

1. **Χρήση για πίνακες ελέγχου** - Ιδανικό για εμφάνιση της πλήρους κατάστασης λογαριασμού

2. **Cache για αποδοτικότητα** - Αν χρειάζεστε πολλαπλά πεδία, καλέστε μία φορά και επαναχρησιμοποιήστε

3. **Οφέλη του dataclass** - Υποδείξεις τύπων, αυτόματη συμπλήρωση στο IDE

4. **Έλεγχος υγείας περιθωρίου** - Χρησιμοποιήστε τα `margin_level` και `free_margin` για παρακολούθηση κινδύνου

5. **Πλεονέκτημα μίας κλήσης** - Πιο αποδοτικό από πολλαπλές μεμονωμένες κλήσεις μεθόδων

---

## 📚 Δείτε επίσης

- [get_balance](get_balance.md) - Λήψη τρέχοντος υπολοίπου λογαριασμού
- [get_equity](get_equity.md) - Λήψη equity (υπόλοιπο + κυμαινόμενο P/L)
- [get_margin](get_margin.md) - Λήψη χρησιμοποιημένου περιθωρίου
