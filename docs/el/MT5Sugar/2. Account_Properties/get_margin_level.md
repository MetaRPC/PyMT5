# Λήψη επιπέδου περιθωρίου (`get_margin_level`)

> **Μέθοδος Sugar:** Επιστρέφει το ποσοστό επιπέδου περιθωρίου (Equity/Margin × 100) σε μία γραμμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_margin_level()`
* **Επιστρέφει:** Επίπεδο περιθωρίου ως `float` (ποσοστό)
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| *Καμία* | - | Δεν απαιτούνται παράμετροι |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `margin_level` | `float` | Ποσοστό επιπέδου περιθωρίου |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Ο λόγος του equity προς το χρησιμοποιημένο περιθώριο, εκφρασμένος ως ποσοστό.
* **Γιατί το χρειάζεστε:** Παρακολούθηση της υγείας του λογαριασμού και αποφυγή margin calls.
* **Τύπος:** Επίπεδο περιθωρίου = (Equity / Χρησιμοποιημένο περιθώριο) × 100

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_margin_level()
    ↓ καλεί
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ καλεί
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Καλεί την υπηρεσία με τη σταθερά ACCOUNT_MARGIN_LEVEL
2. **Επίπεδο Service:** Ζητά την ιδιότητα επιπέδου περιθωρίου
3. **Επίπεδο Account:** Κλήση gRPC στο τερματικό
4. **Αποτέλεσμα:** Προϋπολογισμένο επίπεδο περιθωρίου από το MT5

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Πότε να το χρησιμοποιείτε

**Παρακολούθηση κινδύνου** - Έλεγχος της ασφάλειας του λογαριασμού συνεχώς

**Αποτροπή stop-out** - Αποφυγή αναγκαστικού κλεισίματος θέσεων

**Διαχείριση θέσεων** - Απόφαση για το πότε να κλείσετε ή να μειώσετε θέσεις

**Όρια συναλλαγών** - Ορισμός ελάχιστων ορίων επιπέδου περιθωρίου

**Αυτοματοποιημένα συστήματα** - Ενεργοποίηση ειδοποιήσεων ή ενεργειών βάσει του επιπέδου

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασικός έλεγχος επιπέδου περιθωρίου

```python
margin_level = await sugar.get_margin_level()
print(f"Επίπεδο περιθωρίου: {margin_level:.2f}%")

if margin_level < 200:
    print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Χαμηλό επίπεδο περιθωρίου")
# Έξοδος: Επίπεδο περιθωρίου: 450.00%
```

---

### 2) Διαχείριση θέσεων βάσει κινδύνου

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("ΚΡΙΣΙΜΟ: Επικείμενο stop-out!")
    # Κλείσιμο ζημιογόνων θέσεων
    await sugar.close_all_positions()
elif margin_level < 200:
    print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Μειώστε την έκθεση")
    # Κλείσιμο 50% των θέσεων
elif margin_level > 500:
    print("Ασφαλές για συναλλαγή")
```

---

### 3) Πλήρης πίνακας ελέγχου περιθωρίου

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("ΠΙΝΑΚΑΣ ΥΓΕΙΑΣ ΠΕΡΙΘΩΡΙΟΥ")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Χρησιμοποιημένο περιθώριο: ${margin:>10,.2f}")
print(f"Ελεύθερο περιθώριο:        ${free_margin:>10,.2f}")
print(f"Επίπεδο περιθωρίου:        {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Κατάσταση: {status}")
```

---

## Σχετικές μέθοδοι

**Μέθοδοι ανάλυσης περιθωρίου:**

* `get_equity()` - Συνολική αξία λογαριασμού
* `get_margin()` - Χρησιμοποιημένο περιθώριο
* `get_free_margin()` - Διαθέσιμο περιθώριο
* `get_balance()` - Υπόλοιπο λογαριασμού
* `get_account_info()` - Όλα τα δεδομένα λογαριασμού με μία φορά

**Κατανόηση των επιπέδων περιθωρίου:**
```python
# Χειροκίνητος υπολογισμός
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Ή λάβετέ το απευθείας από το MT5
margin_level = await sugar.get_margin_level()

# Και τα δύο πρέπει να συμφωνούν
```

---

## Συνήθη λάθη

### 1) Μη κατανόηση των ορίων επιπέδου περιθωρίου

```python
# ΛΑΘΟΣ - αγνόηση των ορίων του broker
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Πρέπει να κλείσουν θέσεις")  # Πολύ αργά!

# ΣΩΣΤΟ - δράστε νωρίς
if margin_level < 200:
    print("Μειώστε την έκθεση τώρα")
elif margin_level < 100:
    print("ΚΡΙΣΙΜΟ: Κλείστε θέσεις αμέσως")
```

### 2) Αγνόηση της περίπτωσης μηδενικού περιθωρίου

```python
# ΛΑΘΟΣ - διαίρεση με το μηδέν όταν δεν υπάρχουν θέσεις
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Σφάλμα αν margin = 0!

# ΣΩΣΤΟ - χρησιμοποιήστε την get_margin_level() ή ελέγξτε πρώτα
margin_level = await sugar.get_margin_level()
# Ή χειροκίνητα με έλεγχο:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Συμβουλές

1. **Όρια του broker** - Τυπικά επίπεδα stop-out: 20-50%, margin call: 80-100%

2. **Παρακολουθήστε συνεχώς** - Στο live trading, ελέγχετε κάθε λίγα λεπτά

3. **Ορίστε ειδοποιήσεις** - Ενεργοποιήστε προειδοποιήσεις στο 200%, 150%, 100%

4. **Δράστε νωρίς** - Μην περιμένετε το margin call - μειώστε θέσεις στο 200%

5. **Μηδέν = Καμία θέση** - Το επίπεδο περιθωρίου είναι 0 όταν δεν έχετε ανοιχτές θέσεις

---

## 📚 Δείτε επίσης

- [get_margin](get_margin.md) - Λήψη χρησιμοποιημένου περιθωρίου
- [get_free_margin](get_free_margin.md) - Λήψη διαθέσιμου περιθωρίου για συναλλαγές
- [get_equity](get_equity.md) - Λήψη equity (υπόλοιπο + κυμαινόμενο P/L)
