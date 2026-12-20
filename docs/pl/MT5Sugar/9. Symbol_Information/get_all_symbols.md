# Pobierz wszystkie symbole (`get_all_symbols`)

> **Metoda Sugar:** zwraca pełną listę wszystkich dostępnych symboli handlowych.

**Informacje o API:**

* **Metoda:** `sugar.get_all_symbols()`
* **Zwraca:** listę nazw symboli (ciągów znaków)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Parametry wejściowe

Nie są wymagane żadne parametry.

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `List[str]` | Lista wszystkich dostępnych nazw symboli (np. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera pełną listę wszystkich symboli dostępnych u brokera
- Używa zoptymalizowanego pobierania wsadowego z paginacją
- Zwraca 100 symboli na stronę
- Efektywniejsze niż pojedyncze zapytania o symbole

**Kluczowe zachowania:**

- Automatycznie obsługuje paginację
- Zwraca WSZYSTKIE symbole (nie tylko widoczne)
- Pobiera 100 symboli na żądanie
- Może zwrócić setki symboli
- Zwraca tylko nazwy symboli (nie pełne informacje)

---

## ⚡ Pod maską

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**Łańcuch wywołań:**

1. Sugar rozpoczyna pętlę paginacji (page=1, size=100)
2. Sugar wywołuje Service.get_symbol_params_many() bez filtra
3. Service przekazuje do Account.symbol_params_many()
4. Account wysyła żądanie gRPC do terminala
5. Sugar wyodrębnia name z każdego SymbolParams
6. Kontynuuje paginację, aż pobierze wszystkie symbole
7. Zwraca pełną listę nazw symboli

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kiedy używać

**Użyj `get_all_symbols()`, gdy:**

- Budujesz interfejs wyboru symbolu
- Skanujesz wszystkie symbole w poszukiwaniu okazji
- Weryfikujesz listy symboli
- Odkrywasz dostępne instrumenty
- Tworzysz funkcje autouzupełniania symboli

**Nie używaj, gdy:**

- Potrzebujesz tylko konkretnych symboli (zakoduj je na stałe)
- Potrzebujesz tylko par forex (użyj podejścia z filtrowaniem)
- Potrzebujesz pełnych informacji o symbolu (użyj `get_symbol_info()`)
- Sprawdzasz, czy jeden symbol istnieje (użyj `is_symbol_available()`)

---

## 🔗 Przykłady

### Przykład 1: lista wszystkich dostępnych symboli

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz wszystkie symbole
    symbols = await sugar.get_all_symbols()

    print(f"Łączna liczba dostępnych symboli: {len(symbols)}")
    print(f"Pierwsze 10 symboli: {symbols[:10]}")

# Wynik:
# Łączna liczba dostępnych symboli: 358
# Pierwsze 10 symboli: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Przykład 2: znajdź tylko pary forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz wszystkie symbole
    all_symbols = await sugar.get_all_symbols()

    # Popularne kody walut forex
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtruj pary forex (obie waluty na popularnej liście)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Pary forex: {len(forex_pairs)}")
    print(forex_pairs)

# Wynik:
# Pary forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Przykład 3: wyszukiwanie konkretnych symboli

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz wszystkie symbole
    all_symbols = await sugar.get_all_symbols()

    # Znajdź symbole złota
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Symbole złota: {gold_symbols}")

    # Znajdź pary EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Pary EUR ({len(eur_pairs)}): {eur_pairs}")

    # Znajdź kryptowaluty
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Kryptowaluty: {crypto}")
```

---

## Częste pułapki

**Pułapka 1: oczekiwanie posortowanych wyników**
```python
# Symbole mogą nie być w kolejności alfabetycznej
symbols = await sugar.get_all_symbols()
# Kolejność zależy od odpowiedzi brokera
```

**Rozwiązanie:** posortuj ręcznie, jeśli to potrzebne
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Pułapka 2: brak buforowania wyników**
```python
# Wielokrotne pobieranie wszystkich symboli jest powolne
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Powolne!
    # Zrób coś z symbolami
```

**Rozwiązanie:** buforuj listę
```python
# Pobierz raz
symbols_cache = await sugar.get_all_symbols()

# Użyj zbuforowanej listy
for i in range(10):
    # Użyj symbols_cache
    pass
```

**Pułapka 3: założenie, że wszystkie symbole są handlowalne**
```python
# Nie wszystkie symbole mogą być obecnie handlowalne
symbols = await sugar.get_all_symbols()

# Niektóre mogą być wyłączone lub objęte ograniczeniami
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Może się nie udać!
```

**Rozwiązanie:** najpierw sprawdź, czy symbol jest handlowalny
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Sprawdź dostępność
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Teraz handel jest bezpieczny
        pass
```

---

## Wskazówki

**Wskazówka 1: buforuj symbole z TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Pobierz symbole z buforem 1-godzinnym."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Użycie
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Wskazówka 2: grupuj symbole według typu**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Pogrupuj symbole w kategorie."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metale'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Krypto'].append(symbol)
        elif len(symbol) == 6:  # Prawdopodobnie forex
            groups['Forex'].append(symbol)
        else:
            groups['Inne'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symboli")
```

**Wskazówka 3: utwórz autouzupełnianie symboli**
```python
async def autocomplete_symbol(prefix: str):
    """Autouzupełnianie nazw symboli."""
    all_symbols = await sugar.get_all_symbols()

    # Znajdź dopasowania
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Zwróć 10 najlepszych dopasowań

# Użycie
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Zobacz także

- [get_symbol_info](get_symbol_info.md) - pobranie pełnych parametrów symbolu
- [is_symbol_available](is_symbol_available.md) - sprawdzenie, czy symbol istnieje
- [get_symbol_digits](get_symbol_digits.md) - pobranie liczby miejsc dziesiętnych dla symbolu
