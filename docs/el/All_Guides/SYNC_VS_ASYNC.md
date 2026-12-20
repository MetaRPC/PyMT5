# Async στο PyMT5 (και πώς να φτιάξετε sync μόνοι σας)

> **Το PyMT5 είναι μόνο async.** Κάθε μέθοδος στα `MT5Account`, `MT5Service` και `MT5Sugar` είναι μια coroutine που κάνετε `await` — δεν υπάρχουν σύγχρονες παραλλαγές. Αυτή η σελίδα εξηγεί το *γιατί*, και δείχνει πώς να τυλίξετε μόνοι σας το async API σε μια σύγχρονη διεπαφή αν το έργο σας χρειάζεται μία.

---

## Γιατί async;

Το SDK μιλάει στο terminal μέσω **gRPC**, και ο φόρτος εργασίας είναι σχεδόν εξ ολοκλήρου αναμονή στο δίκτυο. Το `asyncio` ταιριάζει σε αυτό το σχήμα:

- **Το streaming είναι συνεχές.** Ticks, συμβάντα συναλλαγών και ενημερώσεις κέρδους θέσεων φτάνουν ως ένα ατέρμονο stream. Ένας async generator (`async for`) επιτρέπει σε ένα μόνο thread να χειρίζεται αυτό το stream και να παραμένει αποκρίσιμο μεταξύ των συμβάντων — μια blocking κλήση ανά ενημέρωση θα πάγωνε το πρόγραμμα.
- **Πολλές κλήσεις αλληλεπικαλύπτονται.** Τιμές, εντολές και αναγνώσεις λογαριασμού σε πολλά symbols μπορούν να εκδοθούν ταυτόχρονα με `asyncio.gather` αντί για τη μία μετά την άλλη, ώστε τα round-trips τους να αλληλεπικαλύπτονται.
- **Χωρίς ένα thread ανά σύνδεση.** Ένα event loop πολυπλέκει χιλιάδες εν εξελίξει κλήσεις χωρίς thread pool, που είναι αυτό που θέλετε για ένα bot ή μια υπηρεσία.
- **Ταιριάζει με το transport.** Το `grpc.aio` (async gRPC) είναι αυτό πάνω στο οποίο είναι χτισμένο το SDK, οπότε υπάρχει ένα ενιαίο, συνεπές μοντέλο εκτέλεσης από πάνω μέχρι κάτω.

Έτσι το SDK δεσμεύεται σε ένα μοντέλο — async — αντί να προσφέρει δύο παράλληλα APIs.

```python
summary = await service.get_account_summary()   # ✅ κάντε await
summary = service.get_account_summary()          # ❌ αυτό είναι ένα αντικείμενο coroutine, όχι δεδομένα
```

### Εκτέλεση async από ένα κανονικό script

Δεν χρειάζεστε framework — τυλίξτε την coroutine εισόδου σας σε `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Υπόλοιπο: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Στο Jupyter το loop τρέχει ήδη, οπότε κάνετε `await` απευθείας σε ένα cell.

---

## Χτίζοντας μόνοι σας ένα σύγχρονο wrapper

Μερικές φορές *πρέπει* να καλέσετε από σύγχρονο κώδικα — μια παλιά βάση κώδικα, ένα sync web framework, ένα απλό REPL script, ή μια βιβλιοθήκη που πρέπει να εκθέσει ένα blocking API. Μπορείτε να τυλίξετε το PyMT5 μόνοι σας· το SDK δεν σας εμποδίζει.

### ⚠️ Γιατί όχι απλώς `asyncio.run()` ανά κλήση

Το `asyncio.run()` δημιουργεί ένα **νέο event loop** κάθε φορά και το κλείνει μετά. Το gRPC channel του SDK είναι δεσμευμένο στο loop πάνω στο οποίο δημιουργήθηκε, οπότε **δεν μπορείτε** να συνδεθείτε μέσα σε ένα `asyncio.run()` και μετά να επαναχρησιμοποιήσετε εκείνο το `account` μέσα σε ένα επόμενο `asyncio.run()` — η δεύτερη κλήση τρέχει σε διαφορετικό loop και το channel σπάει.

Το `asyncio.run()` είναι επομένως εντάξει μόνο για μια **μεμονωμένη αυτοτελή** coroutine που συνδέεται, δουλεύει και αποσυνδέεται όλα μαζί:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # σύνδεση + ανάγνωση + αποσύνδεση, με μία κίνηση

balance = get_balance_once()
```

### ✅ Το επαναχρησιμοποιήσιμο μοτίβο: ένα μόνιμο loop σε ένα background thread

Για να συνδεθείτε μία φορά και μετά να κάνετε **πολλές** σύγχρονες κλήσεις, τρέξτε ένα μόνο event loop σε ένα daemon thread και υποβάλετε coroutines σε αυτό με `run_coroutine_threadsafe`. Τα πάντα — συμπεριλαμβανομένης της σύνδεσης — τρέχουν σε εκείνο το ένα loop, ώστε το channel να παραμένει έγκυρο:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Οδηγήστε το async API του PyMT5 από σύγχρονο κώδικα μέσω ενός background loop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Υποβάλετε μια coroutine στο background loop και μπλοκάρετε για το αποτέλεσμά της."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- χρήση: φαίνεται σύγχρονο, το SDK παραμένει async από κάτω ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # σύνδεση ΠΑΝΩ στο background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking κλήση
print(f"Υπόλοιπο: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # ακόμη μία blocking κλήση
print(f"Άνοιξε #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Κάθε `mt5.run(...)` μπλοκάρει μέχρι να τελειώσει η coroutine και να επιστρέψει την τιμή της (ή να ξαναπετάξει το exception της), ώστε ο υπόλοιπος κώδικάς σας να μπορεί να είναι απλός σύγχρονος.

### Πότε αξίζει τον κόπο — και πότε όχι

- **Αξίζει:** ένα script μίας χρήσης, κώδικας-κόλλα μέσα σε μια σύγχρονη εφαρμογή, ή η έκθεση ενός μικρού blocking βοηθητικού σε συναδέλφους που δεν χρησιμοποιούν `asyncio`.
- **Παραλείψτε το για streaming.** Τα streams είναι `async for` generators· το να τα περνάτε δια της βίας μέσα από μια sync facade σημαίνει να μπλοκάρετε τον caller σε κάθε συμβάν, που αναιρεί το νόημα. Καταναλώστε τα streams σε async κώδικα.
- **Παραλείψτε το για συγχρονισμό ευαίσθητο στην απόδοση.** Το κέρδος του async είναι η αλληλεπικάλυψη κλήσεων· ένα sync wrapper τις σειριοποιεί ξανά. Αν χρειάζεστε throughput, γράψτε async.

---

## Σύνοψη

- Το SDK είναι **μόνο async** — κάντε `await` τα πάντα· δεν υπάρχουν sync μέθοδοι να καλέσετε.
- Τρέξτε το από ένα script με **`asyncio.run(main())`**· κάντε `await` απευθείας μέσα σε μια async εφαρμογή ή στο Jupyter.
- Χρειάζεστε μια blocking διεπαφή; Χτίστε τη μόνοι σας: `asyncio.run()` για μία μεμονωμένη αυτοτελή κλήση, ή ένα **μόνιμο wrapper με background-loop** (`run_coroutine_threadsafe`) για να συνδεθείτε μία φορά και να κάνετε πολλές sync κλήσεις.
- Κρατήστε το **streaming και την εργασία υψηλού συγχρονισμού σε async** — για αυτό είναι φτιαγμένο το μοντέλο.

## Δείτε επίσης

- [Getting Started](GETTING_STARTED.md) — εγκατάσταση και πρώτη σύνδεση.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions, ακύρωση, επανασύνδεση.
- [Your First Project](Your_First_Project.md) — ένα πλήρες εκτελέσιμο script.
