# MT5Service — درمیانی سطح API کا جائزہ

---

## ⚠️ بنیادی سمجھ

**MT5Service ایک معماری middleware ہے** — یہ MT5Account (gRPC protobuf) اور MT5Sugar (business logic) کے درمیان بیٹھتا ہے۔

### تین پرتوں والی معماری:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ کاروباری منطق، تیار patterns، ایک سطر میں operations     │
└────────────────────┬─────────────────────────────────────┘
                     │  Service methods استعمال کرتا ہے
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← آپ یہاں ہیں                    │
│ protobuf کو dataclasses میں unpack کرتا ہے                │
│ (کچھ methods قدر بڑھاتے ہیں، کچھ pass-through ہیں)         │
└────────────────────┬─────────────────────────────────────┘
                     │  Account methods بلاتا ہے
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ براہِ راست gRPC calls، protobuf Data objects لوٹاتا ہے     │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### اصل قدر کی جانچ

**MT5Service کے تمام methods یکساں قدر نہیں بڑھاتے:**

- ✅ **HIGH/VERY HIGH قدر** — پیچیدہ protobuf unpacking + dataclass تبدیلی

- ⚪ **MEDIUM/LOW قدر** — protobuf فیلڈ کی سادہ نکال

- ⚪ **کوئی قدر نہیں** — براہِ راست pass-through (`return await account.method()` یا `yield data`)

**اہم نکتہ:** MT5Service بنیادی طور پر **MT5Sugar کی معماری ضروریات** کے لیے ہے۔ براہِ راست استعمال میں ہر method کی اصل processing قدر کا اندازہ لگائیں۔

---

## تیز نیویگیشن — حصوں کا جائزہ

### [1. Account Information](./1.%20Account_Information.md)

**4 methods** — balance/equity/margin/leverage

- ✅ 1 HIGH قدر: `get_account_summary()` — 5 RPC calls یکجا + datetime تبدیلی

- ⚪ 3 NONE قدر: معماری یکسانیت کے لیے سادہ pass-through wrappers

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 methods** — symbol properties، quotes، trading conditions

- ✅ 9 methods میں قدر ہے — MT5Account protobuf Data لوٹاتا ہے جسے unpack چاہیے (VERY HIGH سے LOW)
- ⚪ 4 methods NONE قدر — معماری یکسانیت کے لیے براہِ راست pass-through

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 methods** — open positions، pending orders، history

- ✅ 1 MEDIUM قدر: `get_opened_tickets()` — protobuf repeated → Python lists

- ⚪ 1 LOW قدر: سادہ unpacking

- ⚪ 3 NONE قدر: براہِ راست pass-through

### [4. Market Depth](./4.%20Market_Depth.md)

**3 methods** — Level II quotes، order book (DOM)

- ✅ 1 HIGH قدر: `get_market_depth()` — protobuf repeated → List[BookInfo]

- ⚪ 2 MEDIUM قدر: سادہ bool unpacking

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 methods** — order execution، margin calculations

- ✅ 1 VERY HIGH قدر: `check_order()` — گہرے nested protobuf structure نکالتا ہے

- ✅ 2 HIGH قدر: `place_order()`، `modify_order()` — 10 fields → dataclass

- ⚪ 3 LOW قدر: سادہ single-field extraction

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 async generators** — real-time ticks، trades، profits

- ✅ 1 HIGH قدر: `stream_ticks()` — datetime تبدیلی + dataclass بنانا

- ⚪ 4 NONE قدر: براہِ راست pass-through (`yield data`)

---

## تمام 36 methods — قدر کے لحاظ سے گروپ

### ✅ براہِ راست استعمال کے قابل methods

**VERY HIGH قدر** (1 method):

- `check_order()` — گہرے nested `mql_trade_check_result` → OrderCheckResult نکالتا ہے

**HIGH قدر** (7 methods):

- `get_account_summary()` — 5 RPC calls یکجا + datetime تبدیلی
- `get_symbol_params_many()` — 17 fields یکجا + protobuf list unpack
- `get_symbol_tick()` — Unix timestamp → datetime + 8 fields unpack
- `get_symbol_session_quote()` — 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` — 2x protobuf Timestamp → datetime
- `place_order()` — 10 protobuf fields → OrderResult dataclass
- `modify_order()` — 10 protobuf fields → OrderResult dataclass
- `get_market_depth()` — protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` — protobuf Timestamp → datetime + SymbolTick dataclass

**MEDIUM قدر** (3 methods):

- `get_symbol_margin_rate()` — protobuf unpack + dataclass
- `get_opened_tickets()` — protobuf repeated → Python lists
- `subscribe_market_depth()` — protobuf سے `data.opened_successfully` unpack
- `unsubscribe_market_depth()` — protobuf سے `data.closed_successfully` unpack

### ⚪ کم/کوئی قدر نہ رکھنے والے methods

**LOW قدر** (8 methods) — سادہ single-field extraction:

- `get_symbols_total()` — `data.total` unpack
- `get_symbol_double()` — `data.value` unpack
- `get_symbol_integer()` — `data.value` unpack
- `get_symbol_string()` — `data.value` unpack
- `get_positions_total()` — `data.total_positions` unpack
- `close_order()` — `data.returned_code` unpack
- `calculate_margin()` — `data.margin` unpack
- `calculate_profit()` — `data.profit` unpack

**NONE قدر** (18 methods) — براہِ راست pass-through:

- `get_account_double()` — صرف `account.account_info_double()` بلاتا ہے
- `get_account_integer()` — صرف `account.account_info_integer()` بلاتا ہے
- `get_account_string()` — صرف `account.account_info_string()` بلاتا ہے
- `symbol_exist()` — صرف `account.symbol_exist()` بلاتا ہے
- `get_symbol_name()` — صرف `account.symbol_name()` بلاتا ہے
- `symbol_select()` — صرف `account.symbol_select()` بلاتا ہے
- `is_symbol_synchronized()` — صرف `account.symbol_is_synchronized()` بلاتا ہے
- `get_opened_orders()` — صرف `account.opened_orders()` بلاتا ہے
- `get_order_history()` — صرف `account.order_history()` بلاتا ہے
- `get_positions_history()` — صرف `account.positions_history()` بلاتا ہے
- `stream_trade_updates()` — صرف `yield data`
- `stream_position_profits()` — صرف `yield data`
- `stream_opened_tickets()` — صرف `yield data`
- `stream_transactions()` — صرف `yield data`

---

## MT5Service کب اور MT5Account کب

### MT5Service استعمال کریں جب:

- ✅ method نمایاں قدر بڑھائے (اوپر دی گئی فہرست میں HIGH/VERY HIGH)
- ✅ protobuf سے صاف API چاہیے (datetime تبدیلی، dataclasses)
- ✅ MT5Sugar کے ساتھ کام کر رہے ہیں (معماری ضرورت)

### MT5Account براہِ راست استعمال کریں جب:

- method کی NONE/LOW قدر ہو (pass-through یا سادہ unpacking)
- protobuf structures پر مکمل کنٹرول درکار ہو
- performance اہم ہو (اضافی پرت سے بچیں)
- method MT5Service میں موجود نہ ہو

**MT5Service سے MT5Account تک رسائی:**

```python
account = service.get_account()
# اب low-level methods براہِ راست بلائیں
```

---

## استعمال کا نمونہ

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account بنائیں (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # terminal instance کے لیے اختیاری UUID
    )

    # 2. MT5 server سے جڑیں
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster name
        base_chart_symbol="EURUSD",  # chart initialization کے لیے symbol
        timeout_seconds=120
    )

    # 3. MT5Service میں wrap کریں (mid-level)
    service = MT5Service(account)

    # 4. HIGH-value methods استعمال کریں
    summary = await service.get_account_summary()
    print(f"Balance: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. NONE-value methods کے لیے Account براہِ راست بلانے پر غور کریں
    # اس کے بجائے: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # براہِ راست: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. کام ختم ہونے پر connection بند کریں
    await account.disconnect()

asyncio.run(main())
```

---

## مکمل method انڈیکس

### 1. اکاؤنٹ کی معلومات (4 methods)

**جائزہ:** [Account_Information.md](./1.%20Account_Information.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HIGH | 5 RPC calls یکجا + datetime تبدیلی |
| `get_account_double()` | ⚪ NONE | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NONE | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NONE | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 methods)

**جائزہ:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VERY HIGH | 17 fields یکجا + protobuf list unpack |
| `get_symbol_tick()` | ✅ HIGH | Unix timestamp → datetime + 8 fields unpack |
| `get_symbol_session_quote()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MEDIUM | protobuf unpack + dataclass |
| `get_symbols_total()` | ⚪ LOW | protobuf سے `data.total` unpack |
| `get_symbol_double()` | ⚪ LOW | protobuf سے `data.value` unpack |
| `get_symbol_integer()` | ⚪ LOW | protobuf سے `data.value` unpack |
| `get_symbol_string()` | ⚪ LOW | protobuf سے `data.value` unpack |
| `symbol_exist()` | ⚪ NONE | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NONE | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NONE | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NONE | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 methods)

**جائزہ:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDIUM | protobuf repeated → Python lists |
| `get_positions_total()` | ⚪ LOW | protobuf سے `data.total_positions` unpack |
| `get_opened_orders()` | ⚪ NONE | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NONE | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NONE | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 methods)

**جائزہ:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HIGH | protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ MEDIUM | protobuf سے `data.opened_successfully` unpack |
| `unsubscribe_market_depth()` | ⚪ MEDIUM | protobuf سے `data.closed_successfully` unpack |

---

### 5. Trading Operations (6 methods)

**جائزہ:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `check_order()` | ✅ VERY HIGH | گہرے nested `mql_trade_check_result` → OrderCheckResult (8 fields) |
| `place_order()` | ✅ HIGH | 10 protobuf fields → OrderResult dataclass |
| `modify_order()` | ✅ HIGH | 10 protobuf fields → OrderResult dataclass |
| `close_order()` | ⚪ LOW | protobuf سے `data.returned_code` → int |
| `calculate_margin()` | ⚪ LOW | protobuf سے `data.margin` → float |
| `calculate_profit()` | ⚪ LOW | protobuf سے `data.profit` → float |

---

### 6. Streaming Methods (5 async generators)

**جائزہ:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | قدر | کیا کرتا ہے |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HIGH | protobuf Timestamp → datetime + SymbolTick dataclass (8 fields) |
| `stream_trade_updates()` | ⚪ NONE | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NONE | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NONE | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NONE | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## بہترین طریقے

### 1. HIGH-value methods استعمال کریں

```python
# اچھا — وہ methods جن میں اصل قدر ہے
summary = await service.get_account_summary()  # 5 RPC calls یکجا
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 fields یکجا
result = await service.check_order(request)  # گہرے nested protobuf نکالتا ہے

# غور کریں — NONE-value methods کے لیے Account براہِ راست بلائیں
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# اس کے بجائے: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Trading operations کی validation

```python
# place_order() سے پہلے ہمیشہ check_order() — VERY HIGH قدر!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"کامیابی! Order: {result.order}")
```

### 3. غلطیوں کو سنبھالیں

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Streams کے لیے cancellation events

```python
import asyncio

cancel_event = asyncio.Event()

# HIGH-value stream_ticks() استعمال کریں
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time پہلے سے datetime ہے!
    if should_stop:
        cancel_event.set()
```

---


**صرف API level نہیں — اصل processing قدر کے مطابق سمجھداری سے انتخاب کریں!**