# Ενορχηστρωτής Risk Manager

> Ένας φύλακας του λογαριασμού σε πραγματικό χρόνο: παρακολουθεί την υγεία του λογαριασμού και **κλείνει τα πάντα** τη στιγμή που παραβιάζεται οποιοδήποτε όριο κινδύνου — drawdown, ημερήσια ζημία, επίπεδο περιθωρίου ή αριθμός θέσεων.

!!! warning "Μόνο για επίδειξη — δεν είναι έτοιμο για παραγωγή"
    Αυτός ο ενορχηστρωτής δείχνει την ιδέα της στρατηγικής και τις κλήσεις API πίσω από αυτήν. Μια πραγματική ανάπτυξη χρειάζεται ολοκληρωμένη διαχείριση κινδύνου, χειρισμό σφαλμάτων, καταγραφή, παρακολούθηση και εκτενείς δοκιμές. Εκτελέστε το μόνο σε **demo λογαριασμό**.

→ Πηγή: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Τι κάνει

Καταγράφει το αρχικό υπόλοιπο και, στη συνέχεια, παρακολουθεί **όλες** τις ανοιχτές θέσεις σε πραγματικό χρόνο. Αν περαστεί οποιοδήποτε ρυθμισμένο κατώφλι, κλείνει κάθε θέση ταυτόχρονα για να προστατεύσει τον λογαριασμό από ανεξέλεγκτο drawdown, margin calls και υπερβολική μόχλευση. Σε αντίθεση με τους άλλους ενορχηστρωτές, υιοθετεί μια θεώρηση σε επίπεδο ολόκληρου του λογαριασμού αντί να διαχειρίζεται μία στρατηγική.

## Πώς λειτουργεί

1. Ανοίγει 2 δοκιμαστικές θέσεις (BUY + SELL, `0.01` lot) για την επίδειξη.
2. Καταγράφει το αρχικό υπόλοιπο του λογαριασμού.
3. Μεταδίδει το P&L για όλες τις θέσεις μέσω `stream_position_profits()`.
4. Κάθε ~10 δευτερόλεπτα εκτυπώνει: τρέχον drawdown, ημερήσιο P&L %, επίπεδο περιθωρίου, αριθμό ανοιχτών θέσεων, συνολικό P&L.
5. **Αυτόματη προστασία** — κλείνει όλες τις θέσεις αν παραβιαστεί οποιοδήποτε όριο:
   - drawdown > `max_drawdown_percent`·
   - ημερήσια ζημία > `max_daily_loss_percent`·
   - επίπεδο περιθωρίου < `min_margin_level`·
   - ανοιχτές θέσεις > `max_positions`.
6. Καταγράφει κάθε παραβίαση και κλείσιμο, και στη συνέχεια εκτυπώνει μια τελική αναφορά κινδύνου. Οι δοκιμαστικές θέσεις καθαρίζονται κατά την έξοδο.

## Παράμετροι

Ο constructor δέχεται `service` και ένα προαιρετικό `RiskLimits`:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Πεδία `RiskLimits`:

| Πεδίο | Τύπος | Προεπιλογή | Σημασία |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Κλείσιμο όλων αν το equity πέσει τόσο σε σχέση με το αρχικό υπόλοιπο. |
| `max_daily_loss_percent` | `float` | `5.0` | Κλείσιμο όλων αν η σημερινή ζημία υπερβεί αυτό το όριο. |
| `min_margin_level` | `float` | `150.0` | Κλείσιμο όλων αν το επίπεδο περιθωρίου πέσει κάτω από αυτό (%). |
| `max_positions` | `int` | `10` | Κλείσιμο όλων αν οι ανοιχτές θέσεις υπερβούν αυτό το όριο. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Δεσμευμένο για μελλοντικό υπολογισμό μεγέθους ανά συναλλαγή. |

`await start(duration_minutes=3.0)` εκτελεί τον επόπτη. (Η καταχώριση του μενού καλεί τον wrapper `run_risk_manager_example()` του module.)

## Παραδείγματα σεναρίων

- **Drawdown:** αρχικό $10.000, όριο 10%. Equity → $8.900 (−11%) → κλείσιμο και των 3 θέσεων.
- **Ημερήσια ζημία:** όριο 5% ($500). Σήμερα −$550 (−5,5%) → κλείσιμο όλων.
- **Αποτροπή margin call:** επίπεδο περιθωρίου 140% < 150% → κλείσιμο για απελευθέρωση περιθωρίου.
- **Όριο θέσεων:** 12 ανοιχτές > 10 → κλείσιμο όλων.

## Εκτέλεσή του

```bash
cd examples
python main.py risk          # or: riskmanager, or menu item [14]
```

## Ελάχιστη χρήση

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# Το RiskLimits βρίσκεται στο module του ενορχηστρωτή (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # περισσότερο περιθώριο
        max_daily_loss_percent=3.0,  # αυστηρότερο ημερήσιο όριο
        min_margin_level=200.0,      # υψηλότερο απόθεμα περιθωρίου
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Μέθοδοι API που χρησιμοποιούνται

- **MT5Service:** `stream_position_profits()` (βασική), `get_opened_orders()`, `get_account_summary()`, `close_order()` (μαζικό κλείσιμο σε παραβίαση, μέσω `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — χρησιμοποιούνται μόνο από τον demo helper που ανοίγει τις δοκιμαστικές θέσεις (ο ίδιος ο ενορχηστρωτής δέχεται μόνο `service`).

## Σημειώσεις

- Πρόκειται για προστασία σε επίπεδο ολόκληρου του λογαριασμού — ενεργεί σε **κάθε** ανοιχτή θέση, όχι μόνο σε όσες άνοιξε ο ίδιος (εκτός από τον demo καθαρισμό των δικών του δοκιμαστικών συναλλαγών).
- Τα κατώφλια ελέγχονται σε κάθε ενημέρωση του stream, οπότε μια παραβίαση ενεργοποιεί ένα σχεδόν άμεσο κλείσιμο.
- Συνδυάστε το με οποιονδήποτε άλλο ενορχηστρωτή στον δικό σας runner για να προσθέσετε ένα δίχτυ ασφαλείας.

## Δείτε επίσης

- [Στρατηγικές — Κύρια επισκόπηση](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
