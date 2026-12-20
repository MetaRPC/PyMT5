# Trade transaction events stream करें

> **Request:** trade transactions के real-time events पाने के लिए subscribe करें (विस्तृत audit trail)।

**API जानकारी:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित है)
* **gRPC सेवा:** `mt5_term_api.SubscriptionService`
* **Proto परिभाषा:** `OnTradeTransaction` (defined in `mt5-term-api-subscriptions.proto`)

### RPC

* **सेवा:** `mt5_term_api.SubscriptionService`
* **विधि:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **बनाया गया low-level client:** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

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

**Request संदेश:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 संक्षेप में

* **यह क्या है।** Real-time stream of detailed trade transaction events (most comprehensive).
* **यह क्यों उपयोगी है।** Complete audit trail, detailed transaction logging, trade verification.
* **Event-driven।** हर transaction event पर update तुरंत आता है।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* Trade का पूरा audit log बनाएँ
* Transaction का पूरा lifecycle track करें
* Order state में बदलाव विस्तार से देखें
* Trade execute होने की पुष्टि करें
* Trading operations को debug करें
* Transaction-आधारित logic लागू करें
* Trade का विस्तृत journal बनाएँ

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Stream रोकने वाला event (optional)          |

---

## ⬆️ आउटपुट - Async Generator

यह एक async generator लौटाता है, जो `OnTradeTransactionData` objects देता है.

**OnTradeTransactionData के fields:**

| फ़ील्ड                         | प्रकार                      | विवरण                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Transaction का प्रकार                     |
| `trade_transaction`           | `MqlTradeTransaction`     | transaction का विस्तृत विवरण     |
| `trade_request`               | `MqlTradeRequest`         | मूल trade request               |
| `trade_result`                | `MqlTradeResult`          | trade execution का परिणाम               |
| `account_info`                | `OnEventAccountInfo`      | Account की मौजूदा स्थिति                |
| `terminal_instance_guid_id`   | `str`                     | Terminal instance की पहचान         |

**order का type enum (SUB_ENUM_ORDER_TYPE):**

| Name                              | मान | विवरण                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | market BUY order                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | market SELL order                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | BUY Limit pending order              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | SELL Limit pending order             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | BUY Stop pending order               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | SELL Stop pending order              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | BUY Stop Limit pending order         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | SELL Stop Limit pending order        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | opposite position से बंद करने का order           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**order का state enum (SUB_ENUM_ORDER_STATE):**

| Name                              | मान | विवरण                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | order की जाँच हो गई, पर अभी स्वीकार नहीं हुआ  |
| `SUB_ORDER_STATE_PLACED`          | 1     | order स्वीकार कर लिया गया                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | client ने order cancel कर दिया             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | order का कुछ हिस्सा execute हुआ             |
| `SUB_ORDER_STATE_FILLED`          | 4     | order पूरी तरह execute हुआ                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | order अस्वीकार हुआ                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | order की अवधि समाप्त हुई                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | order दर्ज किया जा रहा है               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | order में बदलाव किया जा रहा है                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | order हटाया जा रहा है                  |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**deal का type enum (SUB_ENUM_DEAL_TYPE):**

| Name                                      | मान | विवरण                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | BUY deal                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | SELL deal                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | balance का operation                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | credit का operation                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | अतिरिक्त charge                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | सुधार                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | commission                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | दैनिक commission                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | मासिक commission                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | agent का दैनिक commission               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | agent का मासिक commission             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | ब्याज                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | रद्द किया गया BUY deal                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | रद्द किया गया SELL deal                   |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**deal entry का enum (SUB_ENUM_DEAL_ENTRY):**

| Name                       | मान | विवरण                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | position खोलने वाली entry                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | position बंद करने वाली entry                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | position को reverse करना                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | opposite position से बंद करने का order           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**deal का reason enum (SUB_ENUM_DEAL_REASON):**

| Name                                  | मान | विवरण                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | desktop terminal से deal किया गया    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | mobile app से deal किया गया          |
| `SUB_DEAL_REASON_WEB`                 | 2     | web terminal से deal किया गया        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor ने deal किया        |
| `SUB_DEAL_REASON_SL`                  | 4     | Stop Loss activate होने के कारण deal     |
| `SUB_DEAL_REASON_TP`                  | 5     | Take Profit activate होने के कारण हुआ deal   |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out के कारण हुआ deal                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Rollover के कारण हुआ deal                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Variation margin के कारण हुआ deal         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Split के कारण हुआ deal                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Corporate action के कारण हुआ deal         |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**order time का type enum (SUB_ENUM_ORDER_TYPE_TIME):**

| Name                           | मान | विवरण                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Cancel होने तक मान्य                     |
| `SUB_ORDER_TIME_DAY`           | 1     | मौजूदा trading day के अंत तक मान्य        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | निर्धारित तारीख तक मान्य             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | निर्धारित दिन तक मान्य              |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**order filling का type enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| Name                         | मान | विवरण                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | पूरा execute करें, वरना cancel करें                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | तुरंत execute करें, बाकी cancel करें                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book में जोड़ें, वरना cancel करें                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | वापस करें                               |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**order का reason enum (SUB_ENUM_ORDER_REASON):**

| Name                         | मान | विवरण                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Desktop terminal से लगाया गया order   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Mobile app से लगाया गया order         |
| `SUB_ORDER_REASON_WEB`       | 3     | Web terminal से लगाया गया order       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor द्वारा लगाया गया order       |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss से trigger हुआ order         |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit से trigger हुआ order       |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out से trigger हुआ order          |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**position का type enum (SUB_ENUM_POSITION_TYPE):**

| Name                       | मान | विवरण                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | BUY position                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | SELL position                        |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**position का reason enum (SUB_ENUM_POSITION_REASON):**

| Name                           | मान | विवरण                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Desktop terminal से बनी position       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Mobile app से बनी position             |
| `SUB_POSITION_REASON_WEB`      | 3     | Web terminal से बनी position           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Expert Advisor से बनी position         |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction के fields (आंशिक सूची):**

| फ़ील्ड                      | प्रकार     | विवरण                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Deal का ticket number                       |
| `order_ticket`             | `uint64` | Order का ticket number                      |
| `symbol`                   | `string` | trading symbol                           |
| `type`                     | `enum`   | Transaction का प्रकार                         |
| `order_type`               | `enum`   | Order का प्रकार (market, limit, stop आदि)   |
| `order_state`              | `enum`   | Order की स्थिति (शुरू, place आदि)      |
| `deal_type`                | `enum`   | Deal का प्रकार (buy, sell)                    |
| `order_time_type`          | `enum`   | Order का समय प्रकार (GTC, DAY आदि)         |
| `price`                    | `double` | कीमत                                    |
| `price_stop_loss`          | `double` | Stop loss की price                          |
| `price_take_profit`        | `double` | Take profit की price                        |
| `volume`                   | `double` | volume                                   |
| `position_ticket`          | `uint64` | Position का ticket                          |

**MqlTradeRequest के fields:**

| फ़ील्ड         | प्रकार     | विवरण                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Trade operation का प्रकार                     |
| `magic`       | `uint64` | Expert Advisor की ID                        |
| `order`       | `uint64` | order ticket                             |
| `symbol`      | `string` | Trading symbol                           |
| `volume`      | `double` | अनुरोधित volume                         |
| `price`       | `double` | कीमत                                    |

**MqlTradeResult के fields:**

| फ़ील्ड                          | प्रकार     | विवरण                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | आंतरिक return code                     |
| `trade_return_code`            | `uint32` | Operation का return code                    |
| `deal_ticket`                  | `uint64` | deal ticket                              |
| `order_ticket`                 | `uint64` | order ticket                             |
| `deal_volume`                  | `double` | Deal का volume                              |
| `deal_price`                   | `double` | Deal की price                               |
| `current_bid`                  | `double` | मौजूदा Bid price                        |
| `current_ask`                  | `double` | मौजूदा Ask price                        |
| `broker_comment_to_operation`  | `string` | Broker की टिप्पणी                           |
| `terminal_dispatch_request_id` | `uint32` | Terminal का request ID                      |
| `return_code_external`         | `int32`  | बाहरी (broker) return code            |

---


## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OnTradeTransaction - कैसे काम करता है](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` streaming methods में अस्थायी gRPC errors से बचाव और `execute_stream_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Async generator:** यह method async generator लौटाता है; data पाने के लिए `async for` का उपयोग करें।
* **सबसे विस्तृत:** यह सबसे व्यापक transaction stream है और इसमें request/result का पूरा data शामिल होता है।
* **No parameters:** यह अपने-आप सभी trade transactions के लिए subscribe करता है।
* **Event-driven:** Transaction होते ही updates आते हैं; ये नियमित अंतराल पर नहीं आते।
* **Complete lifecycle:** Order लगाने, बदलने, execute करने और cancel करने की प्रक्रिया track करता है।
* **Includes failures:** सफल और विफल, दोनों तरह के transactions के events मिलते हैं।
* **Resource intensive:** सबसे विस्तृत stream - use `on_trade` if you don't need this level of detail.

---

## 🔗 उपयोग के उदाहरण

### 1) Transaction की बुनियादी निगरानी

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

            print(f"\n[TRANSACTION EVENT]")
            print(f"   प्रकार: {tx.type}")
            print(f"   symbol: {tx.symbol}")
            print(f"   order: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   position: #{tx.position_ticket}")
            print(f"   कीमत: {tx.price}")
            print(f"   volume: {tx.volume}")
            print(f"   order की state: {tx.order_state}")

            # Request उपलब्ध हो तो दिखाएँ
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     symbol: {req.symbol}")
                print(f"     volume: {req.volume}")
                print(f"     कीमत: {req.price}")

            # Result उपलब्ध हो तो दिखाएँ
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Result:")
                print(f"     वापस करें code: {res.trade_return_code}")
                print(f"     टिप्पणी: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\ntransaction monitor रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Transactions का पूरा audit log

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

                # Audit log में लिखें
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

                print(f"[{timestamp}] Transaction log किया: "
                      f"Order #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nAudit log बंद किया जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Order का lifecycle track करें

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
                # Order state में बदलाव track करें
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"प्रकार: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nLifecycle tracker रोका जा रहा है...")
        print(f"\n{len(order_states)} orders track किए")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) विफल transactions की निगरानी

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
            # विफल transactions जाँचें
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   वापस करें code: {res.trade_return_code}")
                print(f"   टिप्पणी: {res.broker_comment_to_operation}")
                print(f"   symbol: {tx.symbol}")
                print(f"   order: #{tx.order_ticket}")
                print(f"   माँगा गया volume: {tx.volume}")
                print(f"   कीमत: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   मूल request:")
                    print(f"     Action: {req.action}")
                    print(f"     symbol: {req.symbol}")
                    print(f"     volume: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nMonitor बंद। कुल विफल: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Transaction statistics इकट्ठा करें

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

            # सफलता/विफलता जाँचें
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Statistics दिखाएँ
        print("\n" + "=" * 70)
        print("transaction के आँकड़ों की रिपोर्ट")
        print("=" * 70)
        print(f"कुल transactions:  {stats['total_transactions']:>6,}")
        print(f"सफल:          {stats['successful']:>6,}")
        print(f"विफल:              {stats['failed']:>6,}")

        print("\nप्रकार के अनुसार:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  प्रकार {tx_type}: {count:>6,}")

        print("\nState के अनुसार:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nSymbol के अनुसार:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 मिनट तक statistics इकट्ठा करें
asyncio.run(collect_transaction_stats(300))
```

### वास्तविक समय की trade journal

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

            # Journal entry बनाएँ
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

            # Result की जानकारी उपलब्ध हो तो जोड़ें
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Account balance जोड़ें
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Entry दिखाएँ
            print(f"\n{'=' * 70}")
            print(f"JOURNAL ENTRY #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"समय:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"symbol:     {entry['symbol']}")
            print(f"प्रकार:       {entry['type']}")
            print(f"order:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"position:   #{entry['position_ticket']}")
            print(f"कीमत:      {entry['price']}")
            print(f"volume:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Balance:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # Journal को समय-समय पर save करें
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} entries journal में save की गईं")

    except KeyboardInterrupt:
        print(f"\n\nJournal बंद। कुल entries: {len(journal_entries)}")

        # Journal export करें
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  समय: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"Journal trade_journal.txt में export किया गया")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 यह भी देखें

* [OnTrade](./on_trade.md) - Trade events का सरल stream (कम विस्तृत)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Trade orders भेजें
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - भेजने से पहले order की जाँच करें
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - पुराने orders प्राप्त करें
