# MT5Account - Γενική επισκόπηση

> Μία σελίδα για να **προσανατολιστείτε γρήγορα**: τι βρίσκεται πού, πώς να επιλέξετε το σωστό API και σύνδεσμοι μετάβασης σε κάθε **επισκόπηση** και **προδιαγραφή μεθόδου** αυτού του συνόλου τεκμηρίωσης.

---

## 🚦 Ξεκινήστε εδώ - Επισκοπήσεις ενοτήτων

* **[1. Πληροφορίες λογαριασμού - Επισκόπηση](./1.%20Account_Information/Account_Information.Overview.md)**
  Υπόλοιπο/equity/περιθώριο/μόχλευση λογαριασμού, πλήρες στιγμιότυπο ή μεμονωμένες ιδιότητες.

* **[2. Πληροφορίες συμβόλου - Επισκόπηση](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Τιμές, ιδιότητες συμβόλου, κανόνες συναλλαγών, διαχείριση Market Watch.

* **[3. Θέσεις & εντολές - Επισκόπηση](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Ανοιχτές θέσεις, εκκρεμείς εντολές, ιστορικές συναλλαγές, ιστορικό εντολών.

* **[4. Βάθος αγοράς (DOM) - Επισκόπηση](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Τιμές Level II, δεδομένα βιβλίου εντολών, συνδρομή βάθους αγοράς.

* **[5. Συναλλακτικές λειτουργίες - Επισκόπηση](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Εκτέλεση εντολών, διαχείριση θέσεων, υπολογισμοί περιθωρίου, επικύρωση συναλλαγών.

* **[6. Μέθοδοι streaming - Επισκόπηση](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Ροές σε πραγματικό χρόνο: ticks, συναλλαγές, ενημερώσεις κέρδους, αρχείο καταγραφής συναλλαγών.

---

## 🧭 Πώς να επιλέξετε ένα API

| Αν χρειάζεστε...                 | Μεταβείτε σε...                | Τυπικές μέθοδοι                                                              |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Στιγμιότυπο λογαριασμού          | Πληροφορίες λογαριασμού        | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Τιμές & ιδιότητες συμβόλου       | Πληροφορίες συμβόλου           | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Τρέχουσες θέσεις & εντολές       | Θέσεις & εντολές               | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Ιστορικές συναλλαγές             | Θέσεις & εντολές               | `order_history()`, `positions_history()`                                     |
| Τιμές tick για υπολογισμό P/L    | Θέσεις & εντολές               | `tick_value_with_size()`                                                     |
| Level II / Βιβλίο εντολών        | Βάθος αγοράς (DOM)             | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Συναλλακτικές λειτουργίες        | Συναλλακτικές λειτουργίες      | `order_send()`, `order_modify()`, `order_close()`                            |
| Υπολογισμοί πριν τη συναλλαγή    | Συναλλακτικές λειτουργίες      | `order_calc_margin()`, `order_check()`                                       |
| Ενημερώσεις σε πραγματικό χρόνο  | Μέθοδοι streaming              | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Μοτίβο χρήσης (Python async/await)

Κάθε μέθοδος ακολουθεί ασύγχρονο μοτίβο με gRPC στο παρασκήνιο:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Δημιουργία στιγμιότυπου MT5Account με create() - ΣΥΝΙΣΤΑΤΑΙ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Σύνδεση στο τερματικό MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Κλήση ασύγχρονης μεθόδου - με account_summary() (ΣΥΝΙΣΤΑΤΑΙ)
        summary = await account.account_summary()
        print(f"Υπόλοιπο: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Πάντα κλείνετε τη σύνδεση
        await account.channel.close()

asyncio.run(main())
```

---

Κάθε μέθοδος ακολουθεί την ίδια δομή:

* **Async/Await:** Οι μέθοδοι αιτήματος-απάντησης είναι `async` - καλέστε τις με `await`. Οι μέθοδοι streaming επιστρέφουν ασύγχρονους generators και καταναλώνονται με `async for` (όχι `await`)
* **Αυτόματη επανασύνδεση:** Οι κανονικές κλήσεις RPC χρησιμοποιούν το wrapper `execute_with_reconnect`· οι μέθοδοι streaming χρησιμοποιούν `execute_stream_with_reconnect`
* **Μηνύματα Protobuf:** Το αίτημα/απάντηση χρησιμοποιούν δομές protobuf στο παρασκήνιο
* **Κωδικοί επιστροφής:** Οι συναλλακτικές λειτουργίες επιστρέφουν κωδικούς κατάστασης (10009 = επιτυχία)
* **Μέθοδοι streaming:** Χρησιμοποιήστε `async for` για να καταναλώσετε ροές δεδομένων σε πραγματικό χρόνο

**Χρονικές σημάνσεις:** Χρονικές σημάνσεις Unix (δευτερόλεπτα από την epoch) ή αντικείμενα `datetime`.

**Μέθοδοι streaming:** Επιστρέφουν ασύγχρονους generators - χρησιμοποιήστε βρόχο `async for` για να λαμβάνετε ενημερώσεις.

---

# 📚 Πλήρες ευρετήριο - Όλες οι προδιαγραφές μεθόδων

---

## 📄 1. Πληροφορίες λογαριασμού

* **Επισκόπηση:** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Πλήρες στιγμιότυπο

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Όλες οι πληροφορίες λογαριασμού ταυτόχρονα (υπόλοιπο, equity, περιθώριο, κ.λπ.)

### Μεμονωμένες ιδιότητες

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Μεμονωμένη τιμή double (υπόλοιπο, equity, περιθώριο, κέρδος, κ.λπ.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Μεμονωμένη ακέραια τιμή (login, μόχλευση, εντολές ορίου, κ.λπ.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Μεμονωμένη τιμή string (όνομα, server, νόμισμα, εταιρεία)

---

## 📊 2. Πληροφορίες συμβόλου

* **Επισκόπηση:** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Διαχείριση συμβόλων

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Πλήθος διαθέσιμων συμβόλων
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Έλεγχος αν ένα σύμβολο υπάρχει στην πλατφόρμα
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Λήψη ονόματος συμβόλου με βάση τη θέση ευρετηρίου
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Προσθήκη/αφαίρεση συμβόλου από το Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Έλεγχος αν τα δεδομένα συμβόλου είναι συγχρονισμένα

### Ιδιότητες συμβόλου

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Μεμονωμένη ιδιότητα double (BID, ASK, POINT, κ.λπ.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Μεμονωμένη ακέραια ιδιότητα (DIGITS, SPREAD, κ.λπ.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Μεμονωμένη ιδιότητα string (DESCRIPTION, CURRENCY_BASE, κ.λπ.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Τρέχοντα δεδομένα tick (BID, ASK, όγκος, χρόνος)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Όλες οι παράμετροι συμβόλου ταυτόχρονα (ΣΥΝΙΣΤΑΤΑΙ)

### Συνθήκες συναλλαγών

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Ποσοστά περιθωρίου για το σύμβολο και τον τύπο εντολής
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Ώρες συνεδρίας τιμών για ημέρα της εβδομάδας
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Ώρες συνεδρίας συναλλαγών για ημέρα της εβδομάδας

---

## 📦 3. Θέσεις & εντολές

* **Επισκόπηση:** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Τρέχουσες θέσεις & εντολές

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Πλήθος ανοιχτών θέσεων (ελαφρύ)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Πλήρεις λεπτομέρειες όλων των ανοιχτών εντολών/θέσεων
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Μόνο τα ticket ID (ελαφρύτερο payload)

### Ιστορικά δεδομένα

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Ιστορικές εντολές/συναλλαγές εντός χρονικού διαστήματος
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Ιστορικές κλειστές θέσεις

### Υπολογισμοί

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Τιμές tick και μεγέθη συμβολαίου για υπολογισμό P/L

---

## 📈 4. Βάθος αγοράς (DOM)

* **Επισκόπηση:** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Τιμές Level II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - Συνδρομή στο βάθος αγοράς για σύμβολο
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Λήψη τρεχόντων δεδομένων βιβλίου εντολών
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Κατάργηση συνδρομής από το βάθος αγοράς

---

## 🛠 5. Συναλλακτικές λειτουργίες

* **Επισκόπηση:** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Εκτέλεση & διαχείριση εντολών

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Τοποθέτηση εντολών market ή εκκρεμών εντολών
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Τροποποίηση SL/TP ή παραμέτρων εντολής
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Κλείσιμο θέσεων (πλήρες ή μερικό)

### Υπολογισμοί πριν τη συναλλαγή

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Υπολογισμός περιθωρίου που απαιτείται για συναλλαγή
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Επικύρωση αιτήματος συναλλαγής πριν την εκτέλεση

---

## 📡 6. Μέθοδοι streaming

* **Επισκόπηση:** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Ενημερώσεις τιμών σε πραγματικό χρόνο

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Ροή tick σε πραγματικό χρόνο για σύμβολα

### Συμβάντα συναλλαγών

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Αλλαγές θέσης/εντολής (άνοιγμα, κλείσιμο, τροποποίηση)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Λεπτομερές αρχείο καταγραφής συναλλαγών (πλήρες ίχνος ελέγχου)

### Παρακολούθηση θέσεων

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Περιοδικές ενημερώσεις κέρδους/ζημίας
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Περιοδικές λίστες ticket (ελαφρύ)

---

## 🎯 Γρήγορη πλοήγηση ανά περίπτωση χρήσης

| Θέλω να...                            | Χρησιμοποιήστε αυτή τη μέθοδο                                                |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ΠΛΗΡΟΦΟΡΙΕΣ ΛΟΓΑΡΙΑΣΜΟΥ**           |                                                                              |
| Λήψη πλήρους στιγμιότυπου λογαριασμού  | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Λήψη υπολοίπου λογαριασμού             | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Λήψη equity λογαριασμού                | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Λήψη μόχλευσης λογαριασμού             | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Λήψη νομίσματος λογαριασμού            | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **ΘΕΣΕΙΣ & ΕΝΤΟΛΕΣ**                  |                                                                              |
| Λήψη πλήθους ανοιχτών θέσεων           | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Λήψη όλων των ανοιχτών εντολών/θέσεων  | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Λήψη μόνο των ticket ID                | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Λήψη ιστορικού εντολών                 | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Λήψη ιστορικού κλειστών θέσεων         | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Λήψη τιμών tick για υπολογισμό P/L     | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **ΒΑΘΟΣ ΑΓΟΡΑΣ**                      |                                                                              |
| Συνδρομή σε τιμές Level II             | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Λήψη δεδομένων βιβλίου εντολών         | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Κατάργηση συνδρομής από το Level II    | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **ΣΥΝΑΛΛΑΚΤΙΚΕΣ ΛΕΙΤΟΥΡΓΙΕΣ**         |                                                                              |
| Άνοιγμα θέσης BUY market               | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Άνοιγμα θέσης SELL market              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Τοποθέτηση εντολής BUY LIMIT           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Τοποθέτηση εντολής SELL LIMIT          | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Τοποθέτηση εντολής BUY STOP            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Τοποθέτηση εντολής SELL STOP           | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Τροποποίηση SL/TP θέσης                | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Κλείσιμο θέσης                         | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Υπολογισμός περιθωρίου πριν τη συναλλαγή | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Επικύρωση συναλλαγής πριν την εκτέλεση | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **ΣΥΝΔΡΟΜΕΣ ΣΕ ΠΡΑΓΜΑΤΙΚΟ ΧΡΟΝΟ**     |                                                                              |
| Ροή ζωντανών τιμών                     | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Παρακολούθηση συμβάντων συναλλαγών     | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Παρακολούθηση αλλαγών κέρδους          | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Παρακολούθηση αλλαγών ticket           | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Λεπτομερές αρχείο καταγραφής συναλλαγών | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Βασικές έννοιες

### Κωδικοί επιστροφής (συναλλακτικές λειτουργίες)

* **10009** = Επιτυχία / DONE
* **10004** = Requote
* **10006** = Το αίτημα απορρίφθηκε
* **10013** = Μη έγκυρο αίτημα
* **10014** = Μη έγκυρος όγκος
* **10015** = Μη έγκυρη τιμή
* **10016** = Μη έγκυρα stops
* **10018** = Η αγορά είναι κλειστή
* **10019** = Ανεπαρκή κεφάλαια
* **10031** = Καμία σύνδεση με τον διακομιστή συναλλαγών

Ελέγχετε πάντα το πεδίο `returned_code` στα αποτελέσματα των συναλλακτικών λειτουργιών.

---

## Σημαντικές σημειώσεις

* **Ελέγχετε τους κωδικούς επιστροφής:** Κάθε συναλλακτική λειτουργία επιστρέφει κωδικό κατάστασης (10009 = επιτυχία)
* **Επικυρώνετε τις παραμέτρους:** Χρησιμοποιήστε `order_check()` πριν από `order_send()`
* **Χειριστείτε τις εξαιρέσεις:** Μπορεί να προκύψουν σφάλματα δικτύου/πρωτοκόλλου
* **Ασύγχρονο context:** Όλες οι μέθοδοι πρέπει να καλούνται εντός ασύγχρονου context
* **Καθαρισμός ροών:** Ακυρώνετε σωστά τις ροές χρησιμοποιώντας `cancellation_event`
* **Χρονικές σημάνσεις:** Δεν είναι όλες οι ώρες σε UTC. Τα πεδία `*_utc` (π.χ. `time_utc`, `time_msc_utc`) είναι σε UTC· τα `time`/`time_msc` χρησιμοποιούν τη ζώνη ώρας του διακομιστή του broker, και οι ώρες των συναλλακτικών συνεδριών είναι ανά συνεδρία. Ελέγξτε τον τύπο κάθε πεδίου.
* **Περιορισμοί broker:** Δεν υποστηρίζουν όλοι οι brokers όλες τις λειτουργίες (DOM, hedging, κ.λπ.)
* **Αυτόματη επανασύνδεση:** Όλες οι μέθοδοι διαθέτουν ενσωματωμένη λογική επανασύνδεσης

---

"Κάντε συναλλαγές με ασφάλεια, γράψτε καθαρό κώδικα, και είθε οι ασύγχρονες ροές σας να ρέουν πάντα ομαλά."
