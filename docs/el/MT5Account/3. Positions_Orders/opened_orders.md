# Λήψη τρεχουσών ανοιχτών εντολών και θέσεων

> **Αίτημα:** πλήρες στιγμιότυπο όλων των εντολών και θέσεων που είναι τη δεδομένη στιγμή ανοιχτές, με πλήρεις λεπτομέρειες.

**Πληροφορίες API:**

* **API χαμηλού επιπέδου:** `MT5Account.opened_orders(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.AccountHelper`
* **Ορισμός Proto:** `OpenedOrders` (ορίζεται στο `mt5-term-api-account-helper.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.AccountHelper`
* **Μέθοδος:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Client χαμηλού επιπέδου (generated):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Μόνο τα βασικά

* **Τι είναι.** Λάβετε αναλυτικές λεπτομέρειες όλων των εκκρεμών εντολών και ανοιχτών θέσεων.
* **Γιατί το χρειάζεστε.** Πλήρης επισκόπηση της τρέχουσας κατάστασης συναλλαγών με πλήρεις λεπτομέρειες εντολών/θέσεων.
* **Πότε να το χρησιμοποιήσετε.** Χρησιμοποιήστε το για πλήρεις λεπτομέρειες. Χρησιμοποιήστε το `positions_total()` μόνο για πλήθη, το `opened_orders_tickets()` μόνο για αναγνωριστικά ticket.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να λάβετε αναλυτικές πληροφορίες σχετικά με τις τρέχουσες εντολές και θέσεις:

* Λάβετε όλες τις εκκρεμείς εντολές (Buy Limit, Sell Stop, κ.λπ.)
* Λάβετε όλες τις ανοιχτές θέσεις (Buy/Sell με P/L)
* Παρακολουθήστε την τρέχουσα κατάσταση συναλλαγών
* Υλοποιήστε λογική διαχείρισης θέσεων
* Εμφανίστε τις τρέχουσες εντολές/θέσεις σε UI
* Υπολογίστε τη συνολική έκθεση

---

## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**-> [opened_orders - Πώς λειτουργεί](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Υπογραφή μεθόδου

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Μήνυμα αιτήματος:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Μήνυμα απάντησης:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Είσοδος

| Parameter     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Λειτουργία ταξινόμησης εντολών (κατά χρόνο ή ticket ID) |
| `deadline`    | `datetime` (προαιρετικό)             | Προθεσμία για την κλήση gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (προαιρετικό) | Event για την ακύρωση της λειτουργίας                    |

**Επιλογές προθεσμίας:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# With sort mode and deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Default sort (by open time ascending)
data = await account.opened_orders()
```

---

## ⬆️ Έξοδος - `OpenedOrdersData`

| Field             | Type                        | Python Type               | Description                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Λίστα εκκρεμών εντολών                    |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Λίστα ανοιχτών θέσεων                     |

**Τιμή επιστροφής:** η μέθοδος επιστρέφει ένα αντικείμενο `OpenedOrdersData` με αμφότερες τις λίστες προσβάσιμες ως attributes.

### `OpenedOrderInfo` (στοιχείο του `opened_orders`) — εκκρεμής εντολή

| Field                  | Type                          | Description                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Δείκτης με βάση το μηδέν στη λίστα αποτελεσμάτων        |
| `ticket`               | `uint64`                      | Ticket εντολής (μοναδικό id)                            |
| `price_current`        | `double`                      | Τρέχουσα τιμή αγοράς                                    |
| `price_open`           | `double`                      | Ζητούμενη/τιμή ανοίγματος της εντολής                   |
| `stop_limit`           | `double`                      | Τιμή ενεργοποίησης stop-limit                           |
| `stop_loss`            | `double`                      | Τιμή Stop Loss                                          |
| `take_profit`          | `double`                      | Τιμή Take Profit                                        |
| `volume_current`       | `double`                      | Εναπομείναν (μη εκτελεσμένος) όγκος σε lots             |
| `volume_initial`       | `double`                      | Αρχικός όγκος σε lots                                   |
| `magic_number`         | `int64`                       | Magic number του Expert Advisor                         |
| `reason`               | `int32`                       | Κωδικός λόγου δημιουργίας εντολής                       |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Τύπος εντολής (buy/sell/limit/stop/…)                   |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Κατάσταση εντολής (placed/filled/…)                     |
| `time_expiration`      | `Timestamp`                   | Χρόνος λήξης (ώρα server)                               |
| `time_setup`           | `Timestamp`                   | Χρόνος τοποθέτησης (ώρα server)                         |
| `time_done`            | `Timestamp`                   | Χρόνος εκτέλεσης/ακύρωσης (ώρα server)                  |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Πολιτική εκτέλεσης                                      |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Πολιτική λήξης                                          |
| `position_id`          | `int64`                       | ID της θέσης στην οποία ανήκει αυτή η εντολή            |
| `position_by_id`       | `int64`                       | ID αντίθετης θέσης (για close-by)                       |
| `symbol`               | `string`                      | Σύμβολο συναλλαγών                                      |
| `external_id`          | `string`                      | Εξωτερικό id από την πλευρά του broker                  |
| `comment`              | `string`                      | Σχόλιο εντολής                                          |
| `account_login`        | `int64`                       | Login λογαριασμού (κάτοχος)                             |
| `time_expiration_utc`  | `Timestamp`                   | Χρόνος λήξης (UTC)                                      |
| `time_setup_utc`       | `Timestamp`                   | Χρόνος τοποθέτησης (UTC)                                |
| `time_done_utc`        | `Timestamp`                   | Χρόνος εκτέλεσης/ακύρωσης (UTC)                         |

### `PositionInfo` (στοιχείο του `position_infos`) — ανοιχτή θέση

| Field                   | Type                        | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Δείκτης με βάση το μηδέν στη λίστα αποτελεσμάτων |
| `ticket`                | `uint64`                    | Ticket θέσης (μοναδικό id)                   |
| `open_time`             | `Timestamp`                 | Χρόνος ανοίγματος θέσης (ώρα server)         |
| `volume`                | `double`                    | Όγκος θέσης σε lots                          |
| `price_open`            | `double`                    | Τιμή ανοίγματος                              |
| `stop_loss`             | `double`                    | Τιμή Stop Loss                              |
| `take_profit`           | `double`                    | Τιμή Take Profit                            |
| `price_current`         | `double`                    | Τρέχουσα τιμή αγοράς                         |
| `swap`                  | `double`                    | Συσσωρευμένο swap                           |
| `profit`                | `double`                    | Τρέχον κυμαινόμενο κέρδος/ζημία              |
| `last_update_time`      | `Timestamp`                 | Χρόνος τελευταίας ενημέρωσης (ώρα server)    |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Τύπος θέσης (buy/sell)                       |
| `magic_number`          | `int64`                     | Magic number του Expert Advisor             |
| `identifier`            | `int64`                     | Αναγνωριστικό θέσης                          |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Λόγος για τον οποίο άνοιξε η θέση            |
| `symbol`                | `string`                    | Σύμβολο συναλλαγών                           |
| `comment`               | `string`                    | Σχόλιο θέσης                                 |
| `external_id`           | `string`                    | Εξωτερικό id από την πλευρά του broker       |
| `position_commission`   | `double`                    | Προμήθεια για τη θέση                        |
| `account_login`         | `int64`                     | Login λογαριασμού (κάτοχος)                  |
| `open_time_utc`         | `Timestamp`                 | Χρόνος ανοίγματος θέσης (UTC)                |
| `last_update_time_utc`  | `Timestamp`                 | Χρόνος τελευταίας ενημέρωσης (UTC)           |

---

## 🧱 Σχετικά enums (από το proto)

> **Σημείωση:** Στον κώδικα Python, μπορείτε να χρησιμοποιήσετε το enum από το module account_helper_pb2. Αυτή η μέθοδος χρησιμοποιεί **7 enums** με **40 σταθερές συνολικά**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Ταξινόμηση κατά χρόνο ανοίγματος (πρώτα οι παλαιότερες) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Ταξινόμηση κατά χρόνο ανοίγματος (πρώτα οι νεότερες) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ταξινόμηση κατά ticket ID (αύξουσα) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ταξινόμηση κατά ticket ID (φθίνουσα) |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (για το πεδίο `OpenedOrderInfo.type`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Εντολή αγοράς market (μακρά θέση) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Εντολή πώλησης market (βραχεία θέση) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Εκκρεμής εντολή Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Εκκρεμής εντολή Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Εκκρεμής εντολή Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Εκκρεμής εντολή Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Εντολή Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Εντολή Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Εντολή κλεισίματος μέσω αντίθετης θέσης |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order type
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Εντολή Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (για το πεδίο `OpenedOrderInfo.state`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Η εντολή ελέγχθηκε, αλλά δεν έχει ακόμη γίνει αποδεκτή από τον broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Η εντολή έγινε αποδεκτή |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Η εντολή ακυρώθηκε από τον πελάτη |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Η εντολή εκτελέστηκε μερικώς |
| `BMT5_ORDER_STATE_FILLED` | 4 | Η εντολή εκτελέστηκε πλήρως |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Η εντολή απορρίφθηκε |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Η εντολή έληξε |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Η εντολή καταχωρείται (τοποθέτηση στο σύστημα συναλλαγών) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Η εντολή τροποποιείται (αλλαγή παραμέτρων) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Η εντολή διαγράφεται (διαγραφή από το σύστημα συναλλαγών) |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order state
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Η εντολή {order.ticket} είναι ενεργή")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (για το πεδίο `OpenedOrderInfo.type_filling`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - πλήρης εκτέλεση ή ακύρωση |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - εκτέλεση του διαθέσιμου όγκου |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Τρόπος εκτέλεσης Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - τοποθέτηση εντολής στο book |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Η εντολή {order.ticket} χρησιμοποιεί Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (για το πεδίο `OpenedOrderInfo.type_time`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (έως το τέλος της ημέρας) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (έως το τέλος της καθορισμένης ημέρας) |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Η εντολή {order.ticket} είναι GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (για το πεδίο `PositionInfo.type`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Θέση αγοράς (μακρά) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Θέση πώλησης (βραχεία) |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position type
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Μακρά θέση: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (για το πεδίο `PositionInfo.reason`)

Ορίζεται στο `mt5-term-api-account-helper.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Η θέση ανοίχτηκε χειροκίνητα από τον πελάτη |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Η θέση ανοίχτηκε μέσω εφαρμογής για κινητά |
| `BMT5_POSITION_REASON_WEB` | 2 | Η θέση ανοίχτηκε μέσω της web πλατφόρμας |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Η θέση ανοίχτηκε από Expert Advisor |
| `ORDER_REASON_SL` | 4 | Η θέση έκλεισε μέσω Stop Loss |
| `ORDER_REASON_TP` | 5 | Η θέση έκλεισε μέσω Take Profit |
| `ORDER_REASON_SO` | 6 | Η θέση έκλεισε μέσω Stop Out |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position reason
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Η θέση {pos.ticket} ανοίχτηκε από EA")
```

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_with_reconnect`.
* **Προεπιλεγμένο timeout:** αν το `deadline` είναι `None`, η μέθοδος θα περιμένει επ' αόριστον (ή μέχρι το timeout του server).
* **Δύο ξεχωριστές λίστες:** οι εντολές και οι θέσεις επιστρέφονται σε ξεχωριστές λίστες - ελέγξτε και τις δύο.
* **Απαιτείται σύνδεση:** πρέπει να καλέσετε `connect_by_host_port()` ή `connect_by_server_name()` πριν χρησιμοποιήσετε αυτή τη μέθοδο.
* **Πλήρεις λεπτομέρειες:** αυτή η μέθοδος επιστρέφει πλήρεις πληροφορίες εντολών/θέσεων - χρησιμοποιήστε το `opened_orders_tickets()` για ελαφρύτερο φορτίο.
* **Thread safety:** όλες οι async μέθοδοι μπορούν να κληθούν με ασφάλεια ταυτόχρονα από πολλαπλά asyncio tasks.
* **Διαχείριση UUID:** το UUID της instance του terminal δημιουργείται αυτόματα από τον server αν δεν παρέχεται. Για ρητό έλεγχο (π.χ. σε σενάρια streaming), περάστε `id_=uuid4()` στον constructor.

---

## 🔗 Παραδείγματα χρήσης

### 1) Λήψη όλων των ανοιχτών εντολών και θέσεων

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Εκκρεμείς εντολές: {len(data.opened_orders)}")
        print(f"Ανοιχτές θέσεις: {len(data.position_infos)}")

        # Εμφάνιση των θέσεων
        for pos in data.position_infos:
            print(f"Θέση #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Εμφάνιση των εντολών
        for order in data.opened_orders:
            print(f"Εντολή #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ξεχωριστή καταμέτρηση εντολών και θέσεων

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Λήψη σύνοψης των ανοιχτών εντολών και θέσεων"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Εκκρεμείς εντολές: {summary['orders_count']}")
    print(f"[OK] Ανοιχτές θέσεις: {summary['positions_count']}")
    print(f"[OK] Σύνολο: {summary['total_count']}")

    return summary

# Χρήση:
summary = await get_opened_summary(account)
```

### 3) Υπολογισμός του συνολικού κυμαινόμενου P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Υπολογισμός του συνολικού κυμαινόμενου κέρδους/ζημίας από όλες τις θέσεις"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Συνολικό κυμαινόμενο P/L: ${total_profit:+.2f}")
    return total_profit

# Χρήση:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Ο λογαριασμός σε ζημία: ${profit:.2f}")
```

### 4) Εύρεση θέσεων ανά σύμβολο

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Λήψη όλων των ανοιχτών θέσεων για συγκεκριμένο σύμβολο"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Βρέθηκαν {len(positions)} θέση(εις) για {symbol}")
    return positions

# Χρήση:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Εμφάνιση θέσεων με λεπτομέρειες

```python
async def display_positions(account: MT5Account):
    """Εμφάνιση όλων των θέσεων με μορφοποιημένη έξοδο"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Δεν υπάρχουν ανοιχτές θέσεις")
        return

    print(f"\n{'='*80}")
    print(f"ΑΝΟΙΧΤΕΣ ΘΕΣΕΙΣ ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Σύμβολο':<10} {'Όγκος':<8} {'Τιμή':<10} {'Τρέχουσα':<10} {'Κέρδος':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Χρήση:
await display_positions(account)
```

### 6) Παρακολούθηση για νέες εντολές/θέσεις

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Παρακολούθηση των αλλαγών στις εντολές/θέσεις"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Συλλογή όλων των τρεχόντων tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Εντοπισμός νέων στοιχείων
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Νέο {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Κλειστό {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Χρήση:
# await monitor_opened(account, interval=5.0)
```

### 7) Λήψη θέσεων ταξινομημένων κατά κέρδος

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Λήψη των θέσεων με τη χειρότερη απόδοση"""
    data = await account.opened_orders()

    # Ταξινόμηση κατά κέρδος (πρώτα οι χειρότερες)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nΟι {limit} χειρότερες θέσεις:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Χρήση:
worst = await get_worst_positions(account, limit=5)
```

### 8) Έλεγχος αν ένα σύμβολο έχει ανοιχτή θέση

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Έλεγχος αν ένα σύμβολο έχει ανοιχτή θέση"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Βρέθηκε θέση για {symbol}")
    else:
        print(f"[INFO] Δεν υπάρχει θέση για {symbol}")

    return has_pos

# Χρήση:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Μπορεί να ανοιχτεί νέα θέση EURUSD")
```

---

## Συνήθη μοτίβα

### Γρήγορη αναζήτηση θέσης

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Εύρεση συγκεκριμένης θέσης ανά ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Υπολογισμός έκθεσης ανά σύμβολο

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Υπολογισμός του συνολικού όγκου ανά σύμβολο"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Δείτε επίσης

* [positions_total](./positions_total.md) - Λήψη μόνο του πλήθους (ταχύτερο)
* [opened_orders_tickets](./opened_orders_tickets.md) - Λήψη μόνο των αναγνωριστικών ticket
* [positions_history](./positions_history.md) - Λήψη ιστορικών κλειστών θέσεων
* [order_history](./order_history.md) - Λήψη ιστορικών εντολών
