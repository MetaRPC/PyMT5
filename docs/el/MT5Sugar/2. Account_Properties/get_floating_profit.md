# Λήψη κυμαινόμενου κέρδους (`get_floating_profit`)

> **Μέθοδος Sugar:** Επιστρέφει το συνολικό μη πραγματοποιημένο P/L από όλες τις ανοιχτές θέσεις.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_floating_profit()`
* **Επιστρέφει:** Κυμαινόμενο κέρδος/ζημία ως `float`
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| *Καμία* | - | Δεν απαιτούνται παράμετροι |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `profit` | `float` | Συνολικό κυμαινόμενο κέρδος (θετικό) ή ζημία (αρνητικό) |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Το άθροισμα του μη πραγματοποιημένου κέρδους/ζημίας από όλες τις ανοιχτές θέσεις.
* **Γιατί το χρειάζεστε:** Παρακολούθηση απόδοσης σε πραγματικό χρόνο χωρίς κλείσιμο θέσεων.
* **Τύπος:** Κυμαινόμενο P/L = Equity - Υπόλοιπο

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_floating_profit()
    ↓ καλεί
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ καλεί
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Καλεί την υπηρεσία με τη σταθερά ACCOUNT_PROFIT
2. **Επίπεδο Service:** Ζητά την ιδιότητα profit από τον λογαριασμό
3. **Επίπεδο Account:** Κλήση gRPC στο τερματικό
4. **Αποτέλεσμα:** Άθροισμα του P/L όλων των ανοιχτών θέσεων, ενημερώνεται με κάθε tick

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Πότε να το χρησιμοποιείτε

**Παρακολούθηση απόδοσης** - Παρακολούθηση κερδών χωρίς κλείσιμο

**Διαχείριση κινδύνου** - Έλεγχος αν οι ζημίες υπερβαίνουν τα όρια

**Αποφάσεις take profit** - Απόφαση για το πότε να κλείσετε κερδοφόρες θέσεις

**Παρακολούθηση stop loss** - Παρακολούθηση αν οι ζημίες είναι αποδεκτές

**Εμφάνιση σε πίνακα ελέγχου** - Προβολή του P/L λογαριασμού σε πραγματικό χρόνο

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασικός έλεγχος κυμαινόμενου P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Κέρδος: +${profit:.2f}")
else:
    print(f"Ζημία: ${profit:.2f}")

# Έξοδος: Κέρδος: +$125.50
```

---

### 2) Παρακολούθηση απόδοσης έναντι υπολοίπου

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Επαλήθευση: το equity πρέπει να ισούται με balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Αρχικό υπόλοιπο:  ${balance:.2f}")
print(f"Κυμαινόμενο P/L:  ${floating_pl:+.2f}")
print(f"Τρέχον equity:    ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Απόδοση:          {profit_percent:+.2f}%")
```

---

### 3) Διαχείριση κινδύνου - κλείσιμο αν υπερβληθεί το όριο ζημίας

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Υπόλοιπο:     ${balance:.2f}")
print(f"Κυμαινόμενο P/L: ${floating_pl:+.2f}")
print(f"Μέγιστη ζημία: -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Υπερβλήθηκε το όριο ζημίας - κλείσιμο όλων των θέσεων")
    await sugar.close_all_positions()
```

---

## Σχετικές μέθοδοι

**Μέθοδοι παρακολούθησης P/L:**

* `get_balance()` - Αρχικό κεφάλαιο + κλεισμένες συναλλαγές
* `get_equity()` - Υπόλοιπο + κυμαινόμενο P/L
* `get_total_profit()` - Ψευδώνυμο της get_floating_profit()
* `get_profit_by_symbol()` - P/L για συγκεκριμένο σύμβολο
* `get_profit()` - Ιστορικό κέρδος για μια περίοδο

**Σχέσεις P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Αυτά είναι ισοδύναμα:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Συνήθη λάθη

### 1) Σύγχυση κυμαινόμενου με πραγματοποιημένο κέρδος

```python
# ΛΑΘΟΣ - το κυμαινόμενο κέρδος ΔΕΝ είναι πραγματοποιημένο
floating_pl = await sugar.get_floating_profit()
print(f"Κέρδισα ${floating_pl:.2f}")  # Όχι ακόμα!

# ΣΩΣΤΟ - μόνο όταν κλείσουν οι θέσεις
balance_before = await sugar.get_balance()
# ... κλείσιμο θέσεων ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Πραγματοποιημένο κέρδος: ${realized_profit:.2f}")
```

### 2) Μη διαχείριση αρνητικών τιμών

```python
# ΛΑΘΟΣ - υπόθεση ότι το κέρδος είναι πάντα θετικό
profit = await sugar.get_floating_profit()
print(f"Κέρδος: ${profit:.2f}")  # Προκαλεί σύγχυση αν είναι αρνητικό!

# ΣΩΣΤΟ - εμφάνιση του προσήμου ρητά
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Κέρδος: +${profit:.2f}")
else:
    print(f"Ζημία: ${profit:.2f}")
```

---

## Συμβουλές

1. **Ενημερώνεται σε πραγματικό χρόνο** - Το κυμαινόμενο P/L αλλάζει με κάθε tick τιμής

2. **Δεν είναι πραγματοποιημένο μέχρι το κλείσιμο** - Το κυμαινόμενο κέρδος μπορεί να εξαφανιστεί πριν το κλείσιμο

3. **Χρήση για παρακολούθηση** - Παρακολουθήστε το αλλά μην βασίζεστε σε αυτό για αποφάσεις

4. **Τύπος equity** - Equity = Υπόλοιπο + Κυμαινόμενο P/L (πάντα)

5. **Παρακολούθηση ανά σύμβολο** - Χρησιμοποιήστε την `get_profit_by_symbol()` για μεμονωμένα σύμβολα

---

## 📚 Δείτε επίσης

- [get_equity](get_equity.md) - Λήψη equity (υπόλοιπο + κυμαινόμενο P/L)
- [get_balance](get_balance.md) - Λήψη τρέχοντος υπολοίπου λογαριασμού
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Λήψη κέρδους για συγκεκριμένο σύμβολο
