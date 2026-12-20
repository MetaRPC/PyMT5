## on_symbol_tick — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Η `on_symbol_tick()` είναι μια χαμηλού επιπέδου streaming μέθοδος σχεδιασμένη για τη λήψη **ακατέργαστων δεδομένων tick σε πραγματικό χρόνο** για ένα ή περισσότερα σύμβολα.

Η μέθοδος παρέχει πρόσβαση σε κάθε tick της αγοράς (bid / ask), αλλά **δεν εκτελεί υπολογισμούς ούτε διατηρεί κατάσταση**. Όλες οι παράγωγες μετρικές, οι αναλύσεις και η λογική συναλλαγών υλοποιούνται αποκλειστικά στην πλευρά του χρήστη.

Σε αυτό το παράδειγμα, το stream των tick χρησιμοποιείται για τη **συλλογή στατιστικών του bid-ask spread** σε ένα σταθερό χρονικό διάστημα.

---

## Υπογραφή μεθόδου

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Βασικά χαρακτηριστικά:

* ασύγχρονη streaming μέθοδος (`async for`)
* επιστρέφει stream ενημερώσεων tick
* δεν διαθέτει ενσωματωμένο μηχανισμό διακοπής
* ο χρόνος ζωής ελέγχεται πλήρως από τον χρήστη

---

## 🧩 Παράδειγμα κώδικα — Παρακολούθηση στατιστικών του bid-ask spread

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Στατιστικά spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks που ελήφθησαν: {len(values)}")
            print(f"  Μέσο spread: {avg_spread * 10000:.1f} pips")
            print(f"  Ελάχιστο spread: {min(values) * 10000:.1f} pips")
            print(f"  Μέγιστο spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Προετοιμασία αποθήκευσης δεδομένων

```python
spreads = defaultdict(list)
```

Δημιουργείται μια δομή για τη συσσώρευση των δεδομένων του χρήστη:

* κλειδί — το όνομα του συμβόλου συναλλαγών
* τιμή — η λίστα των καταγεγραμμένων τιμών spread

Η μέθοδος `on_symbol_tick()` **δεν συναθροίζει ούτε αποθηκεύει ιστορικό**, οπότε όλα τα στατιστικά συλλέγονται χειροκίνητα.

---

### 2️⃣ Διαχείριση του χρόνου ζωής του stream

```python
cancel_event = asyncio.Event()
```

Το stream δεν διαθέτει ενσωματωμένο μηχανισμό τερματισμού.

Ο χρόνος ζωής του stream ελέγχεται πλήρως από τον χρήστη μέσω του `cancellation_event`.

---

### 3️⃣ Ασύγχρονος τερματισμός με βάση χρονόμετρο

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Βοηθητική coroutine:

* εκτελείται παράλληλα με την επεξεργασία των tick
* περιμένει το καθορισμένο χρονικό διάστημα
* τερματίζει σωστά το stream χωρίς εξαιρέσεις

---

### 4️⃣ Εγγραφή στο stream των tick

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Σε αυτό το στάδιο:

* δημιουργείται εγγραφή για τα καθορισμένα σύμβολα
* ο server αρχίζει να στέλνει ενημερώσεις tick
* κάθε επανάληψη του βρόχου αντιστοιχεί σε ένα tick της αγοράς

Η μέθοδος επιστρέφει ένα **stream γεγονότων**, όχι την κατάσταση της αγοράς.

---

### 5️⃣ Επεξεργασία των tick στην πλευρά του χρήστη

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Εδώ εκτελείται όλη η επιχειρησιακή λογική:

* υπολογισμός παράγωγων τιμών
* συνάθροιση δεδομένων
* προετοιμασία αναλύσεων

Το API λειτουργεί αποκλειστικά ως πηγή δεδομένων σε αυτή τη διαδικασία.

---

### 6️⃣ Τερματισμός του stream και μετα-επεξεργασία

Αφού οριστεί το `cancel_event`:

* το stream δεδομένων τερματίζεται σωστά
* ο κώδικας του χρήστη προχωρά στην ανάλυση
* εκτελούνται όσοι υπολογισμοί χρειάζονται

---

### 7️⃣ Μετα-επεξεργασία και εμφάνιση στατιστικών

```python
print("\n=== Στατιστικά spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks που ελήφθησαν: {len(values)}")
    print(f"  Μέσο spread: {avg_spread * 10000:.1f} pips")
    print(f"  Ελάχιστο spread: {min(values) * 10000:.1f} pips")
    print(f"  Μέγιστο spread: {max(values) * 10000:.1f} pips")
```

Σε αυτό το στάδιο, το stream έχει ήδη ολοκληρωθεί και ο κώδικας εργάζεται **αποκλειστικά με τα συσσωρευμένα δεδομένα**.

Εδώ εκτελούνται τα εξής:

* επανάληψη σε όλα τα σύμβολα για τα οποία ελήφθησαν tick
* ανάλυση των συλλεγμένων τιμών spread
* υπολογισμός των συνολικών μετρικών

---

#### Αριθμός των tick που ελήφθησαν

```python
len(values)
```

Δείχνει:

* πόσα γεγονότα της αγοράς ελήφθησαν
* την πραγματική πυκνότητα του stream
* μια έμμεση εκτίμηση της ρευστότητας του συμβόλου για την επιλεγμένη περίοδο

---

#### Μέσο spread

```python
avg_spread = sum(values) / len(values)
```

Η μέση τιμή υπολογίζεται **μετά την ολοκλήρωση του stream**:

* το API δεν παρέχει έτοιμα συγκεντρωτικά
* οι υπολογισμοί εκτελούνται στην πλευρά του χρήστη
* ο τύπος μπορεί να τροποποιηθεί για οποιαδήποτε απαίτηση

Μετατροπή σε pips:

```python
avg_spread * 10000
```

— αυτή είναι μια σύμβαση του χρήστη, όχι μέρος του API.

---

#### Ελάχιστο και μέγιστο spread

```python
min(values)
max(values)
```

Επιτρέπει:

* την αξιολόγηση του εύρους διακύμανσης του spread
* τον εντοπισμό ακραίων τιμών
* τη σύγκριση της συμπεριφοράς διαφορετικών συμβόλων

---

## Τελικό μοντέλο ευθύνης

**`on_symbol_tick()`**:

* παραδίδει ακατέργαστα γεγονότα της αγοράς
* δεν ερμηνεύει δεδομένα
* δεν διαχειρίζεται τον χρόνο ζωής
* δεν αποθηκεύει ιστορικό

**Ο κώδικας του χρήστη**:

* διαχειρίζεται την εγγραφή
* καθορίζει τη διάρκεια της επεξεργασίας
* υπολογίζει τις μετρικές
* χτίζει αναλύσεις ή στρατηγικές

---

## Σύνοψη

Αυτό το παράδειγμα αποτυπώνει το μοτίβο streaming ακατέργαστων δεδομένων:

**εγγραφή → λήψη ακατέργαστων tick → συσσώρευση δεδομένων → υπολογισμός στατιστικών**

Βασικά σημεία:

* η `on_symbol_tick()` παραδίδει ακατέργαστα tick της αγοράς (bid/ask), όχι παράγωγες μετρικές
* κάθε tick είναι ένα ατομικό γεγονός της αγοράς
* ο κώδικας του χρήστη είναι υπεύθυνος για:
  * την αποθήκευση του ιστορικού των tick
  * τον υπολογισμό παράγωγων τιμών (spread, μέσες τιμές, min/max)
  * τον καθορισμό του χρόνου ζωής του stream
  * τη μετα-επεξεργασία των συσσωρευμένων δεδομένων

Το API λειτουργεί καθαρά ως πηγή δεδομένων, ενώ όλη η ανάλυση, η συνάθροιση και η ερμηνεία παραμένουν εξ ολοκλήρου στην πλευρά του χρήστη.
