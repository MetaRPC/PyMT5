# Ροή συμβάντων συναλλαγών

> **Αίτημα:** εγγραφείτε σε όλα τα συμβάντα που σχετίζονται με συναλλαγές: εντολές, συναλλαγές, θέσεις.

**Πληροφορίες API:**

* **Python API:** `MT5Account.on_trade(...)` (ορίζεται στο `package/MetaRpcMT5/mt5_account.py`)
* **Υπηρεσία gRPC:** `mt5_term_api.SubscriptionService`
* **Ορισμός Proto:** `OnTrade` (ορίζεται στο `mt5-term-api-subscriptions.proto`)

### RPC

* **Υπηρεσία:** `mt5_term_api.SubscriptionService`
* **Μέθοδος:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Client χαμηλού επιπέδου (generated):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to all trade-related events: orders, deals, positions.

        Yields:
            OnTradeData: Trade event data.
        """
```

**Μήνυμα αιτήματος:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 Μόνο τα βασικά

* **Τι είναι.** Stream σε πραγματικό χρόνο όλης της δραστηριότητας συναλλαγών στον λογαριασμό.
* **Γιατί το χρειάζεστε.** Παρακολούθηση συναλλαγών, εντοπισμός αλλαγών θέσεων, παρακολούθηση της εκτέλεσης εντολών.
* **Καθοδηγούμενο από συμβάντα.** Οι ενημερώσεις ενεργοποιούνται άμεσα όταν συμβαίνουν συμβάντα συναλλαγών.

---

## 🎯 Σκοπός

Χρησιμοποιήστε το για να:

* Παρακολουθείτε όλη τη δραστηριότητα συναλλαγών σε πραγματικό χρόνο
* Εντοπίζετε πότε ανοίγουν ή κλείνουν θέσεις
* Παρακολουθείτε τον κύκλο ζωής των εκκρεμών εντολών
* Δημιουργείτε συστήματα καταγραφής συμβάντων συναλλαγών
* Υλοποιείτε ειδοποιήσεις συναλλαγών
* Συγχρονίζετε την τοπική κατάσταση με το MT5


---

## 🔽 Είσοδος

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event για την ακύρωση του streaming (προαιρετικό)          |

---

## ⬆️ Έξοδος - Async Generator

Επιστρέφει έναν async generator που παράγει αντικείμενα `OnTradeData`.

**Πεδία OnTradeData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Τύπος συμβάντος                       |
| `event_data`                  | `OnTradeEventData`        | Λεπτομερείς πληροφορίες συμβάντος     |
| `account_info`                | `OnEventAccountInfo`      | Τρέχουσα κατάσταση λογαριασμού        |
| `terminal_instance_guid_id`   | `str`                     | Αναγνωριστικό της instance του terminal |

**Πεδία OnTradeEventData (όλα είναι repeated/λίστες):**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Νέες εκκρεμείς εντολές που δημιουργήθηκαν |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Εκκρεμείς εντολές που αφαιρέθηκαν     |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Εντολές με αλλαγές κατάστασης         |
| `new_positions`               | `repeated OnTradePositionInfo`    | Νέες θέσεις που άνοιξαν               |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Θέσεις που έκλεισαν                  |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Θέσεις που τροποποιήθηκαν             |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Νέες ιστορικές εντολές               |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Ιστορικές εντολές που αφαιρέθηκαν     |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Ιστορικές εντολές που ενημερώθηκαν  |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Νέες συναλλαγές στο ιστορικό          |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Συναλλαγές που αφαιρέθηκαν από το ιστορικό |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Συναλλαγές που ενημερώθηκαν στο ιστορικό |

**Δομή και χρήση ENUMs:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum τύπου ομάδας συμβάντων (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Χρησιμοποιείται στο πεδίο `OnTradeData.type`:

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Συμβάν κέρδους εντολής                |
| `OrderUpdate`  | 1     | Συμβάν ενημέρωσης εντολής             |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums που χρησιμοποιούνται σε ένθετες δομές:**

Τα ακόλουθα enums χρησιμοποιούνται από τους ένθετους τύπους μηνυμάτων εντός του `OnTradeEventData`:

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Θέση που άνοιξε από το desktop terminal|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Θέση που άνοιξε από την εφαρμογή για κινητά |
| `SUB_POSITION_REASON_WEB`      | 2     | Θέση που άνοιξε από το web terminal   |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Θέση που άνοιξε από Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | Θέση που έκλεισε από Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | Θέση που έκλεισε από Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | Θέση που έκλεισε από Stop Out          |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum τύπου συναλλαγής (SUB_ENUM_DEAL_TYPE):**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Συναλλαγή BUY                        |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Συναλλαγή SELL                       |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Λειτουργία υπολοίπου                  |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Λειτουργία πίστωσης                   |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Πρόσθετη χρέωση                       |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Διόρθωση                             |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                               |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Προμήθεια                           |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Enum τύπου εισόδου συναλλαγής (SUB_ENUM_DEAL_ENTRY):**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Είσοδος στην αγορά                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Έξοδος από την αγορά                  |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Αντιστροφή                           |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Κλείσιμο με αντίθετη θέση             |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum λόγου συναλλαγής (SUB_ENUM_DEAL_REASON):**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Συναλλαγή από το desktop terminal     |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Συναλλαγή από την εφαρμογή για κινητά |
| `SUB_DEAL_REASON_WEB`                | 2     | Συναλλαγή από το web terminal         |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Συναλλαγή από Expert Advisor          |
| `SUB_DEAL_REASON_SL`                 | 4     | Συναλλαγή από Stop Loss               |
| `SUB_DEAL_REASON_TP`                 | 5     | Συναλλαγή από Take Profit             |
| `SUB_DEAL_REASON_SO`                 | 6     | Συναλλαγή από Stop Out                |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Συναλλαγή από rollover                |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Συναλλαγή από variation margin        |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Συναλλαγή από split                   |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Συναλλαγή από εταιρική πράξη           |

**Χρήση:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Οδηγός

Για μια λεπτομερή εξήγηση γραμμή προς γραμμή με παραδείγματα, δείτε:
**[OnTrade - Πώς λειτουργεί](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Σημειώσεις & Συμβουλές

* **Αυτόματη επανασύνδεση:** όλες οι μέθοδοι streaming του `MT5Account` διαθέτουν ενσωματωμένη προστασία έναντι παροδικών σφαλμάτων gRPC με αυτόματη επανασύνδεση μέσω του `execute_stream_with_reconnect`.
* **Async generator:** η μέθοδος επιστρέφει έναν async generator - χρησιμοποιήστε `async for` για την κατανάλωση των δεδομένων.
* **Χωρίς παραμέτρους:** αυτό το stream εγγράφεται αυτόματα σε ΟΛΑ τα συμβάντα συναλλαγών.
* **Ολοκληρωμένο:** παρακολουθεί εντολές, θέσεις και συναλλαγές (τόσο ενεργές όσο και ιστορικές).
* **Καθοδηγούμενο από συμβάντα:** οι ενημερώσεις φτάνουν άμεσα όταν συμβαίνουν συμβάντα (όχι περιοδικά).
* **Πολλαπλές λίστες:** κάθε ενημέρωση μπορεί να περιέχει πολλαπλούς τύπους συμβάντων ταυτόχρονα.
* **Διαχείριση πόρων:** ακυρώνετε πάντα τα streams όταν τελειώσετε, για να ελευθερώνετε πόρους.

---

## 🔗 Παραδείγματα χρήσης

### 1) Παρακολούθηση όλων των συμβάντων συναλλαγών

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Νέες θέσεις
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[ΝΕΑ ΘΕΣΗ] #{pos.index}")

            # Κλειστές θέσεις
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[ΚΛΕΙΣΤΗ ΘΕΣΗ] #{pos.index}")

            # Ενημερωμένες θέσεις
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[ΕΝΗΜΕΡΩΜΕΝΗ ΘΕΣΗ] #{pos.index}")

            # Νέες εκκρεμείς εντολές
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[ΝΕΑ ΕΝΤΟΛΗ] #{order.index}")

            # Εκκρεμείς εντολές που αφαιρέθηκαν
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ΑΦΑΙΡΕΘΗΚΕ ΕΝΤΟΛΗ] #{order.index}")

            # Πληροφορίες λογαριασμού
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Υπόλοιπο: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Διακοπή του monitor συναλλαγών...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Logger συμβάντων συναλλαγών

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Καταγραφή νέων θέσεων
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] ΝΕΑ_ΘΕΣΗ | Index: {pos.index}")

            # Καταγραφή κλειστών θέσεων
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] ΚΛΕΙΣΤΗ_ΘΕΣΗ | Index: {pos.index}")

            # Καταγραφή ενημερωμένων θέσεων
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] ΕΝΗΜΕΡΩΜΕΝΗ_ΘΕΣΗ | Index: {pos.index}")

            # Καταγραφή νέων εκκρεμών εντολών
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] ΝΕΑ_ΕΝΤΟΛΗ | Index: {order.index}")

            # Καταγραφή αλλαγών κατάστασης εντολών
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ΑΛΛΑΓΗ_ΚΑΤΑΣΤΑΣΗΣ_ΕΝΤΟΛΗΣ | Index: {order.index}")

            # Καταγραφή νέων συναλλαγών
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] ΝΕΑ_ΣΥΝΑΛΛΑΓΗ | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Σύνολο συμβάντων που καταγράφηκαν: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nΔιακοπή του logger. Σύνολο συμβάντων: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Παρακολούθηση ανοίγματος/κλεισίματος θέσεων

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Παρακολούθηση νέων θέσεων
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Θέση #{pos.index}")
                print(f"   Ενεργές: {len(active_positions)}, "
                      f"Σύνολο ανοιγμάτων: {total_opened}")

            # Παρακολούθηση κλειστών θέσεων
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Θέση #{pos.index}")
                print(f"   Ενεργές: {len(active_positions)}, "
                      f"Σύνολο κλεισιμάτων: {total_closed}")

            # Εμφάνιση της τρέχουσας κατάστασης
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] Τρέχουσα κατάσταση:")
                print(f"   Ενεργές θέσεις: {len(active_positions)}")
                print(f"   Σύνολο ανοιγμάτων: {total_opened}")
                print(f"   Σύνολο κλεισιμάτων: {total_closed}")
                print(f"   Ποσοστό κλεισιμάτων: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nΔιακοπή της παρακολούθησης...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Ειδοποιήσεις συναλλαγών σε πραγματικό χρόνο

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Ειδοποίηση για νέες θέσεις
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] Άνοιξαν {count} νέα(ες) θέση(εις)")

                if trade_data.account_info:
                    print(f"   Τρέχον υπόλοιπο: ${trade_data.account_info.balance:.2f}")
                    print(f"   Τρέχον equity: ${trade_data.account_info.equity:.2f}")

            # Ειδοποίηση για κλειστές θέσεις
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] Έκλεισαν {count} θέση(εις)")

                if trade_data.account_info:
                    print(f"   Τρέχον υπόλοιπο: ${trade_data.account_info.balance:.2f}")
                    print(f"   Συνολικό κέρδος: ${trade_data.account_info.profit:.2f}")

            # Ειδοποίηση για εκκρεμείς εντολές
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] Δημιουργήθηκαν {count} εκκρεμή(είς) εντολή(ές)")

            # Ειδοποίηση για την εκτέλεση εντολών
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] Εκτελέστηκαν/ακυρώθηκαν {count} εκκρεμή(είς) εντολή(ές)")

    except KeyboardInterrupt:
        print("\nΔιακοπή των ειδοποιήσεων...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Συλλέκτης στατιστικών συναλλαγών

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Εκτύπωση των τελικών στατιστικών
        print("\n" + "=" * 60)
        print("ΑΝΑΦΟΡΑ ΣΤΑΤΙΣΤΙΚΩΝ ΣΥΝΑΛΛΑΓΩΝ")
        print("=" * 60)
        print(f"Θέσεις που άνοιξαν:     {stats['positions_opened']:>6,}")
        print(f"Θέσεις που έκλεισαν:     {stats['positions_closed']:>6,}")
        print(f"Θέσεις που τροποποιήθηκαν:   {stats['positions_modified']:>6,}")
        print(f"Εντολές που δημιουργήθηκαν:       {stats['orders_created']:>6,}")
        print(f"Εντολές που αφαιρέθηκαν:       {stats['orders_removed']:>6,}")
        print(f"Συναλλαγές που εκτελέστηκαν:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Συλλογή στατιστικών για 5 λεπτά
asyncio.run(collect_trade_statistics(300))
```

### 6) Συγχρονιστής συναλλαγών σε πραγματικό χρόνο

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Synchronize local state with MT5 account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Συγχρονισμός θέσεων
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Προστέθηκε θέση #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Αφαιρέθηκε θέση #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Ενημέρωση των δεδομένων της θέσης
                    print(f"[SYNC] Ενημερώθηκε θέση #{pos.index}")

            # Συγχρονισμός εντολών
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Προστέθηκε εντολή #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Αφαιρέθηκε εντολή #{order.index}")

            # Εμφάνιση της τρέχουσας κατάστασης
            print(f"\n[STATE] Τοπική κατάσταση: {len(self.positions)} θέσεις, "
                  f"{len(self.orders)} εντολές\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nΔιακοπή του συγχρονιστή...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Δείτε επίσης

* [OnTradeTransaction](./on_trade_transaction.md) - Πιο λεπτομερή συμβάντα συναλλαγών
* [OnPositionProfit](./on_position_profit.md) - Ροή ενημερώσεων κέρδους θέσεων
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Λήψη στιγμιότυπου των τρεχουσών θέσεων
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Λήψη ιστορικών εντολών
