# Trade events stream करें

> **Request:** सभी trade-संबंधी events पाने के लिए subscribe करें: orders, deals और positions।

**API जानकारी:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित है)
* **gRPC सेवा:** `mt5_term_api.SubscriptionService`
* **Proto परिभाषा:** `OnTrade` (defined in `mt5-term-api-subscriptions.proto`)

### RPC

* **सेवा:** `mt5_term_api.SubscriptionService`
* **विधि:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **बनाया गया low-level client:** `SubscriptionServiceStub.OnTrade(request, metadata)`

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

**Request संदेश:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 संक्षेप में

* **यह क्या है।** Real-time stream of all trading activity on the account.
* **यह क्यों उपयोगी है।** Monitor trades, detect position changes, track order execution.
* **Event-driven.** Trading event होते ही update तुरंत आता है।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* सभी trading गतिविधियों को real-time में देखें
* Position खुलने या बंद होने पर पहचानें
* Pending order का lifecycle track करें
* Trade events के logs बनाने वाली प्रणाली बनाएँ
* Trade notifications लागू करें
* Local state को MT5 के साथ synchronize करें


---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Stream रोकने वाला event (optional)          |

---

## ⬆️ आउटपुट - Async Generator

यह एक async generator लौटाता है, जो `OnTradeData` objects देता है.

**OnTradeData के fields:**

| फ़ील्ड                         | प्रकार                      | विवरण                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Event का प्रकार                           |
| `event_data`                  | `OnTradeEventData`        | Event की विस्तृत जानकारी           |
| `account_info`                | `OnEventAccountInfo`      | Account की मौजूदा स्थिति                |
| `terminal_instance_guid_id`   | `str`                     | Terminal instance की पहचान         |

**OnTradeEventData के fields (सभी repeated/list हैं):**

| फ़ील्ड                         | प्रकार                              | विवरण                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | नए बनाए गए pending orders           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | हटाए गए pending orders               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| जिन orders की state बदली            |
| `new_positions`               | `repeated OnTradePositionInfo`    | नई खुली positions                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | बंद positions                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | बदली गई positions                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| नए historical orders                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| हटाए गए historical orders            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| अपडेट किए गए historical orders          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | History में नए deals                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | History से हटाए गए deals           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| अपडेट किए गए deals            |

**Structure और ENUMs का उपयोग:**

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

**event group का type enum (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

`OnTradeData.type` field में उपयोग होता है:

| Name           | मान | विवरण                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | order profit event                   |
| `OrderUpdate`  | 1     | order update event                   |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Nested structures में इस्तेमाल होने वाले enums:**

`OnTradeEventData` के nested message types में ये enums इस्तेमाल होते हैं:

| Nested structure              | इस्तेमाल होने वाले fields                                    | इस्तेमाल होने वाले enums                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | desktop terminal से position खोली गई|
| `SUB_POSITION_REASON_MOBILE`   | 1     | mobile app से position खोली गई      |
| `SUB_POSITION_REASON_WEB`      | 2     | web terminal से position खोली गई    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor ने position खोली    |
| `SUB_POSITION_REASON_SL`       | 4     | Stop Loss से position बंद हुई         |
| `SUB_POSITION_REASON_TP`       | 5     | Take Profit से position बंद हुई       |
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out से position बंद हुई          |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**deal का type enum (SUB_ENUM_DEAL_TYPE):**

| Name                                  | मान | विवरण                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | BUY deal                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | SELL deal                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | balance का operation                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | credit का operation                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | अतिरिक्त charge                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | सुधार                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | commission                           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**deal entry का type enum (SUB_ENUM_DEAL_ENTRY):**

| Name                       | मान | विवरण                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | market में entry                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | market से exit                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | position reverse करना                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | opposite position से बंद करने का order           |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**deal का reason enum (SUB_ENUM_DEAL_REASON):**

| Name                                 | मान | विवरण                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | desktop terminal से किया गया deal           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | mobile app से किया गया deal                 |
| `SUB_DEAL_REASON_WEB`                | 2     | web terminal से किया गया deal               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Expert Advisor द्वारा किया गया deal               |
| `SUB_DEAL_REASON_SL`                 | 4     | Stop Loss के कारण हुआ deal                    |
| `SUB_DEAL_REASON_TP`                 | 5     | Take Profit के कारण हुआ deal                  |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out के कारण हुआ deal                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | rollover के कारण हुआ deal                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | variation margin के कारण हुआ deal             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | split के कारण हुआ deal                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | corporate action के कारण हुआ deal             |

**उपयोग:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OnTrade - कैसे काम करता है](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` streaming methods में अस्थायी gRPC errors से बचाव और `execute_stream_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Async generator:** यह method async generator लौटाता है; data पाने के लिए `async for` का उपयोग करें।
* **कोई parameters नहीं:** यह stream अपने-आप सभी trade events के लिए subscribe करता है।
* **व्यापक जानकारी:** Active और historical orders, positions तथा deals को track करता है।
* **Event-driven:** Event होते ही update आता है; नियमित अंतराल पर नहीं।
* **कई lists:** एक update में एक साथ कई प्रकार के events हो सकते हैं।
* **Resource management:** काम पूरा होने पर resources खाली करने के लिए stream को हमेशा cancel करें।

---

## 🔗 उपयोग के उदाहरण

### 1) सभी trade events देखें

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

            # नई positions
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[नई position] #{pos.index}")

            # बंद positions
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[बंद position] #{pos.index}")

            # अपडेट हुई positions
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[अपडेट हुई position] #{pos.index}")

            # नए pending orders
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[नया order] #{order.index}")

            # हटाए गए pending orders
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[हटाया गया order] #{order.index}")

            # Account की जानकारी
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] Balance: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("trade monitor रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) trade events का logger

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

            # नई positions log करें
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] नई position | index: {pos.index}")

            # बंद positions log करें
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] बंद position | index: {pos.index}")

            # अपडेट हुई positions log करें
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] अपडेट हुई position | index: {pos.index}")

            # नए pending orders log करें
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] नया order | index: {order.index}")

            # Order state के बदलाव log करें
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            # नए deals log करें
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] नया DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- कुल log हुए events: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nLogger रोका जा रहा है। कुल events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Position खुलने/बंद होने को track करें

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

            # नई positions track करें
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] position #{pos.index}")
                print(f"   सक्रिय: {len(active_positions)}, "
                      f"कुल खोली गईं: {total_opened}")

            # बंद positions track करें
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] position #{pos.index}")
                print(f"   सक्रिय: {len(active_positions)}, "
                      f"कुल बंद हुईं: {total_closed}")

            # मौजूदा स्थिति दिखाएँ
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] मौजूदा स्थिति:")
                print(f"   सक्रिय positions: {len(active_positions)}")
                print(f"   कुल खोली गईं: {total_opened}")
                print(f"   कुल बंद हुईं: {total_closed}")
                print(f"   जीत का प्रतिशत: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nTracker रोका जा रहा है...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### वास्तविक समय की trade notifications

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

            # नई positions पर notification दें
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} नई positions खुलीं")

                if trade_data.account_info:
                    print(f"   मौजूदा balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   मौजूदा equity: ${trade_data.account_info.equity:.2f}")

            # बंद positions पर notification दें
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} positions बंद हुईं")

                if trade_data.account_info:
                    print(f"   मौजूदा balance: ${trade_data.account_info.balance:.2f}")
                    print(f"   कुल profit: ${trade_data.account_info.profit:.2f}")

            # Pending orders पर notification दें
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} pending orders बने")

            # Order execute होने पर notification दें
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} pending orders execute या cancel हुए")

    except KeyboardInterrupt:
        print("\nNotifications रोकी जा रही हैं...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Trade statistics इकट्ठा करें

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

        # अंतिम statistics दिखाएँ
        print("\n" + "=" * 60)
        print("trade के आँकड़ों की रिपोर्ट")
        print("=" * 60)
        print(f"खोली गई positions:     {stats['positions_opened']:>6,}")
        print(f"बंद positions:     {stats['positions_closed']:>6,}")
        print(f"बदली गई positions:   {stats['positions_modified']:>6,}")
        print(f"बनाए गए orders:       {stats['orders_created']:>6,}")
        print(f"हटाए गए orders:       {stats['orders_removed']:>6,}")
        print(f"execute हुए deals:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 मिनट तक statistics इकट्ठा करें
asyncio.run(collect_trade_statistics(300))
```

### वास्तविक समय का trade synchronizer

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """local state को MT5 account के साथ synchronize करें।"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Positions synchronize करें
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] position जोड़ी गई #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] position हटाई गई #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Position का data अपडेट करें
                    print(f"[SYNC] position अपडेट हुई #{pos.index}")

            # Orders synchronize करें
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] order जोड़ा गया #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] order हटाया गया #{order.index}")

            # मौजूदा स्थिति दिखाएँ
            print(f"\n[STATE] Local स्थिति: {len(self.positions)} positions, "
                  f"{len(self.orders)} orders\n")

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
        print("\nSynchronizer रोका जा रहा है...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 यह भी देखें

* [OnTradeTransaction](./on_trade_transaction.md) - Transaction events का अधिक विस्तृत stream
* [OnPositionProfit](./on_position_profit.md) - Position के profit updates stream करें
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - मौजूदा positions का snapshot प्राप्त करें
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - पुराने orders प्राप्त करें
