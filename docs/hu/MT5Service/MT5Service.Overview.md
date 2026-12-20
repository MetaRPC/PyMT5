# MT5Service – középszintű API áttekintés

---

## ⚠️ Kritikus megértés

**Az MT5Service architekturális middleware** – az MT5Account (gRPC protobuf) és az MT5Sugar (üzleti logika) között ül.

### Háromrétegű architektúra:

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

### Érték realitás-check

**Nem minden MT5Service metódus ad ugyanannyi értéket:**

- ✅ **HIGH/VERY HIGH érték** – összetett protobuf kicsomagolás + dataclass konverzió

- ⚪ **MEDIUM/LOW érték** – egyszerű protobuf mező kinyerés

- ⚪ **NONE érték** – közvetlen pass-through (`return await account.method()` vagy `yield data`)

**Kulcsfelismerés:** Az MT5Service elsősorban az **MT5Sugar architekturális igényeihez** létezik. Közvetlen használathoz értékeld minden metódus tényleges feldolgozási értékét.

---

## Gyors navigáció – szekció áttekintések

### [1. Account Information](./1.%20Account_Information.md)

**4 metódus** – számla egyenleg/equity/margin/leverage

- ✅ 1 HIGH érték: `get_account_summary()` – 5 RPC hívás aggregálása + datetime konverzió

- ⚪ 3 NONE érték: egyszerű pass-through wrapperek architekturális konzisztenciához

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 metódus** – szimbólum tulajdonságok, quote-ok, kereskedési feltételek

- ✅ 9 metódusnak van értéke – az MT5Account protobuf Data-t ad, amit ki kell csomagolni (VERY HIGH–LOW)
- ⚪ 4 metódus NONE érték – közvetlen pass-through architekturális konzisztenciához

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 metódus** – nyitott pozíciók, pending megbízások, történet

- ✅ 1 MEDIUM érték: `get_opened_tickets()` – protobuf repeated → Python listák

- ⚪ 1 LOW érték: egyszerű kicsomagolás

- ⚪ 3 NONE érték: közvetlen pass-through

### [4. Market Depth](./4.%20Market_Depth.md)

**3 metódus** – Level II quote-ok, order book (DOM)

- ✅ 1 HIGH érték: `get_market_depth()` – protobuf repeated → List[BookInfo]

- ⚪ 2 MEDIUM érték: egyszerű bool kicsomagolás

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 metódus** – megbízás végrehajtás, margin számítások

- ✅ 1 VERY HIGH érték: `check_order()` – mélyen nestelt protobuf struktúra kinyerése

- ✅ 2 HIGH érték: `place_order()`, `modify_order()` – 10 mező → dataclass

- ⚪ 3 LOW érték: egyszerű egymezős kinyerés

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 async generator** – valós idejű tickek, trade-ek, profitok

- ✅ 1 HIGH érték: `stream_ticks()` – datetime konverzió + dataclass létrehozás

- ⚪ 4 NONE érték: közvetlen pass-through (`yield data`)

---

## Mind a 36 metódus – érték szerint csoportosítva

### ✅ Metódusok, amiket érdemes közvetlenül használni

**VERY HIGH érték** (1 metódus):

- `check_order()` – mélyen nestelt `mql_trade_check_result` → OrderCheckResult

**HIGH érték** (7+ metódus):

- `get_account_summary()` – 5 RPC aggregálása + datetime konverzió
- `get_symbol_params_many()` – 17 mező aggregálása + protobuf lista kicsomagolás
- `get_symbol_tick()` – Unix timestamp → datetime + 8 mező kicsomagolás
- `get_symbol_session_quote()` – 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` – 2x protobuf Timestamp → datetime
- `place_order()` – 10 protobuf mező → OrderResult dataclass
- `modify_order()` – 10 protobuf mező → OrderResult dataclass
- `get_market_depth()` – protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` – protobuf Timestamp → datetime + SymbolTick dataclass

**MEDIUM érték** (3–4 metódus):

- `get_symbol_margin_rate()` – protobuf kicsomagolás + dataclass
- `get_opened_tickets()` – protobuf repeated → Python listák
- `subscribe_market_depth()` – `data.opened_successfully` kicsomagolás
- `unsubscribe_market_depth()` – `data.closed_successfully` kicsomagolás

### ⚪ Minimális/nincs értékű metódusok

**LOW érték** (8 metódus) – egyszerű egymezős kinyerés:

- `get_symbols_total()` – `data.total` kicsomagolás
- `get_symbol_double()` – `data.value` kicsomagolás
- `get_symbol_integer()` – `data.value` kicsomagolás
- `get_symbol_string()` – `data.value` kicsomagolás
- `get_positions_total()` – `data.total_positions` kicsomagolás
- `close_order()` – `data.returned_code` kicsomagolás
- `calculate_margin()` – `data.margin` kicsomagolás
- `calculate_profit()` – `data.profit` kicsomagolás

**NONE érték** (18 metódus) – közvetlen pass-through:

- `get_account_double()` – csak `account.account_info_double()`
- `get_account_integer()` – csak `account.account_info_integer()`
- `get_account_string()` – csak `account.account_info_string()`
- `symbol_exist()` – csak `account.symbol_exist()`
- `get_symbol_name()` – csak `account.symbol_name()`
- `symbol_select()` – csak `account.symbol_select()`
- `is_symbol_synchronized()` – csak `account.symbol_is_synchronized()`
- `get_opened_orders()` – csak `account.opened_orders()`
- `get_order_history()` – csak `account.order_history()`
- `get_positions_history()` – csak `account.positions_history()`
- `stream_trade_updates()` – csak `yield data`
- `stream_position_profits()` – csak `yield data`
- `stream_opened_tickets()` – csak `yield data`
- `stream_transactions()` – csak `yield data`

---

## Mikor használd az MT5Service-t vs az MT5Accountot

### Használd az MT5Service-t, ha:

- ✅ A metódus jelentős értéket ad (HIGH/VERY HIGH a fenti listából)
- ✅ Tisztább API kell, mint a protobuf (datetime konverzió, dataclassok)
- ✅ MT5Sugar-rel dolgozol (architekturális követelmény)

### Használd közvetlenül az MT5Accountot, ha:

- A metódus NONE/LOW értékű (pass-through vagy egyszerű kicsomagolás)
- Teljes kontroll kell a protobuf struktúrák fölött
- Performance kritikus (kerüld a extra réteget)
- A metódus nincs az MT5Service-ben

**MT5Account elérése az MT5Service-ből:**

```python
account = service.get_account()
# Most hívd közvetlenül az alacsony szintű metódusokat
```

---

## Használati minta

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

## Teljes metódusindex

### 1. Account Information (4 metódus)

**Áttekintés:** [Account_Information.md](./1.%20Account_Information.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HIGH | 5 RPC aggregálása + datetime konverzió |
| `get_account_double()` | ⚪ NONE | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NONE | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NONE | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 metódus)

**Áttekintés:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VERY HIGH | 17 mező aggregálása + protobuf lista kicsomagolás |
| `get_symbol_tick()` | ✅ HIGH | Unix timestamp → datetime + 8 mező kicsomagolás |
| `get_symbol_session_quote()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MEDIUM | Protobuf kicsomagolás + dataclass |
| `get_symbols_total()` | ⚪ LOW | `data.total` kicsomagolás protobufból |
| `get_symbol_double()` | ⚪ LOW | `data.value` kicsomagolás protobufból |
| `get_symbol_integer()` | ⚪ LOW | `data.value` kicsomagolás protobufból |
| `get_symbol_string()` | ⚪ LOW | `data.value` kicsomagolás protobufból |
| `symbol_exist()` | ⚪ NONE | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NONE | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NONE | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NONE | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 metódus)

**Áttekintés:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDIUM | Protobuf repeated → Python listák |
| `get_positions_total()` | ⚪ LOW | `data.total_positions` kicsomagolás protobufból |
| `get_opened_orders()` | ⚪ NONE | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NONE | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NONE | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 metódus)

**Áttekintés:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HIGH | Protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ MEDIUM | `data.opened_successfully` kicsomagolás protobufból |
| `unsubscribe_market_depth()` | ⚪ MEDIUM | `data.closed_successfully` kicsomagolás protobufból |

---

### 5. Trading Operations (6 metódus)

**Áttekintés:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `check_order()` | ✅ VERY HIGH | Mélyen nestelt `mql_trade_check_result` → OrderCheckResult (8 mező) |
| `place_order()` | ✅ HIGH | 10 protobuf mező → OrderResult dataclass |
| `modify_order()` | ✅ HIGH | 10 protobuf mező → OrderResult dataclass |
| `close_order()` | ⚪ LOW | `data.returned_code` → int |
| `calculate_margin()` | ⚪ LOW | `data.margin` → float |
| `calculate_profit()` | ⚪ LOW | `data.profit` → float |

---

### 6. Streaming Methods (5 async generator)

**Áttekintés:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metódus | Érték | Mit csinál |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HIGH | Protobuf Timestamp → datetime + SymbolTick dataclass (8 mező) |
| `stream_trade_updates()` | ⚪ NONE | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NONE | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NONE | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NONE | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Best practice-ek

### 1. Használd a HIGH értékű metódusokat

```python
# GOOD - use methods that add real value
summary = await service.get_account_summary()  # Aggregates 5 RPC calls
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregates 17 fields
result = await service.check_order(request)  # Extracts deeply nested protobuf

# CONSIDER - for NONE-value methods, call Account directly
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Instead of: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validáld a kereskedési műveleteket

```python
# ALWAYS use check_order() before place_order() - it has VERY HIGH value!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Success! Order: {result.order}")
```

### 3. Hibakezelés

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Cancellation eventek streamhez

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


**Válassz okosan a tényleges feldolgozási érték alapján, ne csak az API szint szerint!**
