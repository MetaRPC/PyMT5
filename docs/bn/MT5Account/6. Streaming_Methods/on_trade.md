# ট্রেড event stream করুন

> **Request:** সব trade-সংক্রান্ত event-এ subscribe করুন: order, deal ও position।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **Proto সংজ্ঞা:** `OnTrade` (`mt5-term-api-subscriptions.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **method:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **নিম্ন-স্তরের client (generated):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        সব trade-সম্পর্কিত event-এ subscribe করে: order, deal ও position।

        Yields:
            OnTradeData: trade event-এর data।
        """
```

**Request message:**

```protobuf
message OnTradeRequest {
  // কোনো parameter নেই - সব trade event-এ subscribe করে
}
```

## 💬 দরকারি তথ্য

* **এটি কী।** অ্যাকাউন্টে হওয়া সব trading activity-র রিয়েল-টাইম stream।
* **কেন দরকার।** trade পর্যবেক্ষণ, position-এর পরিবর্তন শনাক্ত এবং order execution track করতে।
* **Event-driven।** trading event ঘটলেই সঙ্গে সঙ্গে update আসে।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* রিয়েল-টাইমে সব trading activity পর্যবেক্ষণ করতে
* position কখন খোলা বা বন্ধ হয় তা শনাক্ত করতে
* pending order-এর lifecycle track করতে
* trade event log করার system তৈরি করতে
* trade notification চালু করতে
* local state MT5-এর সঙ্গে synchronize করতে


---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]` | stream বাতিল করার event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট - async generator

একটি async generator ফেরত দেয়, যা `OnTradeData` object yield করে।

**OnTradeData-এর fields:**

| field | type | বিবরণ |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type` | `int` | event-এর ধরন |
| `event_data` | `OnTradeEventData` | event-এর বিস্তারিত তথ্য |
| `account_info` | `OnEventAccountInfo` | account-এর বর্তমান state |
| `terminal_instance_guid_id` | `str` | terminal instance-এর identifier |

**OnTradeEventData-এর fields (সবগুলো repeated/list):**

| field                         | type                              | বিবরণ                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders` | `repeated OnTradeOrderInfo` | নতুন তৈরি হওয়া pending order |
| `disappeared_orders` | `repeated OnTradeOrderInfo` | সরিয়ে ফেলা pending order |
| `state_changed_orders` | `repeated OnTradeOrderStateChange` | state পরিবর্তন হয়েছে এমন order |
| `new_positions` | `repeated OnTradePositionInfo` | নতুন খোলা position |
| `disappeared_positions` | `repeated OnTradePositionInfo` | বন্ধ হওয়া position |
| `updated_positions` | `repeated OnTradePositionUpdate` | পরিবর্তিত position |
| `new_history_orders` | `repeated OnTradeHistoryOrderInfo` | history-তে নতুন order |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| history থেকে সরানো order            |
| `updated_history_orders` | `repeated OnTradeHistoryOrderUpdate` | history-তে update হওয়া order |
| `new_history_deals` | `repeated OnTradeHistoryDealInfo` | history-তে নতুন deal |
| `disappeared_history_deals` | `repeated OnTradeHistoryDealInfo` | history থেকে সরানো deal |
| `updated_history_deals` | `repeated OnTradeHistoryDealUpdate` | history-তে update হওয়া deal |

**Structure ও enum-এর ব্যবহার:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - event group-এর ধরন
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── ব্যবহৃত enum: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── ব্যবহৃত enum: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Event group-এর type enum (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

`OnTradeData.type` field-এ ব্যবহৃত হয়:

| নাম | মান | বিবরণ |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit` | 0 | order-এর profit event |
| `OrderUpdate` | 1 | order update event |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Nested structure-এ ব্যবহৃত enum:**

`OnTradeEventData`-এর ভেতরের nested message type-গুলোতে নিচের enum-গুলো ব্যবহৃত হয়:

| nested structure | যে field-গুলোতে ব্যবহৃত | ব্যবহৃত enum |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Position-এর type enum (SUB_ENUM_POSITION_TYPE):**

| নাম | মান | বিবরণ |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY` | 0 | BUY position |
| `SUB_POSITION_TYPE_SELL` | 1 | SELL position |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Position-এর কারণসংক্রান্ত enum (SUB_ENUM_POSITION_REASON):**

| নাম                           | মান | বিবরণ                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT` | 0 | desktop terminal থেকে খোলা position |
| `SUB_POSITION_REASON_MOBILE` | 1 | mobile app থেকে খোলা position |
| `SUB_POSITION_REASON_WEB` | 2 | web terminal থেকে খোলা position |
| `SUB_POSITION_REASON_EXPERT` | 3 | Expert Advisor দিয়ে খোলা position |
| `SUB_POSITION_REASON_SL` | 4 | Stop Loss-এর কারণে বন্ধ হওয়া position |
| `SUB_POSITION_REASON_TP` | 5 | Take Profit-এর কারণে বন্ধ হওয়া position |
| `SUB_POSITION_REASON_SO` | 6 | Stop Out-এর কারণে বন্ধ হওয়া position |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Order-এর type enum (SUB_ENUM_ORDER_TYPE):**

| নাম | মান | বিবরণ |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY` | 0 | MARKET BUY order |
| `SUB_ORDER_TYPE_SELL` | 1 | MARKET SELL order |
| `SUB_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT pending order |
| `SUB_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT pending order |
| `SUB_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP pending order |
| `SUB_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP pending order |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT pending order |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT pending order |
| `SUB_ORDER_TYPE_CLOSE_BY` | 8 | বিপরীত position দিয়ে close by |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Order-এর state enum (SUB_ENUM_ORDER_STATE):**

| নাম | মান | বিবরণ |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED` | 0 | order যাচাই হয়েছে, তবে এখনো গৃহীত হয়নি |
| `SUB_ORDER_STATE_PLACED` | 1 | order গৃহীত হয়েছে |
| `SUB_ORDER_STATE_CANCELED` | 2 | client order বাতিল করেছে |
| `SUB_ORDER_STATE_PARTIAL` | 3 | order আংশিকভাবে execute হয়েছে |
| `SUB_ORDER_STATE_FILLED` | 4 | order সম্পূর্ণ execute হয়েছে |
| `SUB_ORDER_STATE_REJECTED` | 5 | order প্রত্যাখ্যাত হয়েছে |
| `SUB_ORDER_STATE_EXPIRED` | 6 | order-এর মেয়াদ শেষ হয়েছে |
| `SUB_ORDER_STATE_REQUEST_ADD` | 7 | order নিবন্ধিত হচ্ছে |
| `SUB_ORDER_STATE_REQUEST_MODIFY` | 8 | order পরিবর্তন করা হচ্ছে |
| `SUB_ORDER_STATE_REQUEST_CANCEL` | 9 | order মুছে ফেলা হচ্ছে |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Deal-এর type enum (SUB_ENUM_DEAL_TYPE):**

| নাম                                  | মান | বিবরণ                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY` | 0 | BUY deal |
| `SUB_DEAL_TYPE_SELL` | 1 | SELL deal |
| `SUB_DEAL_TYPE_BALANCE` | 2 | balance সমন্বয় |
| `SUB_DEAL_TYPE_CREDIT` | 3 | credit সমন্বয় |
| `SUB_DEAL_TYPE_CHARGE` | 4 | অতিরিক্ত charge |
| `SUB_DEAL_TYPE_CORRECTION` | 5 | সংশোধন |
| `SUB_DEAL_TYPE_BONUS` | 6 | bonus |
| `SUB_DEAL_TYPE_COMMISSION` | 7 | commission |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Order-এর time type enum (SUB_ENUM_ORDER_TYPE_TIME):**

| নাম                           | মান | বিবরণ                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC` | 0 | বাতিল না করা পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_DAY` | 1 | চলতি trading day-এর শেষ পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_SPECIFIED` | 2 | নির্দিষ্ট তারিখ পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3 | নির্দিষ্ট দিন পর্যন্ত বৈধ |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Order পূরণের type enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| নাম | মান | বিবরণ |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK` | 0 | পুরো volume পূরণ না হলে order বাতিল |
| `SUB_ORDER_FILLING_IOC` | 1 | তাৎক্ষণিকভাবে পূরণ না হলে order বাতিল |
| `SUB_ORDER_FILLING_BOC` | 2 | book-এ রাখা না গেলে order বাতিল |
| `SUB_ORDER_FILLING_RETURN` | 3 | অবশিষ্ট volume order book-এ রাখা হয় |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Order-এর কারণসংক্রান্ত enum (SUB_ENUM_ORDER_REASON):**

| নাম | মান | বিবরণ |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT` | 0 | desktop terminal থেকে দেওয়া order |
| `SUB_ORDER_REASON_MOBILE` | 2 | mobile app থেকে দেওয়া order |
| `SUB_ORDER_REASON_WEB` | 3 | web terminal থেকে দেওয়া order |
| `SUB_ORDER_REASON_EXPERT` | 4 | Expert Advisor দিয়ে দেওয়া order |
| `SUB_ORDER_REASON_SL` | 5 | Stop Loss trigger করায় দেওয়া order |
| `SUB_ORDER_REASON_TP` | 6 | Take Profit trigger করায় দেওয়া order |
| `SUB_ORDER_REASON_SO` | 7 | Stop Out trigger করায় দেওয়া order |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Deal entry-এর type enum (SUB_ENUM_DEAL_ENTRY):**

| নাম | মান | বিবরণ |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN` | 0 | market-এ প্রবেশ |
| `SUB_DEAL_ENTRY_OUT` | 1 | market থেকে বের হওয়া |
| `SUB_DEAL_ENTRY_INOUT` | 2 | position-এর দিক পরিবর্তন |
| `SUB_DEAL_ENTRY_OUT_BY` | 3 | বিপরীত position দিয়ে close by |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal-এর কারণসংক্রান্ত enum (SUB_ENUM_DEAL_REASON):**

| নাম | মান | বিবরণ |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT` | 0 | desktop terminal থেকে করা deal |
| `SUB_DEAL_REASON_MOBILE` | 1 | mobile app থেকে করা deal |
| `SUB_DEAL_REASON_WEB` | 2 | web terminal থেকে করা deal |
| `SUB_DEAL_REASON_EXPERT` | 3 | Expert Advisor-এর মাধ্যমে করা deal |
| `SUB_DEAL_REASON_SL` | 4 | Stop Loss-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_TP` | 5 | Take Profit-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_SO` | 6 | Stop Out-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_ROLLOVER` | 7 | rollover-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_VMARGIN` | 8 | variation margin-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_SPLIT` | 9 | split-এর কারণে হওয়া deal |
| `SUB_DEAL_REASON_CORPORATE_ACTION` | 10 | corporate action-এর কারণে হওয়া deal |

**ব্যবহার:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 টিউটোরিয়াল

প্রতিটি code line-এর বিস্তারিত ব্যাখ্যা ও উদাহরণের জন্য দেখুন:
**[OnTrade - এটি কীভাবে কাজ করে](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` streaming method-এ সাময়িক gRPC error সামলাতে `execute_stream_with_reconnect` দিয়ে built-in reconnection আছে।
* **Async generator:** method-টি async generator ফেরত দেয়; data পেতে `async for` ব্যবহার করুন।
* **কোনো parameter নেই:** এই stream স্বয়ংক্রিয়ভাবে সব trade event-এ subscribe করে।
* **সম্পূর্ণ তথ্য:** active ও history-সহ order, position এবং deal track করে।
* **Event-driven:** event ঘটলেই update আসে; নির্দিষ্ট বিরতিতে নয়।
* **একাধিক list:** একটি update-এ একই সঙ্গে একাধিক ধরনের event থাকতে পারে।
* **Resource management:** কাজ শেষে resource মুক্ত করতে stream বাতিল করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সব trade event পর্যবেক্ষণ করুন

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

            # নতুন position
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] নতুন position #{pos.index}")

            # বন্ধ হওয়া position
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] বন্ধ position #{pos.index}")

            # update হওয়া position
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] update হওয়া position #{pos.index}")

            # নতুন pending order
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] নতুন order #{order.index}")

            # সরানো pending order
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] সরানো order #{order.index}")

            # account-এর তথ্য
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] ব্যালেন্স: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("trade monitor বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) trade event logger তৈরি করুন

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

            # নতুন position-এর log রাখুন
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] নতুন position | সূচক: {pos.index}")

            # বন্ধ হওয়া position-এর log রাখুন
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] বন্ধ position | সূচক: {pos.index}")

            # update হওয়া position-এর log রাখুন
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] update হওয়া position | সূচক: {pos.index}")

            # নতুন pending order-এর log রাখুন
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] নতুন order | সূচক: {order.index}")

            # order state-এর পরিবর্তনের log রাখুন
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] order state পরিবর্তন | সূচক: {order.index}")

            # নতুন deal-এর log রাখুন
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] নতুন deal | সূচক: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- মোট log করা event: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nlogger বন্ধ করা হচ্ছে। মোট event: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) position খোলা ও বন্ধ হওয়া track করুন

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

            # নতুন position track করুন
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] position #{pos.index}")
                print(f"   সক্রিয় position: {len(active_positions)}, "
                      f"মোট খোলা: {total_opened}")

            # বন্ধ হওয়া position track করুন
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] position #{pos.index}")
                print(f"   সক্রিয় position: {len(active_positions)}, "
                      f"মোট বন্ধ: {total_closed}")

            # বর্তমান state দেখান
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] বর্তমান state:")
                print(f"   সক্রিয় position: {len(active_positions)}")
                print(f"   মোট খোলা হয়েছে: {total_opened}")
                print(f"   মোট বন্ধ হয়েছে: {total_closed}")
                print(f"   জয়ের হার: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\ntracker বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) রিয়েল-টাইম trade notification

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

            # নতুন position-এর notification দিন
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} টি নতুন position খোলা হয়েছে")

                if trade_data.account_info:
                    print(f"   বর্তমান ব্যালেন্স: ${trade_data.account_info.balance:.2f}")
                    print(f"   বর্তমান equity: ${trade_data.account_info.equity:.2f}")

            # বন্ধ হওয়া position-এর notification দিন
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count}টি position বন্ধ হয়েছে")

                if trade_data.account_info:
                    print(f"   বর্তমান ব্যালেন্স: ${trade_data.account_info.balance:.2f}")
                    print(f"   মোট profit: ${trade_data.account_info.profit:.2f}")

            # pending order-এর notification দিন
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count}টি pending order তৈরি হয়েছে")

            # order execute হলে notification দিন
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count}টি pending order execute/বাতিল হয়েছে")

    except KeyboardInterrupt:
        print("\nnotification বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) trade statistics সংগ্রহ করুন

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

        # শেষের statistics দেখান
        print("\n" + "=" * 60)
        print("ট্রেডিং পরিসংখ্যানের প্রতিবেদন")
        print("=" * 60)
        print(f"খোলা position:        {stats['positions_opened']:>6,}")
        print(f"বন্ধ position:        {stats['positions_closed']:>6,}")
        print(f"পরিবর্তিত position:   {stats['positions_modified']:>6,}")
        print(f"তৈরি order:           {stats['orders_created']:>6,}")
        print(f"সরানো order:          {stats['orders_removed']:>6,}")
        print(f"সম্পন্ন deal:          {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 মিনিট ধরে statistics সংগ্রহ করুন
asyncio.run(collect_trade_statistics(300))
```

### 6) রিয়েল-টাইম trade synchronization

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """MT5 account-এর সঙ্গে local state synchronize করুন"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # position synchronize করুন
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] position যোগ করা হয়েছে #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] position সরানো হয়েছে #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # position-এর data update করুন
                    print(f"[SYNC] position update করা হয়েছে #{pos.index}")

            # order synchronize করুন
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] order যোগ করা হয়েছে #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] order সরানো হয়েছে #{order.index}")

            # বর্তমান state দেখান
            print(f"\n[STATE] Local state: {len(self.positions)} positions, "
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
        print("\nসিঙ্ক্রোনাইজার বন্ধ করা হচ্ছে...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 আরও দেখুন

* [OnTradeTransaction](./on_trade_transaction.md) - আরও বিস্তারিত transaction event
* [OnPositionProfit](./on_position_profit.md) - position-এর profit update stream করুন
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - বর্তমান position-এর snapshot পান
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - আগের order-এর history পান
