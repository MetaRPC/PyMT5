# অর্ডারের বৈধতা যাচাই করা

> **Request:** বর্তমান মার্কেট পরিস্থিতিতে একটি ট্রেড request execute করা সম্ভব কি না যাচাই করা।

**API সম্পর্কিত তথ্য:**

- **Python API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
- **gRPC service:** `mt5_term_api.TradeFunctions`
- **Proto সংজ্ঞা:** `OrderCheck` (`mt5-term-api-trade-functions.proto`-এ সংজ্ঞায়িত)
- **এই method-এর enum:** 4টি enum এবং 23টি constant (4টি ইনপুট)

### RPC

- **service:** `mt5_term_api.TradeFunctions`
- **method:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
- **নিম্ন-স্তরের client (জেনারেট করা):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 শুধু প্রয়োজনীয় তথ্য

- **এটি কী।** execute করার আগে ট্রেড request যাচাই করে।
- **কেন এটি প্রয়োজন।** অ্যাকাউন্টে পর্যাপ্ত মার্জিন রয়েছে কি না পরীক্ষা করতে এবং অর্ডারের parameter যাচাই করতে।
- **পাঠানোর আগে ব্যবহার করুন।** অর্ডার প্রত্যাখ্যান এড়াতে পাঠানোর আগে সবসময় অর্ডার যাচাই করুন।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

- পজিশন খোলার আগে পর্যাপ্ত মার্জিন রয়েছে কি না যাচাই করতে
- অর্ডারের parameter (মূল্য, ভলিউম, SL/TP) যাচাই করতে
- ব্রোকারের বিধিনিষেধ পরীক্ষা করতে
- প্রয়োজনীয় মার্জিন গণনা করতে
- Balance/Equity-এর সম্ভাব্য পরিবর্তন অনুমান করতে
- অর্ডার প্রত্যাখ্যান প্রতিরোধ করতে

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        একটি ট্রেড request সফলভাবে execute করা সম্ভব কি না পরীক্ষা করে।

        ফেরত দেয়:
            OrderCheckData: ট্রেড request যাচাইয়ের ফলাফল।
        """
```

**Request message:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // যাচাই করার জন্য ট্রেড request
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // ট্রেডিং কার্যক্রমের ধরন
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // অর্ডারের টিকিট
  string symbol = 4;                           // সিম্বলের নাম
  double volume = 5;                           // লটে ভলিউম
  double price = 6;                            // মূল্য
  double stop_limit = 7;                       // Stop Limit মূল্য
  double stop_loss = 8;                        // Stop Loss মূল্য
  double take_profit = 9;                      // Take Profit মূল্য
  uint64 deviation = 10;                       // মূল্য থেকে সর্বাধিক বিচ্যুতি
  ENUM_ORDER_TYPE_TF order_type = 11;          // অর্ডারের ধরন
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // অর্ডারের মেয়াদ
  google.protobuf.Timestamp expiration = 14;   // মেয়াদ শেষ হওয়ার সময়
  string comment = 15;                         // মন্তব্য
  uint64 position = 16;                        // পজিশনের টিকিট
  uint64 position_by = 17;                     // বিপরীত পজিশনের টিকিট
  google.protobuf.Timestamp expiration_utc = 18;  // মেয়াদ শেষ হওয়ার সময় (UTC)
}
```

---

## 🔽 ইনপুট

| parameter          | type                      | বিবরণ                                   |
| -------------------- | ------------------------- | --------------------------------------- |
| `request`            | `OrderCheckRequest`       | যাচাই করার জন্য ট্রেড request           |
| `deadline`           | `Optional[datetime]`      | অপারেশনের সময়সীমা (ঐচ্ছিক)             |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য event (ঐচ্ছিক) |

---

## ⬆️ আউটপুট

যাচাইয়ের ফলাফলসহ `OrderCheckData` object ফেরত দেয়।

**OrderCheckData-এর fields:**

| field                    | type                      | বিবরণ                       |
| ------------------------ | ------------------------- | --------------------------- |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult` | যাচাইয়ের ফলাফলের structure |

**MrpcMqlTradeCheckResult-এর fields:**

| field                | type     | বিবরণ                          |
| -------------------- | -------- | ------------------------------ |
| `returned_code`      | `uint32` | Return code (0 = সফল)          |
| `balance_after_deal` | `double` | অর্ডার execute করার পর Balance |
| `equity_after_deal`  | `double` | অর্ডার execute করার পর Equity  |
| `profit`             | `double` | আনুমানিক লাভ/ক্ষতি             |
| `margin`             | `double` | প্রয়োজনীয় মার্জিন            |
| `free_margin`        | `double` | অর্ডারের পর Free margin        |
| `margin_level`       | `double` | Margin level-এর শতাংশ          |
| `comment`            | `string` | মন্তব্য বা error-এর বিবরণ      |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

ট্রেডিং কার্যক্রমের ধরন নির্দিষ্ট করতে `MrpcMqlTradeRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম         | মান | বিবরণ                           |
| ----------------------- | --- | ------------------------------- |
| `TRADE_ACTION_DEAL`     | 0   | MARKET অর্ডার স্থাপন করা        |
| `TRADE_ACTION_PENDING`  | 1   | পেন্ডিং অর্ডার স্থাপন করা       |
| `TRADE_ACTION_SLTP`     | 2   | SL/TP পরিবর্তন করা              |
| `TRADE_ACTION_MODIFY`   | 3   | অর্ডার পরিবর্তন করা             |
| `TRADE_ACTION_REMOVE`   | 4   | অর্ডার অপসারণ করা               |
| `TRADE_ACTION_CLOSE_BY` | 5   | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

অর্ডারের ধরন নির্দিষ্ট করতে `MrpcMqlTradeRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম                 | মান | বিবরণ                           |
| ------------------------------- | --- | ------------------------------- |
| `ORDER_TYPE_TF_BUY`             | 0   | MARKET BUY অর্ডার               |
| `ORDER_TYPE_TF_SELL`            | 1   | MARKET SELL অর্ডার              |
| `ORDER_TYPE_TF_BUY_LIMIT`       | 2   | BUY LIMIT পেন্ডিং অর্ডার        |
| `ORDER_TYPE_TF_SELL_LIMIT`      | 3   | SELL LIMIT পেন্ডিং অর্ডার       |
| `ORDER_TYPE_TF_BUY_STOP`        | 4   | BUY STOP পেন্ডিং অর্ডার         |
| `ORDER_TYPE_TF_SELL_STOP`       | 5   | SELL STOP পেন্ডিং অর্ডার        |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6   | BUY STOP LIMIT পেন্ডিং অর্ডার   |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7   | SELL STOP LIMIT পেন্ডিং অর্ডার  |
| `ORDER_TYPE_TF_CLOSE_BY`        | 8   | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

অর্ডারের filling mode নির্দিষ্ট করতে `MrpcMqlTradeRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম        | মান | বিবরণ                                                         |
| ---------------------- | --- | ------------------------------------------------------------- |
| `ORDER_FILLING_FOK`    | 0   | Fill or Kill                                                  |
| `ORDER_FILLING_IOC`    | 1   | Immediate or Cancel                                           |
| `ORDER_FILLING_RETURN` | 2   | উপলব্ধ ভলিউম execute করা এবং অবশিষ্ট অংশ সিস্টেমে রেখে দেওয়া |
| `ORDER_FILLING_BOC`    | 3   | Book or Cancel                                                |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

অর্ডারের মেয়াদ নির্দিষ্ট করতে `MrpcMqlTradeRequest`-এ ব্যবহৃত হয়।

| Constant-এর নাম            | মান | বিবরণ                              |
| -------------------------- | --- | ---------------------------------- |
| `ORDER_TIME_GTC`           | 0   | বাতিল না করা পর্যন্ত বৈধ           |
| `ORDER_TIME_DAY`           | 1   | বর্তমান ট্রেডিং দিন পর্যন্ত বৈধ    |
| `ORDER_TIME_SPECIFIED`     | 2   | নির্দিষ্ট তারিখ ও সময় পর্যন্ত বৈধ |
| `ORDER_TIME_SPECIFIED_DAY` | 3   | নির্দিষ্ট দিন পর্যন্ত বৈধ          |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum-এর মান অ্যাক্সেস করুন
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[OrderCheck - এটি কীভাবে কাজ করে](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

- **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` method-এ সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
- **অর্ডার execute করে না:** এই method অর্ডার execute করে না, শুধু যাচাই করে।
- **Nested structure:** Request-এ `OrderCheckRequest` ব্যবহার করা হয়, যার মধ্যে `MrpcMqlTradeRequest` রয়েছে।
- **মার্জিন যাচাই:** প্রয়োজনীয় মার্জিন এবং অর্ডারের পর Free margin ফেরত দেয়।
- **Return code:** `returned_code` field পরীক্ষা করুন (0 = সফল)।
- **সর্বোত্তম অনুশীলন:** পাঠানোর আগে সবসময় অর্ডার যাচাই করুন, বিশেষ করে বড় ভলিউমের ক্ষেত্রে।
- **Execution-এর নিশ্চয়তা নয়:** সফল যাচাই অর্ডার fill হওয়ার নিশ্চয়তা দেয় না; `order_send` কল করার আগে মার্কেট পরিস্থিতি (মূল্য, Spread, মার্জিন) পরিবর্তিত হতে পারে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সাধারণ অর্ডার যাচাই

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # অর্ডার যাচাইয়ের request তৈরি করুন
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # অর্ডারের বৈধতা যাচাই করুন
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = বৈধ
            print(f"[VALID] অর্ডার execute করা সম্ভব!")
            print(f"  প্রয়োজনীয় মার্জিন: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  অর্ডারের পর Free margin: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  অর্ডারের পর ব্যালেন্স: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] অর্ডার execute করা সম্ভব নয়!")
            print(f"  কোড: {result.mql_trade_check_result.returned_code}")
            print(f"  মন্তব্য: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) যাচাই করে পাঠানোর pattern

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # অর্ডার যাচাইয়ের request তৈরি করুন
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # প্রথমে অর্ডার যাচাই করুন
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] অর্ডারটি বৈধ")
            print(f"  মার্জিন: ${check_result.mql_trade_check_result.margin:.2f}")

            # এখন অর্ডারটি MARKET অর্ডার হিসেবে পাঠান।
            # OrderSendRequest-এর structure flat; এতে mql_trade_request নেই। এটি trading_helper-এ রয়েছে।
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] অর্ডার execute হয়েছে!")
                print(f"  Deal ID: #{send_result.deal}")
                print(f"  মূল্য: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] অর্ডার পাঠানো সম্ভব নয়")
            print(f"  কারণ: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) একাধিক ভলিউম যাচাই করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("EURUSD BUY-এর জন্য ভলিউম যাচাই করা হচ্ছে:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} লট - "
                      f"মার্জিন: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free margin: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} লট - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) সর্বাধিক ভলিউম খুঁজুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # সর্বাধিক ভলিউমের জন্য binary search
        current = 0.01

        while current <= 10.0:  # সর্বাধিক 10 লট পর্যন্ত পরীক্ষা করুন
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] সর্বাধিক ভলিউম: {max_volume:.2f} লট")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) মার্জিনের ব্যবহার গণনা

> **নোট:** প্রয়োজনীয় মার্জিন ট্রেডের সর্বাধিক ক্ষতি নয়। এটি ঝুঁকি নয়, বরং **মার্জিনের ব্যবহার** পরিমাপ করে; প্রকৃত ঝুঁকি (SL পর্যন্ত ক্ষতি) গণনা করতে `order_calc_profit` ব্যবহার করুন।

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # বর্তমান Balance পান
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # অর্ডার যাচাই করুন
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  ভলিউম: {volume:.2f} লট")
            print(f"  বর্তমান ব্যালেন্স: ${current_balance:,.2f}")
            print(f"  প্রয়োজনীয় মার্জিন: ${margin_required:,.2f}")
            print(f"  মার্জিনের ব্যবহার: {margin_use_percent:.2f}% ব্যালেন্সের")
            print(f"  অর্ডারের পর Free margin: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) স্বয়ংক্রিয় ট্রেডিংয়ের আগে অর্ডার যাচাই করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """execute করার আগে অর্ডার যাচাই করুন"""

        # অর্ডার যাচাই করুন
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Free margin-এর সীমা পরীক্ষা করুন (যেমন, সর্বনিম্ন 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Insufficient free margin (< 30%)'
            }

        # অর্ডার execute করুন। OrderSendRequest-এর structure flat (mql_trade_request নেই) এবং এটি
        # trading_helper-এ রয়েছে; যাচাই করা fields map করুন (TF এবং TMT5 অর্ডারের
        # ধরনগুলোর সংখ্যাগত মান একই, তাই order_type -> operation নিরাপদ)।
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # ট্রেড request তৈরি করুন
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal ID: #{result['deal']}, মূল্য: {result['price']}")
        else:
            print(f"[FAILED] পর্যায়: {result['stage']}, Error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 আরও দেখুন

* [OrderSend](./order_send.md) - যাচাইয়ের পর অর্ডার পাঠান
* [OrderCalcMargin](./order_calc_margin.md) - শুধু মার্জিন গণনা করুন
* [OrderCalcProfit](./order_calc_profit.md) - সম্ভাব্য লাভ/ক্ষতি গণনা করুন
* [AccountSummary](../1.%20Account_Information/account_summary.md) - অ্যাকাউন্টের ব্যালেন্স/মার্জিন পান
