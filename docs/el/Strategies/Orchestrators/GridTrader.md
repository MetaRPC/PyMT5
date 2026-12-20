# Ενορχηστρωτής Grid Trading

> Τοποθετεί ένα δίκτυο εκκρεμών εντολών stop σε σταθερά βήματα τιμής γύρω από την τρέχουσα τιμή και, στη συνέχεια, ανασπέρνει ένα επίπεδο κάθε φορά που η εντολή του ενεργοποιείται και κλείνει — διατηρώντας το πλέγμα ακέραιο καθ' όλη τη διάρκεια της εκτέλεσης.

!!! warning "Μόνο για επίδειξη — δεν είναι έτοιμο για παραγωγή"
    Αυτός ο ενορχηστρωτής δείχνει την ιδέα της στρατηγικής και τις κλήσεις API πίσω από αυτήν. Μια πραγματική ανάπτυξη χρειάζεται σωστό υπολογισμό μεγέθους θέσεων, έλεγχο ολίσθησης, καταγραφή, παρακολούθηση και εκτενείς δοκιμές. Εκτελέστε το μόνο σε **demo λογαριασμό**.

→ Πηγή: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Τι κάνει

Χτίζει ένα πλέγμα εκκρεμών εντολών σε σταθερό βήμα pip πάνω και κάτω από μια κεντρική τιμή, με κάθε εντολή να έχει ένα take-profit ρυθμισμένο στο επόμενο επίπεδο. Καθώς οι ενεργοποιημένες εντολές κλείνουν στο TP τους, τοποθετεί μια νέα εντολή πίσω σε εκείνο το επίπεδο ώστε το πλέγμα να συνεχίζει να λειτουργεί — ιδανικό για αγορές που κινούνται πλευρικά και ταλαντώνονται.

## Πώς λειτουργεί

1. Διαβάζει την τρέχουσα τιμή και υπολογίζει τα επίπεδα του πλέγματος γύρω από αυτήν (το κέντρο).
2. Τοποθετεί εκκρεμείς εντολές — `BUY_STOP` πάνω και `SELL_STOP` κάτω για ένα πλέγμα αντιστάθμισης.
3. Ανασκοπεί τα tickets εντολών/θέσεων μέσω `stream_opened_tickets()`.
4. Όταν η εντολή ενός επιπέδου ενεργοποιείται και κλείνει με TP, τοποθετεί μια νέα εντολή πίσω σε εκείνο το επίπεδο.
5. Διατηρεί τη δομή για `duration_minutes`, και στη συνέχεια ακυρώνει όλες τις εκκρεμείς εντολές κατά τον τερματισμό.

### Δύο λειτουργίες

- **Αντιστάθμιση** (διπλής κατεύθυνσης): `BUY_STOP` πάνω + `SELL_STOP` κάτω — κερδίζει από ταλαντώσεις προς οποιαδήποτε κατεύθυνση.
- **Κατευθυντική** (μονής κατεύθυνσης): μόνο `BUY_STOP` ή μόνο `SELL_STOP` — ακολουθεί μια σαφή τάση, με χαμηλότερη δραστηριότητα.

## Παράμετροι

| Παράμετρος | Τύπος | Προεπιλογή | Σημασία |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Τοποθέτηση εντολών, stream tickets, τιμές. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` για point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` ή `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Απόσταση μεταξύ επιπέδων. |
| `levels_above` | `int` | `3` | Αριθμός επιπέδων πάνω από το κέντρο. |
| `levels_below` | `int` | `3` | Αριθμός επιπέδων κάτω από το κέντρο. |
| `volume_per_level` | `float` | `0.01` | Όγκος για κάθε εντολή. |
| `take_profit_pips` | `float \| None` | `None` | Απόσταση TP (`None` → χρήση `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Διάστημα ανασκόπησης (ms). |
| `dry_run` | `bool` | `False` | Προσομοίωση χωρίς τοποθέτηση πραγματικών εντολών. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` εκτελεί τον βρόχο.

## Παράδειγμα πλέγματος

EURUSD, κέντρο 1.2000, βήμα 20 pips, 3 πάνω / 3 κάτω (αντιστάθμιση):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Όταν η BUY στα 1.2020 ενεργοποιείται και κλείνει στο TP της (1.2040), μια νέα `BUY_STOP` τοποθετείται πίσω στα 1.2020.

## Εκτέλεσή του

```bash
cd examples
python main.py grid          # or: gridtrading, or menu item [13]
```

## Ελάχιστη χρήση

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Το GridType βρίσκεται στο module του ενορχηστρωτή (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Μέθοδοι API που χρησιμοποιούνται

- **MT5Service:** `stream_opened_tickets()` (βασική, ανασκόπηση), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Σημειώσεις

- Λειτουργεί καλύτερα σε αγορές που κινούνται **πλευρικά**· μια ισχυρή μονόδρομη τάση θα χτυπά συνεχώς stops στη λάθος πλευρά (χρησιμοποιήστε τότε `DIRECTIONAL`).
- Χρησιμοποιεί `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` με `OrderSendRequest`· οι εκκρεμείς εντολές ακυρώνονται μέσω `close_order()`.
- Η παρακολούθηση tickets βασίζεται σε **ανασκόπηση** (`stream_opened_tickets()`), όχι στο βασισμένο σε συμβάντα `stream_trade_updates()`.
- Ο ομαλός τερματισμός ακυρώνει κάθε εκκρεμή εντολή που δημιούργησε το πλέγμα.

## Δείτε επίσης

- [Στρατηγικές — Κύρια επισκόπηση](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
