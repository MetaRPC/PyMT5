# MT5Service - Przegląd API poziomu pośredniego

---

## ⚠️ Kluczowe zrozumienie

**MT5Service to middleware architektoniczny** - znajduje się pomiędzy MT5Account (gRPC protobuf) a MT5Sugar (logika biznesowa).

### Architektura trójwarstwowa:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  WYSOKI                                      │
│ Logika biznesowa, gotowe wzorce, operacje jednolinijkowe │
└────────────────────┬─────────────────────────────────────┘
                     │  używa metod Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  ŚREDNI  ← jesteś tutaj                    │
│ Rozpakowuje protobuf do dataclass                        │
│ (część metod dodaje wartość, część to pass-through)      │
└────────────────────┬─────────────────────────────────────┘
                     │  wywołuje metody Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  NISKI                                     │
│ Bezpośrednie wywołania gRPC, zwraca obiekty Data protobuf│
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Realna ocena wartości

**Nie wszystkie metody MT5Service dodają taką samą wartość:**

- ✅ **Wartość WYSOKA/BARDZO WYSOKA** - złożone rozpakowywanie protobuf + konwersja do dataclass

- ⚪ **Wartość ŚREDNIA/NISKA** - proste wyodrębnianie pól protobuf

- ⚪ **BRAK wartości** - bezpośredni pass-through (`return await account.method()` lub `yield data`)

**Kluczowy wniosek:** MT5Service istnieje przede wszystkim ze względu na **potrzeby architektoniczne MT5Sugar**. W przypadku bezpośredniego użycia oceń rzeczywistą wartość przetwarzania każdej metody.

---

## Szybka nawigacja - przegląd sekcji

### [1. Informacje o koncie](./1.%20Account_Information.md)

**4 metody** - saldo/equity/depozyt/dźwignia konta

- ✅ 1 wartość WYSOKA: `get_account_summary()` - agreguje 5 wywołań RPC + konwersja datetime

- ⚪ 3 BRAK wartości: proste wrappery pass-through dla spójności architektonicznej

### [2. Informacje o symbolach](./2.%20Symbol_Information.md)

**13 metod** - właściwości symboli, notowania, warunki handlowe

- ✅ 9 metod ma wartość - MT5Account zwraca dane protobuf wymagające rozpakowania (od BARDZO WYSOKIEJ do NISKIEJ)
- ⚪ 4 metody BRAK wartości - bezpośredni pass-through dla spójności architektonicznej

### [3. Pozycje i zlecenia](./3.%20Positions_Orders.md)

**5 metod** - otwarte pozycje, zlecenia oczekujące, historia

- ✅ 1 wartość ŚREDNIA: `get_opened_tickets()` - konwertuje protobuf repeated → listy Python

- ⚪ 1 wartość NISKA: proste rozpakowywanie

- ⚪ 3 BRAK wartości: bezpośredni pass-through

### [4. Głębokość rynku](./4.%20Market_Depth.md)

**3 metody** - notowania Level II, arkusz zleceń (DOM)

- ✅ 1 wartość WYSOKA: `get_market_depth()` - konwertuje protobuf repeated → List[BookInfo]

- ⚪ 2 wartość ŚREDNIA: proste rozpakowywanie bool

### [5. Operacje handlowe](./5.%20Trading_Operations.md)

**6 metod** - realizacja zleceń, obliczenia depozytu

- ✅ 1 wartość BARDZO WYSOKA: `check_order()` - wyodrębnia głęboko zagnieżdżoną strukturę protobuf

- ✅ 2 wartość WYSOKA: `place_order()`, `modify_order()` - spłaszczają 10 pól → dataclass

- ⚪ 3 wartość NISKA: proste wyodrębnianie pojedynczego pola

### [6. Metody streamingu](./6.%20Streaming_Methods.md)

**5 generatorów asynchronicznych** - ticki, transakcje, zyski w czasie rzeczywistym

- ✅ 1 wartość WYSOKA: `stream_ticks()` - konwersja datetime + utworzenie dataclass

- ⚪ 4 BRAK wartości: bezpośredni pass-through (`yield data`)

---

## Wszystkie 36 metod - pogrupowane według wartości

### ✅ Metody warte bezpośredniego użycia

**Wartość BARDZO WYSOKA** (1 metoda):

- `check_order()` - wyodrębnia głęboko zagnieżdżony `mql_trade_check_result` → OrderCheckResult

**Wartość WYSOKA** (7 metod):

- `get_account_summary()` - agreguje 5 wywołań RPC + konwersja datetime
- `get_symbol_params_many()` - agreguje 17 pól + rozpakowuje listę protobuf
- `get_symbol_tick()` - znacznik czasu Unix → datetime + rozpakowuje 8 pól
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - spłaszcza 10 pól protobuf → dataclass OrderResult
- `modify_order()` - spłaszcza 10 pól protobuf → dataclass OrderResult
- `get_market_depth()` - konwertuje protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - konwertuje protobuf Timestamp → datetime + dataclass SymbolTick

**Wartość ŚREDNIA** (3 metody):

- `get_symbol_margin_rate()` - rozpakowuje protobuf + tworzy dataclass
- `get_opened_tickets()` - konwertuje protobuf repeated → listy Python
- `subscribe_market_depth()` - rozpakowuje `data.opened_successfully` z protobuf
- `unsubscribe_market_depth()` - rozpakowuje `data.closed_successfully` z protobuf

### ⚪ Metody o minimalnej wartości lub bez wartości

**Wartość NISKA** (8 metod) - proste wyodrębnianie pojedynczego pola:

- `get_symbols_total()` - rozpakowuje `data.total`
- `get_symbol_double()` - rozpakowuje `data.value`
- `get_symbol_integer()` - rozpakowuje `data.value`
- `get_symbol_string()` - rozpakowuje `data.value`
- `get_positions_total()` - rozpakowuje `data.total_positions`
- `close_order()` - rozpakowuje `data.returned_code`
- `calculate_margin()` - rozpakowuje `data.margin`
- `calculate_profit()` - rozpakowuje `data.profit`

**BRAK wartości** (18 metod) - bezpośredni pass-through:

- `get_account_double()` - po prostu wywołuje `account.account_info_double()`
- `get_account_integer()` - po prostu wywołuje `account.account_info_integer()`
- `get_account_string()` - po prostu wywołuje `account.account_info_string()`
- `symbol_exist()` - po prostu wywołuje `account.symbol_exist()`
- `get_symbol_name()` - po prostu wywołuje `account.symbol_name()`
- `symbol_select()` - po prostu wywołuje `account.symbol_select()`
- `is_symbol_synchronized()` - po prostu wywołuje `account.symbol_is_synchronized()`
- `get_opened_orders()` - po prostu wywołuje `account.opened_orders()`
- `get_order_history()` - po prostu wywołuje `account.order_history()`
- `get_positions_history()` - po prostu wywołuje `account.positions_history()`
- `stream_trade_updates()` - po prostu `yield data`
- `stream_position_profits()` - po prostu `yield data`
- `stream_opened_tickets()` - po prostu `yield data`
- `stream_transactions()` - po prostu `yield data`

---

## Kiedy używać MT5Service, a kiedy MT5Account

### Używaj MT5Service, gdy:

- ✅ metoda dodaje znaczącą wartość (WYSOKA/BARDZO WYSOKA z powyższej listy)
- ✅ potrzebujesz czystszego API niż protobuf (konwersja datetime, dataclass)
- ✅ pracujesz z MT5Sugar (wymóg architektoniczny)

### Używaj MT5Account bezpośrednio, gdy:

- metoda ma wartość BRAK/NISKA (bezpośredni pass-through lub proste rozpakowywanie)
- potrzebujesz pełnej kontroli nad strukturami protobuf
- wydajność jest krytyczna (unikanie dodatkowej warstwy)
- metoda niedostępna w MT5Service

**Dostęp do MT5Account z MT5Service:**

```python
account = service.get_account()
# Teraz wywołuj metody niskiego poziomu bezpośrednio
```

---

## Wzorzec użycia

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Klient gRPC niskiego poziomu
from pymt5.mt5_service import MT5Service  # Wrapper poziomu pośredniego
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Utwórz MT5Account (klient gRPC niskiego poziomu)
    account = MT5Account(
        user=12345678,  # Numer logowania MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # domyślnie "mt5.mrpc.pro:443"
        id_=uuid4()  # opcjonalny UUID dla instancji terminala
    )

    # 2. Połącz się z serwerem MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Nazwa serwera/klastra brokera MT5
        base_chart_symbol="EURUSD",  # symbol do inicjalizacji wykresu
        timeout_seconds=120
    )

    # 3. Opakuj w MT5Service (poziom pośredni)
    service = MT5Service(account)

    # 4. Użyj metod o wartości WYSOKIEJ
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Dla metod BRAK wartości rozważ bezpośrednie wywołanie Account
    # Zamiast: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Wywołanie bezpośrednie: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Zamknij połączenie po zakończeniu
    await account.disconnect()

asyncio.run(main())
```

---

## Pełny indeks metod

### 1. Informacje o koncie (4 metody)

**Przegląd:** [Account_Information.md](./1.%20Account_Information.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `get_account_summary()` | ✅ WYSOKA | Agreguje 5 wywołań RPC + konwersja datetime |
| `get_account_double()` | ⚪ BRAK | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ BRAK | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ BRAK | Pass-through: `return await account.account_info_string()` |

---

### 2. Informacje o symbolach (13 metod)

**Przegląd:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ BARDZO WYSOKA | Agreguje 17 pól + rozpakowuje listę protobuf |
| `get_symbol_tick()` | ✅ WYSOKA | Znacznik czasu Unix → datetime + rozpakowuje 8 pól |
| `get_symbol_session_quote()` | ✅ WYSOKA | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ WYSOKA | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ ŚREDNIA | Rozpakowuje protobuf + tworzy dataclass |
| `get_symbols_total()` | ⚪ NISKA | Rozpakowuje `data.total` z protobuf |
| `get_symbol_double()` | ⚪ NISKA | Rozpakowuje `data.value` z protobuf |
| `get_symbol_integer()` | ⚪ NISKA | Rozpakowuje `data.value` z protobuf |
| `get_symbol_string()` | ⚪ NISKA | Rozpakowuje `data.value` z protobuf |
| `symbol_exist()` | ⚪ BRAK | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ BRAK | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ BRAK | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ BRAK | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Pozycje i zlecenia (5 metod)

**Przegląd:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ ŚREDNIA | Konwertuje protobuf repeated → listy Python |
| `get_positions_total()` | ⚪ NISKA | Rozpakowuje `data.total_positions` z protobuf |
| `get_opened_orders()` | ⚪ BRAK | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ BRAK | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ BRAK | Pass-through: `return await account.positions_history()` |

---

### 4. Głębokość rynku (3 metody)

**Przegląd:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `get_market_depth()` | ✅ WYSOKA | Konwertuje protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ ŚREDNIA | Rozpakowuje `data.opened_successfully` z protobuf |
| `unsubscribe_market_depth()` | ⚪ ŚREDNIA | Rozpakowuje `data.closed_successfully` z protobuf |

---

### 5. Operacje handlowe (6 metod)

**Przegląd:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `check_order()` | ✅ BARDZO WYSOKA | Wyodrębnia głęboko zagnieżdżony `mql_trade_check_result` → OrderCheckResult (8 pól) |
| `place_order()` | ✅ WYSOKA | Spłaszcza 10 pól protobuf → dataclass OrderResult |
| `modify_order()` | ✅ WYSOKA | Spłaszcza 10 pól protobuf → dataclass OrderResult |
| `close_order()` | ⚪ NISKA | Rozpakowuje `data.returned_code` z protobuf → int |
| `calculate_margin()` | ⚪ NISKA | Rozpakowuje `data.margin` z protobuf → float |
| `calculate_profit()` | ⚪ NISKA | Rozpakowuje `data.profit` z protobuf → float |

---

### 6. Metody streamingu (5 generatorów asynchronicznych)

**Przegląd:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metoda | Wartość | Co robi |
|--------|-------|--------------|
| `stream_ticks()` | ✅ WYSOKA | Konwertuje protobuf Timestamp → datetime + tworzy dataclass SymbolTick (8 pól) |
| `stream_trade_updates()` | ⚪ BRAK | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ BRAK | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ BRAK | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ BRAK | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Najlepsze praktyki

### 1. Używaj metod o wartości WYSOKIEJ

```python
# DOBRZE - używaj metod, które dodają realną wartość
summary = await service.get_account_summary()  # Agreguje 5 wywołań RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Agreguje 17 pól
result = await service.check_order(request)  # Wyodrębnia głęboko zagnieżdżony protobuf

# ROZWAŻ - dla metod BRAK wartości wywołuj Account bezpośrednio
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Zamiast: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Waliduj operacje handlowe

```python
# ZAWSZE używaj check_order() przed place_order() - ma BARDZO WYSOKĄ wartość!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Sukces! Zlecenie: {result.order}")
```

### 3. Obsługuj błędy

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Błąd: {e}")
```

### 4. Używaj zdarzeń anulowania dla streamów

```python
import asyncio

cancel_event = asyncio.Event()

# Użyj stream_ticks() o wartości WYSOKIEJ
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time jest już typu datetime!
    if should_stop:
        cancel_event.set()
```

---


**Wybieraj mądrze na podstawie rzeczywistej wartości przetwarzania, a nie tylko poziomu API!**
