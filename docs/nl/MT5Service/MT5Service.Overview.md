# MT5Service - Overzicht van de API op middenniveau

---

## ⚠️ Essentieel inzicht

**MT5Service is een architecturale middleware** - het bevindt zich tussen MT5Account (gRPC protobuf) en MT5Sugar (bedrijfslogica).

### Architectuur met drie lagen:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HOOG                                        │
│ Bedrijfslogica, kant-en-klare patronen, one-liners       │
└────────────────────┬─────────────────────────────────────┘
                     │  gebruikt Service-methoden
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MIDDEN  ← je bent hier                    │
│ Pakt protobuf uit in dataclasses                         │
│ (sommige methoden voegen waarde toe, andere geven door)  │
└────────────────────┬─────────────────────────────────────┘
                     │  roept Account-methoden aan
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LAAG                                      │
│ Directe gRPC-aanroepen, geeft protobuf-Data terug        │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Realistische beoordeling van de waarde

**Niet alle MT5Service-methoden voegen dezelfde waarde toe:**

- ✅ **HOGE/ZEER HOGE waarde** - Complexe protobuf-uitpakking + conversie naar dataclass

- ⚪ **GEMIDDELDE/LAGE waarde** - Eenvoudige extractie van protobuf-velden

- ⚪ **GEEN waarde** - Direct doorgeven (`return await account.method()` of `yield data`)

**Belangrijkste inzicht:** MT5Service bestaat vooral om te voldoen aan de **architecturale behoeften van MT5Sugar**. Evalueer voor direct gebruik de werkelijke verwerkingswaarde van elke methode.

---

## Snelle navigatie - Overzichten per sectie

### [1. Accountinformatie](./1.%20Account_Information.md)

**4 methoden** - Accountsaldo/equity/marge/hefboom

- ✅ 1 met HOGE waarde: `get_account_summary()` - combineert 5 RPC-aanroepen + datetime-conversie

- ⚪ 3 ZONDER waarde: Eenvoudige pass-through-wrappers voor architecturale consistentie

### [2. Symboolinformatie](./2.%20Symbol_Information.md)

**13 methoden** - Symbooleigenschappen, koersen, handelsvoorwaarden

- ✅ 9 methoden hebben waarde - MT5Account geeft protobuf-Data terug die uitgepakt moet worden (ZEER HOOG tot LAAG)
- ⚪ 4 methoden ZONDER waarde - Direct doorgeven voor architecturale consistentie

### [3. Posities en orders](./3.%20Positions_Orders.md)

**5 methoden** - Open posities, pending orders, historie

- ✅ 1 met GEMIDDELDE waarde: `get_opened_tickets()` - zet protobuf repeated om in Python-lijsten

- ⚪ 1 met LAGE waarde: Eenvoudig uitpakken

- ⚪ 3 ZONDER waarde: Direct doorgeven

### [4. Marktdiepte](./4.%20Market_Depth.md)

**3 methoden** - Level II-koersen, order book (DOM)

- ✅ 1 met HOGE waarde: `get_market_depth()` - zet protobuf repeated om in List[BookInfo]

- ⚪ 2 met GEMIDDELDE waarde: Eenvoudig uitpakken van bool

### [5. Handelsbewerkingen](./5.%20Trading_Operations.md)

**6 methoden** - Orderuitvoering, margeberekeningen

- ✅ 1 met ZEER HOGE waarde: `check_order()` - extraheert een diep geneste protobuf-structuur

- ✅ 2 met HOGE waarde: `place_order()`, `modify_order()` - maken 10 velden plat tot dataclass

- ⚪ 3 met LAGE waarde: Eenvoudige extractie van één veld

### [6. Streaming-methoden](./6.%20Streaming_Methods.md)

**5 async generators** - Real-time ticks, trades, winsten

- ✅ 1 met HOGE waarde: `stream_ticks()` - datetime-conversie + aanmaken van dataclass

- ⚪ 4 ZONDER waarde: Direct doorgeven (`yield data`)

---

## Alle 36 methoden - Gegroepeerd op waarde

### ✅ Methoden die het waard zijn om direct te gebruiken

**ZEER HOGE waarde** (1 methode):

- `check_order()` - Extraheert een diep genest `mql_trade_check_result` → OrderCheckResult

**HOGE waarde** (7 methoden):

- `get_account_summary()` - Combineert 5 RPC-aanroepen + datetime-conversie
- `get_symbol_params_many()` - Combineert 17 velden + pakt protobuf-lijst uit
- `get_symbol_tick()` - Unix-timestamp → datetime + pakt 8 velden uit
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Maakt 10 protobuf-velden plat tot OrderResult-dataclass
- `modify_order()` - Maakt 10 protobuf-velden plat tot OrderResult-dataclass
- `get_market_depth()` - Zet protobuf repeated om in List[BookInfo]-dataclass
- `stream_ticks()` - Zet protobuf Timestamp om in datetime + SymbolTick-dataclass

**GEMIDDELDE waarde** (3 methoden):

- `get_symbol_margin_rate()` - Pakt protobuf uit + maakt dataclass aan
- `get_opened_tickets()` - Zet protobuf repeated om in Python-lijsten
- `subscribe_market_depth()` - Pakt `data.opened_successfully` uit protobuf
- `unsubscribe_market_depth()` - Pakt `data.closed_successfully` uit protobuf

### ⚪ Methoden met minimale of geen waarde

**LAGE waarde** (8 methoden) - Eenvoudige extractie van één veld:

- `get_symbols_total()` - Pakt `data.total` uit
- `get_symbol_double()` - Pakt `data.value` uit
- `get_symbol_integer()` - Pakt `data.value` uit
- `get_symbol_string()` - Pakt `data.value` uit
- `get_positions_total()` - Pakt `data.total_positions` uit
- `close_order()` - Pakt `data.returned_code` uit
- `calculate_margin()` - Pakt `data.margin` uit
- `calculate_profit()` - Pakt `data.profit` uit

**GEEN waarde** (18 methoden) - Direct doorgeven:

- `get_account_double()` - Roept alleen `account.account_info_double()` aan
- `get_account_integer()` - Roept alleen `account.account_info_integer()` aan
- `get_account_string()` - Roept alleen `account.account_info_string()` aan
- `symbol_exist()` - Roept alleen `account.symbol_exist()` aan
- `get_symbol_name()` - Roept alleen `account.symbol_name()` aan
- `symbol_select()` - Roept alleen `account.symbol_select()` aan
- `is_symbol_synchronized()` - Roept alleen `account.symbol_is_synchronized()` aan
- `get_opened_orders()` - Roept alleen `account.opened_orders()` aan
- `get_order_history()` - Roept alleen `account.order_history()` aan
- `get_positions_history()` - Roept alleen `account.positions_history()` aan
- `stream_trade_updates()` - Alleen `yield data`
- `stream_position_profits()` - Alleen `yield data`
- `stream_opened_tickets()` - Alleen `yield data`
- `stream_transactions()` - Alleen `yield data`

---

## Wanneer MT5Service gebruiken en wanneer MT5Account

### Gebruik MT5Service wanneer:

- ✅ De methode aanzienlijke waarde toevoegt (HOOG/ZEER HOOG uit de lijst hierboven)
- ✅ Je een schonere API nodig hebt dan protobuf (datetime-conversie, dataclasses)
- ✅ Je met MT5Sugar werkt (architecturale vereiste)

### Gebruik MT5Account direct wanneer:

- De methode GEEN/LAGE waarde heeft (direct doorgeven of eenvoudig uitpakken)
- Je volledige controle over protobuf-structuren nodig hebt
- Prestaties kritiek zijn (vermijd een extra laag)
- De methode niet beschikbaar is in MT5Service

**MT5Account benaderen vanuit MT5Service:**

```python
account = service.get_account()
# Roep nu direct de methoden op laag niveau aan
```

---

## Gebruikspatroon

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # gRPC-client op laag niveau
from pymt5.mt5_service import MT5Service  # wrapper op middenniveau
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Maak MT5Account aan (gRPC-client op laag niveau)
    account = MT5Account(
        user=12345678,  # MT5-loginnummer
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # standaard "mt5.mrpc.pro:443"
        id_=uuid4()  # optionele UUID voor terminalinstantie
    )

    # 2. Maak verbinding met de MT5-server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # naam van de MT5-brokerserver/cluster
        base_chart_symbol="EURUSD",  # symbool voor grafiekinitialisatie
        timeout_seconds=120
    )

    # 3. Verpak in MT5Service (middenniveau)
    service = MT5Service(account)

    # 4. Gebruik methoden met HOGE waarde
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Overweeg voor methoden ZONDER waarde om Account direct aan te roepen
    # In plaats van: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Directe aanroep: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Sluit de verbinding als je klaar bent
    await account.disconnect()

asyncio.run(main())
```

---

## Volledige methode-index

### 1. Accountinformatie (4 methoden)

**Overzicht:** [Account_Information.md](./1.%20Account_Information.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HOOG | Combineert 5 RPC-aanroepen + datetime-conversie |
| `get_account_double()` | ⚪ GEEN | Direct doorgeven: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ GEEN | Direct doorgeven: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ GEEN | Direct doorgeven: `return await account.account_info_string()` |

---

### 2. Symboolinformatie (13 methoden)

**Overzicht:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ZEER HOOG | Combineert 17 velden + pakt protobuf-lijst uit |
| `get_symbol_tick()` | ✅ HOOG | Unix-timestamp → datetime + pakt 8 velden uit |
| `get_symbol_session_quote()` | ✅ HOOG | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HOOG | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ GEMIDDELD | Pakt protobuf uit + maakt dataclass aan |
| `get_symbols_total()` | ⚪ LAAG | Pakt `data.total` uit protobuf |
| `get_symbol_double()` | ⚪ LAAG | Pakt `data.value` uit protobuf |
| `get_symbol_integer()` | ⚪ LAAG | Pakt `data.value` uit protobuf |
| `get_symbol_string()` | ⚪ LAAG | Pakt `data.value` uit protobuf |
| `symbol_exist()` | ⚪ GEEN | Direct doorgeven: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ GEEN | Direct doorgeven: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ GEEN | Direct doorgeven: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ GEEN | Direct doorgeven: `return await account.symbol_is_synchronized()` |

---

### 3. Posities en orders (5 methoden)

**Overzicht:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ GEMIDDELD | Zet protobuf repeated om in Python-lijsten |
| `get_positions_total()` | ⚪ LAAG | Pakt `data.total_positions` uit protobuf |
| `get_opened_orders()` | ⚪ GEEN | Direct doorgeven: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ GEEN | Direct doorgeven: `return await account.order_history()` |
| `get_positions_history()` | ⚪ GEEN | Direct doorgeven: `return await account.positions_history()` |

---

### 4. Marktdiepte (3 methoden)

**Overzicht:** [Market_Depth.md](./4.%20Market_Depth.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HOOG | Zet protobuf repeated om in List[BookInfo]-dataclass |
| `subscribe_market_depth()` | ⚪ GEMIDDELD | Pakt `data.opened_successfully` uit protobuf |
| `unsubscribe_market_depth()` | ⚪ GEMIDDELD | Pakt `data.closed_successfully` uit protobuf |

---

### 5. Handelsbewerkingen (6 methoden)

**Overzicht:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `check_order()` | ✅ ZEER HOOG | Extraheert het diep geneste `mql_trade_check_result` → OrderCheckResult (8 velden) |
| `place_order()` | ✅ HOOG | Maakt 10 protobuf-velden plat tot OrderResult-dataclass |
| `modify_order()` | ✅ HOOG | Maakt 10 protobuf-velden plat tot OrderResult-dataclass |
| `close_order()` | ⚪ LAAG | Pakt `data.returned_code` uit protobuf → int |
| `calculate_margin()` | ⚪ LAAG | Pakt `data.margin` uit protobuf → float |
| `calculate_profit()` | ⚪ LAAG | Pakt `data.profit` uit protobuf → float |

---

### 6. Streaming-methoden (5 async generators)

**Overzicht:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Methode | Waarde | Wat het doet |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HOOG | Zet protobuf Timestamp om in datetime + maakt SymbolTick-dataclass aan (8 velden) |
| `stream_trade_updates()` | ⚪ GEEN | Direct doorgeven: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ GEEN | Direct doorgeven: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ GEEN | Direct doorgeven: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ GEEN | Direct doorgeven: `async for data in account.on_trade_transaction(): yield data` |

---

## Best practices

### 1. Gebruik methoden met HOGE waarde

```python
# GOED - gebruik methoden die echte waarde toevoegen
summary = await service.get_account_summary()  # Combineert 5 RPC-aanroepen
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Combineert 17 velden
result = await service.check_order(request)  # Extraheert diep geneste protobuf

# OVERWEEG - roep voor methoden ZONDER waarde Account direct aan
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# In plaats van: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Valideer handelsbewerkingen

```python
# Gebruik ALTIJD check_order() vóór place_order() - het heeft ZEER HOGE waarde!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Geslaagd! Order: {result.order}")
```

### 3. Handel fouten af

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Fout: {e}")
```

### 4. Gebruik cancellation events voor streams

```python
import asyncio

cancel_event = asyncio.Event()

# Gebruik stream_ticks() met HOGE waarde
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time is al datetime!
    if should_stop:
        cancel_event.set()
```

---


**Kies verstandig op basis van de werkelijke verwerkingswaarde, niet alleen op het API-niveau!**
