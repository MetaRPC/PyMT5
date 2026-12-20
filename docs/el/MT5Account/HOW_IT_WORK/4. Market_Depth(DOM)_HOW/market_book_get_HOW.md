## market_book_get — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει πώς να χρησιμοποιήσετε τη χαμηλού επιπέδου ασύγχρονη μέθοδο `market_book_get()` για να λάβετε **το τρέχον στιγμιότυπο του Βάθους Αγοράς (DOM)** και να εκτελέσετε **προσαρμοσμένους υπολογισμούς ρευστότητας** για τις πλευρές BUY και SELL.

Σε αυτό το σενάριο, το DOM χρησιμοποιείται ως πηγή της στιγμιαίας κατάστασης της αγοράς, ενώ όλη η ανάλυση και η ερμηνεία εκτελούνται στην πλευρά του client.

---

## Υπογραφή μεθόδου

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Βασικά σημεία:

* η μέθοδος είναι ασύγχρονη και καλείται με `await`
* επιστρέφει **το τρέχον στιγμιότυπο του DOM**, όχι μια ροή ενημερώσεων
* δεν συναθροίζει ούτε αναλύει δεδομένα
* προϋποθέτει ότι η εγγραφή στο DOM είναι ήδη ανοιχτή

---

## 🧩 Παράδειγμα κώδικα — Υπολογισμός της συνολικής ρευστότητας

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Άνοιγμα του DOM
        await account.market_book_add(symbol)

        # 2. Λήψη του τρέχοντος στιγμιότυπου του DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Υπολογισμός του συνολικού όγκου ανά πλευρά
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Σύνολο επιπέδων DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Όγκος της πλευράς BUY: {buy_volume:.2f} lots")
        print(f"  Όγκος της πλευράς SELL: {sell_volume:.2f} lots")
        print(f"  Συνολικός όγκος: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Ισχυρή ρευστότητα στην πλευρά BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Ισχυρή ρευστότητα στην πλευρά SELL")
            else:
                print("  [SIGNAL] Ισορροπημένη ρευστότητα")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Αυτό το παράδειγμα δείχνει έναν πλήρη υπολογισμό ρευστότητας σε επίπεδο χρήστη με βάση τα δεδομένα του DOM.

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Άνοιγμα του DOM

```python
await account.market_book_add(symbol)
```

Σε αυτό το βήμα:

* το terminal αρχίζει να διατηρεί το βιβλίο εντολών για το σύμβολο
* χωρίς αυτή την κλήση, η `market_book_get` μπορεί να επιστρέψει κενά δεδομένα

---

### 2️⃣ Λήψη του στιγμιότυπου του DOM

```python
dom_data = await account.market_book_get(symbol)
```

Η μέθοδος επιστρέφει:

* μια λίστα επιπέδων εντολών `mql_book_infos`
* κάθε στοιχείο αντιπροσωπεύει ένα επίπεδο του βιβλίου εντολών

Αυτό είναι **ένα στιγμιαίο στιγμιότυπο**, όχι μια ροή.

---

### 3️⃣ Διαχωρισμός των εντολών ανά πλευρά

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Ο τύπος της εντολής καθορίζει την πλευρά της αγοράς:

* SELL — προσφορά ρευστότητας
* BUY — ζήτηση ρευστότητας

Η ερμηνεία του τύπου εκτελείται από τον χρήστη.

---

### 4️⃣ Συνάθροιση του όγκου

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Σε αυτό το βήμα:

* οι όγκοι αθροίζονται ανά πλευρά
* το API δεν εκτελεί τη συνάθροιση

---

### 5️⃣ Ανάλυση σε επίπεδο χρήστη

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Οι τιμές κατωφλίου:

* επιλέγονται από τον χρήστη
* δεν έχουν σταθερές τιμές στο API

---

## Ο ρόλος της χαμηλού επιπέδου μεθόδου

Σαφές όριο ευθύνης:

**`market_book_get()`**:

* επιστρέφει την τρέχουσα κατάσταση του βιβλίου εντολών
* δεν αποθηκεύει ιστορικό
* δεν υπολογίζει ρευστότητα
* δεν παράγει σήματα

**Κώδικας του χρήστη**:

* συναθροίζει τους όγκους
* υπολογίζει ποσοστά
* ερμηνεύει την ισορροπία προσφοράς και ζήτησης

---

## Σύνοψη

Αυτό το παράδειγμα απεικονίζει το μοτίβο ανάλυσης του DOM:

> **λήψη στιγμιότυπου του βιβλίου εντολών → συνάθροιση των επιπέδων → αξιολόγηση της ρευστότητας → εξαγωγή συμπερασμάτων**

Η μέθοδος `market_book_get()` παρέχει ακατέργαστα δεδομένα DOM, ενώ όλη η ανάλυση και τα σήματα διαμορφώνονται πλήρως στην πλευρά του χρήστη.
