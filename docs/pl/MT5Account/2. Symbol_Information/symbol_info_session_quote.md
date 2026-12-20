# Pobieranie godzin sesji notowań symbolu

> **Żądanie:** pobierz godziny rozpoczęcia i zakończenia sesji notowań dla symbolu.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_session_quote(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoSessionQuote` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera godziny rozpoczęcia i zakończenia sesji notowań dla symbolu w konkretnym dniu tygodnia.
* **Dlaczego jest potrzebna.** Dowiedz się, kiedy możesz otrzymywać notowania cen symboli, zrozum godziny rynku.
* **Kiedy używać.** Użyj, aby sprawdzić dostępność notowań symbolu, zaplanować harmonogramy automatycznego handlu, zweryfikować godziny otwarcia rynku.

---

## 🎯 Cel

Użyj jej, aby odpytać harmonogramy sesji notowań:

* Pobierz godziny sesji notowań symbolu dla każdego dnia
* Sprawdź, kiedy dostępne są aktualizacje cen
* Zweryfikuj godziny otwarcia/zamknięcia rynku
* Zaplanuj harmonogramy monitorowania notowań
* Zrozum przerwy między sesjami
* Koordynuj z sesjami handlowymi

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_session_quote - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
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

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoSessionQuoteData` z polami `from` i `to` typu Timestamp.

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

# Pobierz sesję notowań poniedziałku
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Od: {getattr(session, 'from').seconds}s, Do: {session.to.seconds}s")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Format Timestamp:** Pola `from` i `to` to obiekty `google.protobuf.Timestamp` z atrybutami `seconds` i `nanos`.
* **Interpretacja czasu:** Czasy reprezentują sekundy od północy (00:00) dla określonego dnia.
* **Indeks sesji:** Większość symboli ma jedną sesję główną (indeks 0). Niektóre mogą mieć wiele sesji (przerwy obiadowe itd.).
* **Wiele sesji:** Jeśli symbol ma wiele sesji notowań dziennie, użyj różnych wartości session_index (0, 1, 2...).
* **Strefa czasowa:** Czasy są w strefie czasowej serwera brokera, nie w UTC.
* **Brak sesji:** Jeśli sesja nie istnieje, metoda może zwrócić błąd lub zerowe znaczniki czasu.

---

## 🔗 Przykłady użycia

### 1) Pobierz sesję notowań poniedziałku

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz sesję notowań poniedziałku
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Sesja notowań poniedziałku:")
print(f"  Od: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Do: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Pobierz wszystkie tygodniowe sesje notowań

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

print("Sesje notowań EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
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

### 3) Konwertuj timestamp na czytelny czas

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Konwertuj Timestamp protobuf na datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Pobierz sesję
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Konwertuj na obiekty time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Sesja notowań: {from_time} - {to_time}")
# Wyjście: Sesja notowań: 00:00:00 - 23:59:59
```

### 4) Sprawdź, czy symbol ma sesję notowań w konkretnym dniu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Sprawdź, czy symbol ma sesję notowań w podanym dniu"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Sprawdź, czy sesja ma prawidłowe czasy (niezerowe)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Użycie
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD ma notowania w sobotę")
else:
    print("EURUSD NIE ma notowań w sobotę")
```

### 5) Pobierz sesję z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Sesja pobrana pomyślnie")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

### 6) Sprawdź wiele sesji (przerwy obiadowe)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Pobierz wszystkie sesje notowań symbolu dla konkretnego dnia"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Maksymalnie 10 sesji
        try:
            session = await account.symbol_info_session_quote(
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
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Znaleziono {len(sessions)} sesji notowań:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Sesja {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Zobacz także

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Pobierz godziny sesji handlowych
* [symbol_info_integer](./symbol_info_integer.md) - Pobierz inne właściwości całkowite symbolu
* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double symbolu
