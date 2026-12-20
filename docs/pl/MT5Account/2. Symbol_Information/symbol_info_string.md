# Pobieranie właściwości string symbolu

> **Żądanie:** pobierz wartość właściwości typu string dla symbolu.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_info_string(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolInfoString` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera pojedynczą wartość właściwości typu string dla symbolu (DESCRIPTION, CURRENCY_BASE, PATH itd.).
* **Dlaczego jest potrzebna.** Pobierz konkretne tekstowe właściwości symbolu, takie jak kody walut, opisy i metadane.
* **Kiedy używać.** Użyj `symbol_params_many()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne tekstowe właściwości symbolu:

* Pobierz opis symbolu i nazwy wyświetlane
* Pobierz kody walut (bazowa, zysku, depozytu)
* Sprawdź ścieżkę i kategoryzację symbolu
* Pobierz informacje o giełdzie i ISIN
* Odpytuj formułę i metadane symbolu
* Sprawdź informacje o banku i kraju

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_info_string - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Wiadomość żądania:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr    | Typ                              | Opis                                           |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | Nazwa symbolu                                  |
| `property`  | `SymbolInfoStringProperty` (enum) | Właściwość do pobrania (DESCRIPTION, PATH itd.) |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji |

---

## ⬆️ Wynik

| Pole    | Typ      | Typ Python  | Opis                               |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Tekstowa wartość właściwości       |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolInfoStringData` z polem `value` zawierającym żądaną właściwość.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python użyj pełnej ścieżki enum z modułu market_info.

### `SymbolInfoStringProperty`

Zdefiniowano w `mt5-term-api-market-info.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Baza symbolu |
| `SYMBOL_CATEGORY` | 1 | Kategoria symbolu |
| `SYMBOL_COUNTRY` | 2 | Kraj symbolu |
| `SYMBOL_SECTOR_NAME` | 3 | Nazwa sektora |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nazwa branży |
| `SYMBOL_CURRENCY_BASE` | 5 | Waluta bazowa |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Waluta zysku |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Waluta depozytu |
| `SYMBOL_BANK` | 8 | Bank dostarczający notowania |
| `SYMBOL_DESCRIPTION` | 9 | Opis symbolu |
| `SYMBOL_EXCHANGE` | 10 | Nazwa giełdy |
| `SYMBOL_FORMULA` | 11 | Formuła dla symboli niestandardowych |
| `SYMBOL_ISIN` | 12 | Kod ISIN |
| `SYMBOL_PAGE` | 13 | URL strony internetowej |
| `SYMBOL_PATH` | 14 | Ścieżka symbolu w drzewie symboli |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz opis symbolu
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Opis: {desc.value}")

# Pobierz parę walutową
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Para: {base.value}/{profit.value}")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Dostęp do wartości:** Zwrócony obiekt `SymbolInfoStringData` ma pole `.value` zawierające tekst.
* **Właściwości walut:** CURRENCY_BASE, CURRENCY_PROFIT i CURRENCY_MARGIN są kluczowe dla obliczeń depozytu i zysku.
* **Format ścieżki:** SYMBOL_PATH używa odwrotnych ukośników jako separatorów (np. "Forex\\Majors\\EURUSD").
* **Puste wartości:** Niektóre właściwości mogą zwracać puste teksty, jeśli nie zostały ustawione przez brokera.
* **Kody ISIN:** Dostępne tylko dla papierów wartościowych, takich jak akcje i obligacje.

---

## 🔗 Przykłady użycia

### 1) Pobierz opis symbolu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz opis symbolu
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Opis: {result.value}")  # Wyjście: Opis: Euro vs US Dollar
```

### 2) Pobierz trójkę walut (bazowa, zysku, depozytu)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Pobierz wszystkie trzy kody walut
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Waluty XAUUSD:")
print(f"  Bazowa: {base.value}")      # XAU (Złoto)
print(f"  Zysku: {profit.value}")  # USD
print(f"  Depozytu: {margin.value}")  # USD
```

### 3) Pobierz ścieżkę symbolu i przeanalizuj hierarchię

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Przeanalizuj hierarchię ścieżki
path = result.value
folders = path.split("\\")

print(f"Ścieżka symbolu: {path}")
print(f"Hierarchia: {' > '.join(folders)}")
# Wyjście: Hierarchia: Forex > Majors > EURUSD
```

### 4) Pobierz kod ISIN dla akcji

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN AAPL: {result.value}")
else:
    print("ISIN niedostępny")
```

### 5) Pobierz nazwę giełdy

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Giełda: {result.value}")
```

### 6) Wyświetl metadane symbolu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Wyświetl pełne tekstowe metadane symbolu"""

    # Pobierz opis
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Pobierz ścieżkę
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Pobierz waluty
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadane symbolu: {symbol}")
    print(f"  Opis: {desc.value}")
    print(f"  Ścieżka: {path.value}")
    print(f"  Waluta bazowa: {base_curr.value}")
    print(f"  Waluta zysku: {profit_curr.value}")

# Użycie
await display_symbol_metadata(account, "EURUSD")
```

### 7) Pobierz symbol z timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Opis: {result.value}")
except Exception as e:
    print(f"Timeout lub błąd: {e}")
```

---

## 📚 Zobacz także

* [symbol_info_double](./symbol_info_double.md) - Pobierz właściwości double
* [symbol_info_integer](./symbol_info_integer.md) - Pobierz właściwości całkowite
* [symbol_params_many](./symbol_params_many.md) - Pobierz wszystkie parametry symbolu naraz
