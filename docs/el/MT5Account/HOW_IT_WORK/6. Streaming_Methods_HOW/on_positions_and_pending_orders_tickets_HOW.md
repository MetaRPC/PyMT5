## on_positions_and_pending_orders_tickets — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα παρουσιάζει ένα **πλήρες σενάριο χρήσης** της streaming χαμηλού επιπέδου μεθόδου `on_positions_and_pending_orders_tickets()` για την παρακολούθηση των αλλαγών στην κατάσταση συναλλαγών του λογαριασμού και τη μετατροπή αυτών των αλλαγών σε γεγονότα που ορίζει ο χρήστης.

Βασική ιδέα του παραδείγματος:

> Ο server **δεν αναφέρει τι ακριβώς συνέβη** — επιστρέφει μόνο την τρέχουσα κατάσταση.
> Όλη η ερμηνεία εκτελείται στην πλευρά του client.

---

## Υπογραφή μεθόδου

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Παράδειγμα κώδικα — Καταγραφέας αλλαγών ticket σε αρχείο

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Αναλυτική επεξήγηση βήμα προς βήμα

---

### 1️⃣ Αρχικοποίηση της κατάστασης του χρήστη

```python
prev_positions = set()
prev_orders = set()
```

Ο κώδικας του χρήστη δημιουργεί εκ των προτέρων **τοπική κατάσταση**, η οποία θα χρησιμοποιηθεί για σύγκριση.

Η μέθοδος του API **δεν αποθηκεύει ιστορικό** και δεν γνωρίζει τίποτα για προηγούμενες κλήσεις.

---

### 2️⃣ Άνοιγμα του αρχείου καταγραφής

```python
with open('ticket_changes.log', 'w') as logfile:
```

Αυτό είναι καθαρά ευθύνη του χρήστη:

* μορφή αρχείου
* μέθοδος αποθήκευσης
* πολιτική εγγραφής

Το API δεν συμμετέχει σε αυτό.

---

### 3️⃣ Εγγραφή στις streaming ενημερώσεις

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Σε αυτό το στάδιο:

* δημιουργείται ένα μακρόβιο stream
* ο server στέλνει περιοδικά ένα **πλήρες στιγμιότυπο**
* ο βρόχος συνεχίζεται μέχρι την ακύρωση

---

### 4️⃣ Λήψη του τρέχοντος στιγμιότυπου

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Κάθε ενημέρωση περιέχει:

* την πλήρη λίστα των ticket ID των θέσεων
* την πλήρη λίστα των ticket ID των εκκρεμών εντολών

Αυτό είναι **κατάσταση**, όχι γεγονός.

---

### 5️⃣ Λογική diff του χρήστη

```python
current_positions - prev_positions
prev_positions - current_positions
```

Εδώ γίνεται η βασική εργασία του χρήστη:

* προσδιορισμός του τι εμφανίστηκε
* προσδιορισμός του τι εξαφανίστηκε

Το API **σκόπιμα** δεν το κάνει αυτό για τον χρήστη.

---

### 6️⃣ Ερμηνεία του diff ως γεγονότα

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Σε αυτό το στάδιο ο χρήστης:

* δίνει νόημα στις αλλαγές
* εισάγει προσαρμοσμένους τύπους γεγονότων
* αποφασίζει τι θεωρείται σημαντικό

---

### 7️⃣ Καταγραφή του αποτελέσματος

```python
logfile.write(...)
logfile.flush()
```

Το αποτέλεσμα της επεξεργασίας:

* αποθηκεύεται
* μπορεί να μεταβιβαστεί παρακάτω
* μπορεί να χρησιμοποιηθεί για έλεγχο (audit)

---

### 8️⃣ Ενημέρωση της βασικής κατάστασης

```python
prev_positions = current_positions
prev_orders = current_orders
```

Αυτό κλείνει τον βρόχο επεξεργασίας και προετοιμάζει τον κώδικα για το επόμενο στιγμιότυπο.

---

## Ο ρόλος της χαμηλού επιπέδου μεθόδου

**`on_positions_and_pending_orders_tickets()`**:

* επιστρέφει την τρέχουσα κατάσταση των ticket ID
* δεν αναλύει τις αλλαγές
* δεν κατηγοριοποιεί γεγονότα

**Η λογική του χρήστη**:

* αποθηκεύει την κατάσταση
* υπολογίζει το diff
* ερμηνεύει τα γεγονότα
* αποφασίζει τι θα κάνει με αυτά

---

## Σύνοψη

Αυτή η μέθοδος είναι η βάση για τη δημιουργία **λογικής με βάση την κατάσταση**:

* καταγραφείς (loggers)
* έλεγχος (audit)
* ειδοποιήσεις
* συγχρονισμός με εξωτερικά συστήματα

Παραμένει σκόπιμα χαμηλού επιπέδου και αναθέτει όλη τη σημασιολογία στον χρήστη.
