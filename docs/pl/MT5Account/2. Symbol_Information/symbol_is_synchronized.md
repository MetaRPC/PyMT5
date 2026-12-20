# Sprawdzanie, czy symbol jest zsynchronizowany

> **Żądanie:** sprawdź, czy dane symbolu są zsynchronizowane z serwerem.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_is_synchronized(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolIsSynchronized` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Sprawdza, czy dane rynkowe symbolu są obecnie zsynchronizowane z serwerem brokera.
* **Dlaczego jest potrzebna.** Upewnij się, że symbol ma prawidłowe, aktualne dane przed odpytywaniem cen lub składaniem zleceń.
* **Kiedy używać.** Po wybraniu symbolu, przed odczytem danych tick lub podczas walidacji dostępności symbolu.

---

## 🎯 Cel

Użyj jej, aby zweryfikować dostępność danych symbolu:

* Sprawdź status synchronizacji symbolu przed handlem
* Waliduj dane symbolu po wywołaniu `symbol_select()`
* Upewnij się, że dane tick są aktualne i prawidłowe
* Diagnozuj brakujące lub nieaktualne dane rynkowe
* Zaimplementuj logikę ponawiania dla wyboru symbolu
* Zweryfikuj łączność symbolu przed operacjami

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_is_synchronized - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Wiadomość żądania:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Nazwa symbolu do sprawdzenia                            |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)           |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

---

## ⬆️ Wynik

| Pole           | Typ    | Typ Python  | Opis                                       |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True, jeśli dane symbolu są zsynchronizowane |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolIsSynchronizedData` z polem logicznym `synchronized`.

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Dostęp do wartości:** Zwrócony obiekt ma pole `.synchronized` (nie `.is_synchronized`).
* **Wybór symbolu:** Jeśli `synchronized` ma wartość `False`, wywołaj `symbol_select(symbol, True)`, aby dodać symbol do Market Watch.
* **Opóźnienie synchronizacji:** Po wybraniu symbolu synchronizacja może zająć 1-2 sekundy.
* **Logika ponawiania:** Zaimplementuj odpytywanie z opóźnieniami podczas oczekiwania na synchronizację.
* **Zależność od danych tick:** Jeśli symbol nie jest zsynchronizowany, `symbol_info_tick()` może zwracać wartości zerowe lub nieaktualne.
* **To nie błąd:** Zwrócenie `False` to normalny stan, nie warunek błędu.

---

## 🔗 Przykłady użycia

### 1) Sprawdź, czy symbol jest zsynchronizowany

```python

# Sprawdź status synchronizacji
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol jest zsynchronizowany")
else:
    print("Symbol NIE jest zsynchronizowany")
```

### 2) Upewnij się, że symbol jest zsynchronizowany przed pobraniem ticka

```python

async def get_synchronized_tick(account, symbol: str):
    """Pobierz dane tick tylko jeśli symbol jest zsynchronizowany"""

    # Sprawdź synchronizację
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} niezsynchronizowany, wybieranie...")

        # Wybierz symbol
        await account.symbol_select(symbol, True)

        # Poczekaj chwilę na synchronizację
        import asyncio
        await asyncio.sleep(1)

        # Sprawdź ponownie
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Nie udało się zsynchronizować {symbol}")

    # Teraz można bezpiecznie pobrać tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Użycie
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Czekaj na synchronizację z timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Czekaj na synchronizację symbolu z timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Sprawdź bieżący status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} zsynchronizowany")
            return True

        # Sprawdź timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout podczas oczekiwania na synchronizację {symbol}")
            return False

        # Poczekaj przed następnym sprawdzeniem
        await asyncio.sleep(check_interval)

# Użycie
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Gotowe do handlu")
else:
    print("Symbol niedostępny")
```

### 4) Sprawdź wiele symboli wsadowo

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Sprawdź status synchronizacji dla wielu symboli"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Błąd podczas sprawdzania {symbol}: {e}")
            results[symbol] = False

    # Wyświetl wyniki
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Zsynchronizowany" if is_synced else "Niezsynchronizowany"
        print(f"{symbol:<10} {status:<15}")

    return results

# Użycie
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Wybierz symbol i czekaj na synchronizację

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Wybierz symbol i czekaj na synchronizację"""

    # Najpierw sprawdź, czy już zsynchronizowany
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} już zsynchronizowany")
        return True

    # Wybierz symbol
    print(f"Wybieranie {symbol}...")
    await account.symbol_select(symbol, True)

    # Ponów z wykładniczym backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} zsynchronizowany po {attempt + 1} próbie(ach)")
            return True

        print(f"Próba {attempt + 1}/{max_retries}: wciąż oczekiwanie...")

    print(f"Nie udało się zsynchronizować {symbol} po {max_retries} próbach")
    return False

# Użycie
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Sprawdź synchronizację z parametrem timeout

```python
from datetime import datetime, timedelta, timezone

# Ustaw deadline dla wywołania
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol jest zsynchronizowany")
    else:
        print("Symbol wymaga synchronizacji")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

### 7) Zweryfikuj przed operacją handlową

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Kompleksowe sprawdzenie, czy symbol jest gotowy do handlu.
    Zwraca True tylko jeśli symbol istnieje, jest wybrany i zsynchronizowany.
    """

    # Krok 1: Sprawdź, czy symbol istnieje
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} nie istnieje")
        return False
    print(f"Symbol istnieje")

    # Krok 2: Sprawdź, czy wybrany
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol nie wybrany, dodawanie do Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Krok 3: Sprawdź synchronizację
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Oczekiwanie na synchronizację...")

        # Czekaj do 5 sekund
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Nie udało się zsynchronizować symbolu {symbol}")
            return False

    print(f"Symbol {symbol} jest gotowy do handlu")
    return True

# Użycie
if await validate_symbol_ready(account, "EURUSD"):
    # Można bezpiecznie składać zlecenia
    print("Kontynuowanie transakcji...")
else:
    print("Nie można handlować - symbol niegotowy")
```

---

## 📚 Zobacz także

* [symbol_select](./symbol_select.md) - Wybierz/odznacz symbol w Market Watch
* [symbol_exist](./symbol_exist.md) - Sprawdź, czy symbol istnieje
* [symbol_info_tick](./symbol_info_tick.md) - Pobierz bieżące dane tick (wymaga zsynchronizowanego symbolu)
* [symbol_info_integer](./symbol_info_integer.md) - Pobierz właściwości całkowite symbolu
