# Λήψη ελεύθερου περιθωρίου (`get_free_margin`)

> **Μέθοδος Sugar:** Επιστρέφει το διαθέσιμο περιθώριο για νέες θέσεις σε μία γραμμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_free_margin()`
* **Επιστρέφει:** Ελεύθερο περιθώριο ως `float`
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| *Καμία* | - | Δεν απαιτούνται παράμετροι |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `free_margin` | `float` | Διαθέσιμο περιθώριο για συναλλαγές |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Το equity μείον το χρησιμοποιημένο περιθώριο - τα κεφάλαια που είναι διαθέσιμα για το άνοιγμα νέων θέσεων.
* **Γιατί το χρειάζεστε:** Επαληθεύστε ότι έχετε αρκετό περιθώριο πριν ανοίξετε συναλλαγές.
* **Τύπος:** Ελεύθερο περιθώριο = Equity - Χρησιμοποιημένο περιθώριο

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_free_margin()
    ↓ καλεί
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ καλεί
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Καλεί την υπηρεσία με τη σταθερά ACCOUNT_MARGIN_FREE
2. **Επίπεδο Service:** Ζητά τη συγκεκριμένη ιδιότητα από τον λογαριασμό
3. **Επίπεδο Account:** Κλήση gRPC με το enum ιδιότητας
4. **Αποτέλεσμα:** Διαθέσιμο περιθώριο υπολογισμένο από το MT5

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Πότε να το χρησιμοποιείτε

**Πριν τη συναλλαγή** - Ελέγχετε πάντα πριν ανοίξετε νέες θέσεις

**Μέγεθος θέσης** - Υπολογισμός του μέγιστου ασφαλούς όγκου

**Διαχείριση κινδύνου** - Διασφάλιση επαρκούς αποθέματος περιθωρίου

**Πολλαπλές εντολές** - Επαλήθευση περιθωρίου για προγραμματισμένες συναλλαγές

**Αποφυγή αποτυχιών** - Αποφυγή σφαλμάτων "not enough money"

---

## 🔗 Παραδείγματα χρήσης

### 1) Έλεγχος πριν το άνοιγμα θέσης

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Ανεπαρκές περιθώριο για συναλλαγή")
    return

# Ασφαλές να συνεχίσετε
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Υπολογισμός μέγιστου μεγέθους θέσης

```python
free_margin = await sugar.get_free_margin()
# Υποθέστε ότι 1 lot απαιτεί ~1000 περιθώριο
max_lots = free_margin / 1000

print(f"Ελεύθερο περιθώριο: ${free_margin:.2f}")
print(f"Μέγιστα lots:       {max_lots:.2f}")

# Καλύτερα: χρησιμοποιήστε την calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Παρακολούθηση υγείας περιθωρίου

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Χρησιμοποιημένο περιθώριο: ${margin:.2f}")
print(f"Ελεύθερο περιθώριο:        ${free_margin:.2f}")
print(f"Επίπεδο περιθωρίου: {margin_level:.0f}%")

if free_margin < 500:
    print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Χαμηλό ελεύθερο περιθώριο!")
```

---

## Σχετικές μέθοδοι

**Μέθοδοι σχετικές με το περιθώριο:**

* `get_margin()` - Χρησιμοποιημένο περιθώριο τη δεδομένη στιγμή
* `get_equity()` - Συνολική αξία λογαριασμού
* `get_margin_level()` - Ποσοστό επιπέδου περιθωρίου
* `calculate_required_margin()` - Υπολογισμός περιθωρίου για προγραμματισμένη συναλλαγή
* `can_open_position()` - Επικύρωση αν η συναλλαγή είναι δυνατή

**Μοτίβο ελέγχου περιθωρίου:**
```python
# Χειροκίνητος έλεγχος
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Ασφαλές για συναλλαγή
    pass

# Ή χρησιμοποιήστε τον βοηθό
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Συνήθη λάθη

### 1) Μη έλεγχος περιθωρίου πριν τη συναλλαγή

```python
# ΛΑΘΟΣ - συναλλαγή χωρίς έλεγχο περιθωρίου
ticket = await sugar.buy_market("EURUSD", 1.0)  # Μπορεί να αποτύχει!

# ΣΩΣΤΟ - επαληθεύστε πρώτα το ελεύθερο περιθώριο
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Πρόχειρη εκτίμηση
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Χρήση παρωχημένης τιμής περιθωρίου

```python
# ΛΑΘΟΣ - έλεγχος μία φορά και επαναχρησιμοποίηση
free_margin = await sugar.get_free_margin()
# ... αργότερα ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Το περιθώριο μπορεί να έχει αλλάξει!

# ΣΩΣΤΟ - έλεγχος πριν από κάθε συναλλαγή
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Συμβουλές

1. **Ελέγχετε πάντα** - Μην κάνετε ποτέ συναλλαγή χωρίς να επαληθεύσετε το ελεύθερο περιθώριο

2. **Χρησιμοποιήστε την calculate_required_margin()** - Πιο ακριβής από τις πρόχειρες εκτιμήσεις

3. **Κρατήστε απόθεμα** - Μη χρησιμοποιείτε το 100% του ελεύθερου περιθωρίου (κρατήστε 20-30% για ασφάλεια)

4. **Αλλαγές περιθωρίου** - Το ελεύθερο περιθώριο ενημερώνεται με κάθε tick τιμής

5. **Χρησιμοποιήστε την can_open_position()** - Συνδυάζει τον έλεγχο περιθωρίου με άλλες επικυρώσεις

---

## 📚 Δείτε επίσης

- [get_margin](get_margin.md) - Λήψη χρησιμοποιημένου περιθωρίου
- [get_margin_level](get_margin_level.md) - Λήψη ποσοστού επιπέδου περιθωρίου
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Υπολογισμός απαιτούμενου περιθωρίου για μια συναλλαγή
