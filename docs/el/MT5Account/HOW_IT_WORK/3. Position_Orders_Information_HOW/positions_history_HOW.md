## positions_history — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει πώς να χρησιμοποιήσετε τη χαμηλού επιπέδου ασύγχρονη μέθοδο `positions_history()` για να ανακτήσετε **το ιστορικό των κλεισμένων θέσεων για μια δεδομένη περίοδο** και να το χρησιμοποιήσετε για **την εξαγωγή δεδομένων σε εξωτερική μορφή (CSV)**.

Σε αυτό το σενάριο, η μέθοδος λειτουργεί ως πηγή ιστορικών δεδομένων, ενώ όλη η λογική μορφοποίησης, υπολογισμού και αποθήκευσης του αποτελέσματος υλοποιείται στην πλευρά του κώδικα του χρήστη.

---

## Υπογραφή μεθόδου

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Βασικά σημεία:

* η μέθοδος είναι ασύγχρονη και καλείται με `await`
* τα `open_from` / `open_to` ορίζουν το χρονικό εύρος ανοίγματος των θέσεων
* το `size=0` σημαίνει ότι όλες οι εγγραφές επιστρέφονται σε μία απάντηση
* η μέθοδος επιστρέφει μόνο ιστορικά δεδομένα χωρίς καμία συνάθροιση

---

## 🧩 Παράδειγμα κώδικα — Εξαγωγή του ιστορικού θέσεων σε CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Εξαγωγή των κλεισμένων θέσεων σε CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Σύμβολο', 'Ώρα ανοίγματος', 'Ώρα κλεισίματος',
            'Όγκος', 'Τιμή ανοίγματος', 'Τιμή κλεισίματος',
            'Κέρδος', 'Προμήθεια', 'Swap', 'Σύνολο'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Εξήχθησαν {len(data.history_positions)} θέσεις στο {filename}")
```

Αυτό το παράδειγμα δείχνει ένα πλήρες σενάριο εξαγωγής δεδομένων σε επίπεδο χρήστη, χτισμένο πάνω σε μια χαμηλού επιπέδου μέθοδο.

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Κλήση της μεθόδου positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Σε αυτό το βήμα:

* γίνεται ένα ασύγχρονο αίτημα στον server
* ο server φιλτράρει τις ιστορικές θέσεις με βάση την ώρα ανοίγματος
* τα δεδομένα επιστρέφονται ως μια λίστα `history_positions`

Η μέθοδος δεν εκτελεί κανέναν υπολογισμό ούτε τροποποιεί τα δεδομένα.

---

### 2️⃣ Προετοιμασία του αρχείου CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Αυτό είναι εξ ολοκλήρου λογική του χρήστη:

* επιλογή της μορφής (CSV)
* κωδικοποίηση
* μέθοδος εγγραφής των δεδομένων

Το API δεν συμμετέχει σε αυτή τη διαδικασία.

---

### 3️⃣ Εγγραφή της κεφαλίδας

```python
writer.writerow([
    'Ticket', 'Σύμβολο', 'Ώρα ανοίγματος', 'Ώρα κλεισίματος',
    'Όγκος', 'Τιμή ανοίγματος', 'Τιμή κλεισίματος',
    'Κέρδος', 'Προμήθεια', 'Swap', 'Σύνολο'
])
```

Οι κεφαλίδες των στηλών:

* ορίζονται από τον χρήστη
* αντικατοπτρίζουν το επιλεγμένο σύνολο πεδίων

---

### 4️⃣ Διάσχιση των ιστορικών θέσεων

```python
for pos in data.history_positions:
```

Κάθε στοιχείο `pos` αναπαριστά μία κλεισμένη θέση και περιέχει:

* αναγνωριστικά
* τιμές ανοίγματος και κλεισίματος
* οικονομικά μεγέθη

---

### 5️⃣ Μετατροπή του χρόνου

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Οι τιμές χρόνου:

* φτάνουν σε μορφή protobuf
* μετατρέπονται σε `datetime` για βολική μορφοποίηση

---

### 6️⃣ Υπολογισμοί του χρήστη

```python
total = pos.profit - pos.commission + pos.swap
```

Υπολογισμός του τελικού αποτελέσματος της θέσης:

* εκτελείται στην πλευρά του client
* το API δεν υπολογίζει συναθροισμένες τιμές

---

### 7️⃣ Εγγραφή μιας γραμμής στο CSV

```python
writer.writerow([...])
```

Σε αυτό το βήμα:

* επιλέγονται τα απαιτούμενα πεδία της θέσης
* τα δεδομένα μετατρέπονται σε μορφή συμβολοσειράς
* διαμορφώνεται μία γραμμή του αρχείου CSV

---

## Ο ρόλος της χαμηλού επιπέδου μεθόδου

Σαφές όριο ευθύνης:

**`positions_history()`**:

* επιστρέφει το ιστορικό των θέσεων με βάση τα καθορισμένα φίλτρα
* εκτελεί ταξινόμηση και φιλτράρισμα με βάση τον χρόνο
* δεν αναλύει ούτε μορφοποιεί τα δεδομένα

**Κώδικας χρήστη**:

* ορίζει τη μορφή εξαγωγής
* εκτελεί υπολογισμούς
* διαχειρίζεται την έξοδο των δεδομένων

---

## Σύνοψη

Αυτό το παράδειγμα απεικονίζει το τυπικό μοτίβο εργασίας με ιστορικά δεδομένα:

> **ανάκτηση ιστορικού → μετασχηματισμός δεδομένων → αποθήκευση σε εξωτερική μορφή**

Η μέθοδος `positions_history()` παρέχει πρόσβαση στις ιστορικές θέσεις, ενώ όλη η λογική εξαγωγής και επεξεργασίας των δεδομένων υλοποιείται πλήρως στην πλευρά του χρήστη.
