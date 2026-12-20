# Το πρώτο σας έργο σε 10 λεπτά (Python)

> **Πρακτικό Quick Start** - Φτιάξτε ένα μικρό, πλήρες script PyMT5: σύνδεση, ανάγνωση τιμής, συναλλαγή με υπολογισμό μεγέθους βάσει κινδύνου, και αναφορά.

---

## Βήμα 0: Αποκτήστε το API Key σας

Για να συνδεθείτε στα endpoints του MetaRPC (`mt5.mrpc.pro:443`), αποκτήστε το API key σας:

1. Εγγραφείτε δωρεάν στο [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Δημιουργήστε το API token σας στον πίνακα ελέγχου σας στο [https://mrpc.pro/my](https://mrpc.pro/my).
3. Κρατήστε το token πρόχειρο — δώστε το μέσω της μεταβλητής περιβάλλοντος `MRPC_API_KEY` (ή περάστε την κυριολεκτική τιμή `TRIAL` για μια πρώτη ματιά χωρίς key).

Ορίστε τη μεταβλητή στο shell σας πριν εκτελέσετε το script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Χρειάζεστε επίσης έναν **demo** λογαριασμό MT5 (login / password / server, π.χ. `MetaQuotes-Demo`) — δείτε το [MT5 for Beginners](MT5_For_Beginners.md) για να δημιουργήσετε έναν.

---

## Βήμα 1: Στήστε το έργο σας

Το τριεπίπεδο SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) έρχεται μαζί με το αποθετήριο, οπότε κλωνοποιήστε το και εγκαταστήστε τον client χαμηλού επιπέδου:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Δημιουργήστε το `main.py` στη ρίζα του αποθετηρίου. Κάθε κλήση είναι ασύγχρονη, οπότε ολόκληρο το script τρέχει μέσα σε `asyncio.run(...)`.

---

## Βήμα 2: Σύνδεση

Το PyMT5 είναι οργανωμένο σε **τρία επίπεδα** που μπορείτε να συνδυάζετε ελεύθερα — χαμηλού επιπέδου `MT5Account` (raw gRPC), μεσαίου επιπέδου `MT5Service` (τυποποιημένα αντικείμενα), και υψηλού επιπέδου `MT5Sugar` (βοηθητικά μίας γραμμής). Αυτό το έργο οδηγεί το φιλικό επίπεδο **Sugar**, που τυλίγει τα άλλα δύο:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Δημιουργία του client χαμηλού επιπέδου (το session id παράγεται και επισυνάπτεται αυτόματα).
    account = MT5Account(
        user=591129415,                  # το login σας στο MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # η διεύθυνση του MetaRPC gateway
    )

    # Το τυλίγουμε σε Service + Sugar, με ένα προεπιλεγμένο symbol για κάθε βοηθητικό.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Σύνδεση με όνομα broker/cluster (χρησιμοποιεί τα διαπιστευτήρια παραπάνω).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("συνδέθηκε;", sugar.is_connected())
```

> Προτιμάτε να μην κωδικοποιείτε μυστικά απευθείας στον κώδικα; Διαβάστε τα `user` / `password` από μεταβλητές περιβάλλοντος, και περάστε το API key σας μέσω `MRPC_API_KEY` (ή `TRIAL` για ένα γρήγορο τεστ χωρίς key). Δείτε [Getting Started → API Key](GETTING_STARTED.md).

---

## Βήμα 3: Ρίξτε μια ματιά στην αγορά

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

Το `get_price_info()` επιστρέφει ένα `PriceInfo` με `.bid`, `.ask`, `.spread` (ask − bid, σε μονάδες τιμής) και `.time`.

---

## Βήμα 4: Συναλλαγή με υπολογισμό μεγέθους βάσει κινδύνου

Αφήστε το SDK να υπολογίσει το μέγεθος της θέσης για εσάς — ρισκάρετε 1% του υπολοίπου σε ένα stop των 20 pips, με στόχο 40 pips:

```python
    # Υπολογισμός μεγέθους συναλλαγής: ρισκάρετε 1% του υπολοίπου σε ένα stop των 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Προκαταρκτικός έλεγχος πριν στείλετε οτιδήποτε στον broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Market BUY με SL/TP εκφρασμένα σε pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"άνοιξε #{ticket} με {lots} lots")
```

Το `can_open_position()` επιστρέφει μια πλειάδα `(can_open, reason)`· το `buy_market_with_pips()` επιστρέφει το **ticket της θέσης**.

---

## Βήμα 5: Διαχείριση & αναφορά

```python
    print("ανοιχτές θέσεις:", await sugar.count_open_positions())
    print("κυμαινόμενο P/L:", await sugar.get_total_profit())

    # Τακτοποίηση για το demo — κλείστε ό,τι ανοίξαμε.
    await sugar.close_all_positions()

    # Ημερήσια σύνοψη, κατευθείαν από το ιστορικό θέσεων.
    stats = await sugar.get_daily_stats()
    print(f"σήμερα: {stats.deals_count} συναλλαγές, καθαρό {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

Το `close_all_positions()` επιστρέφει πόσες θέσεις έκλεισε· το `get_daily_stats()` επιστρέφει ένα `DailyStats` με `.deals_count`, `.profit`, `.volume`, `.commission` και `.swap`.

---

## Βήμα 6: Εκτελέστε το

```bash
python main.py
```

Θα πρέπει να δείτε τη σημαία σύνδεσης, τη ζωντανή τιμή, το ανοιγμένο ticket, και την ημερήσια σύνοψη, π.χ.:

```
συνδέθηκε; True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
άνοιξε #123456789 με 0.5 lots
ανοιχτές θέσεις: 1
κυμαινόμενο P/L: -0.17
σήμερα: 1 συναλλαγές, καθαρό -0.02
```

---

## 🚀 Πού να πάτε στη συνέχεια

Συγχαρητήρια! Φτιάξατε έναν πλήρη βρόχο σύνδεση → τιμή → συναλλαγή → αναφορά. Στη συνέχεια:

- Stream ζωντανών τιμών → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Βρόχοι στρατηγικής → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Κάθε βοηθητικό → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 μέθοδοι + 7 ιδιότητες).
- Πλήρες API του terminal → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 μέθοδοι).
