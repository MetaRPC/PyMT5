# MT5Account - Πληροφορίες συμβόλου - Επισκόπηση

> Τιμές συμβόλου, ιδιότητες, παράμετροι και συνθήκες συναλλαγών. Υποβάλετε ερωτήματα για μεμονωμένες ιδιότητες ή λάβετε πλήρη δεδομένα συμβόλου.

## 📁 Τι βρίσκεται εδώ

* **[symbols_total](./symbols_total.md)** - **πλήθος** διαθέσιμων συμβόλων.
* **[symbol_exist](./symbol_exist.md)** - **έλεγχος αν υπάρχει σύμβολο** στην πλατφόρμα.
* **[symbol_name](./symbol_name.md)** - **λήψη ονόματος συμβόλου** με βάση τη θέση ευρετηρίου.
* **[symbol_select](./symbol_select.md)** - **προσθήκη/αφαίρεση συμβόλου** από το Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **έλεγχος αν τα δεδομένα συμβόλου** είναι συγχρονισμένα.
* **[symbol_info_double](./symbol_info_double.md)** - **μεμονωμένη ιδιότητα double** (BID, ASK, POINT, κ.λπ.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **μεμονωμένη ακέραια ιδιότητα** (DIGITS, SPREAD, κ.λπ.).
* **[symbol_info_string](./symbol_info_string.md)** - **μεμονωμένη ιδιότητα string** (DESCRIPTION, CURRENCY_BASE, κ.λπ.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **τρέχοντα δεδομένα tick** (BID, ASK, όγκος, χρόνος).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **ποσοστά περιθωρίου** για το σύμβολο και τον τύπο εντολής.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **ώρες συνεδρίας τιμών** για ημέρα της εβδομάδας.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **ώρες συνεδρίας συναλλαγών** για ημέρα της εβδομάδας.
* **[symbol_params_many](./symbol_params_many.md)** - **όλες οι παράμετροι συμβόλου ταυτόχρονα** (ΣΥΝΙΣΤΑΤΑΙ για πολλαπλές ιδιότητες).

---

## 📚 Οδηγοί βήμα προς βήμα

Θέλετε λεπτομερείς εξηγήσεις με ανάλυση του κώδικα γραμμή προς γραμμή; Δείτε αυτούς τους οδηγούς:

* **[symbols_total - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Πώς λειτουργεί](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Με απλά λόγια

* **symbols_total** - πόσα σύμβολα είναι διαθέσιμα (όλα ή μόνο το Market Watch).
* **symbol_exist** - έλεγχος αν το όνομα συμβόλου είναι έγκυρο.
* **symbol_name** - λήψη ονόματος συμβόλου με βάση τον αριθμό θέσης.
* **symbol_select** - εμφάνιση/απόκρυψη συμβόλου στο Market Watch.
* **symbol_is_synchronized** - επαλήθευση ότι τα δεδομένα συμβόλου είναι ενημερωμένα.
* **symbol_info_double** - λήψη μίας αριθμητικής τιμής (τιμή, spread, κ.λπ.).
* **symbol_info_integer** - λήψη μίας ακέραιας τιμής (ψηφία, πόντοι spread, κ.λπ.).
* **symbol_info_string** - λήψη μίας τιμής κειμένου (περιγραφή, νόμισμα, κ.λπ.).
* **symbol_info_tick** - λήψη τρέχοντος στιγμιότυπου τιμής.
* **symbol_info_margin_rate** - λήψη απαιτήσεων περιθωρίου.
* **symbol_info_session_quote/trade** - λήψη ωρών συναλλαγών.
* **symbol_params_many** - λήψη ΟΛΩΝ των ιδιοτήτων σε μία κλήση (πιο αποδοτικό).

> Γενικός κανόνας: χρειάζεστε **όλες τις ιδιότητες** - `symbol_params_many()` (ΣΥΝΙΣΤΑΤΑΙ)· χρειάζεστε **μία ιδιότητα** - `symbol_info_*`· χρειάζεστε **τρέχουσα τιμή** - `symbol_info_tick()`.

---

## Γρήγορη επιλογή

| Αν χρειάζεστε                                        | Χρησιμοποιήστε                | Επιστρέφει                 | Βασικές είσοδοι                     |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Πλήθος συμβόλων                                      | `symbols_total`               | SymbolsTotalData (πλήθος)  | selected_only (bool)                |
| Έλεγχος αν υπάρχει σύμβολο                           | `symbol_exist`                | SymbolExistData (bool)     | όνομα συμβόλου                      |
| Όνομα συμβόλου ανά θέση                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Προσθήκη/αφαίρεση από Market Watch                  | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Έλεγχος αν τα δεδομένα είναι συγχρονισμένα          | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | όνομα συμβόλου                      |
| Μεμονωμένη τιμή double                               | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Μεμονωμένη ακέραια τιμή                              | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Μεμονωμένη τιμή string                               | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Τρέχον tick (BID/ASK/όγκος)                          | `symbol_info_tick`            | MrpcMqlTick                | όνομα συμβόλου                      |
| Ποσοστά περιθωρίου                                  | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Ώρες συνεδρίας τιμών                                | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Ώρες συνεδρίας συναλλαγών                            | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ΟΛΕΣ οι παράμετροι συμβόλου (ΣΥΝΙΣΤΑΤΑΙ)             | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ Παραπομπές & παγίδες

* **symbol_params_many** - ΣΥΝΙΣΤΑΤΑΙ για λήψη πολλαπλών ιδιοτήτων (μία κλήση αντί για πολλές).
* **BID vs ASK** - το BID είναι η τιμή πώλησης, το ASK είναι η τιμή αγοράς. Spread = ASK - BID.
* **DIGITS** - αριθμός δεκαδικών θέσεων για το σύμβολο (π.χ. 5 για EURUSD = 1.12345).
* **SPREAD** - τρέχον spread σε points, όχι pips (για 5 ψηφία: 1 pip = 10 points).
* **Market Watch** - τα σύμβολα πρέπει να βρίσκονται στο Market Watch για να λάβετε τιμές.
* **Συγχρονισμός** - ελέγξτε `symbol_is_synchronized()` πριν τις συναλλαγές.
* **Ώρες συνεδρίας** - επιστρέφονται σε δευτερόλεπτα από τα μεσάνυχτα (μετατρέψτε σε ώρες:λεπτά).
* **Δεδομένα tick** - χρησιμοποιήστε `symbol_info_tick()` για στιγμιότυπο τιμής σε πραγματικό χρόνο.

---

## 🟢 Ελάχιστα παραδείγματα

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη πλήρων παραμέτρων συμβόλου (ΣΥΝΙΣΤΑΤΑΙ)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Ψηφία: {info.digits}")
    print(f"Μέγεθος συμβολαίου: {info.trade_contract_size}")
```

```python
# Λήψη τρέχοντος tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Λήψη συγκεκριμένων ιδιοτήτων
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Έλεγχος αν υπάρχει σύμβολο
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] Το EURUSD υπάρχει ({'προσαρμοσμένο' if data.is_custom else 'τυπικό'})")
```

```python
# Λήψη όλων των συμβόλων Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Σύμβολα Market Watch: {symbols}")
```

```python
# Προσθήκη συμβόλου στο Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Το σύμβολο προστέθηκε στο Market Watch")
```

```python
# Υπολογισμός spread σε pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Λήψη όλων των συμβόλων με παραμέτρους
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Σύνολο συμβόλων: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Λήψη ποσοστών περιθωρίου
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Αρχικό περιθώριο: {rates.initial_margin_rate}")
print(f"Περιθώριο συντήρησης: {rates.maintenance_margin_rate}")
```

```python
# Έλεγχος ωρών συναλλαγών
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Συναλλαγές Δευτέρας: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Δείτε επίσης

* **Πληροφορίες λογαριασμού:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - λήψη υπολοίπου, equity, μόχλευσης λογαριασμού
* **Θέσεις & εντολές:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - διαχείριση ανοιχτών θέσεων και εντολών
* **Συναλλακτικές λειτουργίες:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - τοποθέτηση και διαχείριση συναλλαγών
