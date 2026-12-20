# Ενορχηστρωτής Position Scaler

> Προσθέτει όγκο σε μια υπάρχουσα θέση σε προκαθορισμένα επίπεδα τιμής — είτε κάνοντας **pyramiding** σε μια κερδοφόρα είτε **averaging** σε μια ζημιογόνα — ενώ σέβεται ένα σκληρό όριο συνολικού όγκου.

!!! warning "Μόνο για επίδειξη — όχι έτοιμο για παραγωγή"
    Αυτός ο ενορχηστρωτής δείχνει την ιδέα της στρατηγικής και τις κλήσεις API πίσω από αυτήν. Μια πραγματική ανάπτυξη χρειάζεται σωστό προσδιορισμό μεγέθους θέσης, έλεγχο slippage, καταγραφή, παρακολούθηση και εκτενείς δοκιμές. Εκτελέστε τον μόνο σε **demo λογαριασμό**.

→ Πηγή: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Τι κάνει

Κλιμακώνει μία βασική θέση σε βήματα. Κάθε φορά που η τιμή φτάνει στο επόμενο ρυθμισμένο επίπεδο, προσθέτει ένα κομμάτι όγκου και καταγράφει ότι το επίπεδο ενεργοποιήθηκε (ώστε να μην διπλασιάζεται ποτέ στο ίδιο επίπεδο). Η συνολική έκθεση περιορίζεται πάντα στο `max_total_volume`.

## Πώς λειτουργεί

1. Επιλέγει μια βασική θέση (ανοίγει δοκιμαστικές θέσεις αν δεν περαστεί καμία) και κάνει ροή του P&L της μέσω `stream_position_profits()`.
2. Σε κάθε ενημέρωση, μετρά το κέρδος/ζημία σε pips έναντι των ρυθμισμένων `scale_levels_pips`.
3. Όταν φτάσει ένα επίπεδο, προσθέτει `scale_volume_percent` του βασικού όγκου — εφόσον το νέο σύνολο παραμένει κάτω από το `max_total_volume` και το περιθώριο το επιτρέπει.
4. Κάθε επίπεδο ενεργοποιείται **μία φορά**. Μια ζωντανή γραμμή προόδου και περιοδική κατάσταση δείχνουν τον συνολικό όγκο και το πλήθος κλιμακώσεων.

### Δύο λειτουργίες

- **Pyramiding** (παρακολούθηση τάσης): προσθέτει σε **κερδοφόρες** θέσεις στα `+30/+60/+90` pips. Χαμηλότερος κίνδυνος, χρειάζεται πραγματική τάση.
- **Averaging** (επιστροφή στον μέσο όρο): προσθέτει σε **ζημιογόνες** θέσεις στα `−30/−60/−90` pips. Υψηλότερος κίνδυνος — χρησιμοποιήστε αυστηρά όρια.

## Παράμετροι

| Παράμετρος | Τύπος | Προεπιλογή | Σημασία |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Ροή, τιμές, σύνοψη λογαριασμού. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, βοηθοί περιθωρίου & συμβόλου, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` ή `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Επίπεδα pip στα οποία προστίθεται όγκος. |
| `scale_volume_percent` | `float` | `50.0` | Ποσοστό του βασικού όγκου που προστίθεται ανά επίπεδο. |
| `max_total_volume` | `float` | `0.50` | Σκληρό όριο στον συνδυασμένο όγκο (lots). |
| `update_interval_ms` | `int` | `1000` | Διάστημα ροής θέσεων (ms). |
| `dry_run` | `bool` | `False` | Προσομοίωση προσθηκών χωρίς εκτέλεση. |

Η `await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` εκτελεί τον βρόχο. Αν παραλειφθεί το `base_ticket`, το demo ανοίγει τις δικές του δοκιμαστικές θέσεις.

## Παράδειγμα σεναρίου (pyramiding)

BUY EURUSD στο 1.2000, βασικός όγκος `0.10`, επίπεδα `+30/+60/+90`, προσθήκη 50% (`0.05`) ανά επίπεδο, όριο `0.30`:

- τιμή → 1.2030 (+30p) → προσθήκη 0.05 → σύνολο 0.15
- τιμή → 1.2060 (+60p) → προσθήκη 0.05 → σύνολο 0.20
- τιμή → 1.2090 (+90p) → προσθήκη 0.05 → σύνολο 0.25

## Εκτελέστε τον

```bash
cd examples
python main.py scaler        # ή: positionscaler, ή στοιχείο μενού [12]
```

## Ελάχιστη χρήση

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Το ScaleType βρίσκεται στο module του ενορχηστρωτή (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Μέθοδοι API που χρησιμοποιούνται

- **MT5Service:** `stream_position_profits()` (πυρήνας), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Σημειώσεις

- Σέβεται πάντα το `max_total_volume`, και ελέγχει το ελεύθερο περιθώριο πριν προσθέσει.
- Το **Averaging** προσθέτει σε ζημιογόνες θέσεις — είναι η λειτουργία υψηλότερου κινδύνου· κρατήστε το `max_total_volume` σφιχτό.
- Το demo ανοίγει 2 μικρές δοκιμαστικές θέσεις, χρησιμοποιεί την πρώτη ως βάση και τη δεύτερη ως εφεδρική, και κλείνει **μόνο** τις δικές του δοκιμαστικές θέσεις κατά την έξοδο.

## Δείτε επίσης

- [Στρατηγικές — Γενική επισκόπηση](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
