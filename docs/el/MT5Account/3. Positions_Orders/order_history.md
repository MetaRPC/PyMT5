# Λήψη ιστορικών εντολών

> **Αίτημα:** ιστορικά δεδομένα εντολών εντός καθορισμένου χρονικού διαστήματος με υποστήριξη σελιδοποίησης.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.order_history(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `OrderHistory` (ορίζεται στο `mt5-term-api-account-helper.proto`)
* **Enums σε αυτή τη μέθοδο:** 8 enums με 66 συνολικά constants (1 είσοδος, 7 έξοδοι)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Client χαμηλού επιπέδου (generated):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε ιστορικές εντολές και συναλλαγές εντός ενός χρονικού διαστήματος με ταξινόμηση και σελιδοποίηση.
* **Γιατί το χρειάζεστε.** Αναλύστε το ιστορικό συναλλαγών, υπολογίστε στατιστικά, ελέγξτε εντολές.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το για το ιστορικό εντολών. Χρησιμοποιήστε το `positions_history()` για κλειστές θέσεις.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να ανακτήσετε ιστορικά δεδομένα συναλλαγών:

* Λάβετε παλαιότερες εντολές και συναλλαγές εντός διαστήματος ημερομηνιών
* Αναλύστε την απόδοση των συναλλαγών
* Υπολογίστε στατιστικά κέρδους/ζημίας
* Ελέγξτε τη δραστηριότητα συναλλαγών
* Εξάγετε το ιστορικό συναλλαγών
* Υποστήριξη σελιδοποίησης για μεγάλα σύνολα δεδομένων

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [order_history - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Μήνυμα αιτήματος:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Μήνυμα απάντησης:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Είσοδος

| Parameter       | Type                                 | Description                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (υποχρεωτικό)                | Χρόνος έναρξης για το ερώτημα ιστορικού (χρόνος server) |
| `to_dt`         | `datetime` (υποχρεωτικό)                | Χρόνος λήξης για το ερώτημα ιστορικού (χρόνος server) |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Λειτουργία ταξινόμησης (κατά χρόνο ή ticket ID)           |
| `page_number`   | `int` (προαιρετικό)                     | Αριθμός σελίδας για σελιδοποίηση (προεπιλογή 0)               |
| `items_per_page`| `int` (προαιρετικό)                     | Στοιχεία ανά σελίδα (προεπιλογή 0 = όλα)                     |
| `deadline`      | `datetime` (προαιρετικό)                | Προθεσμία για την κλήση gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (προαιρετικό)      | Event για την ακύρωση της λειτουργίας                        |

**Χρήση:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Λήψη του ιστορικού των τελευταίων 7 ημερών
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Έξοδος - `OrdersHistoryData`

| Field           | Type                    | Python Type           | Description                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Συνολικός αριθμός εγγραφών (όλες οι σελίδες) |
| `pageNumber`    | `int32`                 | `int`                 | Τρέχων αριθμός σελίδας                    |
| `itemsPerPage`  | `int32`                 | `int`                 | Στοιχεία ανά σελίδα                       |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Λίστα ιστορικών εγγραφών εντολών/συναλλαγών |
| `next_page_token` | `string`              | `str`                 | Cursor για την επόμενη σελίδα (κενό αν είναι η τελευταία) |

**Κάθε HistoryData περιέχει:**

| Field           | Type               | Description                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Δείκτης στο σύνολο αποτελεσμάτων                      |
| `history_order` | `OrderHistoryData` | Λεπτομέρειες εντολής (αν ισχύει)                      |
| `history_deal`  | `DealHistoryData`  | Λεπτομέρειες συναλλαγής (αν ισχύει)                   |

**Πεδία OrderHistoryData:**

- `ticket` (uint64) - Αριθμός ticket εντολής
- `setup_time` (Timestamp) - Χρόνος δημιουργίας εντολής
- `done_time` (Timestamp) - Χρόνος εκτέλεσης εντολής
- `state` (BMT5_ENUM_ORDER_STATE) - Κατάσταση εντολής
- `price_current` (double) - Τρέχουσα τιμή
- `price_open` (double) - Τιμή ανοίγματος εντολής
- `stop_limit` (double) - Τιμή Stop Limit
- `stop_loss` (double) - Επίπεδο Stop Loss
- `take_profit` (double) - Επίπεδο Take Profit
- `volume_current` (double) - Τρέχων όγκος
- `volume_initial` (double) - Αρχικός όγκος
- `magic_number` (int64) - ID Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Τύπος εντολής
- `time_expiration` (Timestamp) - Χρόνος λήξης εντολής
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Τύπος filling
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Διάρκεια ζωής εντολής
- `position_id` (uint64) - Ticket θέσης
- `symbol` (string) - Όνομα συμβόλου
- `external_id` (string) - Εξωτερικό ID
- `comment` (string) - Σχόλιο εντολής
- `account_login` (int64) - Login λογαριασμού
- `setup_time_utc` (Timestamp) - Χρόνος δημιουργίας εντολής (UTC)
- `done_time_utc` (Timestamp) - Χρόνος εκτέλεσης εντολής (UTC)
- `time_expiration_utc` (Timestamp) - Χρόνος λήξης εντολής (UTC)

**Πεδία DealHistoryData:**

- `ticket` (uint64) - Αριθμός ticket συναλλαγής
- `profit` (double) - Κέρδος συναλλαγής
- `commission` (double) - Προμήθεια
- `fee` (double) - Πρόσθετη χρέωση
- `price` (double) - Τιμή συναλλαγής
- `stop_loss` (double) - Επίπεδο Stop Loss τη στιγμή της συναλλαγής
- `take_profit` (double) - Επίπεδο Take Profit τη στιγμή της συναλλαγής
- `swap` (double) - Swap
- `volume` (double) - Όγκος συναλλαγής
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Τύπος entry
- `time` (Timestamp) - Χρόνος συναλλαγής
- `type` (BMT5_ENUM_DEAL_TYPE) - Τύπος συναλλαγής
- `reason` (BMT5_ENUM_DEAL_REASON) - Αιτία συναλλαγής
- `position_id` (uint64) - ID θέσης
- `comment` (string) - Σχόλιο συναλλαγής
- `symbol` (string) - Όνομα συμβόλου
- `external_id` (string) - Εξωτερικό ID
- `account_login` (int64) - Login λογαριασμού
- `time_utc` (Timestamp) - Χρόνος συναλλαγής (UTC)
- `order` (uint64) - Ticket εντολής που δημιούργησε τη συναλλαγή
- `magic` (int64) - Μαγικός αριθμός Expert Advisor

---

## 🧱 Σχετικά enums (από το proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Ταξινόμηση κατά χρόνο ανοίγματος αύξουσα |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Ταξινόμηση κατά χρόνο ανοίγματος φθίνουσα |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Ταξινόμηση κατά χρόνο κλεισίματος αύξουσα |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Ταξινόμηση κατά χρόνο κλεισίματος φθίνουσα |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Ταξινόμηση κατά ticket ID αύξουσα |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Ταξινόμηση κατά ticket ID φθίνουσα |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `OrderHistoryData` για να υποδείξει την κατάσταση της εντολής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Η εντολή ελέγχθηκε, αλλά δεν έχει γίνει ακόμη αποδεκτή από τον broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Η εντολή έγινε αποδεκτή |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Η εντολή ακυρώθηκε από τον πελάτη |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Η εντολή εκτελέστηκε μερικώς |
| `BMT5_ORDER_STATE_FILLED` | 4 | Η εντολή εκτελέστηκε πλήρως |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Η εντολή απορρίφθηκε |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Η εντολή έληξε |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Η εντολή καταχωρείται (τοποθέτηση στο σύστημα συναλλαγών) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Η εντολή τροποποιείται (αλλαγή των παραμέτρων της) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Η εντολή διαγράφεται (διαγραφή από το σύστημα συναλλαγών) |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Έλεγχος της κατάστασης της εντολής στο ιστορικό
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Η εντολή {item.history_order.ticket} εκτελέστηκε")
```

### `BMT5_ENUM_ORDER_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `OrderHistoryData` για να υποδείξει τον τύπο της εντολής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Εντολή Buy στην αγορά |
| `BMT5_ORDER_TYPE_SELL` | 1 | Εντολή Sell στην αγορά |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Εκκρεμής εντολή Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Εκκρεμής εντολή Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Εκκρεμής εντολή Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Εκκρεμής εντολή Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Εκκρεμής εντολή Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Εκκρεμής εντολή Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Κλείσιμο μέσω αντίθετης θέσης |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Φιλτράρισμα εντολών buy
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Εντολή Buy: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `OrderHistoryData` για να υποδείξει τον τύπο filling της εντολής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Έλεγχος του τύπου filling
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Εντολή FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `OrderHistoryData` για να υποδείξει τη διάρκεια ζωής της εντολής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Έλεγχος του τύπου χρόνου
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Εντολή GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `DealHistoryData` για να υποδείξει τον τύπο entry της συναλλαγής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entry in |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Entry out |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Reverse |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Έλεγχος του τύπου entry της συναλλαγής
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Συναλλαγή entry in: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `DealHistoryData` για να υποδείξει τον τύπο της συναλλαγής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Υπόλοιπο |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Πίστωση |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Πρόσθετη χρέωση |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Διόρθωση |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Πρόσθετη προμήθεια |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Ημερήσια προμήθεια |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Μηνιαία προμήθεια |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Ημερήσια προμήθεια agent |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Μηνιαία προμήθεια agent |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Επιτόκιο |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Ακυρωμένη συναλλαγή buy |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Ακυρωμένη συναλλαγή sell |
| `BMT5_DEAL_DIVIDEND` | 15 | Μέρισμα |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Μέρισμα με πίστωση φόρου |
| `BMT5_DEAL_TAX` | 17 | Φόρος |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Φιλτράρισμα συναλλαγών buy/sell
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Συναλλαγή buy: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Λειτουργία υπολοίπου: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Ορίζεται στο `mt5-term-api-account-helper.proto`. Χρησιμοποιείται στο `DealHistoryData` για να υποδείξει την αιτία της συναλλαγής.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Συναλλαγή που έγινε χειροκίνητα |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Συναλλαγή που έγινε από mobile |
| `BMT5_DEAL_REASON_WEB` | 2 | Συναλλαγή που έγινε από web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Συναλλαγή που έγινε από expert |
| `BMT5_DEAL_REASON_SL` | 4 | Συναλλαγή που έγινε λόγω Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Συναλλαγή που έγινε λόγω Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Συναλλαγή που έγινε λόγω Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Συναλλαγή λόγω rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Συναλλαγή λόγω variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Συναλλαγή λόγω split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Συναλλαγή λόγω εταιρικής πράξης |

**Χρήση:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Έλεγχος της αιτίας της συναλλαγής
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Συναλλαγή Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Συναλλαγή EA: {item.history_deal.ticket}")
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Χρόνος server:** οι παράμετροι `from_dt` και `to_dt` χρησιμοποιούν τον χρόνο του server, όχι UTC.
* **Σελιδοποίηση:** χρησιμοποιήστε τα `page_number` και `items_per_page` για μεγάλα σύνολα δεδομένων. Ορίστε `items_per_page=0` για να λάβετε όλα τα αποτελέσματα.
* **Συνολικό πλήθος:** το πεδίο `arrayTotal` δείχνει το σύνολο των εγγραφών σε όλες τις σελίδες.
* **Αυτόματη επανασύνδεση:** ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC.
* **Απαιτείται σύνδεση:** καλέστε πρώτα `connect_by_host_port()` ή `connect_by_server_name()`.
* **Thread safety:** ασφαλές να κληθεί ταυτόχρονα από πολλαπλά asyncio tasks.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται. 
  Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.
  
---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη του ιστορικού των τελευταίων 7 ημερών

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Τελευταίες 7 ημέρες
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Σύνολο εγγραφών: {data.arrayTotal}")
        print(f"Επιστράφηκαν: {len(data.history_data)} εγγραφές")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Συναλλαγή #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Λήψη του ιστορικού με σελιδοποίηση

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Λήψη όλων των εγγραφών ιστορικού με χρήση σελιδοποίησης"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Σελίδα {page + 1}: {len(data.history_data)} εγγραφές")

        all_records.extend(data.history_data)

        # Έλεγχος αν λάβαμε όλες τις εγγραφές
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Σύνολο εγγραφών που ανακτήθηκαν: {len(all_records)}")
    return all_records

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Υπολογισμός του συνολικού κέρδους για μια περίοδο

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Υπολογισμός του συνολικού κέρδους για ένα χρονικό διάστημα"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Λήψη όλων
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Συνολικό κέρδος ({from_dt.date()} έως {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Χρήση:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Λήψη του σημερινού ιστορικού συναλλαγών

```python
async def get_today_history(account: MT5Account):
    """Λήψη όλων των συναλλαγών της σημερινής ημέρας"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nΔραστηριότητα συναλλαγών σήμερα:")
    print(f"Σύνολο εγγραφών: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Χρήση:
await get_today_history(account)
```

### 5) Εξαγωγή του ιστορικού σε CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Εξαγωγή του ιστορικού εντολών σε αρχείο CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Ώρα', 'Σύμβολο', 'Τύπος', 'Όγκος',
            'Τιμή', 'Κέρδος', 'Προμήθεια', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Εξήχθησαν {data.arrayTotal} εγγραφές στο {filename}")

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Λήψη κερδοφόρων έναντι ζημιογόνων συναλλαγών

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Ανάλυση κερδοφόρων έναντι ζημιογόνων συναλλαγών"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nΣτατιστικά συναλλαγών:")
    print(f"  Σύνολο συναλλαγών: {total_trades}")
    print(f"  Κερδοφόρες: {wins} ({win_rate:.1f}%)")
    print(f"  Ζημιογόνες: {losses}")
    print(f"  Κέρδος κερδοφόρων: ${total_win_profit:.2f}")
    print(f"  Ζημία ζημιογόνων: ${total_loss_profit:.2f}")
    print(f"  Καθαρό κέρδος: ${result['net_profit']:+.2f}")

    return result

# Χρήση:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Συνήθη μοτίβα

### Λήψη ιστορικού για συγκεκριμένο σύμβολο

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Φιλτράρισμα του ιστορικού κατά σύμβολο"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Υπολογισμός του ημερήσιου κέρδους

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Υπολογισμός του κέρδους ανά ημέρα"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Δείτε επίσης

* [positions_history](./positions_history.md) - Λήψη ιστορικών κλειστών θέσεων
* [opened_orders](./opened_orders.md) - Λήψη των τρεχουσών ανοιχτών εντολών
* [positions_total](./positions_total.md) - Λήψη του πλήθους ανοιχτών θέσεων
