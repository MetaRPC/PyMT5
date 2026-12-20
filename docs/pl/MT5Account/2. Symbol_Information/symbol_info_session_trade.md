# Pobieranie godzin sesji handlowych symbolu

> **Żądanie:** pobierz godziny rozpoczęcia i zakończenia sesji handlowej dla symbolu.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_session_trade(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoSessionTrade` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera godziny rozpoczęcia i zakończenia sesji handlowej dla symbolu w konkretnym dniu tygodnia.
* **Dlaczego jest potrzebna.** Dowiedz się, kiedy możesz składać transakcje dla symboli, zrozum godziny handlu względem godzin notowań.
* **Kiedy używać.** Użyj, aby sprawdzić, kiedy handel jest dozwolony, zweryfikować godziny składania zleceń, zaplanować harmonogramy automatycznego handlu.

---

## 🎯 Cel

Użyj jej, aby odpytać harmonogramy sesji handlowych:

* Pobierz godziny sesji handlowej symbolu dla każdego dnia
* Sprawdź, kiedy dozwolone jest składanie zleceń
* Zweryfikuj godziny handlu względem godzin notowań
* Zaplanuj harmonogramy automatycznego handlu
* Zrozum przerwy między sesjami
* Koordynuj z godzinami rynku

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_session_trade - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Dane wejściowe

| Parametr        | Typ                       | Opis                         |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | Nazwa symbolu                |
| `day_of_week`   | `DayOfWeek` (enum)        | Dzień tygodnia (SUNDAY, MONDAY itd.) |
| `session_index` | `int` (required)          | Indeks sesji (zwykle 0 dla sesji głównej) |
| `deadline`    | `datetime` (optional)     | Deadline dla wywołania gRPC (data i czas UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji |

---

## ⬆️ Wynik

| Pole    | Typ         | Typ Python  | Opis                  |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | Godzina rozpoczęcia sesji (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | Godzina zakończenia sesji (google.protobuf.Timestamp)   |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoSessionTradeData` z polami `from` i `to` typu Timestamp.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python użyj stałych bezpośrednio z modułu market_info.

### `DayOfWeek`

Zdefiniowano w `mt5-term-api-market-info.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SUNDAY` | 0 | Niedziela |
| `MONDAY` | 1 | Poniedziałek |
| `TUESDAY` | 2 | Wtorek |
| `WEDNESDAY` | 3 | Środa |
| `THURSDAY` | 4 | Czwartek |
| `FRIDAY` | 5 | Piątek |
| `SATURDAY` | 6 | Sobota |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz sesję handlową poniedziałku
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Godziny handlu: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Format Timestamp:** Pola `from` i `to` to obiekty `google.protobuf.Timestamp` z atrybutami `seconds` i `nanos`.
* **Interpretacja czasu:** Czasy reprezentują sekundy od północy (00:00) dla określonego dnia.
* **Indeks sesji:** Większość symboli ma jedną sesję główną (indeks 0). Niektóre mogą mieć wiele sesji (przerwy obiadowe itd.).
* **Wiele sesji:** Jeśli symbol ma wiele sesji handlowych dziennie, użyj różnych wartości session_index (0, 1, 2...).
* **Strefa czasowa:** Czasy są w strefie czasowej serwera brokera, nie w UTC.
* **Brak sesji:** Jeśli sesja nie istnieje, metoda może zwrócić błąd lub zerowe znaczniki czasu.
* **Sesje handlowe a notowań:** Sesje handlowe (gdy można składać zlecenia) mogą różnić się od sesji notowań (gdy ceny są aktualizowane). Użyj obu metod, aby zrozumieć pełny harmonogram rynku.

---

## 🔗 Przykłady użycia

### 1) Pobierz sesję handlową poniedziałku

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz sesję handlową poniedziałku
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesja handlowa poniedziałku:")
print(f"  Od: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Do: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Pobierz wszystkie tygodniowe sesje handlowe

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Niedziela",
    market_info_pb2.MONDAY: "Poniedziałek",
    market_info_pb2.TUESDAY: "Wtorek",
    market_info_pb2.WEDNESDAY: "Środa",
    market_info_pb2.THURSDAY: "Czwartek",
    market_info_pb2.FRIDAY: "Piątek",
    market_info_pb2.SATURDAY: "Sobota"
}

print("Sesje handlowe EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Brak sesji")
```

### 3) Porównaj sesje handlowe i notowań

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz sesję handlową
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Pobierz sesję notowań
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesje poniedziałku dla XAUUSD:")
print(f"  Handel: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Notowania: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  Sesje handlowe i notowań różnią się!")
```

### 4) Sprawdź, czy handel jest teraz dozwolony

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Sprawdź, czy handel jest dozwolony w bieżącym czasie"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # Monday=1 w datetime, Monday=1 w enum
    if day_of_week == 7:  # Niedziela
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Bieżący czas w sekundach od północy
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Sprawdź, czy mieści się w sesji handlowej
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Użycie
if await is_trading_allowed(account, "EURUSD"):
    print("Handel jest DOZWOLONY")
else:
    print("Handel jest ZAMKNIĘTY")
```

### 5) Pobierz wszystkie sesje dla dnia (wiele sesji)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Pobierz wszystkie sesje handlowe symbolu dla konkretnego dnia"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maksymalnie 10 sesji
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Sprawdź, czy sesja jest prawidłowa
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Użycie
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Znaleziono {len(sessions)} sesji handlowych:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesja {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Pobierz sesję z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sesja pobrana pomyślnie")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

---

## 📚 Zobacz także

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Pobierz godziny sesji notowań
* [symbol_info_integer](./symbol_info_integer.md) - Pobierz inne właściwości całkowite symbolu
* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double symbolu
