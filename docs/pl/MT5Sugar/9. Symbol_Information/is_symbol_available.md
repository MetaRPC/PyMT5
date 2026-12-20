# Czy symbol jest dostępny (`is_symbol_available`)

> **Metoda Sugar:** sprawdza, czy symbol handlowy istnieje i jest dostępny.

**Informacje o API:**

* **Metoda:** `sugar.is_symbol_available(symbol)`
* **Zwraca:** wartość logiczną wskazującą, czy symbol istnieje
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy do sprawdzenia (np. "EURUSD") |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli symbol istnieje i jest dostępny, w przeciwnym razie `False` |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Sprawdza, czy symbol istnieje u brokera
- Weryfikuje, czy symbol jest obecnie dostępny
- Szybka walidacja przed handlem
- Zwraca wartość logiczną (True/False)

**Kluczowe zachowania:**

- Zwraca False, jeśli symbol nie istnieje
- Zwraca False, jeśli symbol jest wyłączony
- Nazwa symbolu wrażliwa na wielkość liter
- Szybkie pojedyncze zapytanie (nie wsadowe)
- NIE sprawdza, czy symbol jest handlowalny (tylko czy istnieje)

---

## ⚡ Pod maską

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.symbol_exist() z nazwą symbolu
2. Service przekazuje do Account.symbol_exist()
3. Account wysyła żądanie gRPC do terminala
4. Terminal sprawdza, czy symbol istnieje
5. Zwraca krotkę (exists: bool, unknown)
6. Sugar wyodrębnia i zwraca wartość logiczną exists

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Kiedy używać

**Użyj `is_symbol_available()`, gdy:**

- Walidujesz dane wejściowe użytkownika przed handlem
- Sprawdzasz istnienie symbolu przed pobraniem informacji
- Zapobiegasz błędom w pętlach handlowych
- Walidujesz symbol w konfiguracji
- Budujesz bezpieczne aplikacje handlowe

**Nie używaj, gdy:**

- Wiesz już, że symbol istnieje (pomiń sprawdzenie)
- Potrzebujesz pełnych informacji o symbolu (użyj `get_symbol_info()`)
- Wyświetlasz wszystkie symbole (użyj `get_all_symbols()`)
- Symbol jest zakodowany na stałe i znany jako poprawny

---

## 🔗 Przykłady

### Przykład 1: walidacja symbolu przed handlem

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Sprawdź, czy symbol istnieje
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} jest dostępny")

        # Można bezpiecznie handlować
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Zlecenie złożone: {ticket}")
    else:
        print(f"{symbol} niedostępny u tego brokera")

# Wynik:
# EURUSD jest dostępny
# Zlecenie złożone: 123456789
```

### Przykład 2: walidacja danych wejściowych użytkownika

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Użytkownik podaje symbol
    user_symbol = input("Podaj symbol: ").upper()

    # Waliduj
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Błąd: '{user_symbol}' jest niedostępny")
        print("Sprawdź nazwę symbolu i spróbuj ponownie")
        return

    # Kontynuuj z poprawnym symbolem
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Przykładowa interakcja:
# Podaj symbol: FAKEUSD
# Błąd: 'FAKEUSD' jest niedostępny
# Sprawdź nazwę symbolu i spróbuj ponownie
```

### Przykład 3: walidacja listy symboli

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lista obserwowanych użytkownika
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Waliduj wszystkie symbole
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Poprawne symbole ({len(valid_symbols)}): {valid_symbols}")
    print(f"Niepoprawne symbole ({len(invalid_symbols)}): {invalid_symbols}")

# Wynik:
# Poprawne symbole (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Niepoprawne symbole (1): ['FAKEUSD']
```

---

## Częste pułapki

**Pułapka 1: wrażliwość na wielkość liter**
```python
# BŁĄD: wielkość liter w symbolu ma znaczenie
exists = await sugar.is_symbol_available("eurusd")
# Zwraca False, jeśli broker używa "EURUSD"
```

**Rozwiązanie:** zawsze używaj wielkich liter
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Pułapka 2: założenie, że dostępny oznacza handlowalny**
```python
# Symbol istnieje, ale może nie być teraz handlowalny
if await sugar.is_symbol_available("EURUSD"):
    # Symbol istnieje, ale może być:
    # - rynek zamknięty
    # - handel wyłączony
    # - niewystarczający depozyt
    await sugar.buy_market("EURUSD", volume=0.1)  # Nadal może się nie udać
```

**Rozwiązanie:** obsłuż błędy handlu osobno
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Transakcja nieudana: {e}")
```

**Pułapka 3: sprawdzanie przed każdą operacją**
```python
# Zbędne sprawdzenia
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Już waliduje

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Również waliduje
```

**Rozwiązanie:** sprawdź raz, potem kontynuuj
```python
# Pojedyncza walidacja
if await sugar.is_symbol_available("EURUSD"):
    # Wszystkie kolejne wywołania zadziałają
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Wskazówki

**Wskazówka 1: walidacja z opcją zapasową**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Spróbuj symbolu podstawowego, w razie niedostępności użyj zapasowego."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} niedostępny, używam {fallback}")
        return fallback
    else:
        raise ValueError(f"Ani {primary}, ani {fallback} niedostępny")

# Użycie
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Wskazówka 2: funkcja pomocnicza do walidacji wsadowej**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Efektywnie waliduj wiele symboli."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Użycie
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Poprawne: {valid}")
print(f"Niepoprawne: {invalid}")
```

**Wskazówka 3: bezpieczne pobieranie symbolu**
```python
async def get_symbol_info_safe(symbol: str):
    """Pobierz informacje o symbolu ze sprawdzeniem istnienia."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' niedostępny")

    return await sugar.get_symbol_info(symbol)

# Użycie
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Pobrano informacje: {info.name}")
except ValueError as e:
    print(f"Błąd: {e}")
```

---

## 📚 Zobacz także

- [get_symbol_info](get_symbol_info.md) - pobranie pełnych informacji o symbolu
- [get_all_symbols](get_all_symbols.md) - wyświetlenie wszystkich dostępnych symboli
- [get_symbol_digits](get_symbol_digits.md) - pobranie liczby miejsc dziesiętnych
