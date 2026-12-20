# Sprawdzanie, czy symbol istnieje

> **Żądanie:** sprawdź, czy symbol o podanej nazwie istnieje na platformie handlowej.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbol_exist(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolExist` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Sprawdza, czy symbol istnieje i czy jest standardowy czy niestandardowy.
* **Dlaczego jest potrzebna.** Waliduj nazwy symboli przed handlem lub odpytywaniem danych.
* **Kiedy używać.** Użyj przed handlem lub subskrypcją danych symbolu.

---

## 🎯 Cel

Użyj jej, aby walidować symbole:

* Sprawdź, czy symbol istnieje na platformie
* Rozpoznaj symbole standardowe i niestandardowe
* Waliduj dane wejściowe użytkownika
* Zapobiegaj błędom przy odpytywaniu nieistniejących symboli
* Walidacja przed transakcją

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbol_exist - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Sygnatura metody

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Wiadomość żądania:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Nazwa symbolu do sprawdzenia                            |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

---

## ⬆️ Wynik - `SymbolExistData`

| Pole        | Typ    | Typ Python  | Opis                                             |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True, jeśli symbol istnieje                      |
| `is_custom` | `bool` | `bool`      | True, jeśli symbol jest niestandardowy (nie standardowy) |

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC.
* **Rozróżnianie wielkości liter:** Nazwy symboli rozróżniają wielkość liter.

---

## 🔗 Przykłady użycia

### 1) Sprawdź, czy symbol istnieje

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD istnieje ({symbol_type})")
    else:
        print("[ERROR] EURUSD nie istnieje")
```

### 2) Zweryfikuj symbol przed handlem

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Sprawdź, czy symbol istnieje przed handlem"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} nie istnieje")
        return False

    print(f"[OK] Symbol {symbol} zweryfikowany")
    return True

# Użycie:
if await validate_symbol(account, "EURUSD"):
    # Złóż transakcję
    pass
```

### 3) Sprawdź wiele symboli

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Sprawdź, które symbole istnieją"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Wyświetl wyniki
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'istnieje' if exists else 'nie znaleziono'}")

    return results

# Użycie:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Odfiltruj prawidłowe symbole

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Odfiltruj nieistniejące symbole"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} z {len(symbols)} symboli jest prawidłowych")
    return valid_symbols

# Użycie:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Rozpoznaj symbole niestandardowe

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Pobierz typ symbolu (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Użycie:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Typ EURUSD: {symbol_type}")
```

---

## Typowe wzorce

### Szybkie sprawdzenie istnienia

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Szybkie sprawdzenie, czy symbol istnieje"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Zobacz także

* [symbols_total](./symbols_total.md) - Pobierz łączną liczbę symboli
* [symbol_name](./symbol_name.md) - Pobierz nazwę symbolu według indeksu
* [symbol_select](./symbol_select.md) - Dodaj/usuń symbol z Market Watch
