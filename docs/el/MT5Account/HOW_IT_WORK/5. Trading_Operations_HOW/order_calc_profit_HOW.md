## order_calc_profit — Πώς λειτουργεί

---

## 📌 Επισκόπηση

Αυτό το παράδειγμα δείχνει πώς να χρησιμοποιήσετε τη χαμηλού επιπέδου μέθοδο `order_calc_profit()` για να **υπολογίσετε το πιθανό κέρδος ή ζημία πριν από την εκτέλεση μιας συναλλαγής**.

Σημαντικό: σε αυτό το παράδειγμα **δεν εκτελείται καμία συναλλακτική λειτουργία**. Η μέθοδος χρησιμοποιείται αποκλειστικά για υπολογισμό — ως αριθμομηχανή, όχι ως ενέργεια.

Ο κύριος στόχος του παραδείγματος:

> να υπολογίσουμε την αναλογία κινδύνου/ανταμοιβής για να αξιολογήσουμε τη βιωσιμότητα μιας συναλλαγής πριν από το άνοιγμα μιας θέσης.

---

## Υπογραφή μεθόδου

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Βασικά σημεία:

* η μέθοδος είναι ασύγχρονη
* δεν ανοίγει συναλλαγές
* δεν δεσμεύει κεφάλαια
* δεν αλλάζει την κατάσταση του λογαριασμού
* επιστρέφει μόνο την υπολογισμένη τιμή κέρδους/ζημίας

---

## 🧩 Παράδειγμα κώδικα — Υπολογισμός κινδύνου/ανταμοιβής

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL στα 50 pips
        take_profit = 1.10100  # TP στα 100 pips

        # Υπολογισμός της πιθανής ζημίας (αν χτυπηθεί το SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Υπολογισμός του πιθανού κέρδους (αν χτυπηθεί το TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[ΑΝΑΛΥΣΗ ΚΙΝΔΥΝΟΥ/ΑΝΤΑΜΟΙΒΗΣ]")
        print(f"  Είσοδος: {entry}")
        print(f"  SL: {stop_loss} (Κίνδυνος: ${risk:.2f})")
        print(f"  TP: {take_profit} (Ανταμοιβή: ${reward:.2f})")
        print(f"  Αναλογία R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Αναλυτική επεξήγηση

---

### 1️⃣ Σύνδεση και ρύθμιση

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Σε αυτό το βήμα:

* δημιουργείται ένα instance του MT5Account με τα διαπιστευτήρια σύνδεσης
* εδραιώνεται η σύνδεση με το terminal MetaTrader 5 μέσω gRPC
* καθορίζεται το βασικό σύμβολο του γραφήματος για την αρχικοποίηση

Αυτή είναι η τυπική διαδικασία σύνδεσης που απαιτείται πριν από οποιεσδήποτε λειτουργίες.

---

### 2️⃣ Ορισμός των παραμέτρων της συναλλαγής

```python
entry = 1.10000
stop_loss = 1.09950  # SL στα 50 pips
take_profit = 1.10100  # TP στα 100 pips
```

Εδώ:

* ορίζεται η τιμή εισόδου (σχεδιαζόμενη τιμή ανοίγματος)
* το επίπεδο stop loss ορίζεται 50 pips κάτω από την είσοδο
* το επίπεδο take profit ορίζεται 100 pips πάνω από την είσοδο

Αυτές είναι **υποθετικές τιμές** για σκοπούς σχεδιασμού. Δεν ανοίγει ακόμη καμία συναλλαγή.

---

### 3️⃣ Υπολογισμός της πιθανής ζημίας (Κίνδυνος)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Σημαντικό να κατανοήσετε:

* η συναλλαγή **δεν ανοίγει**
* υπολογίζουμε τι θα συνέβαινε αν χτυπηθεί το stop loss
* τα `open_price=entry` και `close_price=stop_loss` προσομοιώνουν το χειρότερο σενάριο
* η `abs()` χρησιμοποιείται επειδή η ζημία επιστρέφει αρνητική τιμή

Το αίτημα περιγράφει μια *σχεδιαζόμενη*, όχι μια πραγματική λειτουργία.

---

### 4️⃣ Υπολογισμός του πιθανού κέρδους (Ανταμοιβή)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Σε αυτό το βήμα:

* ο server υπολογίζει το κέρδος αν χτυπηθεί το take profit
* ίδιες παράμετροι συναλλαγής (σύμβολο, όγκος, τύπος εντολής)
* διαφέρει μόνο το `close_price` — τώρα είναι το επίπεδο take profit
* το αποτέλεσμα είναι θετική τιμή που αντιπροσωπεύει το πιθανό κέρδος

Στη διαδικασία δεν αλλάζει καμία κατάσταση του λογαριασμού.

---

### 5️⃣ Υπολογισμός της αναλογίας κινδύνου/ανταμοιβής

```python
rr_ratio = reward / risk
```

Εδώ ο κώδικας του χρήστη:

* διαιρεί την πιθανή ανταμοιβή με τον πιθανό κίνδυνο
* παράγει την αναλογία κινδύνου/ανταμοιβής
* παράδειγμα: αν reward=$100 και risk=$50, R:R = 2.0 (ή 1:2)

Το API δεν συμμετέχει σε αυτό το βήμα — είναι καθαρή επιχειρησιακή λογική.

---

### 6️⃣ Εμφάνιση των αποτελεσμάτων

```python
print(f"[ΑΝΑΛΥΣΗ ΚΙΝΔΥΝΟΥ/ΑΝΤΑΜΟΙΒΗΣ]")
print(f"  Είσοδος: {entry}")
print(f"  SL: {stop_loss} (Κίνδυνος: ${risk:.2f})")
print(f"  TP: {take_profit} (Ανταμοιβή: ${reward:.2f})")
print(f"  Αναλογία R:R: 1:{rr_ratio:.2f}")
```

Παράδειγμα εξόδου:

```
[ΑΝΑΛΥΣΗ ΚΙΝΔΥΝΟΥ/ΑΝΤΑΜΟΙΒΗΣ]
  Είσοδος: 1.1
  SL: 1.0995 (Κίνδυνος: $50.00)
  TP: 1.101 (Ανταμοιβή: $100.00)
  Αναλογία R:R: 1:2.00
```

Αυτό δείχνει στον trader ότι για κάθε $1 που διακινδυνεύει, θα μπορούσε να κερδίσει $2 — μια ευνοϊκή αναλογία κινδύνου/ανταμοιβής 1:2.

---

## Ο ρόλος της χαμηλού επιπέδου μεθόδου

Σαφές όριο ευθύνης:

**`order_calc_profit()`**:

* εκτελεί τον υπολογισμό του κέρδους στην πλευρά του server
* λαμβάνει υπόψη τις ιδιότητες του συμβόλου, το μέγεθος του lot και την κίνηση της τιμής
* δεν ανοίγει τίποτα
* δεν επηρεάζει τον λογαριασμό

**Κώδικας του χρήστη**:

* ορίζει τα επίπεδα εισόδου, stop loss και take profit
* εκτελεί δύο υπολογισμούς (κίνδυνος και ανταμοιβή)
* ερμηνεύει το αποτέλεσμα
* παίρνει συναλλακτικές αποφάσεις με βάση την αναλογία R:R

---

## Σύνοψη

Αυτό το παράδειγμα απεικονίζει ένα επαγγελματικό μοτίβο συναλλαγών:

> **σχεδιασμός συναλλαγής → υπολογισμός κινδύνου → υπολογισμός ανταμοιβής → αξιολόγηση της αναλογίας → λήψη απόφασης**

Η μέθοδος `order_calc_profit()` προορίζεται ακριβώς για το στάδιο του σχεδιασμού και θα πρέπει να χρησιμοποιείται **πριν από το άνοιγμα μιας συναλλαγής**, όχι μετά.

Επιτρέπει τη λήψη τεκμηριωμένων αποφάσεων χωρίς να διακινδυνεύεται η κατάσταση του λογαριασμού.

**Τυπικές περιπτώσεις χρήσης:**

* Υπολογισμός της αναλογίας κινδύνου/ανταμοιβής πριν από την είσοδο σε μια συναλλαγή
* Προσδιορισμός του αν η διάταξη της συναλλαγής πληροί τους κανόνες συναλλαγών σας (π.χ. ελάχιστη R:R 1:2)
* Υπολογισμός της αξίας του pip για διαφορετικά μεγέθη lot
* Σύγκριση της κερδοφορίας μεταξύ διαφορετικών συμβόλων
* Σχεδιασμός στρατηγικών εξόδου με βάση το αναμενόμενο κέρδος/ζημία
