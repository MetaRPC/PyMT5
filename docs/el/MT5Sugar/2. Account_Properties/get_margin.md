# Λήψη χρησιμοποιημένου περιθωρίου (`get_margin`)

> **Μέθοδος Sugar:** Επιστρέφει το χρησιμοποιημένο περιθώριο τη δεδομένη στιγμή (δεσμευμένα κεφάλαια) σε μία γραμμή.

**Πληροφορίες API:**

* **Μέθοδος:** `sugar.get_margin()`
* **Επιστρέφει:** Χρησιμοποιημένο περιθώριο ως `float`
* **Επίπεδο:** ΥΨΗΛΟ (MT5Sugar)

---

## Υπογραφή μεθόδου

```python
async def get_margin(self) -> float
```

---

## ℹ️ Είσοδος / Έξοδος

| Είσοδος | Τύπος | Περιγραφή |
|-------|------|-------------|
| *Καμία* | - | Δεν απαιτούνται παράμετροι |

| Έξοδος | Τύπος | Περιγραφή |
|--------|------|-------------|
| `margin` | `float` | Χρησιμοποιημένο περιθώριο τη δεδομένη στιγμή |

---

## 🏛️ Βασικά στοιχεία

* **Τι είναι:** Το άθροισμα του περιθωρίου που δεσμεύεται από όλες τις ανοιχτές θέσεις σας.
* **Γιατί το χρειάζεστε:** Έλεγχος του διαθέσιμου περιθωρίου πριν ανοίξετε νέες συναλλαγές, υπολογισμός επιπέδου περιθωρίου.
* **Τύπος:** Συνολικό περιθώριο που απαιτείται για τη διατήρηση των τρεχουσών ανοιχτών θέσεων.

---

## ⚡ Στο παρασκήνιο

```
MT5Sugar.get_margin()
    ↓ καλεί
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ καλεί
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ Τερματικό MT5
```

**Τι συμβαίνει:**

1. **Επίπεδο Sugar:** Καλεί την υπηρεσία με τη σταθερά ACCOUNT_MARGIN
2. **Επίπεδο Service:** Καλεί τον λογαριασμό με το property_id για το περιθώριο
3. **Επίπεδο Account:** Κλήση gRPC με το συγκεκριμένο enum ιδιότητας
4. **Αποτέλεσμα:** Χρησιμοποιημένο περιθώριο ως float

**Σχετικά αρχεία:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Πότε να το χρησιμοποιείτε

**Πριν τη συναλλαγή** - Έλεγχος αν έχετε ελεύθερο περιθώριο για νέες θέσεις

**Διαχείριση κινδύνου** - Παρακολούθηση της χρήσης περιθωρίου σε σχέση με το μέγεθος του λογαριασμού

**Υπολογισμός επιπέδου περιθωρίου** - Υπολογισμός (Equity / Margin) * 100

**Μέγεθος θέσης** - Διασφάλιση ότι δεν υπερβαίνετε τα όρια περιθωρίου

**Πολλαπλές θέσεις** - Παρακολούθηση της συνολικής δέσμευσης περιθωρίου

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασική χρήση

```python
margin = await sugar.get_margin()
print(f"Χρησιμοποιημένο περιθώριο: ${margin:.2f}")
# Έξοδος: Χρησιμοποιημένο περιθώριο: $500.00
```

---

### 2) Έλεγχος διαθέσιμου περιθωρίου πριν τη συναλλαγή

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Χρησιμοποιημένο περιθώριο: ${margin:.2f}")
print(f"Ελεύθερο περιθώριο:        ${free_margin:.2f}")

if free_margin < 100:
    print("Δεν υπάρχει αρκετό ελεύθερο περιθώριο για συναλλαγή")
```

---

### 3) Υπολογισμός επιπέδου περιθωρίου

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Επίπεδο περιθωρίου: {margin_level:.2f}%")

    if margin_level < 200:
        print("ΠΡΟΕΙΔΟΠΟΙΗΣΗ: Χαμηλό επίπεδο περιθωρίου")
    elif margin_level < 100:
        print("ΚΙΝΔΥΝΟΣ: Κίνδυνος stop-out!")
else:
    print("Καμία ανοιχτή θέση")
```

---

## Σχετικές μέθοδοι

**Μέθοδοι σχετικές με το περιθώριο:**

* `get_free_margin()` - Διαθέσιμο περιθώριο για συναλλαγές
* `get_margin_level()` - Ποσοστό επιπέδου περιθωρίου
* `get_equity()` - Τρέχουσα αξία λογαριασμού
* `calculate_required_margin()` - Υπολογισμός περιθωρίου για προγραμματισμένη συναλλαγή
* `get_account_info()` - Όλα τα δεδομένα λογαριασμού συμπεριλαμβανομένου του περιθωρίου

**Υπολογισμός περιθωρίου:**

```python
# Χειροκίνητος υπολογισμός
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Ή χρησιμοποιήστε αποκλειστικές μεθόδους
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Συνήθη λάθη

### 1) Σύγχυση περιθωρίου με υπόλοιπο

```python
# ΛΑΘΟΣ - το περιθώριο δεν είναι το υπόλοιπο
margin = await sugar.get_margin()
print(f"Έχω ${margin:.2f}")  # Αυτό είναι δεσμευμένο, όχι διαθέσιμο!

# ΣΩΣΤΟ - χρησιμοποιήστε υπόλοιπο ή equity
balance = await sugar.get_balance()
print(f"Υπόλοιπο: ${balance:.2f}")
```

### 2) Μη έλεγχος περιθωρίου πριν τη συναλλαγή

```python
# ΛΑΘΟΣ - άνοιγμα συναλλαγής χωρίς έλεγχο περιθωρίου
ticket = await sugar.buy_market("EURUSD", 1.0)  # Μπορεί να αποτύχει!

# ΣΩΣΤΟ - επαληθεύστε πρώτα το ελεύθερο περιθώριο
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Ανεπαρκές περιθώριο")
```

---

## Συμβουλές

1. **Μηδενικό περιθώριο = Καμία θέση** - Το περιθώριο είναι 0 όταν δεν έχετε ανοιχτές θέσεις

2. **Το περιθώριο αυξάνεται με τη μόχλευση** - Χαμηλότερη μόχλευση = περισσότερο απαιτούμενο περιθώριο

3. **Παρακολουθήστε το επίπεδο περιθωρίου** - Κρατήστε το επίπεδο περιθωρίου πάνω από 200% για ασφάλεια

4. **Χρησιμοποιήστε την get_free_margin()** - Απλούστερη από τον υπολογισμό equity - margin

5. **Υπολογίστε πριν τη συναλλαγή** - Χρησιμοποιήστε την `calculate_required_margin()` για τον σχεδιασμό συναλλαγών

---

## 📚 Δείτε επίσης

- [get_free_margin](get_free_margin.md) - Λήψη διαθέσιμου περιθωρίου για συναλλαγές
- [get_margin_level](get_margin_level.md) - Λήψη ποσοστού επιπέδου περιθωρίου
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Υπολογισμός απαιτούμενου περιθωρίου για μια συναλλαγή
