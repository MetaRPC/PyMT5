# MT5Service — Pangkalahatang-ideya ng Mid-Level API

---

## ⚠️ Mahalagang maintindihan

**Ang MT5Service ay architectural middleware** — nasa pagitan ng MT5Account (gRPC protobuf) at MT5Sugar (business logic).

### Tatlong-layer na arkitektura:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Business logic, handang pattern, one-line na operasyon   │
└────────────────────┬─────────────────────────────────────┘
                     │  gumagamit ng mga Service method
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← nandito ka                      │
│ Binubuksan ang protobuf sa dataclass                     │
│ (may method na may dagdag na halaga, may pass-through)   │
└────────────────────┬─────────────────────────────────────┘
                     │  tumatawag sa mga Account method
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Direktang gRPC call, nagbabalik ng protobuf Data objects │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     Terminal MT5
```

### Reality check sa halaga

**Hindi pare-pareho ang dagdag na halaga ng bawat MT5Service method:**

- ✅ **Mataas / napakataas** — Kumplikadong protobuf unpacking + pag-convert sa dataclass

- ⚪ **Katamtaman / mababa** — Simpleng pag-extract ng protobuf field

- ⚪ **Walang halaga** — Direktang pass-through (`return await account.method()` o `yield data`)

**Pangunahing ideya:** Ang MT5Service ay pangunahing para sa **arkitekturang pangangailangan ng MT5Sugar**. Kapag direktang gagamitin, suriin ang aktwal na processing value ng bawat method.

---

## Mabilis na pag-navigate — buod ng seksyon

### [1. Account Information](./1.%20Account_Information.md)

**4 na method** — Balance / equity / margin / leverage ng account

- ✅ 1 mataas: `get_account_summary()` — pinagsasama ang 5 RPC call + datetime conversion

- ⚪ 3 walang halaga: Simpleng pass-through wrapper para sa konsistensya ng arkitektura

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 na method** — Property ng symbol, quote, kondisyon sa trading

- ✅ 9 na method may halaga — ang MT5Account ay nagbabalik ng protobuf Data na kailangang i-unpack (napakataas hanggang mababa)
- ⚪ 4 na method walang halaga — Direktang pass-through para sa konsistensya ng arkitektura

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 na method** — Bukas na posisyon, pending order, history

- ✅ 1 katamtaman: `get_opened_tickets()` — protobuf repeated → Python list

- ⚪ 1 mababa: Simpleng unpacking

- ⚪ 3 walang halaga: Direktang pass-through

### [4. Market Depth](./4.%20Market_Depth.md)

**3 na method** — Level II quote, order book (DOM)

- ✅ 1 mataas: `get_market_depth()` — protobuf repeated → `List[BookInfo]`

- ⚪ 2 katamtaman: Simpleng bool unpacking

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 na method** — Order execution, margin calculation

- ✅ 1 napakataas: `check_order()` — deeply nested na protobuf structure

- ✅ 2 mataas: `place_order()`, `modify_order()` — 10 field → dataclass

- ⚪ 3 mababa: Simpleng single-field extraction

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 async generator** — Real-time tick, trade, profit

- ✅ 1 mataas: `stream_ticks()` — datetime conversion + dataclass creation

- ⚪ 4 walang halaga: Direktang pass-through (`yield data`)

---

## Lahat ng 36 method — grupo ayon sa halaga

### ✅ Mga method na sulit gamitin nang direkta

**Napakataas na halaga** (1 method):

- `check_order()` — Kinukuha ang deeply nested na `mql_trade_check_result` → `OrderCheckResult`

**Mataas na halaga** (7 method):

- `get_account_summary()` — Pinagsasama ang 5 RPC call + datetime conversion
- `get_symbol_params_many()` — Pinagsasama ang 17 field + protobuf list unpacking
- `get_symbol_tick()` — Unix timestamp → datetime + 8 field unpacking
- `get_symbol_session_quote()` — 2× protobuf Timestamp → datetime
- `get_symbol_session_trade()` — 2× protobuf Timestamp → datetime
- `place_order()` — 10 protobuf field → `OrderResult` dataclass
- `modify_order()` — 10 protobuf field → `OrderResult` dataclass
- `get_market_depth()` — protobuf repeated → `List[BookInfo]` dataclass
- `stream_ticks()` — protobuf Timestamp → datetime + `SymbolTick` dataclass

**Katamtamang halaga** (3 method):

- `get_symbol_margin_rate()` — Protobuf unpacking + dataclass
- `get_opened_tickets()` — protobuf repeated → Python list
- `subscribe_market_depth()` — `data.opened_successfully` mula sa protobuf
- `unsubscribe_market_depth()` — `data.closed_successfully` mula sa protobuf

### ⚪ Mga method na minimal / walang halaga

**Mababang halaga** (8 method) — Simpleng single-field extraction:

- `get_symbols_total()` — `data.total`
- `get_symbol_double()` — `data.value`
- `get_symbol_integer()` — `data.value`
- `get_symbol_string()` — `data.value`
- `get_positions_total()` — `data.total_positions`
- `close_order()` — `data.returned_code`
- `calculate_margin()` — `data.margin`
- `calculate_profit()` — `data.profit`

**Walang halaga** (18 method) — Direktang pass-through:

- `get_account_double()` — Tumatawag lang sa `account.account_info_double()`
- `get_account_integer()` — Tumatawag lang sa `account.account_info_integer()`
- `get_account_string()` — Tumatawag lang sa `account.account_info_string()`
- `symbol_exist()` — Tumatawag lang sa `account.symbol_exist()`
- `get_symbol_name()` — Tumatawag lang sa `account.symbol_name()`
- `symbol_select()` — Tumatawag lang sa `account.symbol_select()`
- `is_symbol_synchronized()` — Tumatawag lang sa `account.symbol_is_synchronized()`
- `get_opened_orders()` — Tumatawag lang sa `account.opened_orders()`
- `get_order_history()` — Tumatawag lang sa `account.order_history()`
- `get_positions_history()` — Tumatawag lang sa `account.positions_history()`
- `stream_trade_updates()` — `yield data` lang
- `stream_position_profits()` — `yield data` lang
- `stream_opened_tickets()` — `yield data` lang
- `stream_transactions()` — `yield data` lang

---

## Kailan MT5Service vs MT5Account

### Gamitin ang MT5Service kapag:

- ✅ May malaking dagdag na halaga ang method (MATAAS / NAPAKATAAS sa listahan sa itaas)
- ✅ Kailangan mo ng mas malinis na API kaysa raw protobuf (datetime conversion, dataclass)
- ✅ Gumagamit ka ng MT5Sugar (arkitekturang requirement)

### Gamitin nang direkta ang MT5Account kapag:

- Walang / mababang halaga ang method (pass-through o simpleng unpacking)
- Kailangan mo ng buong kontrol sa protobuf structure
- Performance-critical (iwasan ang extra layer)
- Wala ang method sa MT5Service

**Access sa MT5Account mula sa MT5Service:**

```python
account = service.get_account()
# Tawagan na ang low-level method nang direkta
```

---

## Pattern ng paggamit

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-level gRPC client
from pymt5.mt5_service import MT5Service  # Mid-level na wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Gumawa ng MT5Account (low-level gRPC client)
    account = MT5Account(
        user=12345678,  # MT5 login number
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # default "mt5.mrpc.pro:443"
        id_=uuid4()  # opsyonal na UUID para sa terminal instance
    )

    # 2. Kumonekta sa MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # pangalan ng MT5 broker server/cluster
        base_chart_symbol="EURUSD",  # symbol para sa chart initialization
        timeout_seconds=120
    )

    # 3. I-wrap sa MT5Service (mid-level)
    service = MT5Service(account)

    # 4. Gamitin ang HIGH-value na method
    summary = await service.get_account_summary()
    print(f"Balance: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Sa NONE-value na method, isaalang-alang ang direktang Account call
    # Sa halip na: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direkta: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Isara ang koneksyon kapag tapos na
    await account.disconnect()

asyncio.run(main())
```

---

## Kumpletong index ng method

### 1. Impormasyon ng account (4 na method)

**Buod:** [Account_Information.md](./1.%20Account_Information.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `get_account_summary()` | ✅ MATAAS | Pinagsasama ang 5 RPC call + datetime conversion |
| `get_account_double()` | ⚪ WALA | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ WALA | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ WALA | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 na method)

**Buod:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `get_symbol_params_many()` | ✅ NAPAKATAAS | Pinagsasama ang 17 field + protobuf list unpacking |
| `get_symbol_tick()` | ✅ MATAAS | Unix timestamp → datetime + 8 field unpacking |
| `get_symbol_session_quote()` | ✅ MATAAS | 2× protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ MATAAS | 2× protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ KATAMTAMAN | Protobuf unpacking + dataclass |
| `get_symbols_total()` | ⚪ MABABA | `data.total` mula sa protobuf |
| `get_symbol_double()` | ⚪ MABABA | `data.value` mula sa protobuf |
| `get_symbol_integer()` | ⚪ MABABA | `data.value` mula sa protobuf |
| `get_symbol_string()` | ⚪ MABABA | `data.value` mula sa protobuf |
| `symbol_exist()` | ⚪ WALA | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ WALA | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ WALA | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ WALA | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 na method)

**Buod:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `get_opened_tickets()` | ✅ KATAMTAMAN | protobuf repeated → Python list |
| `get_positions_total()` | ⚪ MABABA | `data.total_positions` mula sa protobuf |
| `get_opened_orders()` | ⚪ WALA | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ WALA | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ WALA | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 na method)

**Buod:** [Market_Depth.md](./4.%20Market_Depth.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `get_market_depth()` | ✅ MATAAS | protobuf repeated → `List[BookInfo]` dataclass |
| `subscribe_market_depth()` | ⚪ KATAMTAMAN | `data.opened_successfully` mula sa protobuf |
| `unsubscribe_market_depth()` | ⚪ KATAMTAMAN | `data.closed_successfully` mula sa protobuf |

---

### 5. Trading Operations (6 na method)

**Buod:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `check_order()` | ✅ NAPAKATAAS | Deeply nested na `mql_trade_check_result` → `OrderCheckResult` (8 field) |
| `place_order()` | ✅ MATAAS | 10 protobuf field → `OrderResult` dataclass |
| `modify_order()` | ✅ MATAAS | 10 protobuf field → `OrderResult` dataclass |
| `close_order()` | ⚪ MABABA | `data.returned_code` mula sa protobuf → int |
| `calculate_margin()` | ⚪ MABABA | `data.margin` mula sa protobuf → float |
| `calculate_profit()` | ⚪ MABABA | `data.profit` mula sa protobuf → float |

---

### 6. Streaming Methods (5 async generator)

**Buod:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Method | Halaga | Ginagawa |
|--------|--------|----------|
| `stream_ticks()` | ✅ MATAAS | protobuf Timestamp → datetime + `SymbolTick` dataclass (8 field) |
| `stream_trade_updates()` | ⚪ WALA | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ WALA | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ WALA | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ WALA | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Mga inirerekomendang gawi

### 1. Gamitin ang HIGH-value na method

```python
# MAIGI — method na may tunay na dagdag na halaga
summary = await service.get_account_summary()  # Pinagsasama ang 5 RPC call
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Pinagsasama ang 17 field
result = await service.check_order(request)  # Deeply nested protobuf extraction

# ISIPIN — sa NONE-value na method, tawagan ang Account nang direkta
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Sa halip na: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. I-validate ang trading operation

```python
# LAGING gamitin ang check_order() bago ang place_order() — napakataas ang halaga!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Tagumpay! Order: {result.order}")
```

### 3. Hawakan ang error

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Gamitin ang cancellation event para sa stream

```python
import asyncio

cancel_event = asyncio.Event()

# Gamitin ang HIGH-value na stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # datetime na ang time!
    if should_stop:
        cancel_event.set()
```

---

**Pumili nang matalino batay sa aktwal na processing value — hindi lang sa API level!**
