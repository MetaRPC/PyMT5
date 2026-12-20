# MT5Service - Mid-Level API का परिचय

---

## ⚠️ ज़रूरी बात

**MT5Service एक architectural middleware है** — यह MT5Account (gRPC protobuf) और MT5Sugar (business logic) के बीच काम करता है।

### तीन-स्तरीय architecture:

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

### Methods की वास्तविक उपयोगिता

MT5Service के सभी methods एक जैसी उपयोगिता नहीं देते:

- ✅ **अधिक/बहुत अधिक उपयोगिता** — जटिल protobuf unpacking और dataclass conversion

- ⚪ **मध्यम/कम उपयोगिता** — protobuf field से साधारण रूप से value निकालना

- ⚪ **कोई अतिरिक्त उपयोगिता नहीं** — सीधा pass-through (`return await account.method()` या `yield data`)

**मुख्य बात:** MT5Service मुख्य रूप से **MT5Sugar की architecture संबंधी ज़रूरतों** के लिए है। सीधे इस्तेमाल करते समय देखें कि हर method वास्तव में कितना processing करता है।

---

## अनुभागों पर जल्दी जाएँ

### [1. अकाउंट की जानकारी](./1.%20Account_Information.md)

**4 methods** — account का balance, equity, margin और leverage

- ✅ 1 अधिक उपयोगिता वाला method: `get_account_summary()` — 5 RPC calls के नतीजे जोड़ता है और datetime conversion करता है

- ⚪ 3 methods में कोई अतिरिक्त उपयोगिता नहीं: architecture की एकरूपता के लिए साधारण pass-through wrappers

### [2. Symbol की जानकारी](./2.%20Symbol_Information.md)

**13 methods** — symbol properties, quotes और trading conditions

- ✅ 9 methods उपयोगी हैं — MT5Account protobuf Data लौटाता है जिसे unpack करना पड़ता है (बहुत अधिक से कम उपयोगिता तक)
- ⚪ 4 methods कोई अतिरिक्त उपयोगिता नहीं देते — architecture की एकरूपता के लिए सीधे pass-through

### [3. Positions और orders](./3.%20Positions_Orders.md)

**5 methods** — खुली positions, pending orders और history

- ✅ 1 मध्यम उपयोगिता वाला method: `get_opened_tickets()` protobuf repeated fields को Python lists में बदलता है

- ⚪ 1 कम उपयोगिता वाला method: साधारण unpacking

- ⚪ 3 methods कोई अतिरिक्त उपयोगिता नहीं देते: सीधा pass-through

### [4. मार्केट डेप्थ](./4.%20Market_Depth.md)

**3 methods** — Level II quotes और order book (DOM)

- ✅ 1 अधिक उपयोगिता वाला method: `get_market_depth()` protobuf repeated fields को List[BookInfo] में बदलता है

- ⚪ 2 मध्यम उपयोगिता वाले methods: bool की साधारण unpacking

### [5. ट्रेडिंग ऑपरेशन](./5.%20Trading_Operations.md)

**6 methods** — order execution और margin calculations

- ✅ 1 बहुत अधिक उपयोगिता वाला method: `check_order()` nested protobuf structure से values निकालता है

- ✅ 2 अधिक उपयोगिता वाले methods: `place_order()`, `modify_order()` 10 fields को समेटकर dataclass बनाते हैं

- ⚪ 3 कम उपयोगिता वाले methods: एक field से साधारण value निकालना

### [6. स्ट्रीमिंग मेथड](./6.%20Streaming_Methods.md)

**5 async generators** — real-time ticks, trades और profits

- ✅ 1 अधिक उपयोगिता वाला method: `stream_ticks()` datetime conversion और dataclass निर्माण करता है

- ⚪ 4 methods कोई अतिरिक्त उपयोगिता नहीं देते: सीधा pass-through (`yield data`)

---

## सभी 36 methods — उपयोगिता के अनुसार

### ✅ सीधे इस्तेमाल करने योग्य methods

**बहुत अधिक उपयोगिता** (1 method):

- `check_order()` — nested `mql_trade_check_result` से data निकालकर OrderCheckResult बनाता है

**अधिक उपयोगिता** (7 methods):

- `get_account_summary()` — 5 RPC calls के नतीजे जोड़ता और datetime conversion करता है
- `get_symbol_params_many()` — 17 fields को एक साथ लाता और protobuf list unpack करता है
- `get_symbol_tick()` — Unix timestamp को datetime में बदलता और 8 fields unpack करता है
- `get_symbol_session_quote()` — दो protobuf Timestamps को datetime में बदलता है
- `get_symbol_session_trade()` — दो protobuf Timestamps को datetime में बदलता है
- `place_order()` — 10 protobuf fields को समेटकर OrderResult dataclass बनाता है
- `modify_order()` — 10 protobuf fields को समेटकर OrderResult dataclass बनाता है
- `get_market_depth()` — protobuf repeated field को List[BookInfo] dataclass में बदलता है
- `stream_ticks()` — protobuf Timestamp को datetime में बदलता और SymbolTick dataclass बनाता है

**मध्यम उपयोगिता** (3 methods):

- `get_symbol_margin_rate()` — protobuf unpack करके dataclass बनाता है
- `get_opened_tickets()` — protobuf repeated fields को Python lists में बदलता है
- `subscribe_market_depth()` — protobuf से `data.opened_successfully` unpack करता है
- `unsubscribe_market_depth()` — protobuf से `data.closed_successfully` unpack करता है

### ⚪ कम या बिना अतिरिक्त उपयोगिता वाले methods

**कम उपयोगिता** (8 methods) — एक field से साधारण value निकालना:

- `get_symbols_total()` — `data.total` unpack करता है
- `get_symbol_double()` — `data.value` unpack करता है
- `get_symbol_integer()` — `data.value` unpack करता है
- `get_symbol_string()` — `data.value` unpack करता है
- `get_positions_total()` — `data.total_positions` unpack करता है
- `close_order()` — `data.returned_code` unpack करता है
- `calculate_margin()` — `data.margin` unpack करता है
- `calculate_profit()` — `data.profit` unpack करता है

**कोई अतिरिक्त उपयोगिता नहीं** (18 methods) — सीधा pass-through:

- `get_account_double()` — सीधे `account.account_info_double()` call करता है
- `get_account_integer()` — सीधे `account.account_info_integer()` call करता है
- `get_account_string()` — सीधे `account.account_info_string()` call करता है
- `symbol_exist()` — सीधे `account.symbol_exist()` call करता है
- `get_symbol_name()` — सीधे `account.symbol_name()` call करता है
- `symbol_select()` — सीधे `account.symbol_select()` call करता है
- `is_symbol_synchronized()` — सीधे `account.symbol_is_synchronized()` call करता है
- `get_opened_orders()` — सीधे `account.opened_orders()` call करता है
- `get_order_history()` — सीधे `account.order_history()` call करता है
- `get_positions_history()` — सीधे `account.positions_history()` call करता है
- `stream_trade_updates()` — केवल `yield data` करता है
- `stream_position_profits()` — केवल `yield data` करता है
- `stream_opened_tickets()` — केवल `yield data` करता है
- `stream_transactions()` — केवल `yield data` करता है

---

## MT5Service और MT5Account का उपयोग कब करें

### इन स्थितियों में MT5Service इस्तेमाल करें:

- ✅ method ऊपर दी गई सूची के अनुसार अच्छी/बहुत अच्छी उपयोगिता देता हो
- ✅ protobuf से सरल API चाहिए (datetime conversion, dataclasses)
- ✅ MT5Sugar के साथ काम कर रहे हों (architecture की ज़रूरत)

### इन स्थितियों में सीधे MT5Account इस्तेमाल करें:

- method की उपयोगिता नहीं या कम हो (सीधा pass-through या साधारण unpacking)
- protobuf structures पर पूरा नियंत्रण चाहिए
- performance अहम हो (अतिरिक्त layer से बचने के लिए)
- method MT5Service में उपलब्ध न हो

**MT5Service से MT5Account तक पहुँचें:**

```python
account = service.get_account()
# अब low-level methods सीधे call करें
```

---

## इस्तेमाल का तरीका

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account बनाएँ (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # optional UUID for terminal instance
    )

    # 2. MT5 server से connect करें
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker server/cluster name
        base_chart_symbol="EURUSD",  # symbol for chart initialization
        timeout_seconds=120
    )

    # 3. MT5Service में wrap करें (mid-level)
    service = MT5Service(account)

    # 4. अधिक उपयोगिता वाले methods इस्तेमाल करें
    summary = await service.get_account_summary()
    print(f"बैलेंस: ${summary.balance:.2f}, इक्विटी: ${summary.equity:.2f}")

    # 5. जिन methods की अतिरिक्त उपयोगिता नहीं, उनके लिए Account को सीधे call करें
    # इसके बजाय: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # सीधा call: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. काम पूरा होने पर connection बंद करें
    await account.disconnect()

asyncio.run(main())
```

---

## सभी methods की सूची

### 1. Account की जानकारी (4 methods)

**परिचय:** [Account_Information.md](./1.%20Account_Information.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HIGH | 5 RPC calls के नतीजे जोड़ता और datetime conversion करता है |
| `get_account_double()` | ⚪ NONE | सीधा pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NONE | सीधा pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NONE | सीधा pass-through: `return await account.account_info_string()` |

---

### 2. Symbol की जानकारी (13 methods)

**परिचय:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VERY HIGH | 17 fields जोड़ता और protobuf list unpack करता है |
| `get_symbol_tick()` | ✅ HIGH | Unix timestamp को datetime में बदलकर 8 fields unpack करता है |
| `get_symbol_session_quote()` | ✅ HIGH | दो protobuf Timestamp को datetime में बदलता है |
| `get_symbol_session_trade()` | ✅ HIGH | दो protobuf Timestamp को datetime में बदलता है |
| `get_symbol_margin_rate()` | ⚪ MEDIUM | protobuf unpack करके dataclass बनाता है |
| `get_symbols_total()` | ⚪ LOW | protobuf से `data.total` unpack करता है |
| `get_symbol_double()` | ⚪ LOW | protobuf से `data.value` unpack करता है |
| `get_symbol_integer()` | ⚪ LOW | protobuf से `data.value` unpack करता है |
| `get_symbol_string()` | ⚪ LOW | protobuf से `data.value` unpack करता है |
| `symbol_exist()` | ⚪ NONE | सीधा pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NONE | सीधा pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NONE | सीधा pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NONE | सीधा pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions और orders (5 methods)

**परिचय:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDIUM | protobuf repeated fields को Python lists में बदलता है |
| `get_positions_total()` | ⚪ LOW | protobuf से `data.total_positions` निकालता है |
| `get_opened_orders()` | ⚪ NONE | सीधा pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NONE | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NONE | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 methods)

**परिचय:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HIGH | protobuf repeated field को List[BookInfo] में बदलता है dataclass |
| `subscribe_market_depth()` | ⚪ MEDIUM | protobuf से `data.opened_successfully` unpack करता है |
| `unsubscribe_market_depth()` | ⚪ MEDIUM | protobuf से `data.closed_successfully` unpack करता है |

---

### 5. Trading operations (6 methods)

**परिचय:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `check_order()` | ✅ VERY HIGH | Extracts deeply nested `mql_trade_check_result` → OrderजाँचेंResult (8 fields) |
| `place_order()` | ✅ HIGH | Flattens 10 protobuf fields → OrderResult dataclass |
| `modify_order()` | ✅ HIGH | Flattens 10 protobuf fields → OrderResult dataclass |
| `close_order()` | ⚪ LOW | protobuf से `data.returned_code` unpack करके int देता है |
| `calculate_margin()` | ⚪ LOW | protobuf से `data.margin` unpack करके float देता है |
| `calculate_profit()` | ⚪ LOW | protobuf से `data.profit` unpack करके float देता है |

---

### 6. Streaming methods (5 async generators)

**परिचय:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | महत्त्व | काम |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HIGH | protobuf Timestamp को datetime में बदलकर 8 fields वाला SymbolTick dataclass बनाता है |
| `stream_trade_updates()` | ⚪ NONE | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NONE | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NONE | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NONE | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## अच्छे तरीके

### 1. अधिक उपयोगिता वाले methods चुनें

```python
# सही — ऐसे methods इस्तेमाल करें जो वास्तविक उपयोगिता जोड़ते हैं
summary = await service.get_account_summary()  # Aggregates 5 RPC calls
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregates 17 fields
result = await service.check_order(request)  # Extracts deeply nested protobuf

# विचार करें — बिना अतिरिक्त उपयोगिता वाले methods के लिए Account सीधे call करें
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# इसके बजाय: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Trading operations की जाँच करें

```python
# सुरक्षा के लिए place_order() से पहले check_order() हमेशा इस्तेमाल करें — यह बहुत उपयोगी है!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"सफलता! order: {result.order}")
```

### 3. Errors संभालें

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"त्रुटि: {e}")
```

### 4. Streams रोकने के लिए cancellation events इस्तेमाल करें

```python
import asyncio

cancel_event = asyncio.Event()

# अधिक उपयोगिता वाला stream_ticks() इस्तेमाल करें
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time पहले से datetime है!
    if should_stop:
        cancel_event.set()
```

---


**सिर्फ API level नहीं, method की वास्तविक उपयोगिता देखकर चुनें।**
