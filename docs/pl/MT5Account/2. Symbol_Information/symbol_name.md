# Pobieranie nazwy symbolu według indeksu

> **Żądanie:** pobierz nazwę symbolu według pozycji w indeksie.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_name(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolName` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobierz nazwę symbolu według jego numerycznej pozycji w indeksie na liście symboli.
* **Dlaczego jest potrzebna.** Wylicz symbole sekwencyjnie, iteruj programowo po dostępnych symbolach.
* **Kiedy używać.** Użyj z `symbols_total()`, aby iterować po wszystkich symbolach lub symbolach Market Watch.

---

## 🎯 Cel

Użyj jej, aby wyliczać symbole:

* Iteruj po wszystkich dostępnych symbolach
* Pobierz symbole Market Watch według pozycji
* Buduj listy symboli programowo
* Zaimplementuj interfejs wyboru symboli
* Odkrywaj dostępne instrumenty handlowe
* Mapuj pozycje indeksu na nazwy symboli

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_name - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Wiadomość żądania:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | Indeks symbolu (liczony od zera, zaczynając od 0)       |
| `selected`    | `bool` (required)       | True = tylko Market Watch, False = wszystkie dostępne symbole |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)           |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

---

## ⬆️ Wynik

| Pole   | Typ      | Typ Python  | Opis                               |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nazwa symbolu pod podanym indeksem |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolNameData` z polem `name` zawierającym nazwę symbolu.

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Dostęp do wartości:** Zwrócony obiekt ma pole `.name` zawierające tekst z nazwą symbolu.
* **Zakres indeksów:** Prawidłowe indeksy to od 0 do `symbols_total() - 1`. Indeksy poza zakresem spowodują błąd.
* **Wybrane a wszystkie:** Użyj `selected=True` dla symboli Market Watch, `selected=False` dla wszystkich symboli brokera.
* **Zależność od kolejności:** Kolejność symboli może się zmieniać między wywołaniami, jeśli Market Watch zostanie zmodyfikowany.
* **Indeksowanie od zera:** Pierwszy symbol jest pod indeksem 0, nie 1.
* **Łącz z symbols_total:** Zawsze najpierw wywołaj `symbols_total()`, aby uzyskać prawidłowy zakres indeksów.

---

## 🔗 Przykłady użycia

### 1) Pobierz wszystkie symbole Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Pobierz listę wszystkich symboli w Market Watch"""

    # Pobierz łączną liczbę symboli Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Znaleziono {total} symboli w Market Watch")

    # Iteruj i zbierz wszystkie nazwy symboli
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Użycie
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Symbole Market Watch: {mw_symbols}")
```

### 2) Pobierz wszystkie dostępne symbole od brokera

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Pobierz listę WSZYSTKICH symboli dostępnych od brokera"""

    # Pobierz łączną liczbę wszystkich symboli
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Znaleziono {total} symboli łącznie od brokera")

    # Iteruj i zbierz wszystkie nazwy symboli
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Użycie
all_symbols = await get_all_broker_symbols(account)
print(f"Łączna liczba dostępnych symboli: {len(all_symbols)}")
```

### 3) Wyświetl pierwszych 10 symboli Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Wyświetl pierwszych N symboli z Market Watch"""

    print(f"Pierwszych {count} symboli Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Indeks {i}: {e}")
            break

# Użycie
await print_first_symbols(account, count=10)
```

### 4) Znajdź symbole pasujące do wzorca

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Znajdź symbole pasujące do wzorca tekstowego"""

    # Pobierz łączną liczbę
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Szukaj pasujących symboli
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Użycie
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Znaleziono {len(usd_symbols)} symboli zawierających 'USD': {usd_symbols}")
```

### 5) Porównaj Market Watch ze wszystkimi dostępnymi symbolami

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Porównaj symbole Market Watch ze wszystkimi dostępnymi symbolami"""

    # Pobierz symbole Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Pobierz wszystkie symbole brokera
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statystyki symboli:")
    print(f"  Market Watch: {mw_total} symboli")
    print(f"  Dostępne od brokera: {all_total} symboli")
    print(f"  Poza Market Watch: {all_total - mw_total} symboli")

# Użycie
await compare_symbol_lists(account)
```

### 6) Pobierz symbole z obsługą błędów

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Pobierz symbole z solidną obsługą błędów"""

    symbols = []

    try:
        # Pobierz łączną liczbę
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iteruj z obsługą błędów
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Błąd podczas pobierania symbolu pod indeksem {i}: {e}")
                # Kontynuuj z następnym symbolem
                continue

        print(f"Pomyślnie pobrano {len(symbols)} z {total} symboli")

    except Exception as e:
        print(f"Błąd podczas pobierania liczby symboli: {e}")

    return symbols

# Użycie
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Pobierz nazwę symbolu z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Ustaw deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Pierwszy symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

### 8) Zbuduj słownik symboli z metadanymi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Zbuduj słownik mapujący indeksy na informacje o symbolach"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Pobierz dodatkowe informacje
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Użycie
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Zobacz także

* [symbols_total](./symbols_total.md) - Pobierz łączną liczbę symboli (użyj przed wywołaniem symbol_name)
* [symbol_exist](./symbol_exist.md) - Sprawdź, czy konkretny symbol istnieje
* [symbol_select](./symbol_select.md) - Dodaj/usuń symbole z Market Watch
