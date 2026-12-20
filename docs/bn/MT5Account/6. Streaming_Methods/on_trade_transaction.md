# ট্রেড Transaction event স্ট্রিম করা

> **Request:** রিয়েল-টাইম ট্রেড Transaction event-ে সাবস্ক্রাইব করা (বিস্তারিত audit trail)।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **Proto সংজ্ঞা:** `OnTradeTransaction` (`mt5-term-api-subscriptions.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **method:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **নিম্ন-স্তরের client (জেনারেট করা):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        রিয়েল-টাইম ট্রেড Transaction event-ে সাবস্ক্রাইব করে।

        Yields:
            OnTradeTransactionData: ট্রেড Transaction ডেটা।
        """
```

**Request message:**

```protobuf
message OnTradeTransactionRequest {
  // কোনো parameter নেই - সব ট্রেড Transaction-এ সাবস্ক্রাইব করে
}
```

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** বিস্তারিত ট্রেড Transaction event-ের রিয়েল-টাইম স্ট্রিম (সবচেয়ে ব্যাপক)।
* **কেন এটি প্রয়োজন।** সম্পূর্ণ audit trail, বিস্তারিত Transaction লগিং এবং ট্রেড যাচাইয়ের জন্য।
* **Event-driven।** প্রতিটি Transaction event ঘটার সঙ্গে সঙ্গে আপডেট trigger হয়।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* সম্পূর্ণ ট্রেড audit log তৈরি করতে
* Transaction-এর বিস্তারিত জীবনচক্র ট্র্যাক করতে
* অর্ডারের state পরিবর্তন বিস্তারিতভাবে পর্যবেক্ষণ করতে
* ট্রেড execution যাচাই করতে
* ট্রেডিং অপারেশন debug করতে
* Transaction-ভিত্তিক লজিক বাস্তবায়ন করতে
* বিস্তারিত ট্রেড জার্নাল তৈরি করতে

---

## 🔽 ইনপুট

| parameter | type | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]` | স্ট্রিমিং বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট - Async Generator

একটি async generator ফেরত দেয়, যা `OnTradeTransactionData` object yield করে।

**OnTradeTransactionData-এর field-সমূহ:**

| field | type | বিবরণ |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type` | `int` | Transaction-এর ধরন |
| `trade_transaction` | `MqlTradeTransaction` | Transaction-এর বিস্তারিত তথ্য |
| `trade_request` | `MqlTradeRequest` | মূল ট্রেড request |
| `trade_result` | `MqlTradeResult` | ট্রেড execution-এর ফলাফল |
| `account_info` | `OnEventAccountInfo` | অ্যাকাউন্টের বর্তমান state |
| `terminal_instance_guid_id` | `str` | টার্মিনাল instance-এর identifier |

**অর্ডারের ধরন সম্পর্কিত enum (SUB_ENUM_ORDER_TYPE):**

| নাম | মান | বিবরণ |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY` | 0 | MARKET BUY অর্ডার |
| `SUB_ORDER_TYPE_SELL` | 1 | MARKET SELL অর্ডার |
| `SUB_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT পেন্ডিং অর্ডার |
| `SUB_ORDER_TYPE_CLOSE_BY` | 8 | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**অর্ডারের state সম্পর্কিত enum (SUB_ENUM_ORDER_STATE):**

| নাম | মান | বিবরণ |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED` | 0 | অর্ডার যাচাই করা হয়েছে, তবে এখনো গ্রহণ করা হয়নি |
| `SUB_ORDER_STATE_PLACED` | 1 | অর্ডার গ্রহণ করা হয়েছে |
| `SUB_ORDER_STATE_CANCELED` | 2 | client অর্ডার বাতিল করেছে |
| `SUB_ORDER_STATE_PARTIAL` | 3 | অর্ডার আংশিকভাবে execute হয়েছে |
| `SUB_ORDER_STATE_FILLED` | 4 | অর্ডার সম্পূর্ণভাবে execute হয়েছে |
| `SUB_ORDER_STATE_REJECTED` | 5 | অর্ডার প্রত্যাখ্যান করা হয়েছে |
| `SUB_ORDER_STATE_EXPIRED` | 6 | অর্ডারের মেয়াদ শেষ হয়েছে |
| `SUB_ORDER_STATE_REQUEST_ADD` | 7 | অর্ডার নিবন্ধন করা হচ্ছে |
| `SUB_ORDER_STATE_REQUEST_MODIFY` | 8 | অর্ডার পরিবর্তন করা হচ্ছে |
| `SUB_ORDER_STATE_REQUEST_CANCEL` | 9 | অর্ডার মুছে ফেলা হচ্ছে |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Deal-এর ধরন সম্পর্কিত enum (SUB_ENUM_DEAL_TYPE):**

| নাম | মান | বিবরণ |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY` | 0 | BUY Deal |
| `SUB_DEAL_TYPE_SELL` | 1 | SELL Deal |
| `SUB_DEAL_TYPE_BALANCE` | 2 | ব্যালেন্স অপারেশন |
| `SUB_DEAL_TYPE_CREDIT` | 3 | ক্রেডিট অপারেশন |
| `SUB_DEAL_TYPE_CHARGE` | 4 | অতিরিক্ত চার্জ |
| `SUB_DEAL_TYPE_CORRECTION` | 5 | সংশোধন |
| `SUB_DEAL_TYPE_BONUS` | 6 | বোনাস |
| `SUB_DEAL_TYPE_COMMISSION` | 7 | কমিশন |
| `SUB_DEAL_TYPE_COMMISSION_DAILY` | 8 | দৈনিক কমিশন |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | মাসিক কমিশন |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | এজেন্টের দৈনিক কমিশন |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | এজেন্টের মাসিক কমিশন |
| `SUB_DEAL_TYPE_INTEREST` | 12 | সুদের হার |
| `SUB_DEAL_TYPE_BUY_CANCELED` | 13 | বাতিল করা BUY Deal |
| `SUB_DEAL_TYPE_SELL_CANCELED` | 14 | বাতিল করা SELL Deal |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Deal entry সম্পর্কিত enum (SUB_ENUM_DEAL_ENTRY):**

| নাম | মান | বিবরণ |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN` | 0 | পজিশনে প্রবেশ |
| `SUB_DEAL_ENTRY_OUT` | 1 | পজিশন থেকে প্রস্থান |
| `SUB_DEAL_ENTRY_INOUT` | 2 | পজিশনের দিক পরিবর্তন |
| `SUB_DEAL_ENTRY_OUT_BY` | 3 | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Deal-এর কারণ সম্পর্কিত enum (SUB_ENUM_DEAL_REASON):**

| নাম | মান | বিবরণ |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT` | 0 | ডেস্কটপ টার্মিনাল থেকে স্থাপন করা Deal |
| `SUB_DEAL_REASON_MOBILE` | 1 | মোবাইল অ্যাপ থেকে স্থাপন করা Deal |
| `SUB_DEAL_REASON_WEB` | 2 | ওয়েব টার্মিনাল থেকে স্থাপন করা Deal |
| `SUB_DEAL_REASON_EXPERT` | 3 | Expert Advisor দ্বারা স্থাপন করা Deal |
| `SUB_DEAL_REASON_SL` | 4 | Stop Loss সক্রিয় হওয়ার কারণে Deal |
| `SUB_DEAL_REASON_TP` | 5 | Take Profit সক্রিয় হওয়ার কারণে Deal |
| `SUB_DEAL_REASON_SO` | 6 | Stop Out-এর কারণে Deal |
| `SUB_DEAL_REASON_ROLLOVER` | 7 | Rollover-এর কারণে Deal |
| `SUB_DEAL_REASON_VMARGIN` | 8 | Variation margin-এর কারণে Deal |
| `SUB_DEAL_REASON_SPLIT` | 9 | Split-এর কারণে Deal |
| `SUB_DEAL_REASON_CORPORATE_ACTION` | 10 | Corporate action-এর কারণে Deal |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**অর্ডারের সময়ের ধরন সম্পর্কিত enum (SUB_ENUM_ORDER_TYPE_TIME):**

| নাম | মান | বিবরণ |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC` | 0 | বাতিল না করা পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_DAY` | 1 | বর্তমান ট্রেডিং দিন পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_SPECIFIED` | 2 | নির্দিষ্ট তারিখ পর্যন্ত বৈধ |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3 | নির্দিষ্ট দিন পর্যন্ত বৈধ |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**অর্ডারের filling ধরন সম্পর্কিত enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| নাম | মান | বিবরণ |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `SUB_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `SUB_ORDER_FILLING_BOC` | 2 | Book or Cancel |
| `SUB_ORDER_FILLING_RETURN` | 3 | Return |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**অর্ডারের কারণ সম্পর্কিত enum (SUB_ENUM_ORDER_REASON):**

| নাম | মান | বিবরণ |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT` | 0 | ডেস্কটপ টার্মিনাল থেকে স্থাপন করা অর্ডার |
| `SUB_ORDER_REASON_MOBILE` | 2 | মোবাইল অ্যাপ থেকে স্থাপন করা অর্ডার |
| `SUB_ORDER_REASON_WEB` | 3 | ওয়েব টার্মিনাল থেকে স্থাপন করা অর্ডার |
| `SUB_ORDER_REASON_EXPERT` | 4 | Expert Advisor দ্বারা স্থাপন করা অর্ডার |
| `SUB_ORDER_REASON_SL` | 5 | Stop Loss দ্বারা trigger হওয়া অর্ডার |
| `SUB_ORDER_REASON_TP` | 6 | Take Profit দ্বারা trigger হওয়া অর্ডার |
| `SUB_ORDER_REASON_SO` | 7 | Stop Out দ্বারা trigger হওয়া অর্ডার |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**পজিশনের ধরন সম্পর্কিত enum (SUB_ENUM_POSITION_TYPE):**

| নাম | মান | বিবরণ |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY` | 0 | BUY পজিশন |
| `SUB_POSITION_TYPE_SELL` | 1 | SELL পজিশন |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**পজিশনের কারণ সম্পর্কিত enum (SUB_ENUM_POSITION_REASON):**

| নাম | মান | বিবরণ |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT` | 0 | ডেস্কটপ টার্মিনাল থেকে খোলা পজিশন |
| `SUB_POSITION_REASON_MOBILE` | 2 | মোবাইল অ্যাপ থেকে খোলা পজিশন |
| `SUB_POSITION_REASON_WEB` | 3 | ওয়েব টার্মিনাল থেকে খোলা পজিশন |
| `SUB_POSITION_REASON_EXPERT` | 4 | Expert Advisor দ্বারা খোলা পজিশন |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction-এর field-সমূহ (আংশিক তালিকা):**

| field | type | বিবরণ |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket` | `uint64` | Deal-এর টিকিট নম্বর |
| `order_ticket` | `uint64` | অর্ডারের টিকিট নম্বর |
| `symbol` | `string` | ট্রেডিং সিম্বল |
| `type` | `enum` | Transaction-এর ধরন |
| `order_type` | `enum` | অর্ডারের ধরন (MARKET, LIMIT, STOP ইত্যাদি) |
| `order_state` | `enum` | অর্ডারের state (started, placed ইত্যাদি) |
| `deal_type` | `enum` | Deal-এর ধরন (BUY, SELL) |
| `order_time_type` | `enum` | অর্ডারের সময়ের ধরন (GTC, DAY ইত্যাদি) |
| `price` | `double` | মূল্য |
| `price_stop_loss` | `double` | Stop Loss মূল্য |
| `price_take_profit` | `double` | Take Profit মূল্য |
| `volume` | `double` | ভলিউম |
| `position_ticket` | `uint64` | পজিশনের টিকিট |

**MqlTradeRequest-এর field-সমূহ:**

| field | type | বিবরণ |
| ------------- | -------- | ---------------------------------------- |
| `action` | `enum` | ট্রেড অপারেশনের ধরন |
| `magic` | `uint64` | Expert Advisor-এর ID |
| `order` | `uint64` | অর্ডারের টিকিট |
| `symbol` | `string` | ট্রেডিং সিম্বল |
| `volume` | `double` | অনুরোধ করা ভলিউম |
| `price` | `double` | মূল্য |

**MqlTradeResult-এর field-সমূহ:**

| field | type | বিবরণ |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code` | `int32` | অভ্যন্তরীণ return code |
| `trade_return_code` | `uint32` | অপারেশনের return code |
| `deal_ticket` | `uint64` | Deal-এর টিকিট |
| `order_ticket` | `uint64` | অর্ডারের টিকিট |
| `deal_volume` | `double` | Deal-এর ভলিউম |
| `deal_price` | `double` | Deal-এর মূল্য |
| `current_bid` | `double` | বর্তমান Bid মূল্য |
| `current_ask` | `double` | বর্তমান Ask মূল্য |
| `broker_comment_to_operation` | `string` | ব্রোকারের মন্তব্য |
| `terminal_dispatch_request_id` | `uint32` | টার্মিনালের request ID |
| `return_code_external` | `int32` | বাহ্যিক (ব্রোকারের) return code |

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OnTradeTransaction - এটি কীভাবে কাজ করে](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` স্ট্রিমিং method-ে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_stream_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Async generator:** method-টি একটি async generator ফেরত দেয় - ডেটা গ্রহণ করতে `async for` ব্যবহার করুন।
* **সবচেয়ে বিস্তারিত:** এটি সবচেয়ে ব্যাপক Transaction স্ট্রিম - সম্পূর্ণ request/result ডেটা অন্তর্ভুক্ত করে।
* **কোনো parameter নেই:** স্বয়ংক্রিয়ভাবে সব ট্রেড Transaction-এ সাবস্ক্রাইব করে।
* **Event-driven:** Transaction ঘটার সঙ্গে সঙ্গে আপডেট আসে (পর্যায়ক্রমিক নয়)।
* **সম্পূর্ণ জীবনচক্র:** অর্ডার স্থাপন, পরিবর্তন, execution এবং বাতিলকরণ ট্র্যাক করে।
* **ব্যর্থতাও অন্তর্ভুক্ত:** সফল এবং ব্যর্থ উভয় ধরনের Transaction-এর event গ্রহণ করে।
* **বেশি resource ব্যবহার করে:** সবচেয়ে বিস্তারিত স্ট্রিম - এই মাত্রার বিস্তারিত তথ্য প্রয়োজন না হলে `on_trade` ব্যবহার করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সাধারণ Transaction পর্যবেক্ষণ ব্যবস্থা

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
            print(f"   ধরন: {tx.type}")
            print(f"   সিম্বল: {tx.symbol}")
            print(f"   অর্ডার: #{tx.order_ticket}")
            print(f"   Deal: #{tx.deal_ticket}")
            print(f"   পজিশন: #{tx.position_ticket}")
            print(f"   মূল্য: {tx.price}")
            print(f"   ভলিউম: {tx.volume}")
            print(f"   অর্ডারের state: {tx.order_state}")

            # উপলব্ধ থাকলে request প্রদর্শন করুন
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     সিম্বল: {req.symbol}")
                print(f"     ভলিউম: {req.volume}")
                print(f"     মূল্য: {req.price}")

            # উপলব্ধ থাকলে ফলাফল প্রদর্শন করুন
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   ফলাফল:")
                print(f"     রিটার্ন কোড: {res.trade_return_code}")
                print(f"     মন্তব্য: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nTransaction পর্যবেক্ষণ বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) সম্পূর্ণ Transaction audit log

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

                # Audit log-এ লিখুন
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

                print(f"[{timestamp}] Transaction লগ করা হয়েছে: "
                      f"অর্ডার #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nAudit log বন্ধ করা হচ্ছে...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) অর্ডারের জীবনচক্র ট্র্যাকার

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

    order_states = {}  # order_ticket → state-এর তালিকা

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # অর্ডারের state পরিবর্তন ট্র্যাক করুন
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] অর্ডার #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"ধরন: {state['type']}, "
                          f"মূল্য: {state['price']}")

    except KeyboardInterrupt:
        print("\nজীবনচক্র ট্র্যাকার বন্ধ করা হচ্ছে...")
        print(f"\n{len(order_states)}টি অর্ডার ট্র্যাক করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) ব্যর্থ Transaction পর্যবেক্ষণ ব্যবস্থা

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
            # ব্যর্থ Transaction পরীক্ষা করুন
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE নয়
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   রিটার্ন কোড: {res.trade_return_code}")
                print(f"   মন্তব্য: {res.broker_comment_to_operation}")
                print(f"   সিম্বল: {tx.symbol}")
                print(f"   অর্ডার: #{tx.order_ticket}")
                print(f"   অনুরোধ করা ভলিউম: {tx.volume}")
                print(f"   মূল্য: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   মূল request:")
                    print(f"     অ্যাকশন: {req.action}")
                    print(f"     সিম্বল: {req.symbol}")
                    print(f"     ভলিউম: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nপর্যবেক্ষণ বন্ধ করা হচ্ছে। মোট ব্যর্থ: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Transaction-এর পরিসংখ্যান সংগ্রহকারী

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

            # সফলতা/ব্যর্থতা পরীক্ষা করুন
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # পরিসংখ্যান প্রদর্শন করুন
        print("\n" + "=" * 70)
        print("TRANSACTION-এর পরিসংখ্যান রিপোর্ট")
        print("=" * 70)
        print(f"মোট Transaction:    {stats['total_transactions']:>6,}")
        print(f"সফল:                {stats['successful']:>6,}")
        print(f"ব্যর্থ:              {stats['failed']:>6,}")

        print("\nধরন অনুযায়ী:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  ধরন {tx_type}: {count:>6,}")

        print("\nState অনুযায়ী:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nসিম্বল অনুযায়ী:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5 মিনিটের জন্য পরিসংখ্যান সংগ্রহ করুন
asyncio.run(collect_transaction_stats(300))
```

### 6) রিয়েল-টাইম ট্রেড জার্নাল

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

            # জার্নালের এন্ট্রি তৈরি করুন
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

            # উপলব্ধ থাকলে ফলাফলের তথ্য যোগ করুন
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # অ্যাকাউন্টের ব্যালেন্স যোগ করুন
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # এন্ট্রি প্রদর্শন করুন
            print(f"\n{'=' * 70}")
            print(f"জার্নালের এন্ট্রি #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"সময়:        {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"সিম্বল:      {entry['symbol']}")
            print(f"ধরন:        {entry['type']}")
            print(f"অর্ডার:      #{entry['order_ticket']}")
            print(f"Deal:       #{entry['deal_ticket']}")
            print(f"পজিশন:      #{entry['position_ticket']}")
            print(f"মূল্য:       {entry['price']}")
            print(f"ভলিউম:      {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"ব্যালেন্স:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # পর্যায়ক্রমে জার্নাল সংরক্ষণ করুন
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)}টি এন্ট্রি জার্নালে সংরক্ষণ করা হয়েছে")

    except KeyboardInterrupt:
        print(f"\n\nজার্নাল বন্ধ করা হচ্ছে। মোট এন্ট্রি: {len(journal_entries)}")

        # জার্নাল export করুন
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"জার্নাল trade_journal.txt ফাইলে export করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 আরও দেখুন

* [OnTrade](./on_trade.md) - সহজ ট্রেড event স্ট্রিম (কম বিস্তারিত)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - ট্রেড অর্ডার পাঠান
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - পাঠানোর আগে অর্ডার যাচাই করুন
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - ঐতিহাসিক অর্ডার পান
