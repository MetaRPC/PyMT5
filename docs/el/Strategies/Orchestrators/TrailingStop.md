# Ενορχηστρωτής Trailing Stop

> Αυτοματοποιημένη διαχείριση trailing stop-loss με έξυπνο αυτόματο κλείσιμο. Ανοίγει δοκιμαστικές θέσεις, τις παρακολουθεί σε πραγματικό χρόνο, και μετακινεί το stop-loss πιο κοντά στην τιμή για να κλειδώσει το κέρδος — ενώ κόβει θέσεις που μένουν στάσιμες ή χάνουν.

!!! warning "Μόνο για επίδειξη — όχι έτοιμο για παραγωγή"
    Αυτός ο ενορχηστρωτής δείχνει την ιδέα της στρατηγικής και τις κλήσεις API πίσω από αυτήν. Μια πραγματική ανάπτυξη χρειάζεται σωστό προσδιορισμό μεγέθους θέσης, έλεγχο slippage, καταγραφή, παρακολούθηση και εκτενείς δοκιμές. Εκτελέστε τον μόνο σε **demo λογαριασμό**.

→ Πηγή: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Τι κάνει

Διατηρεί ένα προστατευτικό stop-loss να ακολουθεί πίσω από μια κερδοφόρα θέση, ώστε, μόλις η τιμή αντιστραφεί, να κρατάτε το μεγαλύτερο μέρος του κέρδους αντί να το δίνετε όλο πίσω. Επιβάλλει επίσης δύο εξόδους ασφαλείας: ένα σκληρό όριο ζημίας, και ένα timeout «δεν πέτυχε εγκαίρως».

Διαχειρίζεται **μόνο τις θέσεις που άνοιξε** (παρακολουθούνται μέσω ticket), οπότε αφήνει τον υπόλοιπο λογαριασμό σας ανέγγιχτο.

## Πώς λειτουργεί

1. Ανοίγει αυτόματα 2 δοκιμαστικές θέσεις (BUY + SELL, `0.01` lot η καθεμία).
2. Κάνει ροή ζωντανού P&L για αυτές μέσω `stream_position_profits()` κάθε δευτερόλεπτο.
3. **Έλεγχοι αυτόματου κλεισίματος** (σε κάθε ενημέρωση):
   - η ζημία ξεπερνά το `max_loss_pips` → άμεσο κλείσιμο·
   - το κέρδος δεν έχει φτάσει το `activation_profit_pips` εντός `max_wait_minutes` → κλείσιμο.
4. **Ενεργοποίηση trailing** (κέρδος ≥ `activation_profit_pips`):
   - το stop αρχίζει να ακολουθεί την τιμή σε απόσταση `trail_distance_pips` πίσω της·
   - το stop κινείται πάντα μόνο προς την ευνοϊκή κατεύθυνση (ποτέ δεν χαλαρώνει).
5. Εκτυπώνει μια λεπτομερή κατάσταση με χρονόμετρα αντίστροφης μέτρησης κάθε 30 δευτερόλεπτα.
6. Εκτελείται για `duration_minutes`, και μετά εκτυπώνει μια σύνοψη με το συνολικό P&L.

## Παράμετροι

| Παράμετρος | Τύπος | Προεπιλογή | Σημασία |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Τυποποιημένη πρόσοψη που χρησιμοποιείται για ροή, τιμές και `modify_order`. |
| `sugar` | `MT5Sugar` | — | Βοηθοί υψηλού επιπέδου (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Απόσταση που διατηρείται μεταξύ της τιμής και του stop όταν το trailing είναι ενεργό. |
| `activation_profit_pips` | `float` | `30.0` | Ελάχιστο κέρδος πριν ενεργοποιηθεί το trailing. |
| `update_interval_ms` | `int` | `1000` | Πόσο συχνά αναφέρει η ροή θέσεων (ms). |
| `symbols` | `list \| None` | `None` | Περιορισμός σε αυτά τα σύμβολα (`None` = όλα). |
| `dry_run` | `bool` | `False` | Καταγραφή των προβλεπόμενων ενεργειών χωρίς τροποποίηση εντολών. |
| `max_wait_minutes` | `float` | `2.0` | Αυτόματο κλείσιμο αν το trailing δεν ενεργοποιηθεί ποτέ εντός αυτού του χρόνου. |
| `max_loss_pips` | `float` | `50.0` | Αυτόματο κλείσιμο μόλις η ζημία ξεπεράσει αυτό. |
| `managed_tickets` | `list \| None` | `None` | Διαχείριση μόνο αυτών των tickets (`None` = κάθε θέση). |

Η `await start(duration_minutes=3.0, cancellation_event=None)` εκτελεί τον βρόχο.

## Παράδειγμα σεναρίου

BUY EURUSD στο 1.2000 — trail 20 pips, ενεργοποίηση 30 pips, μέγιστη ζημία 50 pips, μέγιστη αναμονή 2 λεπτά.

- **Κερδοφόρα:** τιμή → 1.2040 (+40p) ενεργοποιεί το trailing, SL ορίζεται στο 1.2020. Τιμή → 1.2060 (+60p), SL → 1.2040. Η τιμή αντιστρέφεται στο 1.2038 → το SL στο 1.2040 ενεργοποιείται = **+40 pips κλειδωμένα**.
- **Χωρίς ενεργοποίηση:** η τιμή ταλαντώνεται ±10p για 2 λεπτά (δεν φτάνει ποτέ στο +30p) → αυτόματο κλείσιμο περίπου στο σημείο ισορροπίας.
- **Μεγάλη ζημία:** η τιμή πέφτει στο 1.1950 (−50p) → αυτόματο κλείσιμο στο όριο ζημίας.

## Εκτελέστε τον

```bash
cd examples
python main.py trailing      # ή: trailingstop, ή στοιχείο μενού [11]
```

## Ελάχιστη χρήση

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Μέθοδοι API που χρησιμοποιούνται

- **MT5Service:** `stream_position_profits()` (πυρήνας), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Σημειώσεις

- Μετακινεί το stop **μόνο** προς την ευνοϊκή κατεύθυνση — κλειδώνει κέρδος, ποτέ δεν διευρύνει τον κίνδυνο.
- Το μέγεθος του pip προκύπτει ανά σύμβολο: σε σύμβολα 3/5 ψηφίων 1 pip = 10 points.
- Η ροή (1 s) κρατά χαμηλή την καθυστέρηση· το `Ctrl+C` προκαλεί ομαλό τερματισμό μέσω του συμβάντος ακύρωσης.
- Το `dry_run=True` καταγράφει κάθε προβλεπόμενη τροποποίηση/κλείσιμο χωρίς να αγγίζει τον λογαριασμό — χρησιμοποιήστε το για να παρακολουθήσετε τη λογική με ασφάλεια.

## Δείτε επίσης

- [Στρατηγικές — Γενική επισκόπηση](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
