# Ενορχηστρωτής Portfolio Rebalancer

> Διατηρεί ένα χαρτοφυλάκιο πολλών συμβόλων στα στοχευόμενα βάρη του. Υπολογίζει το μέγεθος των θέσεων από το equity του λογαριασμού, παρακολουθεί το μερίδιο κάθε συμβόλου και συναλλάσσεται ώστε να επαναφέρει τις κατανομές κάθε φορά που αποκλίνουν πέρα από ένα κατώφλι.

!!! warning "Μόνο για επίδειξη — δεν είναι έτοιμο για παραγωγή"
    Αυτός ο ενορχηστρωτής δείχνει την ιδέα της στρατηγικής και τις κλήσεις API πίσω από αυτήν. Μια πραγματική ανάπτυξη χρειάζεται σωστό υπολογισμό μεγέθους θέσεων, έλεγχο ολίσθησης, καταγραφή, παρακολούθηση και εκτενείς δοκιμές. Εκτελέστε το μόνο σε **demo λογαριασμό**.

→ Πηγή: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Τι κάνει

Διατηρεί μια στοχευόμενη κατανομή ανάμεσα σε πολλά σύμβολα (π.χ. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Υπολογίζει τον σωστό όγκο για κάθε στόχο από το τρέχον equity, ανοίγει τις θέσεις και στη συνέχεια παρακολουθεί το μερίδιο equity κάθε συμβόλου. Όταν ένα σύμβολο αποκλίνει πέρα από το `rebalance_threshold`, συναλλάσσεται ώστε να επαναφέρει τους στόχους.

## Πώς λειτουργεί

1. Διαβάζει το equity του λογαριασμού και υπολογίζει τους όγκους ανά σύμβολο από τα στοχευόμενα ποσοστά.
   *(π.χ. equity $9.600 → EURUSD 40% ≈ 0,64 lot, GBPUSD 30% ≈ 0,48 lot)*
2. Ανοίγει τις θέσεις του χαρτοφυλακίου (μία ανά στόχο).
3. Μεταδίδει το P&L μέσω `stream_position_profits()` και επανυπολογίζει το τρέχον μερίδιο κάθε συμβόλου.
4. Όταν η απόκλιση οποιουδήποτε συμβόλου υπερβαίνει το `rebalance_threshold`, ενεργοποιεί επανεξισορρόπηση — μειώνει τα υπερβαρυμένα σύμβολα, προσθέτει στα υποβαρυμένα.
5. Εκτελείται για `duration_minutes` και, στη συνέχεια, κλείνει όλες τις θέσεις του χαρτοφυλακίου κατά την έξοδο.

## Παράμετροι

| Παράμετρος | Τύπος | Προεπιλογή | Σημασία |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming και τιμές. |
| `sugar` | `MT5Sugar` | — | Πληροφορίες λογαριασμού, θέσεις, πληροφορίες συμβόλων, άνοιγμα/κλείσιμο. |
| `targets` | `list[PortfolioTarget]` | — | Στοχευόμενη κατανομή (δείτε παρακάτω). |
| `rebalance_threshold` | `float` | `5.0` | Ελάχιστη απόκλιση % που ενεργοποιεί επανεξισορρόπηση. |
| `check_interval_ms` | `int` | `5000` | Πόσο συχνά επανελέγχεται η κατανομή (ms). |
| `dry_run` | `bool` | `False` | Καταγραφή επανεξισορροπήσεων χωρίς εκτέλεση. |

Πεδία `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` ή `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` εκτελεί τον βρόχο.

## Παράδειγμα σεναρίου

Στόχος EURUSD 40% / GBPUSD 30% / USDJPY 30%. Μετά από κινήσεις τιμής: το EURUSD αποκλίνει στο 50% (+10%), τα GBPUSD και USDJPY στο 25% το καθένα (−5%). Επανεξισορρόπηση → μείωση EURUSD, προσθήκη σε GBPUSD και USDJPY → επιστροφή στο 40/30/30.

## Εκτέλεσή του

```bash
cd examples
python main.py rebalancer    # or: portfolio, or menu item [15]
```

## Ελάχιστη χρήση

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Το PortfolioTarget βρίσκεται στο module του ενορχηστρωτή (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Μέθοδοι API που χρησιμοποιούνται

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (κλείσιμο θέσεων μέσω `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Σημειώσεις

- Οι όγκοι υπολογίζονται από το equity και τα στοχευόμενα ποσοστά, οπότε οι demo θέσεις μπορεί να είναι αρκετά μεγάλες (συχνά 0,5–1,0 lot η καθεμία)· ισχύει ένα όριο ασφαλείας 5,0 lots.
- Η επίδειξη είναι **συμβατή με DEMO**: χρησιμοποιεί μια απλή εκτίμηση περιθωρίου (≈ $6.000 ανά lot) και παραλείπει τα `order_check()` / `order_calc_margin()`.
- Όλες οι θέσεις του χαρτοφυλακίου κλείνουν αυτόματα όταν η εκτέλεση τελειώνει.

## Δείτε επίσης

- [Στρατηγικές — Κύρια επισκόπηση](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
