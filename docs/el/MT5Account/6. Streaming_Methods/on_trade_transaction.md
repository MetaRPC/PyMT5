# Ροή συμβάντων συναλλαγών (transactions)

> **Αίτημα:** εγγραφείτε σε συμβάντα συναλλαγών (transactions) σε πραγματικό χρόνο (λεπτομερές ιστορικό ελέγχου).

**Πληροφορίες API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.SubscriptionService`
* **Ορισμός Proto:** `OnTradeTransaction` (ορίζεται στο `mt5-term-api-subscriptions.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.SubscriptionService`
* **Μέθοδος:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Client χαμηλού επιπέδου (generated):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        Yields:
            OnTradeTransactionData: Trade transaction data.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 Μόνο τα βασικά

* **Τι είναι.** Stream σε πραγματικό χρόνο λεπτομερών συμβάντων συναλλαγών (transactions) (το πιο ολοκληρωμένο).
* **Γιατί το χρειάζεστε.** Πλήρες ιστορικό ελέγχου, λεπτομερής καταγραφή συναλλαγών, επαλήθευση συναλλαγών.
* **Καθοδηγούμενο από συμβάντα.** Οι ενημερώσεις ενεργοποιούνται άμεσα σε κάθε συμβάν transaction.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Δημιουργείτε πλήρη αρχεία ελέγχου συναλλαγών
* Παρακολουθείτε τον λεπτομερή κύκλο ζωής των transactions
* Παρακολουθείτε αναλυτικά τις αλλαγές κατάστασης εντολών
* Επαληθεύετε την εκτέλεση συναλλαγών
* Κάνετε debug τις λειτουργίες συναλλαγών
* Υλοποιείτε λογική βασισμένη σε transactions
* Δημιουργείτε λεπτομερή ημερολόγια συναλλαγών

---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του streaming (προαιρετικό)          |

---

## ⬆️ Έξοδος - Async Generator

Επιστρέφει έναν async generator που παράγει αντικείμενα `OnTradeTransactionData`.

**Πεδία OnTradeTransactionData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Τύπος transaction                    |
| `trade_transaction`           | `MqlTradeTransaction`     | Λεπτομερείς πληροφορίες transaction   |
| `trade_request`               | `MqlTradeRequest`         | Αρχικό αίτημα συναλλαγής               |
| `trade_result`                | `MqlTradeResult`          | Αποτέλεσμα εκτέλεσης συναλλαγής       |
| `account_info`                | `OnEventAccountInfo`      | Τρέχουσα κατάσταση λογαριασμού        |
| `terminal_instance_guid_id`   | `str`                     | Αναγνωριστικό της instance του terminal |

**Enum τύπου εντολής (SUB_ENUM_ORDER_TYPE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Εντολή αγοράς market                 |
| `SUB_ORDER_TYPE_SELL`             | 1     | Εντολή πώλησης market                |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Εκκρεμής εντολή Buy Limit            |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Εκκρεμής εντολή Sell Limit           |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Εκκρεμής εντολή Buy Stop             |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Εκκρεμής εντολή Sell Stop            |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Εκκρεμής εντολή Buy Stop Limit       |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Εκκρεμής εντολή Sell Stop Limit      |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Κλείσιμο με αντίθετη θέση             |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum κατάστασης εντολής (SUB_ENUM_ORDER_STATE):**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Η εντολή ελέγχθηκε, αλλά δεν έγινε ακόμη δεκτή |
| `SUB_ORDER_STATE_PLACED`          | 1     | Η εντολή έγινε δεκτή                  |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Η εντολή ακυρώθηκε από τον πελάτη     |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Η εντολή εκτελέστηκε μερικώς          |
| `SUB_ORDER_STATE_FILLED`          | 4     | Η εντολή εκτελέστηκε πλήρως           |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Η εντολή απορρίφθηκε                  |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Η εντολή έληξε                       |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Η εντολή καταχωρείται                 |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Η εντολή τροποποιείται                |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Η εντολή διαγράφεται                  |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum τύπου συναλλαγής (SUB_ENUM_DEAL_TYPE):**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Συναλλαγή BUY                        |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Συναλλαγή SELL                       |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Λειτουργία υπολοίπου                  |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Λειτουργία πίστωσης                   |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Πρόσθετη χρέωση                       |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Διόρθωση                             |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Προμήθεια                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Ημερήσια προμήθεια                   |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Μηνιαία προμήθεια                     |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Ημερήσια προμήθεια πράκτορα           |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Μηνιαία προμήθεια πράκτορα            |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Επιτόκιο                             |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Ακυρωμένη συναλλαγή BUY              |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Ακυρωμένη συναλλαγή SELL             |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum εισόδου συναλλαγής (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Είσοδος σε θέση                       |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Έξοδος από θέση                       |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Αντιστροφή θέσης                      |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Κλείσιμο με αντίθετη θέση             |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum λόγου συναλλαγής (SUB_ENUM_DEAL_REASON):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Συναλλαγή από το desktop terminal     |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Συναλλαγή από την εφαρμογή για κινητά |
| `SUB_DEAL_REASON_WEB`                 | 2     | Συναλλαγή από το web terminal         |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Συναλλαγή από Expert Advisor          |
| `SUB_DEAL_REASON_SL`                  | 4     | Συναλλαγή λόγω ενεργοποίησης Stop Loss |
| `SUB_DEAL_REASON_TP`                  | 5     | Συναλλαγή λόγω ενεργοποίησης Take Profit |
| `SUB_DEAL_REASON_SO`                  | 6     | Συναλλαγή λόγω Stop Out               |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Συναλλαγή λόγω rollover               |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Συναλλαγή λόγω variation margin       |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Συναλλαγή λόγω split                  |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Συναλλαγή λόγω εταιρικής πράξης        |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum τύπου χρόνου εντολής (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Ισχύει μέχρι την ακύρωση              |
| `SUB_ORDER_TIME_DAY`           | 1     | Ισχύει μέχρι το τέλος της τρέχουσας ημέρας διαπραγμάτευσης |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Ισχύει μέχρι την καθορισμένη ημερομηνία |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Ισχύει μέχρι την καθορισμένη ημέρα    |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum τύπου εκτέλεσης εντολής (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum λόγου εντολής (SUB_ENUM_ORDER_REASON):**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Εντολή που τοποθετήθηκε από το desktop terminal   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Εντολή που τοποθετήθηκε από την εφαρμογή για κινητά         |
| `SUB_ORDER_REASON_WEB`       | 3     | Εντολή που τοποθετήθηκε από το web terminal       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Εντολή που τοποθετήθηκε από Expert Advisor       |
| `SUB_ORDER_REASON_SL`        | 5     | Εντολή που ενεργοποιήθηκε από Stop Loss         |
| `SUB_ORDER_REASON_TP`        | 6     | Εντολή που ενεργοποιήθηκε από Take Profit       |
| `SUB_ORDER_REASON_SO`        | 7     | Εντολή που ενεργοποιήθηκε από Stop Out          |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum τύπου θέσης (SUB_ENUM_POSITION_TYPE):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Θέση BUY                             |
| `SUB_POSITION_TYPE_SELL`   | 1     | Θέση SELL                            |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum λόγου θέσης (SUB_ENUM_POSITION_REASON):**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Θέση από το desktop terminal          |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Θέση από την εφαρμογή για κινητά      |
| `SUB_POSITION_REASON_WEB`      | 3     | Θέση από το web terminal              |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Θέση από Expert Advisor               |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Πεδία MqlTradeTransaction (μερική λίστα):**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Αριθμός ticket συναλλαγής                 |
| `order_ticket`             | `uint64` | Αριθμός ticket εντολής                    |
| `symbol`                   | `string` | Σύμβολο συναλλαγής                        |
| `type`                     | `enum`   | Τύπος transaction                        |
| `order_type`               | `enum`   | Τύπος εντολής (market, limit, stop, κ.λπ.)   |
| `order_state`              | `enum`   | Κατάσταση εντολής (started, placed, κ.λπ.)      |
| `deal_type`                | `enum`   | Τύπος συναλλαγής (buy, sell)             |
| `order_time_type`          | `enum`   | Τύπος χρόνου εντολής (GTC, DAY, κ.λπ.)       |
| `price`                    | `double` | Τιμή                                     |
| `price_stop_loss`          | `double` | Τιμή Stop Loss                           |
| `price_take_profit`        | `double` | Τιμή Take Profit                         |
| `volume`                   | `double` | Όγκος                                    |
| `position_ticket`          | `uint64` | Ticket θέσης                             |

**Πεδία MqlTradeRequest:**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Τύπος λειτουργίας συναλλαγής              |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Ticket εντολής                           |
| `symbol`      | `string` | Σύμβολο συναλλαγής                        |
| `volume`      | `double` | Όγκος που ζητήθηκε                        |
| `price`       | `double` | Τιμή                                     |

**Πεδία MqlTradeResult:**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Εσωτερικός κωδικός επιστροφής             |
| `trade_return_code`            | `uint32` | Κωδικός επιστροφής λειτουργίας            |
| `deal_ticket`                  | `uint64` | Ticket συναλλαγής                         |
| `order_ticket`                 | `uint64` | Ticket εντολής                           |
| `deal_volume`                  | `double` | Όγκος συναλλαγής                          |
| `deal_price`                   | `double` | Τιμή συναλλαγής                           |
| `current_bid`                  | `double` | Τρέχουσα τιμή Bid                         |
| `current_ask`                  | `double` | Τρέχουσα τιμή Ask                         |
| `broker_comment_to_operation`  | `string` | Σχόλιο broker                            |
| `terminal_dispatch_request_id` | `uint32` | ID αιτήματος terminal                    |
| `return_code_external`         | `int32`  | Εξωτερικός (broker) κωδικός επιστροφής    |

---


## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OnTradeTransaction - Πώς λειτουργεί](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι streaming του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_stream_with_reconnect`.
* **Async generator:** η μέθοδος επιστρέφει έναν async generator - χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Το πιο λεπτομερές:** αυτό είναι το πιο ολοκληρωμένο stream transactions - περιλαμβάνει πλήρη δεδομένα αιτήματος/αποτελέσματος.
* **Χωρίς παραμέτρους:** εγγράφεται αυτόματα σε ΟΛΕΣ τις συναλλαγές (transactions).
* **Καθοδηγούμενο από συμβάντα:** οι ενημερώσεις φτάνουν άμεσα όταν συμβαίνουν transactions (όχι περιοδικά).
* **Πλήρης κύκλος ζωής:** παρακολουθεί την τοποθέτηση, τροποποίηση, εκτέλεση και ακύρωση εντολών.
* **Περιλαμβάνει αποτυχίες:** λαμβάνει συμβάντα τόσο για επιτυχημένες όσο και για αποτυχημένες transactions.
* **Απαιτητικό σε πόρους:** το πιο λεπτομερές stream - χρησιμοποιήστε το `on_trade` αν δεν χρειάζεστε αυτό το επίπεδο λεπτομέρειας.

---

## 🔗 Παραδείγματα χρήσης

### 1) Βασικός monitor transactions

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[ΣΥΜΒΑΝ TRANSACTION]")
            print(f"   Τύπος: {tx.type}")
            print(f"   Σύμβολο: {tx.symbol}")
            print(f"   Εντολή: #{tx.order_ticket}")
            print(f"   Συναλλαγή: #{tx.deal_ticket}")
            print(f"   Θέση: #{tx.position_ticket}")
            print(f"   Τιμή: {tx.price}")
            print(f"   Όγκος: {tx.volume}")
            print(f"   Κατάσταση εντολής: {tx.order_state}")

            # Εμφάνιση του αιτήματος αν είναι διαθέσιμο
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Αίτημα:")
                print(f"     Σύμβολο: {req.symbol}")
                print(f"     Όγκος: {req.volume}")
                print(f"     Τιμή: {req.price}")

            # Εμφάνιση του αποτελέσματος αν είναι διαθέσιμο
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Αποτέλεσμα:")
                print(f"     Κωδικός επιστροφής: {res.trade_return_code}")
                print(f"     Σχόλιο: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nΔιακοπή του monitor transactions...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Πλήρες αρχείο ελέγχου transactions

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Εγγραφή στο αρχείο ελέγχου
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Καταγράφηκε transaction: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nΔιακοπή του αρχείου ελέγχου...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Παρακολούθηση κύκλου ζωής εντολών

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Παρακολούθηση των αλλαγών κατάστασης της εντολής
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Εντολή #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Κατάσταση: {state['state']}, "
                          f"Τύπος: {state['type']}, "
                          f"Τιμή: {state['price']}")

    except KeyboardInterrupt:
        print("\nΔιακοπή της παρακολούθησης κύκλου ζωής...")
        print(f"\nΠαρακολουθήθηκαν {len(order_states)} εντολές")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Monitor αποτυχημένων transactions

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Έλεγχος για αποτυχημένες transactions
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[ΑΠΟΤΥΧΗΜΕΝΗ TRANSACTION #{failed_count}]")
                print(f"   Κωδικός επιστροφής: {res.trade_return_code}")
                print(f"   Σχόλιο: {res.broker_comment_to_operation}")
                print(f"   Σύμβολο: {tx.symbol}")
                print(f"   Εντολή: #{tx.order_ticket}")
                print(f"   Όγκος που ζητήθηκε: {tx.volume}")
                print(f"   Τιμή: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Αρχικό αίτημα:")
                    print(f"     Ενέργεια: {req.action}")
                    print(f"     Σύμβολο: {req.symbol}")
                    print(f"     Όγκος: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nΔιακοπή του monitor. Σύνολο αποτυχιών: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Συλλέκτης στατιστικών transactions

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Έλεγχος επιτυχίας/αποτυχίας
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Εκτύπωση στατιστικών
        print("\n" + "=" * 70)
        print("ΑΝΑΦΟΡΑ ΣΤΑΤΙΣΤΙΚΩΝ TRANSACTIONS")
        print("=" * 70)
        print(f"Σύνολο transactions:  {stats['total_transactions']:>6,}")
        print(f"Επιτυχημένες:          {stats['successful']:>6,}")
        print(f"Αποτυχημένες:              {stats['failed']:>6,}")

        print("\nΑνά τύπο:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Τύπος {tx_type}: {count:>6,}")

        print("\nΑνά κατάσταση:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  Κατάσταση {state}: {count:>6,}")

        print("\nΑνά σύμβολο:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Συλλογή στατιστικών για 5 λεπτά
asyncio.run(collect_transaction_stats(300))
```

### 6) Ημερολόγιο συναλλαγών σε πραγματικό χρόνο

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Δημιουργία εγγραφής ημερολογίου
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Προσθήκη πληροφοριών αποτελέσματος αν είναι διαθέσιμες
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Προσθήκη του υπολοίπου του λογαριασμού
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Εμφάνιση της εγγραφής
            print(f"\n{'=' * 70}")
            print(f"ΕΓΓΡΑΦΗ ΗΜΕΡΟΛΟΓΙΟΥ #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Ώρα:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Σύμβολο:    {entry['symbol']}")
            print(f"Τύπος:       {entry['type']}")
            print(f"Εντολή:      #{entry['order_ticket']}")
            print(f"Συναλλαγή:   #{entry['deal_ticket']}")
            print(f"Θέση:   #{entry['position_ticket']}")
            print(f"Τιμή:      {entry['price']}")
            print(f"Όγκος:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"Κατάσταση:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Υπόλοιπο:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Περιοδική αποθήκευση του ημερολογίου
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} εγγραφές στο ημερολόγιο")

    except KeyboardInterrupt:
        print(f"\n\nΔιακοπή του ημερολογίου. Σύνολο εγγραφών: {len(journal_entries)}")

        # Εξαγωγή του ημερολογίου
        with open('trade_journal.txt', 'w') as f:
            f.write("ΗΜΕΡΟΛΟΓΙΟ ΣΥΝΑΛΛΑΓΩΝ\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Εγγραφή #{i}\n")
                f.write(f"  Ώρα: {entry['timestamp']}\n")
                f.write(f"  Σύμβολο: {entry['symbol']}\n")
                f.write(f"  Εντολή: #{entry['order_ticket']}\n")
                f.write(f"  Τιμή: {entry['price']}\n")
                f.write("\n")

        print(f"Το ημερολόγιο εξήχθη στο trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Δείτε επίσης

* [OnTrade](./on_trade.md) - Απλούστερο stream συμβάντων συναλλαγών (λιγότερο λεπτομερές)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Αποστολή εντολών συναλλαγών
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Επαλήθευση εντολής πριν την αποστολή
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Λήψη ιστορικών εντολών
