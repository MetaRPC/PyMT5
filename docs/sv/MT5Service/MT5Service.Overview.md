# MT5Service - Översikt av API:et på mellannivå

---

## ⚠️ Grundläggande förståelse

**MT5Service är en arkitektonisk middleware** - den ligger mellan MT5Account (gRPC protobuf) och MT5Sugar (affärslogik).

### Trelagersarkitektur:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HÖG                                         │
│ Affärslogik, färdiga mönster, operationer på en rad      │
└────────────────────┬─────────────────────────────────────┘
                     │  använder Service-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MELLAN  ← du är här                       │
│ Packar upp protobuf till dataclasses                     │
│ (vissa metoder tillför värde, andra är direkt pass-through)│
└────────────────────┬─────────────────────────────────────┘
                     │  anropar Account-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LÅG                                       │
│ Direkta gRPC-anrop, returnerar protobuf Data-objekt      │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Verklighetskoll av värdet

**Inte alla MT5Service-metoder tillför samma värde:**

- ✅ **HÖGT/MYCKET HÖGT värde** - Komplex uppackning av protobuf + konvertering till dataclass

- ⚪ **MEDEL/LÅGT värde** - Enkel extraktion av protobuf-fält

- ⚪ **INGET värde** - Direkt pass-through (`return await account.method()` eller `yield data`)

**Nyckelinsikt:** MT5Service finns främst för **MT5Sugars arkitektoniska behov**. För direkt användning, utvärdera varje metods faktiska bearbetningsvärde.

---

## Snabbnavigering - Avsnittsöversikter

### [1. Account Information](./1.%20Account_Information.md)

**4 metoder** - Kontots saldo/equity/marginal/hävstång

- ✅ 1 med HÖGT värde: `get_account_summary()` - aggregerar 5 RPC-anrop + datetime-konvertering

- ⚪ 3 med INGET värde: Enkla pass-through-wrappers för arkitektonisk konsekvens

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 metoder** - Symbolegenskaper, noteringar, handelsvillkor

- ✅ 9 metoder tillför värde - MT5Account returnerar protobuf Data som behöver packas upp (MYCKET HÖGT till LÅGT)
- ⚪ 4 metoder med INGET värde - Direkt pass-through för arkitektonisk konsekvens

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 metoder** - Öppna positioner, pending orders, historik

- ✅ 1 med MEDEL värde: `get_opened_tickets()` - konverterar protobuf repeated → Python-listor

- ⚪ 1 med LÅGT värde: Enkel uppackning

- ⚪ 3 med INGET värde: Direkt pass-through

### [4. Market Depth](./4.%20Market_Depth.md)

**3 metoder** - Level II-noteringar, orderbok (DOM)

- ✅ 1 med HÖGT värde: `get_market_depth()` - konverterar protobuf repeated → List[BookInfo]

- ⚪ 2 med MEDEL värde: Enkel bool-uppackning

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 metoder** - Orderexekvering, marginalberäkningar

- ✅ 1 med MYCKET HÖGT värde: `check_order()` - extraherar djupt nästlad protobuf-struktur

- ✅ 2 med HÖGT värde: `place_order()`, `modify_order()` - plattar ut 10 fält → dataclass

- ⚪ 3 med LÅGT värde: Enkel extraktion av ett enda fält

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 asynkrona generatorer** - Realtidsticks, trades, vinster

- ✅ 1 med HÖGT värde: `stream_ticks()` - datetime-konvertering + skapande av dataclass

- ⚪ 4 med INGET värde: Direkt pass-through (`yield data`)

---

## Alla 36 metoder - Grupperade efter värde

### ✅ Metoder värda att använda direkt

**MYCKET HÖGT värde** (1 metod):

- `check_order()` - Extraherar djupt nästlad `mql_trade_check_result` → OrderCheckResult

**HÖGT värde** (7 metoder):

- `get_account_summary()` - Aggregerar 5 RPC-anrop + datetime-konvertering
- `get_symbol_params_many()` - Aggregerar 17 fält + packar upp protobuf-lista
- `get_symbol_tick()` - Unix timestamp → datetime + packar upp 8 fält
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Plattar ut 10 protobuf-fält → OrderResult-dataclass
- `modify_order()` - Plattar ut 10 protobuf-fält → OrderResult-dataclass
- `get_market_depth()` - Konverterar protobuf repeated → List[BookInfo]-dataclass
- `stream_ticks()` - Konverterar protobuf Timestamp → datetime + SymbolTick-dataclass

**MEDEL värde** (3 metoder):

- `get_symbol_margin_rate()` - Packar upp protobuf + skapar dataclass
- `get_opened_tickets()` - Konverterar protobuf repeated → Python-listor
- `subscribe_market_depth()` - Packar upp `data.opened_successfully` från protobuf
- `unsubscribe_market_depth()` - Packar upp `data.closed_successfully` från protobuf

### ⚪ Metoder med minimalt/inget värde

**LÅGT värde** (8 metoder) - Enkel extraktion av ett enda fält:

- `get_symbols_total()` - Packar upp `data.total`
- `get_symbol_double()` - Packar upp `data.value`
- `get_symbol_integer()` - Packar upp `data.value`
- `get_symbol_string()` - Packar upp `data.value`
- `get_positions_total()` - Packar upp `data.total_positions`
- `close_order()` - Packar upp `data.returned_code`
- `calculate_margin()` - Packar upp `data.margin`
- `calculate_profit()` - Packar upp `data.profit`

**INGET värde** (18 metoder) - Direkt pass-through:

- `get_account_double()` - Anropar bara `account.account_info_double()`
- `get_account_integer()` - Anropar bara `account.account_info_integer()`
- `get_account_string()` - Anropar bara `account.account_info_string()`
- `symbol_exist()` - Anropar bara `account.symbol_exist()`
- `get_symbol_name()` - Anropar bara `account.symbol_name()`
- `symbol_select()` - Anropar bara `account.symbol_select()`
- `is_symbol_synchronized()` - Anropar bara `account.symbol_is_synchronized()`
- `get_opened_orders()` - Anropar bara `account.opened_orders()`
- `get_order_history()` - Anropar bara `account.order_history()`
- `get_positions_history()` - Anropar bara `account.positions_history()`
- `stream_trade_updates()` - Bara `yield data`
- `stream_position_profits()` - Bara `yield data`
- `stream_opened_tickets()` - Bara `yield data`
- `stream_transactions()` - Bara `yield data`

---

## När man ska använda MT5Service kontra MT5Account

### Använd MT5Service när:

- ✅ Metoden tillför betydande värde (HÖGT/MYCKET HÖGT från listan ovan)
- ✅ Du behöver ett renare API än protobuf (datetime-konvertering, dataclasses)
- ✅ Du arbetar med MT5Sugar (arkitektoniskt krav)

### Använd MT5Account direkt när:

- Metoden har INGET/LÅGT värde (direkt pass-through eller enkel uppackning)
- Du behöver full kontroll över protobuf-strukturer
- Prestandan är kritisk (undvik ett extra lager)
- Metoden inte är tillgänglig i MT5Service

**Åtkomst till MT5Account från MT5Service:**

```python
account = service.get_account()
# Anropa nu lågnivåmetoder direkt
```

---

## Användningsmönster

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Lågnivå gRPC-klient
from pymt5.mt5_service import MT5Service  # Wrapper på mellannivå
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Skapa MT5Account (lågnivå gRPC-klient)
    account = MT5Account(
        user=12345678,  # MT5 login-nummer
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # standard "mt5.mrpc.pro:443"
        id_=uuid4()  # valfri UUID för terminalinstans
    )

    # 2. Anslut till MT5-servern
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # namn på MT5-brokerns server/kluster
        base_chart_symbol="EURUSD",  # symbol för chart-initiering
        timeout_seconds=120
    )

    # 3. Omslut i MT5Service (mellannivå)
    service = MT5Service(account)

    # 4. Använd metoder med HÖGT värde
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. För metoder med INGET värde, överväg att anropa Account direkt
    # Istället för: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direkt anrop: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Stäng anslutningen när du är klar
    await account.disconnect()

asyncio.run(main())
```

---

## Komplett metodindex

### 1. Account Information (4 metoder)

**Översikt:** [Account_Information.md](./1.%20Account_Information.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HÖGT | Aggregerar 5 RPC-anrop + datetime-konvertering |
| `get_account_double()` | ⚪ INGET | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ INGET | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ INGET | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 metoder)

**Översikt:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ MYCKET HÖGT | Aggregerar 17 fält + packar upp protobuf-lista |
| `get_symbol_tick()` | ✅ HÖGT | Unix timestamp → datetime + packar upp 8 fält |
| `get_symbol_session_quote()` | ✅ HÖGT | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HÖGT | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MEDEL | Packar upp protobuf + skapar dataclass |
| `get_symbols_total()` | ⚪ LÅGT | Packar upp `data.total` från protobuf |
| `get_symbol_double()` | ⚪ LÅGT | Packar upp `data.value` från protobuf |
| `get_symbol_integer()` | ⚪ LÅGT | Packar upp `data.value` från protobuf |
| `get_symbol_string()` | ⚪ LÅGT | Packar upp `data.value` från protobuf |
| `symbol_exist()` | ⚪ INGET | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ INGET | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ INGET | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ INGET | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 metoder)

**Översikt:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDEL | Konverterar protobuf repeated → Python-listor |
| `get_positions_total()` | ⚪ LÅGT | Packar upp `data.total_positions` från protobuf |
| `get_opened_orders()` | ⚪ INGET | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ INGET | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ INGET | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 metoder)

**Översikt:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HÖGT | Konverterar protobuf repeated → List[BookInfo]-dataclass |
| `subscribe_market_depth()` | ⚪ MEDEL | Packar upp `data.opened_successfully` från protobuf |
| `unsubscribe_market_depth()` | ⚪ MEDEL | Packar upp `data.closed_successfully` från protobuf |

---

### 5. Trading Operations (6 metoder)

**Översikt:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `check_order()` | ✅ MYCKET HÖGT | Extraherar djupt nästlad `mql_trade_check_result` → OrderCheckResult (8 fält) |
| `place_order()` | ✅ HÖGT | Plattar ut 10 protobuf-fält → OrderResult-dataclass |
| `modify_order()` | ✅ HÖGT | Plattar ut 10 protobuf-fält → OrderResult-dataclass |
| `close_order()` | ⚪ LÅGT | Packar upp `data.returned_code` från protobuf → int |
| `calculate_margin()` | ⚪ LÅGT | Packar upp `data.margin` från protobuf → float |
| `calculate_profit()` | ⚪ LÅGT | Packar upp `data.profit` från protobuf → float |

---

### 6. Streaming Methods (5 asynkrona generatorer)

**Översikt:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metod | Värde | Vad den gör |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HÖGT | Konverterar protobuf Timestamp → datetime + skapar SymbolTick-dataclass (8 fält) |
| `stream_trade_updates()` | ⚪ INGET | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ INGET | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ INGET | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ INGET | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Bästa praxis

### 1. Använd metoder med HÖGT värde

```python
# BRA - använd metoder som tillför verkligt värde
summary = await service.get_account_summary()  # Aggregerar 5 RPC-anrop
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregerar 17 fält
result = await service.check_order(request)  # Extraherar djupt nästlad protobuf

# ÖVERVÄG - för metoder med INGET värde, anropa Account direkt
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Istället för: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validera handelsoperationer

```python
# ANVÄND ALLTID check_order() före place_order() - den har MYCKET HÖGT värde!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Success! Order: {result.order}")
```

### 3. Hantera fel

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Error: {e}")
```

### 4. Använd avbrottshändelser (cancellation events) för streams

```python
import asyncio

cancel_event = asyncio.Event()

# Använd stream_ticks() med HÖGT värde
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time är redan datetime!
    if should_stop:
        cancel_event.set()
```

---


**Välj klokt utifrån faktiskt bearbetningsvärde, inte bara API-nivå!**
