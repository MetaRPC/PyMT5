## account_info_string — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει πώς να ανακτήσετε μια **ιδιότητα τύπου string ενός συναλλακτικού λογαριασμού** χρησιμοποιώντας τη χαμηλού επιπέδου ασύγχρονη μέθοδο `account_info_string()`.

Η μέθοδος χρησιμοποιείται για να ζητά τιμές που αναπαρίστανται ως strings στο MetaTrader: όνομα server, όνομα λογαριασμού, νόμισμα της κατάθεσης και άλλες παραμέτρους κειμένου.

Η μέθοδος εκτελεί **ένα αίτημα** και επιστρέφει **μία τιμή τύπου string (`str`)**.

---

## Υπογραφή μεθόδου

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Βασικά σημεία:

* Η μέθοδος είναι ασύγχρονη και πρέπει να καλείται με `await`
* Το `property_id` καθορίζει **ποια ιδιότητα τύπου string** ζητείται
* Τα `deadline` και `cancellation_event` ελέγχουν τον χρόνο εκτέλεσης
* Το αποτέλεσμα επιστρέφεται ως κανονικό string της Python (`str`)

---

## 🧩 Παράδειγμα κώδικα — Επαλήθευση της σύνδεσης με τον server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Σύνδεση με {server}, αναμενόταν {expected_server}")
        return False

    print(f"[OK] Επιβεβαιώθηκε: Σύνδεση με {server}")
    return True
```

Σε αυτό το παράδειγμα, η `account_info_string()` χρησιμοποιείται για την ανάκτηση του ονόματος του server και, στη συνέχεια, για την επαλήθευση ότι ο λογαριασμός είναι συνδεδεμένος στο αναμενόμενο συναλλακτικό περιβάλλον.

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Αίτημα για μια ιδιότητα τύπου string

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Σε αυτό το βήμα ζητείται μία μόνο ιδιότητα τύπου string του λογαριασμού.

* το `ACCOUNT_SERVER` καθορίζει **ποια τιμή θα ανακτηθεί**
* η μέθοδος αναμένει ασύγχρονα την απάντηση
* το αποτέλεσμα είναι ένα κανονικό string της Python

Τι ΔΕΝ συμβαίνει εδώ:

* Καμία επικύρωση του περιεχομένου του string
* Καμία κανονικοποίηση πεζών/κεφαλαίων
* Καμία ερμηνεία της τιμής

Η μέθοδος απλώς επιστρέφει την κειμενική τιμή που ελήφθη από το terminal.

---

### 2️⃣ Εργασία με το ανακτηθέν string

```python
if server.lower() != expected_server.lower():
```

Αφού ληφθεί η τιμή, ξεκινά η λογική της εφαρμογής του χρήστη.

Σε αυτό το παράδειγμα:

* `server` — το πραγματικό όνομα του server που ελήφθη από το terminal
* `expected_server` — το όνομα του server που αναμένεται από τον χρήστη ή τη στρατηγική

Και οι δύο τιμές μετατρέπονται σε πεζά ώστε η σύγκριση να μην κάνει διάκριση πεζών/κεφαλαίων.

---

### 3️⃣ Αντίδραση στο αποτέλεσμα της επαλήθευσης

```python
print(f"[WARNING] Σύνδεση με {server}, αναμενόταν {expected_server}")
return False
```

Αν ο server δεν ταιριάζει:

* Εμφανίζεται μια προειδοποίηση
* Η συνάρτηση επιστρέφει `False`

Αυτή είναι μια σκόπιμη απόφαση στον κώδικα της εφαρμογής. Η ίδια η μέθοδος `account_info_string()`:

* Δεν γνωρίζει ποιος server θεωρείται σωστός
* Δεν παίρνει αποφάσεις για την εγκυρότητα της σύνδεσης

---

```python
print(f"[OK] Επιβεβαιώθηκε: Σύνδεση με {server}")
return True
```

Αν ο server ταιριάζει:

* Εμφανίζεται μια επιβεβαίωση
* Η συνάρτηση επιστρέφει `True`

---

## Σύνοψη

Σε αυτό το παράδειγμα, η `account_info_string()` χρησιμοποιείται ως μια απλή πηγή παραμέτρων τύπου string του λογαριασμού.

Η μέθοδος επιστρέφει μία τιμή string, ενώ όλη η λογική επαλήθευσης και η αντίδραση στο αποτέλεσμα βρίσκονται εξ ολοκλήρου εντός του κώδικα που καλεί τη μέθοδο.
