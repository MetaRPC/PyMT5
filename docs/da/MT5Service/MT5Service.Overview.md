# MT5Service – Oversigt over mellemniveau-API

---

## ⚠️ Kritisk forståelse

**MT5Service er en arkitektonisk middleware** – den ligger mellem MT5Account (gRPC protobuf) og MT5Sugar (forretningslogik).

### Trelagsarkitektur:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HØJ                                         │
│ Forretningslogik, færdige mønstre, 1-linjes operationer  │
└────────────────────┬─────────────────────────────────────┘
                     │  bruger Service-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MELLEM     ← du er her                    │
│ Udpakker protobuf til dataclasses                        │
│ (nogle metoder tilfører værdi, andre er gennemløb)       │
└────────────────────┬─────────────────────────────────────┘
                     │  kalder Account-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LAV                                       │
│ Direkte gRPC-kald, returnerer protobuf Data-objekter     │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Virkelighedstjek af værdi

**Ikke alle MT5Service-metoder tilfører samme værdi:**

- ✅ **HØJ/MEGET HØJ værdi** – Kompleks protobuf-udpakning + konvertering til dataclass

- ⚪ **MELLEM/LAV værdi** – Simpel udtrækning af protobuf-felt

- ⚪ **INGEN værdi** – Direkte gennemløb (`return await account.method()` eller `yield data`)

**Vigtig indsigt:** MT5Service findes primært for at opfylde **MT5Sugars arkitektoniske behov**. Ved direkte brug bør du vurdere hver metodes faktiske behandlingsværdi.

---

## Hurtig navigation – sektionsoversigter

### [1. Kontooplysninger](./1.%20Account_Information.md)

**4 metoder** – Konto saldo/egenkapital/margin/gearing

- ✅ 1 med HØJ værdi: `get_account_summary()` – aggregerer 5 RPC-kald + datetime-konvertering

- ⚪ 3 med INGEN værdi: Simple gennemløbs-wrappers af hensyn til arkitektonisk konsistens

### [2. Symboloplysninger](./2.%20Symbol_Information.md)

**13 metoder** – Symbolegenskaber, kurser, handelsbetingelser

- ✅ 9 metoder har værdi – MT5Account returnerer protobuf Data, der skal udpakkes (MEGET HØJ til LAV)
- ⚪ 4 metoder med INGEN værdi – Direkte gennemløb af hensyn til arkitektonisk konsistens

### [3. Positioner & ordrer](./3.%20Positions_Orders.md)

**5 metoder** – Åbne positioner, afventende ordrer, historik

- ✅ 1 med MELLEM værdi: `get_opened_tickets()` – konverterer protobuf repeated → Python-lister

- ⚪ 1 med LAV værdi: Simpel udpakning

- ⚪ 3 med INGEN værdi: Direkte gennemløb

### [4. Markedsdybde](./4.%20Market_Depth.md)

**3 metoder** – Level II-kurser, ordrebog (DOM)

- ✅ 1 med HØJ værdi: `get_market_depth()` – konverterer protobuf repeated → List[BookInfo]

- ⚪ 2 med MELLEM værdi: Simpel bool-udpakning

### [5. Handelsoperationer](./5.%20Trading_Operations.md)

**6 metoder** – Ordreudførelse, margin-beregninger

- ✅ 1 med MEGET HØJ værdi: `check_order()` – udtrækker dybt indlejret protobuf-struktur

- ✅ 2 med HØJ værdi: `place_order()`, `modify_order()` – fladgør 10 felter → dataclass

- ⚪ 3 med LAV værdi: Simpel udtrækning af ét felt

### [6. Streaming-metoder](./6.%20Streaming_Methods.md)

**5 async-generatorer** – Realtids-ticks, handler, profit

- ✅ 1 med HØJ værdi: `stream_ticks()` – datetime-konvertering + oprettelse af dataclass

- ⚪ 4 med INGEN værdi: Direkte gennemløb (`yield data`)

---

## Alle 36 metoder – grupperet efter værdi

### ✅ Metoder, der er værd at bruge direkte

**MEGET HØJ værdi** (1 metode):

- `check_order()` – Udtrækker dybt indlejret `mql_trade_check_result` → OrderCheckResult

**HØJ værdi** (7 metoder):

- `get_account_summary()` – Aggregerer 5 RPC-kald + datetime-konvertering
- `get_symbol_params_many()` – Aggregerer 17 felter + udpakker protobuf-liste
- `get_symbol_tick()` – Unix-timestamp → datetime + udpakker 8 felter
- `get_symbol_session_quote()` – 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` – 2x protobuf Timestamp → datetime
- `place_order()` – Fladgør 10 protobuf-felter → OrderResult dataclass
- `modify_order()` – Fladgør 10 protobuf-felter → OrderResult dataclass
- `get_market_depth()` – Konverterer protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` – Konverterer protobuf Timestamp → datetime + SymbolTick dataclass

**MELLEM værdi** (3 metoder):

- `get_symbol_margin_rate()` – Udpakker protobuf + opretter dataclass
- `get_opened_tickets()` – Konverterer protobuf repeated → Python-lister
- `subscribe_market_depth()` – Udpakker `data.opened_successfully` fra protobuf
- `unsubscribe_market_depth()` – Udpakker `data.closed_successfully` fra protobuf

### ⚪ Metoder med minimal/ingen værdi

**LAV værdi** (8 metoder) – Simpel udtrækning af ét felt:

- `get_symbols_total()` – Udpakker `data.total`
- `get_symbol_double()` – Udpakker `data.value`
- `get_symbol_integer()` – Udpakker `data.value`
- `get_symbol_string()` – Udpakker `data.value`
- `get_positions_total()` – Udpakker `data.total_positions`
- `close_order()` – Udpakker `data.returned_code`
- `calculate_margin()` – Udpakker `data.margin`
- `calculate_profit()` – Udpakker `data.profit`

**INGEN værdi** (18 metoder) – Direkte gennemløb:

- `get_account_double()` – Kalder bare `account.account_info_double()`
- `get_account_integer()` – Kalder bare `account.account_info_integer()`
- `get_account_string()` – Kalder bare `account.account_info_string()`
- `symbol_exist()` – Kalder bare `account.symbol_exist()`
- `get_symbol_name()` – Kalder bare `account.symbol_name()`
- `symbol_select()` – Kalder bare `account.symbol_select()`
- `is_symbol_synchronized()` – Kalder bare `account.symbol_is_synchronized()`
- `get_opened_orders()` – Kalder bare `account.opened_orders()`
- `get_order_history()` – Kalder bare `account.order_history()`
- `get_positions_history()` – Kalder bare `account.positions_history()`
- `stream_trade_updates()` – Bare `yield data`
- `stream_position_profits()` – Bare `yield data`
- `stream_opened_tickets()` – Bare `yield data`
- `stream_transactions()` – Bare `yield data`

---

## Hvornår bruges MT5Service frem for MT5Account

### Brug MT5Service når:

- ✅ Metoden tilfører betydelig værdi (HØJ/MEGET HØJ fra listen ovenfor)
- ✅ Du har brug for et renere API end protobuf (datetime-konvertering, dataclasses)
- ✅ Du arbejder med MT5Sugar (arkitektonisk krav)

### Brug MT5Account direkte når:

- Metoden har INGEN/LAV værdi (direkte gennemløb eller simpel udpakning)
- Du har brug for fuld kontrol over protobuf-strukturer
- Ydelseskritisk (undgå ekstra lag)
- Metoden er ikke tilgængelig i MT5Service

**Tilgå MT5Account fra MT5Service:**

```python
account = service.get_account()
# Kald nu lav-niveau-metoder direkte
```

---

## Brugsmønster

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Lav-niveau gRPC-klient
from pymt5.mt5_service import MT5Service  # Mellemniveau-wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Opret MT5Account (lav-niveau gRPC-klient)
    account = MT5Account(
        user=12345678,  # MT5 login-nummer
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # standard "mt5.mrpc.pro:443"
        id_=uuid4()  # valgfri UUID til terminal-instans
    )

    # 2. Opret forbindelse til MT5-server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker-server/cluster-navn
        base_chart_symbol="EURUSD",  # symbol til chart-initialisering
        timeout_seconds=120
    )

    # 3. Pak ind i MT5Service (mellemniveau)
    service = MT5Service(account)

    # 4. Brug metoder med HØJ værdi
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Egenkapital: ${summary.equity:.2f}")

    # 5. For metoder med INGEN værdi: overvej at kalde Account direkte
    # I stedet for: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direkte kald: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Luk forbindelsen, når du er færdig
    await account.disconnect()

asyncio.run(main())
```

---

## Komplet metodeindeks

### 1. Kontooplysninger (4 metoder)

**Oversigt:** [Account_Information.md](./1.%20Account_Information.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HØJ | Aggregerer 5 RPC-kald + datetime-konvertering |
| `get_account_double()` | ⚪ INGEN | Gennemløb: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ INGEN | Gennemløb: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ INGEN | Gennemløb: `return await account.account_info_string()` |

---

### 2. Symboloplysninger (13 metoder)

**Oversigt:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ MEGET HØJ | Aggregerer 17 felter + udpakker protobuf-liste |
| `get_symbol_tick()` | ✅ HØJ | Unix-timestamp → datetime + udpakker 8 felter |
| `get_symbol_session_quote()` | ✅ HØJ | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HØJ | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MELLEM | Udpakker protobuf + opretter dataclass |
| `get_symbols_total()` | ⚪ LAV | Udpakker `data.total` fra protobuf |
| `get_symbol_double()` | ⚪ LAV | Udpakker `data.value` fra protobuf |
| `get_symbol_integer()` | ⚪ LAV | Udpakker `data.value` fra protobuf |
| `get_symbol_string()` | ⚪ LAV | Udpakker `data.value` fra protobuf |
| `symbol_exist()` | ⚪ INGEN | Gennemløb: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ INGEN | Gennemløb: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ INGEN | Gennemløb: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ INGEN | Gennemløb: `return await account.symbol_is_synchronized()` |

---

### 3. Positioner & ordrer (5 metoder)

**Oversigt:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MELLEM | Konverterer protobuf repeated → Python-lister |
| `get_positions_total()` | ⚪ LAV | Udpakker `data.total_positions` fra protobuf |
| `get_opened_orders()` | ⚪ INGEN | Gennemløb: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ INGEN | Gennemløb: `return await account.order_history()` |
| `get_positions_history()` | ⚪ INGEN | Gennemløb: `return await account.positions_history()` |

---

### 4. Markedsdybde (3 metoder)

**Oversigt:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HØJ | Konverterer protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ MELLEM | Udpakker `data.opened_successfully` fra protobuf |
| `unsubscribe_market_depth()` | ⚪ MELLEM | Udpakker `data.closed_successfully` fra protobuf |

---

### 5. Handelsoperationer (6 metoder)

**Oversigt:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `check_order()` | ✅ MEGET HØJ | Udtrækker dybt indlejret `mql_trade_check_result` → OrderCheckResult (8 felter) |
| `place_order()` | ✅ HØJ | Fladgør 10 protobuf-felter → OrderResult dataclass |
| `modify_order()` | ✅ HØJ | Fladgør 10 protobuf-felter → OrderResult dataclass |
| `close_order()` | ⚪ LAV | Udpakker `data.returned_code` fra protobuf → int |
| `calculate_margin()` | ⚪ LAV | Udpakker `data.margin` fra protobuf → float |
| `calculate_profit()` | ⚪ LAV | Udpakker `data.profit` fra protobuf → float |

---

### 6. Streaming-metoder (5 async-generatorer)

**Oversigt:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metode | Værdi | Hvad den gør |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HØJ | Konverterer protobuf Timestamp → datetime + opretter SymbolTick dataclass (8 felter) |
| `stream_trade_updates()` | ⚪ INGEN | Gennemløb: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ INGEN | Gennemløb: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ INGEN | Gennemløb: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ INGEN | Gennemløb: `async for data in account.on_trade_transaction(): yield data` |

---

## Bedste praksis

### 1. Brug metoder med HØJ værdi

```python
# GODT – brug metoder, der tilfører reel værdi
summary = await service.get_account_summary()  # Aggregerer 5 RPC-kald
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregerer 17 felter
result = await service.check_order(request)  # Udtrækker dybt indlejret protobuf

# OVERVEJ – for metoder med INGEN værdi: kald Account direkte
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# I stedet for: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validér handelsoperationer

```python
# BRUG ALTID check_order() før place_order() – den har MEGET HØJ værdi!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Succes! Ordre: {result.order}")
```

### 3. Håndter fejl

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Fejl: {e}")
```

### 4. Brug cancellation events til streams

```python
import asyncio

cancel_event = asyncio.Event()

# Brug stream_ticks() med HØJ værdi
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time er allerede datetime!
    if should_stop:
        cancel_event.set()
```

---


**Vælg klogt ud fra den faktiske behandlingsværdi, ikke kun API-niveauet!**
