# MT5Service - মধ্য-স্তরের API পরিচিতি

---

## ⚠️ গুরুত্বপূর্ণ ধারণা

**MT5Service হলো architectural middleware** - এটি MT5Account (gRPC protobuf) ও MT5Sugar (business logic)-এর মধ্যে সংযোগ স্থাপন করে।

### তিন স্তরের architecture:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Business logic, ready patterns, one-line operations      │
└────────────────────┬─────────────────────────────────────┘
                     │  uses Service methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ Unpacks protobuf into dataclasses                        │
│ (some methods add value, some are pass-through)          │
└────────────────────┬─────────────────────────────────────┘
                     │  calls Account methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Direct gRPC calls, returns protobuf Data objects         │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### method-গুলোর প্রকৃত উপযোগিতা

**MT5Service-এর সব method সমান সুবিধা দেয় না:**

- ✅ **বেশি/খুব বেশি সুবিধা** - জটিল protobuf unpacking ও dataclass conversion

- ⚪ **মাঝারি/কম সুবিধা** - protobuf-এর সাধারণ field বের করা

- ⚪ **বাড়তি সুবিধা নেই** - সরাসরি call পাঠায় (`return await account.method()` অথবা `yield data`)

**মূল কথা:** MT5Service মূলত **MT5Sugar-এর architecture-এর প্রয়োজন** মেটাতে আছে। সরাসরি ব্যবহার করলে প্রতিটি method আসলে কী processing করে, তা বিবেচনা করুন।

---

## দ্রুত সূচি - বিভাগ পরিচিতি

### [১. অ্যাকাউন্টের তথ্য](./1.%20Account_Information.md)

**৪টি method** - account-এর balance/equity/margin/leverage

- ✅ ১টি বেশি উপযোগী: `get_account_summary()` - ৫টি RPC call একত্র করে এবং datetime রূপান্তর করে

- ⚪ বাড়তি সুবিধাহীন ৩টি: architecture-এর সামঞ্জস্যের জন্য শুধু call পাঠায়

### [২. Symbol-এর তথ্য](./2.%20Symbol_Information.md)

**১৩টি method** - symbol property, quote ও trading-এর শর্ত

- ✅ ৯টি method উপকারী - MT5Account-এর protobuf Data unpack করতে হয় (খুব বেশি থেকে কম উপযোগী)
- ⚪ ৪টি method বাড়তি সুবিধা দেয় না - architecture-এর জন্য সরাসরি call পাঠায়

### [৩. Position ও Order](./3.%20Positions_Orders.md)

**৫টি method** - খোলা position, pending order ও history

- ✅ ১টি মাঝারি উপযোগী: `get_opened_tickets()` - protobuf repeated field-কে Python list-এ রূপান্তর করে

- ⚪ ১টি LOW value: সাধারণ unpacking

- ⚪ ৩টি NONE value: সরাসরি pass-through

### [৪. বাজারের গভীরতা](./4.%20Market_Depth.md)

**৩টি method** - Level II quote ও order book (DOM)

- ✅ ১টি বেশি উপযোগী: `get_market_depth()` - protobuf repeated field-কে List[BookInfo]-তে রূপান্তর করে

- ⚪ ২টি মাঝারি উপযোগী: শুধু bool বের করে

### [৫. ট্রেডিং কার্যক্রম](./5.%20Trading_Operations.md)

**৬টি method** - order কার্যকর করা ও margin হিসাব

- ✅ ১টি খুব বেশি উপযোগী: `check_order()` - nested protobuf structure থেকে তথ্য বের করে

- ✅ ২টি বেশি উপযোগী: `place_order()`, `modify_order()` - ১০টি field একত্র করে dataclass তৈরি করে

- ⚪ ৩টি কম উপযোগী: শুধু একটি field বের করে

### [৬. Streaming Method-গুলো](./6.%20Streaming_Methods.md)

**৫টি async generator** - real-time tick, trade ও profit

- ✅ ১টি বেশি উপযোগী: `stream_ticks()` - datetime conversion ও dataclass তৈরি

- ⚪ ৪টি বাড়তি সুবিধাহীন: সরাসরি call পাঠায় (`yield data`)

---

## সব ৩৬টি method - উপযোগিতা অনুযায়ী

### ✅ সরাসরি ব্যবহারের উপযোগী method

**VERY HIGH value** (১টি method):

- `check_order()` - nested `mql_trade_check_result` থেকে OrderCheckResult তৈরি করে

**HIGH Value** (7 methods):

- `get_account_summary()` - ৫টি RPC call একত্র করে ও datetime রূপান্তর করে
- `get_symbol_params_many()` - ১৭টি field একত্র করে এবং protobuf list unpack করে
- `get_symbol_tick()` - Unix timestamp-কে datetime-এ রূপান্তর করে এবং ৮টি field unpack করে
- `get_symbol_session_quote()` - দুটি protobuf Timestamp-কে datetime-এ রূপান্তর করে
- `get_symbol_session_trade()` - দুটি protobuf Timestamp-কে datetime-এ রূপান্তর করে
- `place_order()` - protobuf-এর ১০টি field থেকে OrderResult dataclass তৈরি করে
- `modify_order()` - protobuf-এর ১০টি field থেকে OrderResult dataclass তৈরি করে
- `get_market_depth()` - protobuf repeated field-কে List[BookInfo] dataclass-এ রূপান্তর করে
- `stream_ticks()` - protobuf Timestamp-কে datetime-এ রূপান্তর করে এবং SymbolTick dataclass তৈরি করে

**MEDIUM Value** (3 methods):

- `get_symbol_margin_rate()` - protobuf unpack করে dataclass তৈরি করে
- `get_opened_tickets()` - protobuf repeated field-কে Python list-এ রূপান্তর করে
- `subscribe_market_depth()` - protobuf থেকে `data.opened_successfully` বের করে
- `unsubscribe_market_depth()` - protobuf থেকে `data.closed_successfully` বের করে

### ⚪ সামান্য বা কোনো সুবিধা না দেওয়া method

**কম উপযোগী** (৮টি method) - শুধু একটি field বের করে:

- `get_symbols_total()` - Unpacks `data.total`
- `get_symbol_double()` - Unpacks `data.value`
- `get_symbol_integer()` - Unpacks `data.value`
- `get_symbol_string()` - Unpacks `data.value`
- `get_positions_total()` - Unpacks `data.total_positions`
- `close_order()` - Unpacks `data.returned_code`
- `calculate_margin()` - Unpacks `data.margin`
- `calculate_profit()` - Unpacks `data.profit`

**বাড়তি সুবিধা নেই** (১৮টি method) - সরাসরি call পাঠায়:

- `get_account_double()` - Just calls `account.account_info_double()`
- `get_account_integer()` - Just calls `account.account_info_integer()`
- `get_account_string()` - Just calls `account.account_info_string()`
- `symbol_exist()` - Just calls `account.symbol_exist()`
- `get_symbol_name()` - Just calls `account.symbol_name()`
- `symbol_select()` - Just calls `account.symbol_select()`
- `is_symbol_synchronized()` - Just calls `account.symbol_is_synchronized()`
- `get_opened_orders()` - Just calls `account.opened_orders()`
- `get_order_history()` - Just calls `account.order_history()`
- `get_positions_history()` - Just calls `account.positions_history()`
- `stream_trade_updates()` - Just `yield data`
- `stream_position_profits()` - Just `yield data`
- `stream_opened_tickets()` - Just `yield data`
- `stream_transactions()` - Just `yield data`

---

## কখন MT5Service, কখন MT5Account ব্যবহার করবেন

### এই ক্ষেত্রে MT5Service ব্যবহার করুন:

- ✅ method উল্লেখযোগ্য সুবিধা দেয় (উপরের তালিকায় বেশি/খুব বেশি উপযোগী)
- ✅ protobuf-এর চেয়ে সহজ API দরকার (datetime conversion, dataclass)
- ✅ MT5Sugar-এর সঙ্গে কাজ করছেন (architecture-এর প্রয়োজন)

### এই ক্ষেত্রে সরাসরি MT5Account ব্যবহার করুন:

- method বাড়তি সুবিধা দেয় না বা কম দেয় (সরাসরি call পাঠায় বা সাধারণ unpacking করে)
- protobuf structure-এর ওপর সম্পূর্ণ নিয়ন্ত্রণ দরকার
- performance খুব গুরুত্বপূর্ণ (অতিরিক্ত layer এড়াতে)
- method MT5Service-এ নেই

**MT5Service থেকে MT5Account access করা:**

```python
account = service.get_account()
# এখন low-level method সরাসরি call করুন
```

---

## ব্যবহারের ধরন

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ১. MT5Account তৈরি করুন (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # terminal instance-এর ঐচ্ছিক UUID
    )

    # ২. MT5 server-এ সংযোগ করুন
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster name
        base_chart_symbol="EURUSD",  # symbol for chart initialization
        timeout_seconds=120
    )

    # ৩. MT5Service-এ wrap করুন (মধ্য-স্তরের)
    service = MT5Service(account)

    # ৪. বেশি উপযোগী method ব্যবহার করুন
    summary = await service.get_account_summary()
    print(f"Balance: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # ৫. বাড়তি সুবিধাহীন method-এর জন্য সরাসরি Account call করার কথা বিবেচনা করুন
    # এর বদলে: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # সরাসরি call: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # ৬. কাজ শেষে connection বন্ধ করুন
    await account.disconnect()

asyncio.run(main())
```

---

## method-এর সম্পূর্ণ সূচি

### 1. Account Information (৪টি method)

**Overview:** [Account_Information.md](./1.%20Account_Information.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HIGH | ৫টি RPC call একত্র করে ও datetime রূপান্তর করে |
| `get_account_double()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.account_info_string()` |

---

### 2. Symbol Information (১৩টি method)

**Overview:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VERY HIGH | ১৭টি field একত্র করে এবং protobuf list unpack করে |
| `get_symbol_tick()` | ✅ HIGH | Unix timestamp-কে datetime-এ রূপান্তর করে এবং ৮টি field unpack করে |
| `get_symbol_session_quote()` | ✅ HIGH | দুটি protobuf Timestamp-কে datetime-এ রূপান্তর করে |
| `get_symbol_session_trade()` | ✅ HIGH | দুটি protobuf Timestamp-কে datetime-এ রূপান্তর করে |
| `get_symbol_margin_rate()` | ⚪ MEDIUM | protobuf unpack করে dataclass তৈরি করে |
| `get_symbols_total()` | ⚪ LOW | protobuf থেকে `data.total` বের করে |
| `get_symbol_double()` | ⚪ LOW | protobuf থেকে `data.value` বের করে |
| `get_symbol_integer()` | ⚪ LOW | protobuf থেকে `data.value` বের করে |
| `get_symbol_string()` | ⚪ LOW | protobuf থেকে `data.value` বের করে |
| `symbol_exist()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (৫টি method)

**Overview:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDIUM | protobuf repeated field-কে Python list-এ রূপান্তর করে |
| `get_positions_total()` | ⚪ LOW | protobuf থেকে `data.total_positions` বের করে |
| `get_opened_orders()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NONE | সরাসরি পাঠায়: `return await account.positions_history()` |

---

### 4. Market Depth (৩টি method)

**Overview:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HIGH | protobuf repeated field-কে List[BookInfo] dataclass-এ রূপান্তর করে |
| `subscribe_market_depth()` | ⚪ MEDIUM | protobuf থেকে `data.opened_successfully` বের করে |
| `unsubscribe_market_depth()` | ⚪ MEDIUM | protobuf থেকে `data.closed_successfully` বের করে |

---

### 5. Trading Operations (৬টি method)

**Overview:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `check_order()` | ✅ VERY HIGH | nested `mql_trade_check_result` থেকে OrderCheckResult তৈরি করে (৮টি field) |
| `place_order()` | ✅ HIGH | protobuf-এর ১০টি field থেকে OrderResult dataclass তৈরি করে |
| `modify_order()` | ✅ HIGH | protobuf-এর ১০টি field থেকে OrderResult dataclass তৈরি করে |
| `close_order()` | ⚪ LOW | protobuf থেকে `data.returned_code` বের করে → int |
| `calculate_margin()` | ⚪ LOW | protobuf থেকে `data.margin` বের করে → float |
| `calculate_profit()` | ⚪ LOW | protobuf থেকে `data.profit` বের করে → float |

---

### 6. Streaming Methods (৫টি async generator)

**Overview:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | উপযোগিতা | কী করে |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HIGH | protobuf Timestamp-কে datetime-এ রূপান্তর করে এবং SymbolTick dataclass তৈরি করে (৮টি field) |
| `stream_trade_updates()` | ⚪ NONE | সরাসরি পাঠায়: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NONE | সরাসরি পাঠায়: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NONE | সরাসরি পাঠায়: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NONE | সরাসরি পাঠায়: `async for data in account.on_trade_transaction(): yield data` |

---

## উত্তম অনুশীলন

### 1. বেশি উপযোগী method ব্যবহার করুন

```python
# ভালো - প্রকৃত সুবিধা দেয় এমন method ব্যবহার করুন
summary = await service.get_account_summary()  # Aggregates 5 RPC calls
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregates 17 fields
result = await service.check_order(request)  # Extracts deeply nested protobuf

# বিবেচনা করুন - বাড়তি সুবিধাহীন method-এর জন্য সরাসরি Account call করুন
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# এর বদলে: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. trading operation যাচাই করুন

```python
# place_order() করার আগে সব সময় check_order() ব্যবহার করুন - এটি খুব বেশি উপকারী!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"সফল! Order: {result.order}")
```

### 3. error সামলান

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. stream বন্ধ করতে cancellation event ব্যবহার করুন

```python
import asyncio

cancel_event = asyncio.Event()

# বেশি উপযোগী stream_ticks() ব্যবহার করুন
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time আগে থেকেই datetime!
    if should_stop:
        cancel_event.set()
```

---


**শুধু API-এর স্তর দেখে নয়, method আসলে কী processing করে তা বুঝে বেছে নিন!**
