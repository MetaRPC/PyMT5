# Pobieranie bieżącego ticka symbolu

> **Żądanie:** pobierz bieżące dane tick dla symbolu (bid, ask, last, wolumen, czas).

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_tick(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoTick` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera najnowszą migawkę tick dla symbolu z cenami bid/ask, wolumenem i znacznikami czasu.
* **Dlaczego jest potrzebna.** Pobierz dane cenowe w czasie rzeczywistym do notowań, obliczeń spreadu i kontroli aktualności przed handlem.
* **Kiedy używać.** Użyj do zapytań o pojedynczy tick. Do ciągłych aktualizacji użyj metody strumieniowej `on_symbol_tick()`.

---

## 🎯 Cel

Użyj jej, aby uzyskać bieżące dane rynkowe:

* Wyświetlaj ceny bid/ask na żywo w UI
* Oblicz bieżący spread
* Sprawdź aktualność notowania (wiek ticka)
* Pobierz cenę ostatniej transakcji i wolumeny
* Waliduj dane rynkowe przed złożeniem zlecenia
* Monitoruj znaczniki czasu ticków pod kątem opóźnień

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_tick - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Dane wejściowe

| Parametr    | Typ                     | Opis                 |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | Nazwa symbolu        |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji |

---

## ⬆️ Wynik

| Pole          | Typ      | Typ Python  | Opis                                             |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Czas ticka, znacznik czasu Unix w strefie czasowej serwera brokera (sekundy)           |
| `time_utc`    | `int64`  | `int`       | `time` wyrażony w UTC (ten sam moment)    |
| `bid`         | `double` | `float`     | Bieżąca najlepsza cena bid                       |
| `ask`         | `double` | `float`     | Bieżąca najlepsza cena ask                       |
| `last`        | `double` | `float`     | Cena ostatniej transakcji (jeśli dotyczy)        |
| `volume`      | `uint64` | `int`       | Wolumen tick (liczba ticków)                     |
| `time_msc`    | `int64`  | `int`       | Czas ticka w strefie czasowej serwera brokera (milisekundy)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` wyrażony w UTC (ten sam moment)|
| `flags`       | `uint32` | `int`       | Maska bitowa flag tick (flagi tick MT5)          |
| `volume_real` | `double` | `float`     | Rzeczywisty wolumen (jeśli dostarczony przez brokera) |

**Wartość zwracana:** Metoda zwraca obiekt `MrpcMqlTick` ze wszystkimi polami danych tick.

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Synchronizacja symbolu:** Symbol musi być wybrany i zsynchronizowany, aby dane były prawidłowe. Jeśli bid/ask są zerowe, najpierw wywołaj `symbol_select()` i `symbol_is_synchronized()`.
* **Pola czasu:** `time` (sekundy) i `time_msc` (milisekundy) to znaczniki czasu Unix w strefie czasowej serwera brokera. Użyj `time_utc` / `time_msc_utc` dla tych samych momentów w UTC.
* **Obliczanie spreadu:** Spread = `ask - bid`. Cena średnia = `(ask + bid) / 2`.
* **Pola wolumenu:** `volume` to liczba ticków (uint64), `volume_real` to rzeczywisty obrócony wolumen (double).
* **Pole flags:** Maska bitowa wskazująca właściwości ticka (zmiana bid, zmiana ask, zmiana last, zmiana wolumenu).
* **Kontrola aktualności:** Porównaj `time` z bieżącym znacznikiem czasu, aby wykryć nieaktualne dane.
* **Wartości zerowe:** Jeśli dane tick są zerowe, symbol może nie być zsynchronizowany lub wybrany.

---

## 🔗 Przykłady użycia

### 1) Pobierz bieżące bid/ask i spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz bieżący tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Średnia: {(tick.bid + tick.ask) / 2}")
```

### 2) Sprawdź aktualność ticka

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Pobierz tick i sprawdź wiek
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Wiek ticka: {age_seconds} sekund")

    if age_seconds > 5:
        print("Ostrzeżenie: Dane tick mogą być nieaktualne!")
    else:
        print("Dane tick są aktualne")
else:
    print("Brak dostępnej informacji o czasie ticka")
```

### 3) Upewnij się, że symbol jest zsynchronizowany przed pobraniem ticka

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Sprawdź, czy symbol jest zsynchronizowany
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} niezsynchronizowany, wybieranie...")

    # Wybierz symbol
    await account.symbol_select(symbol, True)

    # Poczekaj na synchronizację
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Zsynchronizowany: {sync_status.is_synchronized}")

# Teraz pobierz tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Wyświetl informacje o wolumenie

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz tick z danymi wolumenu
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informacje o wolumenie:")
print(f"  Wolumen tick (liczba): {tick.volume}")
print(f"  Rzeczywisty wolumen: {tick.volume_real}")
print(f"  Cena ostatniej transakcji: {tick.last}")
```

### 5) Konwertuj znaczniki czasu na czytelny format

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Pobierz tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Konwertuj znaczniki czasu
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Czas ticka: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Czas ticka (ms): {time_msc_dt.isoformat()}")
    print(f"Precyzja milisekund: {tick.time_msc_utc % 1000}ms")
```

### 6) Pobierz tick z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Utwórz zdarzenie anulowania
cancel_event = asyncio.Event()

# Ustaw deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick pobrany: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

### 7) Waliduj dane tick przed handlem

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Sprawdź, czy dane tick są aktualne i prawidłowe do handlu"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Sprawdź, czy bid/ask są niezerowe
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Nieprawidłowe ceny: bid={tick.bid}, ask={tick.ask}")
            return False

        # Sprawdź, czy spread jest rozsądny (nie zerowy, nie za szeroki)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Nieprawidłowy spread: {spread}")
            return False

        # Sprawdź aktualność ticka (poniżej 10 sekund)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick zbyt stary: {age} sekund")
                return False

        print(f"Walidacja ticka zaliczona")
        return True

    except Exception as e:
        print(f"Błąd walidacji: {e}")
        return False

# Użycie
if await validate_tick(account, "EURUSD"):
    print("Gotowe do złożenia zlecenia")
else:
    print("Walidacja ticka nie powiodła się, nie można handlować")
```

---

## 📚 Zobacz także

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Sprawdź status synchronizacji symbolu
* [symbol_select](./symbol_select.md) - Wybierz/odznacz symbol w Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Subskrybuj aktualizacje tick w czasie rzeczywistym
* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double symbolu
