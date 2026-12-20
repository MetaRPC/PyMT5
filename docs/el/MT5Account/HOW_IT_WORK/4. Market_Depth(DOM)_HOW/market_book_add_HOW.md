## market_book_add / market_book_get / market_book_release — Πώς λειτουργούν

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει **τον πλήρη κύκλο ζωής της εργασίας με το Βάθος Αγοράς (DOM)**:

1. εγγραφή στο DOM για ένα σύμβολο
2. περιοδική ανάκτηση της τρέχουσας κατάστασης του βιβλίου εντολών
3. εμφάνιση των επιπέδων εντολών
4. σωστό κλείσιμο της εγγραφής

Εδώ το DOM χρησιμοποιείται ως **μια ζωντανή κατάσταση της αγοράς** που ενημερώνεται με την πάροδο του χρόνου, ενώ οι χαμηλού επιπέδου μέθοδοι λειτουργούν ως πηγές δεδομένων και λειτουργίες ελέγχου.

---

## Μέθοδοι που χρησιμοποιούνται

Αυτό το παράδειγμα χρησιμοποιεί τρεις χαμηλού επιπέδου μεθόδους:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Οι ρόλοι τους:

* `market_book_add` — ανοίγει το DOM και καταχωρεί την εγγραφή
* `market_book_get` — επιστρέφει το τρέχον στιγμιότυπο του βιβλίου εντολών
* `market_book_release` — κλείνει το DOM και απελευθερώνει τους πόρους

---

## 🧩 Παράδειγμα κώδικα — Εγγραφή και παρακολούθηση του DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Εγγραφή και παρακολούθηση του DOM για την καθορισμένη διάρκεια"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Εγγραφή στο DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Δεν ήταν δυνατή η εγγραφή στο DOM του {symbol}")
            return

        print(f"[SUBSCRIBED] Παρακολούθηση του DOM του {symbol} για {duration} δευτερόλεπτα\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Περιοδική ανάγνωση στιγμιότυπου του DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # καθαρισμός οθόνης

            print(f"=== Βάθος αγοράς του {symbol} ===")
            print(f"Σύνολο επιπέδων: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Τύπος':<10} {'Τιμή':<15} {'Όγκος':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Κατάργηση εγγραφής από το DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Σταμάτησε η παρακολούθηση του DOM του {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Εγγραφή στο DOM

```python
result = await account.market_book_add(symbol)
```

Σε αυτό το βήμα:

* το terminal ανοίγει το βιβλίο εντολών για το σύμβολο
* ο server αρχίζει να διατηρεί την κατάσταση του DOM
* επιστρέφεται ένα flag επιτυχίας της λειτουργίας

Χωρίς αυτό το βήμα, η `market_book_get` δεν θα λειτουργήσει.

---

### 2️⃣ Βρόχος παρακολούθησης

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Ο βρόχος:

* εκτελείται για τον καθορισμένο χρόνο
* ζητά τακτικά την τρέχουσα κατάσταση του DOM
* δεν αποθηκεύει ιστορικό — μόνο το τρέχον στιγμιότυπο

---

### 3️⃣ Λήψη της τρέχουσας κατάστασης του βιβλίου εντολών

```python
dom_data = await account.market_book_get(symbol)
```

Η μέθοδος επιστρέφει:

* μια λίστα επιπέδων εντολών
* κάθε επίπεδο περιέχει τιμή, όγκο και τύπο

Αυτό είναι **ένα στιγμιότυπο της κατάστασης της αγοράς τη δεδομένη χρονική στιγμή**.

---

### 4️⃣ Εμφάνιση των επιπέδων

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Ο κώδικας του χρήστη:

* επιλέγει πόσα επίπεδα θα εμφανίσει
* ερμηνεύει τον τύπο της εντολής (BUY / SELL)
* μορφοποιεί την έξοδο

Το API δεν συμμετέχει στην οπτικοποίηση.

---

### 5️⃣ Κλείσιμο της εγγραφής

```python
await account.market_book_release(symbol)
```

Σημαντικό:

* το DOM πρέπει να κλείνει ρητά
* αυτό απελευθερώνει πόρους στον server και στο terminal
* χωρίς αυτό, η εγγραφή θα παραμείνει ενεργή

---

## Ο ρόλος των χαμηλού επιπέδου μεθόδων

Σαφές όριο ευθύνης:

**`market_book_add`**:

* ανοίγει το DOM
* καταχωρεί την εγγραφή

**`market_book_get`**:

* επιστρέφει το τρέχον στιγμιότυπο του βιβλίου εντολών
* δεν μεταδίδει δεδομένα ως stream

**`market_book_release`**:

* κλείνει το DOM
* απελευθερώνει τους πόρους

**Κώδικας του χρήστη**:

* καθορίζει τη συχνότητα των ερωτημάτων
* μορφοποιεί τα δεδομένα
* αποφασίζει για πόσο χρόνο θα παρακολουθεί την αγορά

---

## Σύνοψη

Αυτό το παράδειγμα απεικονίζει το τυπικό μοτίβο του DOM:

> **εγγραφή → τακτική ανάκτηση της κατάστασης → επεξεργασία → σωστή κατάργηση εγγραφής**

Οι χαμηλού επιπέδου μέθοδοι ελέγχουν την πρόσβαση στο DOM, ενώ όλη η λογική παρακολούθησης και χρήσης των δεδομένων παραμένει στην πλευρά του χρήστη.
