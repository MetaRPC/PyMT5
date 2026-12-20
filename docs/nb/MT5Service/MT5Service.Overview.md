# MT5Service - Oversikt over mellomnivå-API

---

## ⚠️ Viktig forståelse

**MT5Service er mellomvare** - den ligger mellom MT5Account (gRPC protobuf) og MT5Sugar (forretningslogikk).

### Trelags mellomlag:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HØY                                         │
│ Forretningslogikk, ferdige mønstre, operasjoner på én linje │
└────────────────────┬─────────────────────────────────────┘
                     │  bruker Service-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MIDT     ← du er her                      │
│ Pakker ut protobuf til dataclasses                       │
│ (noen metoder gir merverdi, noen er gjennomslipp)        │
└────────────────────┬─────────────────────────────────────┘
                     │  kaller Account-metoder
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LAV                                       │
│ Direkte gRPC-kall, returnerer protobuf Data-objekter     │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Realitetssjekk av verdi

**Ikke alle MT5Service-metoder gir like mye verdi:**

- ✅ **HØY/SVÆRT HØY verdi** - Kompleks protobuf-utpakking + dataclass-konvertering

- ⚪ **MIDDELS/LAV verdi** - Enkel uttrekking av protobuf-felt

- ⚪ **INGEN verdi** - Direkte gjennomslipp (`return await account.method()` eller `yield data`)

**Nøkkelinnsikt:** MT5Service finnes først og fremst for **MT5Sugars mellomlagsbehov**. Ved direkte bruk bør du vurdere den faktiske behandlingsverdien for hver metode.

---

## Hurtignavigasjon - Seksjonsoversikter

### [1. Kontoinformasjon](./1.%20Account_Information.md)

**4 metoder** - Kontosaldo/egenkapital/margin/leverage

- ✅ 1 HØY verdi: `get_account_summary()` - samler 5 RPC-kall + datetime-konvertering

- ⚪ 3 INGEN verdi: Enkle gjennomslipp-innpakninger for arkitektonisk konsistens

### [2. Symbolinformasjon](./2.%20Symbol_Information.md)

**13 metoder** - Symbolegenskaper, kurser, handelsvilkår

- ✅ 9 metoder har verdi - MT5Account returnerer protobuf Data som må pakkes ut (SVÆRT HØY til LAV)
- ⚪ 4 metoder INGEN verdi - Direkte gjennomslipp for arkitektonisk konsistens

### [3. Posisjoner og ordre](./3.%20Positions_Orders.md)

**5 metoder** - Åpne posisjoner, ventende ordre, historikk

- ✅ 1 MIDDELS verdi: `get_opened_tickets()` - konverterer protobuf repeated → Python-lister

- ⚪ 1 LAV verdi: Enkel utpakking

- ⚪ 3 INGEN verdi: Direkte gjennomslipp

### [4. Markedsdybde](./4.%20Market_Depth.md)

**3 metoder** - Level II-kurser, ordrebok (DOM)

- ✅ 1 HØY verdi: `get_market_depth()` - konverterer protobuf repeated → List[BookInfo]

- ⚪ 2 MIDDELS verdi: Enkel bool-utpakking

### [5. Handelsoperasjoner](./5.%20Trading_Operations.md)

**6 metoder** - Ordreutførelse, marginberegninger

- ✅ 1 SVÆRT HØY verdi: `check_order()` - trekker ut dypt nestet protobuf-struktur

- ✅ 2 HØY verdi: `place_order()`, `modify_order()` - flater ut 10 felt → dataclass

- ⚪ 3 LAV verdi: Enkel uttrekking av ett felt

### [6. Strømmemetoder](./6.%20Streaming_Methods.md)

**5 asynkrone generatorer** - Sanntids ticks, handler, gevinster

- ✅ 1 HØY verdi: `stream_ticks()` - datetime-konvertering + dataclass-oppretting

- ⚪ 4 INGEN verdi: Direkte gjennomslipp (`yield data`)

---

## Alle 36 metoder - Gruppert etter verdi

### ✅ Metoder som er verdt å bruke direkte

**SVÆRT HØY verdi** (1 metode):

- `check_order()` - Trekker ut dypt nestet `mql_trade_check_result` → OrderCheckResult

**HØY verdi** (7 metoder):

- `get_account_summary()` - Samler 5 RPC-kall + datetime-konvertering
- `get_symbol_params_many()` - Samler 17 felt + pakker ut protobuf-liste
- `get_symbol_tick()` - Unix-tidsstempel → datetime + pakker ut 8 felt
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Flater ut 10 protobuf-felt → OrderResult dataclass
- `modify_order()` - Flater ut 10 protobuf-felt → OrderResult dataclass
- `get_market_depth()` - Konverterer protobuf repeated → List[BookInfo] dataclass
- `stream_ticks()` - Konverterer protobuf Timestamp → datetime + SymbolTick dataclass

**MIDDELS verdi** (3 metoder):

- `get_symbol_margin_rate()` - Pakker ut protobuf + oppretter dataclass
- `get_opened_tickets()` - Konverterer protobuf repeated → Python-lister
- `subscribe_market_depth()` - Pakker ut `data.opened_successfully` fra protobuf
- `unsubscribe_market_depth()` - Pakker ut `data.closed_successfully` fra protobuf

### ⚪ Metoder med minimal/ingen verdi

**LAV verdi** (8 metoder) - Enkel uttrekking av ett felt:

- `get_symbols_total()` - Pakker ut `data.total`
- `get_symbol_double()` - Pakker ut `data.value`
- `get_symbol_integer()` - Pakker ut `data.value`
- `get_symbol_string()` - Pakker ut `data.value`
- `get_positions_total()` - Pakker ut `data.total_positions`
- `close_order()` - Pakker ut `data.returned_code`
- `calculate_margin()` - Pakker ut `data.margin`
- `calculate_profit()` - Pakker ut `data.profit`

**INGEN verdi** (18 metoder) - Direkte gjennomslipp:

- `get_account_double()` - Kaller bare `account.account_info_double()`
- `get_account_integer()` - Kaller bare `account.account_info_integer()`
- `get_account_string()` - Kaller bare `account.account_info_string()`
- `symbol_exist()` - Kaller bare `account.symbol_exist()`
- `get_symbol_name()` - Kaller bare `account.symbol_name()`
- `symbol_select()` - Kaller bare `account.symbol_select()`
- `is_symbol_synchronized()` - Kaller bare `account.symbol_is_synchronized()`
- `get_opened_orders()` - Kaller bare `account.opened_orders()`
- `get_order_history()` - Kaller bare `account.order_history()`
- `get_positions_history()` - Kaller bare `account.positions_history()`
- `stream_trade_updates()` - Bare `yield data`
- `stream_position_profits()` - Bare `yield data`
- `stream_opened_tickets()` - Bare `yield data`
- `stream_transactions()` - Bare `yield data`

---

## Når du bruker MT5Service mot MT5Account

### Bruk MT5Service når:

- ✅ Metoden gir betydelig verdi (HØY/SVÆRT HØY fra listen over)
- ✅ Du trenger et renere API enn protobuf (datetime-konvertering, dataclasses)
- ✅ Du arbeider med MT5Sugar (mellomlagskrav)

### Bruk MT5Account direkte når:

- Metoden har INGEN/LAV verdi (direkte gjennomslipp eller enkel utpakking)
- Du trenger full kontroll over protobuf-strukturer
- Ytelse er kritisk (unngå ekstra lag)
- Metoden ikke finnes i MT5Service

**Få tilgang til MT5Account fra MT5Service:**

```python
account = service.get_account()
# Kall nå lavnivåmetoder direkte
```

---

## Bruksmønster

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Lavnivå gRPC-klient
from pymt5.mt5_service import MT5Service  # Mellomnivå-innpakning
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Opprett MT5Account (lavnivå gRPC-klient)
    account = MT5Account(
        user=12345678,  # MT5-loginnummer
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # standard "mt5.mrpc.pro:443"
        id_=uuid4()  # valgfri UUID for terminalinstans
    )

    # 2. Koble til MT5-server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 broker-server/klyngenavn
        base_chart_symbol="EURUSD",  # symbol for diagraminitialisering
        timeout_seconds=120
    )

    # 3. Pakk inn i MT5Service (mellomnivå)
    service = MT5Service(account)

    # 4. Bruk metoder med HØY verdi
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Egenkapital: ${summary.equity:.2f}")

    # 5. For metoder med INGEN verdi, vurder å kalle Account direkte
    # I stedet for: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direkte kall: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Lukk tilkoblingen når du er ferdig
    await account.disconnect()

asyncio.run(main())
```

---

## Komplett metodeindeks

### 1. Kontoinformasjon (4 metoder)

**Oversikt:** [Account_Information.md](./1.%20Account_Information.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HØY | Samler 5 RPC-kall + datetime-konvertering |
| `get_account_double()` | ⚪ INGEN | Gjennomslipp: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ INGEN | Gjennomslipp: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ INGEN | Gjennomslipp: `return await account.account_info_string()` |

---

### 2. Symbolinformasjon (13 metoder)

**Oversikt:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ SVÆRT HØY | Samler 17 felt + pakker ut protobuf-liste |
| `get_symbol_tick()` | ✅ HØY | Unix-tidsstempel → datetime + pakker ut 8 felt |
| `get_symbol_session_quote()` | ✅ HØY | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HØY | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MIDDELS | Pakker ut protobuf + oppretter dataclass |
| `get_symbols_total()` | ⚪ LAV | Pakker ut `data.total` fra protobuf |
| `get_symbol_double()` | ⚪ LAV | Pakker ut `data.value` fra protobuf |
| `get_symbol_integer()` | ⚪ LAV | Pakker ut `data.value` fra protobuf |
| `get_symbol_string()` | ⚪ LAV | Pakker ut `data.value` fra protobuf |
| `symbol_exist()` | ⚪ INGEN | Gjennomslipp: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ INGEN | Gjennomslipp: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ INGEN | Gjennomslipp: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ INGEN | Gjennomslipp: `return await account.symbol_is_synchronized()` |

---

### 3. Posisjoner og ordre (5 metoder)

**Oversikt:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MIDDELS | Konverterer protobuf repeated → Python-lister |
| `get_positions_total()` | ⚪ LAV | Pakker ut `data.total_positions` fra protobuf |
| `get_opened_orders()` | ⚪ INGEN | Gjennomslipp: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ INGEN | Gjennomslipp: `return await account.order_history()` |
| `get_positions_history()` | ⚪ INGEN | Gjennomslipp: `return await account.positions_history()` |

---

### 4. Markedsdybde (3 metoder)

**Oversikt:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HØY | Konverterer protobuf repeated → List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ MIDDELS | Pakker ut `data.opened_successfully` fra protobuf |
| `unsubscribe_market_depth()` | ⚪ MIDDELS | Pakker ut `data.closed_successfully` fra protobuf |

---

### 5. Handelsoperasjoner (6 metoder)

**Oversikt:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `check_order()` | ✅ SVÆRT HØY | Trekker ut dypt nestet `mql_trade_check_result` → OrderCheckResult (8 felt) |
| `place_order()` | ✅ HØY | Flater ut 10 protobuf-felt → OrderResult dataclass |
| `modify_order()` | ✅ HØY | Flater ut 10 protobuf-felt → OrderResult dataclass |
| `close_order()` | ⚪ LAV | Pakker ut `data.returned_code` fra protobuf → int |
| `calculate_margin()` | ⚪ LAV | Pakker ut `data.margin` fra protobuf → float |
| `calculate_profit()` | ⚪ LAV | Pakker ut `data.profit` fra protobuf → float |

---

### 6. Strømmemetoder (5 asynkrone generatorer)

**Oversikt:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metode | Verdi | Hva den gjør |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HØY | Konverterer protobuf Timestamp → datetime + oppretter SymbolTick dataclass (8 felt) |
| `stream_trade_updates()` | ⚪ INGEN | Gjennomslipp: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ INGEN | Gjennomslipp: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ INGEN | Gjennomslipp: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ INGEN | Gjennomslipp: `async for data in account.on_trade_transaction(): yield data` |

---

## Beste praksis

### 1. Bruk metoder med HØY verdi

```python
# BRA - bruk metoder som gir reell verdi
summary = await service.get_account_summary()  # Samler 5 RPC-kall
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Samler 17 felt
result = await service.check_order(request)  # Trekker ut dypt nestet protobuf

# VURDER - for metoder med INGEN verdi, kall Account direkte
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# I stedet for: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Valider handelsoperasjoner

```python
# Bruk ALLTID check_order() før place_order() - den har SVÆRT HØY verdi!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Suksess! Ordre: {result.order}")
```

### 3. Håndter feil

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Feil: {e}")
```

### 4. Bruk avbrytelseshendelser for strømmer

```python
import asyncio

cancel_event = asyncio.Event()

# Bruk stream_ticks() med HØY verdi
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time er allerede datetime!
    if should_stop:
        cancel_event.set()
```

---


**Velg ut fra faktisk behandlingsverdi, ikke bare API-nivå!**
