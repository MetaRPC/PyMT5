# MT5Service - Übersicht des API der mittleren Ebene

---

## ⚠️ Kritisches Verständnis

**MT5Service ist eine architektonische Middleware** - sie liegt zwischen MT5Account (gRPC protobuf) und MT5Sugar (Business-Logik).

### Dreischichtige Architektur:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HOCH                                        │
│ Business-Logik, fertige Muster, Operationen in einer Zeile│
└────────────────────┬─────────────────────────────────────┘
                     │  nutzt Service-Methoden
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MITTEL     ← Sie sind hier                │
│ Entpackt protobuf in Dataclasses                         │
│ (einige Methoden bieten Mehrwert, einige reichen durch)  │
└────────────────────┬─────────────────────────────────────┘
                     │  ruft Account-Methoden auf
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  NIEDRIG                                   │
│ Direkte gRPC-Aufrufe, gibt protobuf-Data-Objekte zurück   │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5-Terminal
```

### Realitätscheck des Werts

**Nicht alle MT5Service-Methoden bieten denselben Mehrwert:**

- ✅ **HOHER/SEHR HOHER Wert** - Komplexes protobuf-Entpacken + Dataclass-Konvertierung

- ⚪ **MITTLERER/NIEDRIGER Wert** - Einfaches Extrahieren eines protobuf-Felds

- ⚪ **KEIN Wert** - Direktes Durchreichen (`return await account.method()` oder `yield data`)

**Wesentliche Erkenntnis:** MT5Service existiert in erster Linie für die **architektonischen Bedürfnisse von MT5Sugar**. Bewerten Sie für die direkte Nutzung den tatsächlichen Verarbeitungswert jeder Methode.

---

## Schnellnavigation - Abschnittsübersichten

### [1. Kontoinformationen](./1.%20Account_Information.md)

**4 Methoden** - Kontostand/Equity/Margin/Hebel des Kontos

- ✅ 1 Methode mit HOHEM Wert: `get_account_summary()` - aggregiert 5 RPC-Aufrufe + datetime-Konvertierung

- ⚪ 3 Methoden ohne Wert: einfache Durchreiche-Wrapper für die architektonische Konsistenz

### [2. Symbolinformationen](./2.%20Symbol_Information.md)

**13 Methoden** - Symboleigenschaften, Kurse, Handelsbedingungen

- ✅ 9 Methoden haben einen Wert - MT5Account gibt protobuf Data zurück, das entpackt werden muss (von SEHR HOCH bis NIEDRIG)
- ⚪ 4 Methoden ohne Wert - Direktes Durchreichen für die architektonische Konsistenz

### [3. Positionen und Orders](./3.%20Positions_Orders.md)

**5 Methoden** - Offene Positionen, Pending-Orders, Historie

- ✅ 1 Methode mit MITTLEREM Wert: `get_opened_tickets()` - konvertiert protobuf repeated → Python-Listen

- ⚪ 1 Methode mit NIEDRIGEM Wert: einfaches Entpacken

- ⚪ 3 Methoden ohne Wert: Direktes Durchreichen

### [4. Market Depth](./4.%20Market_Depth.md)

**3 Methoden** - Level-II-Kurse, Orderbuch (DOM)

- ✅ 1 Methode mit HOHEM Wert: `get_market_depth()` - konvertiert protobuf repeated → List[BookInfo]

- ⚪ 2 Methoden mit MITTLEREM Wert: einfaches bool-Entpacken

### [5. Handelsoperationen](./5.%20Trading_Operations.md)

**6 Methoden** - Order-Ausführung, Margin-Berechnungen

- ✅ 1 Methode mit SEHR HOHEM Wert: `check_order()` - extrahiert eine tief verschachtelte protobuf-Struktur

- ✅ 2 Methoden mit HOHEM Wert: `place_order()`, `modify_order()` - flachen 10 Felder → Dataclass ab

- ⚪ 3 Methoden mit NIEDRIGEM Wert: einfaches Extrahieren eines einzelnen Felds

### [6. Streaming-Methoden](./6.%20Streaming_Methods.md)

**5 asynchrone Generatoren** - Echtzeit-Ticks, Trades, Gewinne

- ✅ 1 Methode mit HOHEM Wert: `stream_ticks()` - datetime-Konvertierung + Dataclass-Erstellung

- ⚪ 4 Methoden ohne Wert: Direktes Durchreichen (`yield data`)

---

## Alle 36 Methoden - Gruppiert nach Wert

### ✅ Methoden, die sich zur direkten Nutzung lohnen

**SEHR HOHER Wert** (1 Methode):

- `check_order()` - Extrahiert das tief verschachtelte `mql_trade_check_result` → OrderCheckResult

**HOHER Wert** (7 Methoden):

- `get_account_summary()` - Aggregiert 5 RPC-Aufrufe + datetime-Konvertierung
- `get_symbol_params_many()` - Aggregiert 17 Felder + entpackt protobuf-Liste
- `get_symbol_tick()` - Unix-Timestamp → datetime + entpackt 8 Felder
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Flacht 10 protobuf-Felder ab → OrderResult-Dataclass
- `modify_order()` - Flacht 10 protobuf-Felder ab → OrderResult-Dataclass
- `get_market_depth()` - Konvertiert protobuf repeated → List[BookInfo]-Dataclass
- `stream_ticks()` - Konvertiert protobuf Timestamp → datetime + SymbolTick-Dataclass

**MITTLERER Wert** (3 Methoden):

- `get_symbol_margin_rate()` - Entpackt protobuf + erstellt Dataclass
- `get_opened_tickets()` - Konvertiert protobuf repeated → Python-Listen
- `subscribe_market_depth()` - Entpackt `data.opened_successfully` aus protobuf
- `unsubscribe_market_depth()` - Entpackt `data.closed_successfully` aus protobuf

### ⚪ Methoden mit minimalem/keinem Wert

**NIEDRIGER Wert** (8 Methoden) - Einfaches Extrahieren eines einzelnen Felds:

- `get_symbols_total()` - Entpackt `data.total`
- `get_symbol_double()` - Entpackt `data.value`
- `get_symbol_integer()` - Entpackt `data.value`
- `get_symbol_string()` - Entpackt `data.value`
- `get_positions_total()` - Entpackt `data.total_positions`
- `close_order()` - Entpackt `data.returned_code`
- `calculate_margin()` - Entpackt `data.margin`
- `calculate_profit()` - Entpackt `data.profit`

**KEIN Wert** (18 Methoden) - Direktes Durchreichen:

- `get_account_double()` - Ruft nur `account.account_info_double()` auf
- `get_account_integer()` - Ruft nur `account.account_info_integer()` auf
- `get_account_string()` - Ruft nur `account.account_info_string()` auf
- `symbol_exist()` - Ruft nur `account.symbol_exist()` auf
- `get_symbol_name()` - Ruft nur `account.symbol_name()` auf
- `symbol_select()` - Ruft nur `account.symbol_select()` auf
- `is_symbol_synchronized()` - Ruft nur `account.symbol_is_synchronized()` auf
- `get_opened_orders()` - Ruft nur `account.opened_orders()` auf
- `get_order_history()` - Ruft nur `account.order_history()` auf
- `get_positions_history()` - Ruft nur `account.positions_history()` auf
- `stream_trade_updates()` - Nur `yield data`
- `stream_position_profits()` - Nur `yield data`
- `stream_opened_tickets()` - Nur `yield data`
- `stream_transactions()` - Nur `yield data`

---

## Wann MT5Service, wann MT5Account verwenden

### Verwenden Sie MT5Service, wenn:

- ✅ Die Methode einen erheblichen Mehrwert bietet (HOCH/SEHR HOCH aus der Liste oben)
- ✅ Sie eine sauberere API als protobuf benötigen (datetime-Konvertierung, Dataclasses)
- ✅ Sie mit MT5Sugar arbeiten (architektonische Anforderung)

### Verwenden Sie MT5Account direkt, wenn:

- Die Methode KEINEN/NIEDRIGEN Wert hat (direktes Durchreichen oder einfaches Entpacken)
- Sie volle Kontrolle über die protobuf-Strukturen benötigen
- die Performance kritisch ist (die zusätzliche Schicht vermeiden)
- die Methode in MT5Service nicht verfügbar ist

**Zugriff auf MT5Account von MT5Service aus:**

```python
account = service.get_account()
# Jetzt können Low-Level-Methoden direkt aufgerufen werden
```

---

## Nutzungsmuster

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Low-Level-gRPC-Client
from pymt5.mt5_service import MT5Service  # Wrapper der mittleren Ebene
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account erstellen (Low-Level-gRPC-Client)
    account = MT5Account(
        user=12345678,  # MT5-Login-Nummer
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # Standard "mt5.mrpc.pro:443"
        id_=uuid4()  # optionale UUID für die Terminal-Instanz
    )

    # 2. Mit dem MT5-Server verbinden
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Name des MT5-Broker-Servers/-Clusters
        base_chart_symbol="EURUSD",  # Symbol für die Chart-Initialisierung
        timeout_seconds=120
    )

    # 3. In MT5Service einwickeln (mittlere Ebene)
    service = MT5Service(account)

    # 4. Methoden mit HOHEM Wert verwenden
    summary = await service.get_account_summary()
    print(f"Kontostand: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Für Methoden OHNE Wert den direkten Aufruf von Account erwägen
    # Statt: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Direkter Aufruf: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Verbindung nach Abschluss schließen
    await account.disconnect()

asyncio.run(main())
```

---

## Vollständiger Methodenindex

### 1. Kontoinformationen (4 Methoden)

**Übersicht:** [Account_Information.md](./1.%20Account_Information.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HOCH | Aggregiert 5 RPC-Aufrufe + datetime-Konvertierung |
| `get_account_double()` | ⚪ KEINER | Durchreichen: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ KEINER | Durchreichen: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ KEINER | Durchreichen: `return await account.account_info_string()` |

---

### 2. Symbolinformationen (13 Methoden)

**Übersicht:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ SEHR HOCH | Aggregiert 17 Felder + entpackt protobuf-Liste |
| `get_symbol_tick()` | ✅ HOCH | Unix-Timestamp → datetime + entpackt 8 Felder |
| `get_symbol_session_quote()` | ✅ HOCH | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HOCH | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MITTEL | Entpackt protobuf + erstellt Dataclass |
| `get_symbols_total()` | ⚪ NIEDRIG | Entpackt `data.total` aus protobuf |
| `get_symbol_double()` | ⚪ NIEDRIG | Entpackt `data.value` aus protobuf |
| `get_symbol_integer()` | ⚪ NIEDRIG | Entpackt `data.value` aus protobuf |
| `get_symbol_string()` | ⚪ NIEDRIG | Entpackt `data.value` aus protobuf |
| `symbol_exist()` | ⚪ KEINER | Durchreichen: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ KEINER | Durchreichen: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ KEINER | Durchreichen: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ KEINER | Durchreichen: `return await account.symbol_is_synchronized()` |

---

### 3. Positionen und Orders (5 Methoden)

**Übersicht:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MITTEL | Konvertiert protobuf repeated → Python-Listen |
| `get_positions_total()` | ⚪ NIEDRIG | Entpackt `data.total_positions` aus protobuf |
| `get_opened_orders()` | ⚪ KEINER | Durchreichen: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ KEINER | Durchreichen: `return await account.order_history()` |
| `get_positions_history()` | ⚪ KEINER | Durchreichen: `return await account.positions_history()` |

---

### 4. Market Depth (3 Methoden)

**Übersicht:** [Market_Depth.md](./4.%20Market_Depth.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HOCH | Konvertiert protobuf repeated → List[BookInfo]-Dataclass |
| `subscribe_market_depth()` | ⚪ MITTEL | Entpackt `data.opened_successfully` aus protobuf |
| `unsubscribe_market_depth()` | ⚪ MITTEL | Entpackt `data.closed_successfully` aus protobuf |

---

### 5. Handelsoperationen (6 Methoden)

**Übersicht:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `check_order()` | ✅ SEHR HOCH | Extrahiert das tief verschachtelte `mql_trade_check_result` → OrderCheckResult (8 Felder) |
| `place_order()` | ✅ HOCH | Flacht 10 protobuf-Felder ab → OrderResult-Dataclass |
| `modify_order()` | ✅ HOCH | Flacht 10 protobuf-Felder ab → OrderResult-Dataclass |
| `close_order()` | ⚪ NIEDRIG | Entpackt `data.returned_code` aus protobuf → int |
| `calculate_margin()` | ⚪ NIEDRIG | Entpackt `data.margin` aus protobuf → float |
| `calculate_profit()` | ⚪ NIEDRIG | Entpackt `data.profit` aus protobuf → float |

---

### 6. Streaming-Methoden (5 asynchrone Generatoren)

**Übersicht:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Methode | Wert | Was sie tut |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HOCH | Konvertiert protobuf Timestamp → datetime + erstellt SymbolTick-Dataclass (8 Felder) |
| `stream_trade_updates()` | ⚪ KEINER | Durchreichen: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ KEINER | Durchreichen: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ KEINER | Durchreichen: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ KEINER | Durchreichen: `async for data in account.on_trade_transaction(): yield data` |

---

## Best Practices

### 1. Verwenden Sie Methoden mit HOHEM Wert

```python
# GUT - verwenden Sie Methoden, die echten Mehrwert bieten
summary = await service.get_account_summary()  # Aggregiert 5 RPC-Aufrufe
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggregiert 17 Felder
result = await service.check_order(request)  # Extrahiert tief verschachteltes protobuf

# ERWÄGEN - für Methoden OHNE Wert rufen Sie Account direkt auf
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Statt: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validieren Sie Handelsoperationen

```python
# Verwenden Sie STETS check_order() vor place_order() - es hat SEHR HOHEN Wert!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Erfolg! Order: {result.order}")
```

### 3. Behandeln Sie Fehler

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Fehler: {e}")
```

### 4. Verwenden Sie Cancellation-Events für Streams

```python
import asyncio

cancel_event = asyncio.Event()

# stream_ticks() mit HOHEM Wert verwenden
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time ist bereits datetime!
    if should_stop:
        cancel_event.set()
```

---


**Wählen Sie klug nach dem tatsächlichen Verarbeitungswert, nicht nur nach der API-Ebene!**
