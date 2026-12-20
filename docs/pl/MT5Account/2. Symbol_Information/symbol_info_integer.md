# Pobieranie właściwości integer symbolu

> **Żądanie:** pobierz wartość właściwości typu integer dla symbolu.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_integer(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoInteger` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera pojedynczą wartość właściwości typu integer dla symbolu (DIGITS, SPREAD, TRADE_MODE itd.).
* **Dlaczego jest potrzebna.** Pobierz konkretne całkowite właściwości symbolu bez pobierania wszystkich danych symbolu.
* **Kiedy używać.** Użyj `symbol_params_many()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne całkowite właściwości symbolu:

* Pobierz liczbę cyfr symbolu (miejsca dziesiętne)
* Sprawdź bieżący spread w points
* Odpytuj tryby handlu i tryby realizacji
* Pobierz znaczniki czasu (czas startu, wygaśnięcie)
* Sprawdź parametry wolumenu
* Pobierz poziomy stops i freeze handlu
* Odpytuj ustawienia rolowania swap
* Monitoruj tryby zleceń i realizacji

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_integer - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr    | Typ                               | Opis                                      |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | Nazwa symbolu                             |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Właściwość do pobrania (DIGITS, SPREAD itd.) |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji |

---

## ⬆️ Wynik

| Pole    | Typ     | Typ Python  | Opis                               |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Całkowita wartość właściwości      |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoIntegerData` z polem `value` zawierającym żądaną właściwość.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python użyj pełnej ścieżki enum z modułu market_info.

### `SymbolInfoIntegerProperty`

Zdefiniowano w `mt5-term-api-market-info.proto`.

### Status i wyświetlanie symbolu

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flaga istnienia symbolu |
| `SYMBOL_SELECT` | 7 | Symbol wybrany w MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbol widoczny w MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Opóźnienie subskrypcji |
| `SYMBOL_CUSTOM` | 3 | Flaga symbolu niestandardowego |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Kolor tła |
| `SYMBOL_CHART_MODE` | 5 | Tryb wykresu |

### Klasyfikacja

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Sektor |
| `SYMBOL_INDUSTRY` | 2 | Branża |

### Czas i precyzja

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Czas ostatniego notowania |
| `SYMBOL_TIME_MSC` | 16 | Czas ostatniego notowania w milisekundach |
| `SYMBOL_DIGITS` | 17 | Cyfry po przecinku |
| `SYMBOL_START_TIME` | 23 | Czas startu symbolu |
| `SYMBOL_EXPIRATION_TIME` | 24 | Czas wygaśnięcia symbolu |

### Spread i wolumen

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Wartość spread w points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flaga pływającego spreadu |
| `SYMBOL_VOLUME` | 12 | Wolumen ostatniej transakcji |
| `SYMBOL_VOLUMEHIGH` | 13 | Maksymalny wolumen dnia |
| `SYMBOL_VOLUMELOW` | 14 | Minimalny wolumen dnia |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Maksymalna liczba żądań wyświetlanych w DOM |

### Dane sesji

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Liczba transakcji w bieżącej sesji |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Liczba zleceń kupna |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Liczba zleceń sprzedaży |

### Właściwości handlu

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Tryb obliczania ceny kontraktu |
| `SYMBOL_TRADE_MODE` | 22 | Dozwolony tryb handlu dla symbolu |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Minimalna odległość stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Odległość do zamrożenia operacji handlowych |
| `SYMBOL_TRADE_EXEMODE` | 27 | Tryb realizacji transakcji |

### Tryby zleceń i wygaśnięcia

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flagi dozwolonych trybów wygaśnięcia |
| `SYMBOL_FILLING_MODE` | 32 | Flagi dozwolonych trybów realizacji |
| `SYMBOL_ORDER_MODE` | 33 | Flagi dozwolonych typów zleceń |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Wygaśnięcie zleceń oczekujących w trybie GTC |

### Swap i depozyt

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Model obliczania swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Dzień tygodnia naliczania swap za 3 dni |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Obliczanie depozytu zabezpieczonego z użyciem większej nogi |

### Opcje

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Typ opcji |
| `SYMBOL_OPTION_RIGHT` | 36 | Prawo opcji (Call/Put) |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz liczbę cyfr symbolu
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Cyfry: {digits_data.value}")

# Sprawdź spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Dostęp do wartości:** Zwrócony obiekt `SymbolInfoIntegerData` ma pole `.value` zawierające liczbę całkowitą.
* **Tryby handlu:** Właściwości trybów zwracają flagi całkowite - znaczenie flag znajdziesz w dokumentacji MT5.
* **Znaczniki czasu:** Właściwości TIME i TIME_MSC zwracają znaczniki czasu Unix (sekundy lub milisekundy).
* **Jednostki spreadu:** SYMBOL_SPREAD zwraca spread w points, nie w pips.
* **Flagi logiczne:** Właściwości takie jak SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE zwracają 0 lub 1.

---

## 🔗 Przykłady użycia

### 1) Pobierz liczbę cyfr symbolu i spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz cyfry (miejsca dziesiętne)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Cyfry: {result.value}")  # Wyjście: Cyfry: 5

# Pobierz spread w points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Wyjście: Spread: 10 points
```

### 2) Sprawdź, czy symbol jest wybrany w MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol jest w MarketWatch")
else:
    print("Symbol NIE jest w MarketWatch")
```

### 3) Pobierz tryb handlu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Mapuj na nazwy trybów handlu
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Tryb handlu: {mode_name} (wartość: {result.value})")
```

### 4) Pobierz znacznik czasu ostatniego notowania

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Pobierz znacznik czasu w sekundach
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Konwertuj na datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Czas ostatniego notowania: {quote_time}")

# Lub pobierz znacznik czasu w milisekundach
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Czas ostatniego notowania (precyzja ms): {quote_time_msc}")
```

### 5) Sprawdź poziom stops przed złożeniem zlecenia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimalny poziom stops: {stops_level} points")
print(f"SL/TP musi być oddalone od bieżącej ceny o co najmniej {stops_level} points")
```

### 6) Pobierz poziom freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Poziom freeze: {freeze_level} points")
    print(f"Zleceń nie można modyfikować, gdy cena jest w zakresie {freeze_level} points")
else:
    print("Brak ustawionego poziomu freeze")
```

### 7) Sprawdź dozwolone typy zleceń

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE to pole bitowe
order_flags = result.value

# Sprawdź konkretne typy zleceń (przykładowe wartości flag)
if order_flags & 1:
    print("Zlecenia rynkowe dozwolone")
if order_flags & 2:
    print("Zlecenia Limit dozwolone")
if order_flags & 4:
    print("Zlecenia Stop dozwolone")
if order_flags & 8:
    print("Zlecenia Stop Limit dozwolone")
```

---

## 📚 Zobacz także

* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double
* [symbol_info_string](./symbol_info_string.md) - Pobierz właściwości tekstowe
* [symbol_params_many](./symbol_params_many.md) - Pobierz wszystkie parametry symbolu naraz
