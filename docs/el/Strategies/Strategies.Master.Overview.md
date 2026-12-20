# Στρατηγικές — Γενική επισκόπηση

> Μία σελίδα για γρήγορο προσανατολισμό: ποιοι ενορχηστρωτές συνοδεύουν το PyMT5 SDK, πώς να επιλέξετε έναν, πώς να τον εκτελέσετε, και σύνδεσμοι προς κάθε προδιαγραφή στρατηγικής.

---

!!! warning "Μόνο για εκπαιδευτικούς σκοπούς και επίδειξη"
    Κάθε ενορχηστρωτής εδώ είναι ένα **παράδειγμα επίδειξης** που παρουσιάζει το PyMT5 API και χρησιμεύει ως πρότυπο για τη δημιουργία των δικών σας στρατηγικών. **Δεν** είναι έτοιμα για παραγωγή συστήματα συναλλαγών: η ανάλυση αγοράς είναι απλοποιημένη, οι έλεγχοι κινδύνου είναι ελάχιστοι, και η λογική εκτέλεσης είναι βασική (χωρίς διαχείριση slippage, χωρίς ανίχνευση δυσμενών συνθηκών).

    **Χρησιμοποιήστε μόνο demo λογαριασμούς.** Πριν από οτιδήποτε σε πραγματικές συνθήκες: κατανοήστε κάθε γραμμή, κάντε backtest, κάντε forward-test σε demo για μεγάλο διάστημα, προσθέστε πραγματική διαχείριση κινδύνου, και προσθέστε παρακολούθηση/ειδοποιήσεις. Οι συναλλαγές ενέχουν σημαντικό κίνδυνο ζημίας· είστε υπεύθυνοι για τις δικές σας αποφάσεις.

---

## Οι ενορχηστρωτές

Και οι πέντε βρίσκονται στο [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) και εκτελούνται από το διαδραστικό μενού (`examples/main.py`).

| # | Στρατηγική | Τι κάνει | Ιδανική για | Εκτέλεση |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Σύρει το stop-loss πίσω από μια κερδοφόρα θέση· κλείνει αυτόματα τις στάσιμες/ζημιογόνες συναλλαγές. | Να αφήνετε το κέρδος να τρέχει με ασφάλεια | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Προσθέτει όγκο σε επίπεδα — pyramiding ή averaging — κάτω από ένα όριο όγκου. | Κλιμάκωση μέσα σε μια κίνηση | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Πλέγμα εκκρεμών εντολών που επανατοποθετεί τα επίπεδα καθώς εκτελούνται. | Αγορές εύρους / ταλάντωσης | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Φύλακας σε επίπεδο λογαριασμού· κλείνει τα πάντα όταν παραβιαστεί ένα όριο. | Προστασία του λογαριασμού | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Διατηρεί τις κατανομές πολλαπλών συμβόλων στα στοχευόμενα βάρη. | Χαρτοφυλάκια πολλαπλών συμβόλων | `python main.py rebalancer` |

## Επιλέξτε έναν με βάση τον στόχο

- **Προστατέψτε μια ανοιχτή κερδοφόρα θέση** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Χτίστε μια μεγαλύτερη θέση βήμα προς βήμα** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Κάντε συναλλαγές αυτόματα σε ένα πλευρικό εύρος** → [Grid Trader](Orchestrators/GridTrader.md)
- **Επιβάλετε όρια κινδύνου σε επίπεδο λογαριασμού** → [Risk Manager](Orchestrators/RiskManager.md)
- **Κρατήστε πολλά σύμβολα σε σταθερά βάρη** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Πώς εντάσσεται ένας ενορχηστρωτής στο SDK

Οι ενορχηστρωτές βρίσκονται πάνω από το τριεπίπεδο API — είναι απλές κλάσεις Python που οδηγούν το `MT5Service` και το `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  ασύγχρονος βρόχος, ροή P&L θέσεων, αποφασίζει, κάνει συναλλαγές
        ▼
MT5Sugar      βοηθοί υψηλού επιπέδου  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    τυποποιημένη πρόσοψη    (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC χαμηλού επιπέδου
```

Κάθε ενορχηστρωτής είναι **ασύγχρονος**, παρακολουθεί τις θέσεις μέσω μιας μεθόδου ροής (κυρίως `stream_position_profits()`), και τερματίζεται ομαλά με `Ctrl+C` μέσω ενός συμβάντος ακύρωσης. Δείτε το [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) για το μοντέλο ροής.

## Κοινό μοτίβο εκτέλεσης

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) σύνδεση
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) ρύθμιση + εκτέλεση ενός ενορχηστρωτή
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) αποσύνδεση
    await account.disconnect()

asyncio.run(main())
```

Ο πιο γρήγορος τρόπος να δοκιμάσετε οποιονδήποτε από αυτούς είναι το μενού:

```bash
cd examples
python main.py              # διαδραστικό μενού
python main.py trailing     # ή εκτελέστε έναν απευθείας: trailing / scaler / grid / risk / rebalancer
```

## Κοινή συμπεριφορά

- **Ασφαλές για demo:** κάθε demo ανοίγει τις δικές του μικρές δοκιμαστικές θέσεις και κλείνει **μόνο αυτές** κατά την έξοδο.
- **Pips έναντι points:** το μέγεθος του pip προκύπτει ανά σύμβολο (σε σύμβολα 3/5 ψηφίων 1 pip = 10 points).
- **Dry run:** οι περισσότεροι ενορχηστρωτές δέχονται `dry_run=True` για να καταγράφουν τις προβλεπόμενες συναλλαγές χωρίς να αγγίζουν τον λογαριασμό.
- **Ομαλή διακοπή:** το `Ctrl+C` ακυρώνει τη ροή και καθαρίζει τις εκκρεμείς εντολές/θέσεις.

---

## Σχετική τεκμηρίωση

- [MT5Account — Γενική επισκόπηση](../MT5Account/MT5Account.Master.Overview.md) — API gRPC χαμηλού επιπέδου.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — μέθοδοι τυποποιημένου wrapper.
- [MT5Sugar — Γενική επισκόπηση](../MT5Sugar/MT5Sugar.Master.Overview.md) — βοηθοί υψηλού επιπέδου.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — συνδρομές και ακύρωση.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — ασύγχρονα μοτίβα.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — γράψτε τη δική σας στρατηγική.

## Γρήγορη μετάβαση

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
