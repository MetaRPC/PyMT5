## symbol_select — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει πώς να χρησιμοποιήσετε τη χαμηλού επιπέδου ασύγχρονη μέθοδο `symbol_select()` για να **διαχειριστείτε το περιεχόμενο του Market Watch** — να προσθέτετε και να αφαιρείτε σύμβολα.

Το παράδειγμα υλοποιεί μια πρακτική εργασία: τον καθαρισμό του Market Watch από όλα τα σύμβολα εκτός από μια προκαθορισμένη λίστα.

---

## Υπογραφή μεθόδου

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Βασικά σημεία:

* Η μέθοδος είναι ασύγχρονη και καλείται με `await`
* `symbol` — όνομα του συμβόλου συναλλαγών
* Το `select=True` προσθέτει το σύμβολο στο Market Watch
* Το `select=False` αφαιρεί το σύμβολο από το Market Watch
* Η μέθοδος επιστρέφει το αποτέλεσμα της πράξης

---

## 🧩 Παράδειγμα κώδικα — Καθαρισμός του Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Αφαιρέθηκε: {symbol}")

    print(f"Αφαιρέθηκαν {len(removed)} σύμβολα από το Market Watch")
    return removed
```

Αυτό το παράδειγμα δείχνει την πρακτική χρήση της `symbol_select()` για τη διαχείριση της λίστας των εμφανιζόμενων συμβόλων.

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Λήψη του πλήθους των επιλεγμένων συμβόλων

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Σε αυτό το βήμα:

* ζητείται ο αριθμός των συμβόλων στο Market Watch
* αυτή η τιμή χρησιμοποιείται ως όριο της διάσχισης

---

### 2️⃣ Διάσχιση των συμβόλων βάσει δείκτη

```python
for i in range(total):
```

Ο κώδικας διατρέχει διαδοχικά όλα τα σύμβολα που είναι επί του παρόντος προστεθειμένα στο Market Watch.

---

### 3️⃣ Λήψη του ονόματος του συμβόλου

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Σε αυτό το βήμα:

* το όνομα του συμβόλου λαμβάνεται βάσει δείκτη
* το όνομα χρησιμοποιείται για τη λήψη απόφασης σχετικά με την αφαίρεση

---

### 4️⃣ Αφαίρεση του συμβόλου από το Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Αν το σύμβολο δεν βρίσκεται στη λίστα `keep_symbols`:

* η `symbol_select()` καλείται με `select=False`
* αποστέλλεται μια εντολή στο terminal για την αφαίρεση του συμβόλου από το Market Watch

---

### 5️⃣ Έλεγχος του αποτελέσματος της πράξης

```python
if data.success:
```

Η μέθοδος επιστρέφει ένα αντικείμενο με μια σημαία `success`:

* `True` — η πράξη ολοκληρώθηκε με επιτυχία
* `False` — η πράξη δεν ολοκληρώθηκε

Ο κώδικας του χρήστη αποφασίζει πώς θα ερμηνεύσει το αποτέλεσμα.

---

## Ο ρόλος της χαμηλού επιπέδου μεθόδου

Σαφές όριο ευθύνης:

**`symbol_select()`**:

* προσθέτει ή αφαιρεί ένα σύμβολο από το Market Watch
* εκτελεί μία συγκεκριμένη πράξη
* επιστρέφει το αποτέλεσμα της πράξης

**`cleanup_market_watch()`**:

* καθορίζει ποια σύμβολα θα διατηρηθούν
* διαχειρίζεται τη διάσχιση της λίστας
* αποφασίζει για την αφαίρεση
* συναθροίζει το αποτέλεσμα

---

## Σύνοψη

Αυτό το παράδειγμα απεικονίζει το μοτίβο διαχείρισης κατάστασης μέσω του χαμηλού επιπέδου API:

> **λήψη τρέχουσας κατάστασης → λήψη απόφασης → αλλαγή κατάστασης → έλεγχος αποτελέσματος**

Η μέθοδος `symbol_select()` εκτελεί μια ατομική πράξη προσθήκης ή αφαίρεσης ενός συμβόλου, ενώ όλη η λογική διαχείρισης του Market Watch υλοποιείται στην πλευρά του κώδικα του χρήστη.
