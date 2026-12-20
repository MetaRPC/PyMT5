# Dodawanie lub usuwanie symbolu z Market Watch

> **Żądanie:** dodaj lub usuń symbol z okna Market Watch, aby udostępnić go do handlu i subskrypcji danych.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_select(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolSelect` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Dodaje lub usuwa symbol z okna Market Watch (udostępnia/wyłącza symbol do handlu i subskrypcji).
* **Dlaczego jest potrzebna.** Wymagana przed handlem lub subskrypcją danych symbolu - MT5 zezwala na operacje tylko na symbolach w Market Watch.
* **Kiedy używać.** Przed jakimikolwiek operacjami handlowymi lub subskrypcjami danych dla symbolu; podczas czyszczenia nieużywanych symboli.

---

## 🎯 Cel

Użyj jej, aby zarządzać Market Watch:

* Dodaj symbol do Market Watch przed handlem
* Włącz symbol do subskrypcji notowań
* Usuń nieużywane symbole, aby zmniejszyć obciążenie
* Przygotuj środowisko handlowe programowo
* Wyczyść Market Watch po sesji handlowej
* Zweryfikuj dostępność symbolu dla operacji

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_select - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Wiadomość żądania:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Nazwa symbolu (np. "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = dodaj do Market Watch, `False` = usuń          |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)           |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

---

## ⬆️ Wynik

| Pole      | Typ    | Typ Python  | Opis                                                     |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True`, jeśli operacja się powiodła, `False`, jeśli nie  |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolSelectData` ze statusem powodzenia.

---

## 🧱 Powiązane wyliczenia

Ta metoda nie używa żadnych wyliczeń.

---

## 🧩 Uwagi i wskazówki

* **Wymagane przed handlem:** Symbol MUSI znajdować się w Market Watch, zanim będzie można nim handlować lub subskrybować jego dane.
* **Operacja idempotentna:** Dodanie już wybranego symbolu lub usunięcie już usuniętego symbolu zwraca powodzenie.
* **Nieistniejące symbole:** Wybranie nieistniejącego symbolu zwraca `success=False`.
* **Zarządzanie Market Watch:** Użyj tego, aby programowo zarządzać tym, które symbole są widoczne w MT5.
* **Wydajność:** Usunięcie nieużywanych symboli z Market Watch może poprawić wydajność i zmniejszyć ruch sieciowy.
* **Grupy symboli:** Niektórzy brokerzy organizują symbole w grupy - upewnij się, że nazwa symbolu jest dokładna, włącznie z sufiksami.
* **Rozróżnianie wielkości liter:** Nazwy symboli rozróżniają wielkość liter (zwykle wielkie litery).
* **Wskaźnik powodzenia:** Zawsze sprawdzaj `data.success`, aby zweryfikować, że operacja zakończyła się pomyślnie.

---

## 🔗 Przykłady użycia

### 1) Dodaj symbol do Market Watch (ZALECANE)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Dodaj symbol do Market Watch przed handlem"""

    # Dodaj symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} dodany do Market Watch")
        return True
    else:
        print(f"Nie udało się dodać {symbol} do Market Watch")
        return False

# Użycie
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Usuń symbol z Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Usuń symbol z Market Watch, aby wyczyścić"""

    # Usuń symbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} usunięty z Market Watch")
        return True
    else:
        print(f"Nie udało się usunąć {symbol}")
        return False

# Użycie
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Dodaj wiele symboli z obsługą błędów

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Dodaj wiele symboli do Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nDodane: {len(results['added'])}, Nieudane: {len(results['failed'])}")
    return results

# Użycie
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Skonfiguruj środowisko handlowe

```python
async def setup_trading_symbols(account: MT5Account):
    """Skonfiguruj symbole przed sesją handlową"""

    # Zdefiniuj wymagane symbole
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Konfigurowanie środowiska handlowego...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} gotowy")
        else:
            print(f"  {symbol} FAILED - sprawdź nazwę symbolu")
            return False

    print("Wszystkie symbole gotowe do handlu!")
    return True

# Użycie
if await setup_trading_symbols(account):
    print("Uruchamianie strategii handlowej...")
```

### 5) Wyczyść nieużywane symbole

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Usuń wszystkie symbole z wyjątkiem podanych"""

    # Pobierz wszystkie symbole aktualnie w Market Watch

    # Pobierz łączną liczbę symboli
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Najpierw zbierz wszystkie nazwy: indeksy przesuwają się przy usuwaniu symboli,
    # więc nie usuwaj podczas iterowania listy według indeksu.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Następnie usuń, w osobnej pętli, te, których nie ma na liście do zachowania
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Usunięto: {symbol}")

    print(f"\nUsunięto {len(removed)} symboli z Market Watch")
    return removed

# Użycie
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Zweryfikuj wybór symbolu z timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Wybierz symbol z timeout"""

    # Oblicz deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "dodany do" if select else "usunięty z"
        verb = "dodać" if select else "usunąć"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Nie udało się {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout lub błąd podczas wybierania {symbol}: {e}")
        return False

# Użycie
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Przygotuj symbole dla strategii

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Przygotuj Market Watch dla strategii handlowej

    Argumenty:
        strategy_symbols: Słownik {symbol: should_select}
    """

    print("Konfigurowanie Market Watch dla strategii...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Dodawanie" if should_select else "Usuwanie"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "do" if should_select else "z"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nWyniki: {success_count} powodzeń, {fail_count} niepowodzeń")

    if fail_count > 0:
        print("WARNING: Niektóre symbole nie powiodły się - sprawdź nazwy symboli")
        return False

    return True

# Użycie
strategy_config = {
    "EURUSD": True,   # Dodaj
    "GBPUSD": True,   # Dodaj
    "USDJPY": True,   # Dodaj
    "XAUUSD": False,  # Usuń
    "BTCUSD": False   # Usuń
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch skonfigurowany pomyślnie!")
```

---

## 📚 Zobacz także

* [symbol_exist](./symbol_exist.md) - Sprawdź, czy symbol istnieje na serwerze
* [symbol_name](./symbol_name.md) - Pobierz nazwę symbolu według indeksu
* [symbols_total](./symbols_total.md) - Pobierz łączną liczbę symboli
* [symbol_info_tick](./symbol_info_tick.md) - Pobierz dane tick symbolu (wymaga wcześniejszego wybrania symbolu)
