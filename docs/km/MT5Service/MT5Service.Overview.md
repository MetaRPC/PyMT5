# MT5Service - ទិដ្ឋភាពទូទៅ API ស្រទាប់កណ្តាល

---

## ⚠️ ការយល់សំខាន់

**MT5Service ជាស្រទាប់កណ្តាលក្នុងស្ថាបត្យកម្ម** — វានៅចន្លោះ MT5Account (gRPC protobuf) និង MT5Sugar (ការសម្រេចជួញដូរ)។

### ស្ថាបត្យកម្មបីស្រទាប់៖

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

### ពិនិត្យតម្លៃពិត

**វិធី MT5Service មិនមានតម្លៃដូចគ្នាទាំងអស់ទេ៖**

- ✅ **តម្លៃខ្ពស់ / ខ្ពស់ណាស់** — ដោះ protobuf ស្មុគស្មាញ ហើយបម្លែងជា dataclass

- ⚪ **តម្លៃមធ្យម / ទាប** — យកវាល protobuf មួយឱ្យសាមញ្ញ

- ⚪ **គ្មានតម្លៃ** — បញ្ជូនតទៅផ្ទាល់ (`return await account.method()` ឬ `yield data`)

**ចំណុចសំខាន់៖** MT5Service មានជាចម្បងសម្រាប់ **តម្រូវការស្ថាបត្យកម្មរបស់ MT5Sugar**។ បើអ្នកប្រើផ្ទាល់ វាស់តម្លៃដំណើរការពិតរបស់វិធីនីមួយៗ។

---

## រុករករហ័ស — ទិដ្ឋភាពផ្នែក

### [1. ព័ត៌មានគណនី](./1.%20Account_Information.md)

**4 វិធី** — balance / equity / margin / leverage គណនី

- ✅ 1 តម្លៃខ្ពស់៖ `get_account_summary()` — ប្រមូល 5 ការហៅ RPC ហើយបម្លែង datetime

- ⚪ 3 គ្មានតម្លៃ៖ wrapper បញ្ជូនត ដើម្បីឱ្យស្ថាបត្យកម្មដូចគ្នា

### [2. ព័ត៌មាន symbol](./2.%20Symbol_Information.md)

**13 វិធី** — លក្ខណៈ symbol, តម្លៃ, លក្ខខណ្ឌជួញដូរ

- ✅ 9 វិធីមានតម្លៃ — MT5Account ត្រឡប់ protobuf Data ដែលត្រូវដោះ (ពីខ្ពស់ណាស់ ដល់ទាប)
- ⚪ 4 វិធីគ្មានតម្លៃ — បញ្ជូនតទៅផ្ទាល់ ដើម្បីឱ្យស្ថាបត្យកម្មដូចគ្នា

### [3. ទីតាំង និង order](./3.%20Positions_Orders.md)

**5 វិធី** — ទីតាំងបើក, order រង់ចាំ, ប្រវត្តិ

- ✅ 1 តម្លៃមធ្យម៖ `get_opened_tickets()` — បម្លែង protobuf repeated → list Python

- ⚪ 1 តម្លៃទាប៖ ដោះឱ្យសាមញ្ញ

- ⚪ 3 គ្មានតម្លៃ៖ បញ្ជូនតទៅផ្ទាល់

### [4. ជម្រៅទីផ្សារ](./4.%20Market_Depth.md)

**3 វិធី** — តម្លៃកម្រិត II, order book (DOM)

- ✅ 1 តម្លៃខ្ពស់៖ `get_market_depth()` — បម្លែង protobuf repeated → List[BookInfo]

- ⚪ 2 តម្លៃមធ្យម៖ ដោះ `bool` ឱ្យសាមញ្ញ

### [5. ប្រតិបត្តិការជួញដូរ](./5.%20Trading_Operations.md)

**6 វិធី** — ដាក់ order, គណនា margin

- ✅ 1 តម្លៃខ្ពស់ណាស់៖ `check_order()` — យករចនាសម្ព័ន្ធ protobuf ដែលជាប់ជ្រៅ

- ✅ 2 តម្លៃខ្ពស់៖ `place_order()`, `modify_order()` — ដាក់ 10 វាលចូល dataclass

- ⚪ 3 តម្លៃទាប៖ យកវាលតែមួយ

### [6. វិធី stream](./6.%20Streaming_Methods.md)

**5 async generator** — tick, ការជួញដូរ, និងចំណេញ ដែលមកភ្លាម

- ✅ 1 តម្លៃខ្ពស់៖ `stream_ticks()` — បម្លែង datetime ហើយបង្កើត dataclass

- ⚪ 4 គ្មានតម្លៃ៖ បញ្ជូនតទៅផ្ទាល់ (`yield data`)

---

## វិធីទាំង 36 — ចែកតាមតម្លៃ

### ✅ វិធីដែលគួរប្រើផ្ទាល់

**តម្លៃខ្ពស់ណាស់** (1 វិធី)៖

- `check_order()` — យក `mql_trade_check_result` ដែលជាប់ជ្រៅ → OrderCheckResult

**តម្លៃខ្ពស់** (7 វិធី)៖

- `get_account_summary()` — ប្រមូល 5 ការហៅ RPC ហើយបម្លែង datetime
- `get_symbol_params_many()` — ប្រមូល 17 វាល ហើយដោះបញ្ជី protobuf
- `get_symbol_tick()` — Unix timestamp → datetime ហើយដោះ 8 វាល
- `get_symbol_session_quote()` — protobuf Timestamp 2 ដង → datetime
- `get_symbol_session_trade()` — protobuf Timestamp 2 ដង → datetime
- `place_order()` — ដាក់ 10 វាល protobuf ចូល dataclass OrderResult
- `modify_order()` — ដាក់ 10 វាល protobuf ចូល dataclass OrderResult
- `get_market_depth()` — បម្លែង protobuf repeated → List[BookInfo]
- `stream_ticks()` — បម្លែង protobuf Timestamp → datetime ហើយបង្កើត dataclass SymbolTick

**តម្លៃមធ្យម** (3 វិធី)៖

- `get_symbol_margin_rate()` — ដោះ protobuf ហើយបង្កើត dataclass
- `get_opened_tickets()` — បម្លែង protobuf repeated → list Python
- `subscribe_market_depth()` — ដោះ `data.opened_successfully` ពី protobuf
- `unsubscribe_market_depth()` — ដោះ `data.closed_successfully` ពី protobuf

### ⚪ វិធីដែលមានតម្លៃតិច ឬគ្មាន

**តម្លៃទាប** (8 វិធី) — យកវាលតែមួយ៖

- `get_symbols_total()` — ដោះ `data.total`
- `get_symbol_double()` — ដោះ `data.value`
- `get_symbol_integer()` — ដោះ `data.value`
- `get_symbol_string()` — ដោះ `data.value`
- `get_positions_total()` — ដោះ `data.total_positions`
- `close_order()` — ដោះ `data.returned_code`
- `calculate_margin()` — ដោះ `data.margin`
- `calculate_profit()` — ដោះ `data.profit`

**គ្មានតម្លៃ** (18 វិធី) — បញ្ជូនតទៅផ្ទាល់៖

- `get_account_double()` — គ្រាន់តែហៅ `account.account_info_double()`
- `get_account_integer()` — គ្រាន់តែហៅ `account.account_info_integer()`
- `get_account_string()` — គ្រាន់តែហៅ `account.account_info_string()`
- `symbol_exist()` — គ្រាន់តែហៅ `account.symbol_exist()`
- `get_symbol_name()` — គ្រាន់តែហៅ `account.symbol_name()`
- `symbol_select()` — គ្រាន់តែហៅ `account.symbol_select()`
- `is_symbol_synchronized()` — គ្រាន់តែហៅ `account.symbol_is_synchronized()`
- `get_opened_orders()` — គ្រាន់តែហៅ `account.opened_orders()`
- `get_order_history()` — គ្រាន់តែហៅ `account.order_history()`
- `get_positions_history()` — គ្រាន់តែហៅ `account.positions_history()`
- `stream_trade_updates()` — គ្រាន់តែ `yield data`
- `stream_position_profits()` — គ្រាន់តែ `yield data`
- `stream_opened_tickets()` — គ្រាន់តែ `yield data`
- `stream_transactions()` — គ្រាន់តែ `yield data`

---

## ពេលណាគួរប្រើ MT5Service ឬ MT5Account

### ប្រើ MT5Service ពេល៖

- ✅ វិធីមានតម្លៃច្បាស់ (ខ្ពស់ / ខ្ពស់ណាស់ ក្នុងបញ្ជីខាងលើ)
- ✅ អ្នកចង់បាន API ស្អាតជាង protobuf (បម្លែង datetime, dataclass)
- ✅ ធ្វើការជាមួយ MT5Sugar (តម្រូវការស្ថាបត្យកម្ម)

### ប្រើ MT5Account ផ្ទាល់ពេល៖

- វិធីគ្មានតម្លៃ ឬតម្លៃទាប (បញ្ជូនត ឬដោះឱ្យសាមញ្ញ)
- ត្រូវការគ្រប់រចនាសម្ព័ន្ធ protobuf ពេញ
- ល្បឿនសំខាន់ (ចៀសស្រទាប់បន្ថែម)
- វិធីមិនមានក្នុង MT5Service

**យក MT5Account ពី MT5Service៖**

```python
account = service.get_account()
# Now call low-level methods directly
```

---

## គំរូប្រើ

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Create MT5Account (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # optional UUID for terminal instance
    )

    # 2. Connect to MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster name
        base_chart_symbol="EURUSD",  # symbol for chart initialization
        timeout_seconds=120
    )

    # 3. Wrap in MT5Service (mid-level)
    service = MT5Service(account)

    # 4. Use HIGH-value methods
    summary = await service.get_account_summary()
    print(f"Balance: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. For NONE-value methods, consider calling Account directly
    # Instead of: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direct call: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Close connection when done
    await account.disconnect()

asyncio.run(main())
```

---

## លិបិក្រមវិធីពេញ

### 1. ព័ត៌មានគណនី (4 វិធី)

**ទិដ្ឋភាពទូទៅ៖** [Account_Information.md](./1.%20Account_Information.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `get_account_summary()` | ✅ ខ្ពស់ | ប្រមូល 5 ការហៅ RPC ហើយបម្លែង datetime |
| `get_account_double()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.account_info_string()` |

---

### 2. ព័ត៌មាន symbol (13 វិធី)

**ទិដ្ឋភាពទូទៅ៖** [Symbol_Information.md](./2.%20Symbol_Information.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ខ្ពស់ណាស់ | ប្រមូល 17 វាល ហើយដោះបញ្ជី protobuf |
| `get_symbol_tick()` | ✅ ខ្ពស់ | Unix timestamp → datetime ហើយដោះ 8 វាល |
| `get_symbol_session_quote()` | ✅ ខ្ពស់ | protobuf Timestamp 2 ដង → datetime |
| `get_symbol_session_trade()` | ✅ ខ្ពស់ | protobuf Timestamp 2 ដង → datetime |
| `get_symbol_margin_rate()` | ⚪ មធ្យម | ដោះ protobuf ហើយបង្កើត dataclass |
| `get_symbols_total()` | ⚪ ទាប | ដោះ `data.total` ពី protobuf |
| `get_symbol_double()` | ⚪ ទាប | ដោះ `data.value` ពី protobuf |
| `get_symbol_integer()` | ⚪ ទាប | ដោះ `data.value` ពី protobuf |
| `get_symbol_string()` | ⚪ ទាប | ដោះ `data.value` ពី protobuf |
| `symbol_exist()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.symbol_name()` |
| `symbol_select()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.symbol_is_synchronized()` |

---

### 3. ទីតាំង និង order (5 វិធី)

**ទិដ្ឋភាពទូទៅ៖** [Positions_Orders.md](./3.%20Positions_Orders.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ មធ្យម | បម្លែង protobuf repeated → list Python |
| `get_positions_total()` | ⚪ ទាប | ដោះ `data.total_positions` ពី protobuf |
| `get_opened_orders()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.opened_orders()` |
| `get_order_history()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.order_history()` |
| `get_positions_history()` | ⚪ គ្មាន | បញ្ជូនត៖ `return await account.positions_history()` |

---

### 4. ជម្រៅទីផ្សារ (3 វិធី)

**ទិដ្ឋភាពទូទៅ៖** [Market_Depth.md](./4.%20Market_Depth.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `get_market_depth()` | ✅ ខ្ពស់ | បម្លែង protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ មធ្យម | ដោះ `data.opened_successfully` ពី protobuf |
| `unsubscribe_market_depth()` | ⚪ មធ្យម | ដោះ `data.closed_successfully` ពី protobuf |

---

### 5. ប្រតិបត្តិការជួញដូរ (6 វិធី)

**ទិដ្ឋភាពទូទៅ៖** [Trading_Operations.md](./5.%20Trading_Operations.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `check_order()` | ✅ ខ្ពស់ណាស់ | យក `mql_trade_check_result` ដែលជាប់ជ្រៅ → OrderCheckResult (8 វាល) |
| `place_order()` | ✅ ខ្ពស់ | ដាក់ 10 វាល protobuf ចូល dataclass OrderResult |
| `modify_order()` | ✅ ខ្ពស់ | ដាក់ 10 វាល protobuf ចូល dataclass OrderResult |
| `close_order()` | ⚪ ទាប | ដោះ `data.returned_code` ពី protobuf → int |
| `calculate_margin()` | ⚪ ទាប | ដោះ `data.margin` ពី protobuf → float |
| `calculate_profit()` | ⚪ ទាប | ដោះ `data.profit` ពី protobuf → float |

---

### 6. វិធី stream (5 async generator)

**ទិដ្ឋភាពទូទៅ៖** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| វិធី | តម្លៃ | វាធ្វើអ្វី |
|--------|-------|--------------|
| `stream_ticks()` | ✅ ខ្ពស់ | បម្លែង protobuf Timestamp → datetime ហើយបង្កើត dataclass SymbolTick (8 វាល) |
| `stream_trade_updates()` | ⚪ គ្មាន | បញ្ជូនត៖ `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ គ្មាន | បញ្ជូនត៖ `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ គ្មាន | បញ្ជូនត៖ `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ គ្មាន | បញ្ជូនត៖ `async for data in account.on_trade_transaction(): yield data` |

---

## វិធីល្អ

### 1. ប្រើវិធីតម្លៃខ្ពស់

```python
# GOOD - use methods that add real value
summary = await service.get_account_summary()  # Aggregates 5 RPC calls
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregates 17 fields
result = await service.check_order(request)  # Extracts deeply nested protobuf

# CONSIDER - for NONE-value methods, call Account directly
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Instead of: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. ផ្ទៀងប្រតិបត្តិការជួញដូរ

```python
# ALWAYS use check_order() before place_order() - it has VERY HIGH value!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Success! Order: {result.order}")
```

### 3. ចាប់កំហុស

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. ប្រើព្រឹត្តិការណ៍បញ្ឈប់សម្រាប់ stream

```python
import asyncio

cancel_event = asyncio.Event()

# Use HIGH-value stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time is already datetime!
    if should_stop:
        cancel_event.set()
```

---


**ជ្រើសតាមតម្លៃដំណើរការពិត។ កម្រិត API មួយមុខមិនគ្រប់ទេ។**
