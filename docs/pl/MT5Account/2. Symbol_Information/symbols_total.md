# Pobieranie łącznej liczby symboli

> **Żądanie:** łączna liczba dostępnych symboli na platformie handlowej.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.symbols_total(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja Proto:** `SymbolsTotal` (zdefiniowano w `mt5-term-api-market-info.proto`)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Klient niskiego poziomu (wygenerowany):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobierz łączną liczbę symboli dostępnych na platformie.
* **Dlaczego jest potrzebna.** Sprawdź, ile symboli jest dostępnych - wszystkie symbole lub tylko symbole Market Watch.
* **Kiedy używać.** Użyj do szybkiego zliczenia symboli. Do iteracji po symbolach preferuj `symbol_params_many()` (jedno wywołanie) zamiast wielu wywołań `symbol_name()`.

---

## 🎯 Cel

Użyj jej, aby uzyskać liczbę symboli:

* Sprawdź łączną liczbę symboli na platformie
* Policz symbole w Market Watch
* Zweryfikuj dostępność symboli
* Szybka kontrola przed iteracją po symbolach
* Monitoruj zmiany listy symboli

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [symbols_total - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Sygnatura metody

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Wiadomość żądania:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Mapowanie parametrów:**
- Parametr Python `selected_only` odpowiada polu protobuf `mode`

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | True = policz tylko symbole Market Watch, False = policz wszystkie |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

**Użycie:**

```python
from datetime import datetime, timedelta

# Policz wszystkie symbole
data = await account.symbols_total(selected_only=False)

# Policz tylko symbole Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Wynik - `SymbolsTotalData`

| Pole    | Typ     | Typ Python  | Opis                                             |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Łączna liczba symboli                            |

**Wartość zwracana:** Metoda zwraca obiekt `SymbolsTotalData` z polem `total`.

---

## 🧱 Powiązane wyliczenia (z Proto)

Ta metoda nie używa żadnych wyliczeń.

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wbudowana ochrona przed przejściowymi błędami gRPC.
* **Market Watch a wszystkie:** `selected_only=True` liczy tylko symbole widoczne w Market Watch; `False` liczy wszystkie dostępne symbole.
* **Wymagane połączenie:** Najpierw wywołaj `connect_by_host_port()` lub `connect_by_server_name()`.
* **Bezpieczeństwo wątków:** Można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Wydajność:** To lekkie wywołanie - używaj go swobodnie do walidacji przed operacjami.
* **Typ zwracany:** Metoda zwraca obiekt protobuf `SymbolsTotalData` (typ Python odpowiada typom pól).

---

## 🔗 Przykłady użycia

### 1) Pobierz łączną liczbę symboli

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Policz wszystkie symbole
        data_all = await account.symbols_total(selected_only=False)
        print(f"Łączna liczba dostępnych symboli: {data_all.total}")

        # Policz symbole Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Symbole Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Porównaj Market Watch ze wszystkimi symbolami

```python
async def compare_symbol_counts(account: MT5Account):
    """Porównaj Market Watch ze wszystkimi dostępnymi symbolami"""
    # Pobierz liczby
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatystyki symboli:")
    print(f"  Wszystkie dostępne: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Poza Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Użycie:
stats = await compare_symbol_counts(account)
```

### 3) Sprawdź, czy symbole są dostępne

```python
async def has_symbols(account: MT5Account) -> bool:
    """Sprawdź, czy jakiekolwiek symbole są dostępne"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symboli dostępnych")
        return True
    else:
        print("[WARNING] Brak dostępnych symboli")
        return False

# Użycie:
if await has_symbols(account):
    print("Gotowe do handlu")
```

### 4) Monitoruj zmiany liczby symboli

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitoruj zmiany liczby symboli"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol dodany do Market Watch: {count} łącznie")
                else:
                    print(f"[-] Symbol usunięty z Market Watch: {count} łącznie")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symboli")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Zweryfikuj przed iteracją

```python
async def iterate_symbols_safe(account: MT5Account):
    """Bezpiecznie iteruj po symbolach z walidacją"""
    # Najpierw sprawdź liczbę
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Brak symboli w Market Watch")
        return []

    print(f"[OK] Znaleziono {data.total} symboli")

    # Teraz można bezpiecznie iterować
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Użycie:
symbols = await iterate_symbols_safe(account)
print(f"Symbole: {symbols}")
```

### 6) Oblicz wykorzystanie Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Oblicz statystyki wykorzystania Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nWykorzystanie Market Watch:")
    print(f"  Używane {used} z {total} symboli ({usage_pct:.1f}%)")

    return result

# Użycie:
usage = await calculate_mw_usage(account)
```

### 7) Czekaj na załadowanie symboli

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Czekaj, aż dostępna będzie minimalna liczba symboli"""
    import time
    start_time = time.time()

    print(f"Oczekiwanie na co najmniej {min_symbols} symbol(i)...")

    while True:
        # Sprawdź timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbole nie załadowane po {timeout_seconds}s")

        # Sprawdź liczbę symboli
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] Załadowano {count} symboli")
            return count

        print(f"[INFO] Oczekiwanie... ({count} symboli)")
        await asyncio.sleep(check_interval)

# Użycie:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Zarejestruj statystyki symboli

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Zarejestruj pełne statystyki symboli"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATYSTYKI SYMBOLI")
    logging.info("=" * 60)
    logging.info(f"Łączna liczba dostępnych symboli: {all_data.total}")
    logging.info(f"Symbole Market Watch: {mw_data.total}")
    logging.info(f"Ukryte symbole: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Użycie:
await log_symbol_statistics(account)
```

---

## Typowe wzorce

### Szybkie sprawdzenie liczby

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Pobierz liczbę symboli Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Sprawdź, czy symbole są załadowane

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Sprawdź, czy symbole są załadowane"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Zobacz także

* [symbol_params_many](./symbol_params_many.md) - Pobierz pełne parametry wszystkich symboli (ZALECANE do iteracji)
* [symbol_name](./symbol_name.md) - Pobierz nazwę symbolu według indeksu
* [symbol_exist](./symbol_exist.md) - Sprawdź, czy konkretny symbol istnieje
* [symbol_select](./symbol_select.md) - Dodaj/usuń symbol z Market Watch
