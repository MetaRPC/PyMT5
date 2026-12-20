# Pobierz informacje o symbolu (`get_symbol_info`)

> **Metoda Sugar:** zwraca pełne parametry handlowe symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_symbol_info(symbol)`
* **Zwraca:** dataclass `SymbolInfo` z parametrami handlowymi
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |

---

## Wartość zwracana

dataclass `SymbolInfo` z następującymi polami:

| Pole | Typ | Opis |
|-------|------|-------------|
| `name` | `str` | Nazwa symbolu |
| `bid` | `float` | Bieżąca cena BID |
| `ask` | `float` | Bieżąca cena ASK |
| `spread` | `int` | Bieżący spread w points |
| `digits` | `int` | Liczba miejsc dziesiętnych w cenie |
| `point` | `float` | Minimalna zmiana ceny (0.00001 dla EURUSD) |
| `volume_min` | `float` | Minimalny wolumen w lots |
| `volume_max` | `float` | Maksymalny wolumen w lots |
| `volume_step` | `float` | Krok wolumenu (np. 0.01) |
| `contract_size` | `float` | Wielkość kontraktu (100 000 dla standardowego forex) |

**Zgłasza:**

- `ValueError`, jeśli nie znaleziono symbolu

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera pełne parametry symbolu w jednym wywołaniu
- Zwraca ustrukturyzowany obiekt SymbolInfo
- Efektywniejsze niż wiele osobnych wywołań
- Zawiera bieżące ceny i ograniczenia handlowe

**Kluczowe zachowania:**

- Zgłasza ValueError, jeśli symbol nie istnieje
- Zwraca bieżące ceny (bid/ask)
- Zawiera ograniczenia wolumenu do walidacji
- Wielkość kontraktu do obliczeń depozytu/pip

---

## ⚡ Pod maską

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_symbol_params_many() z filtrem symbolu
2. Service przekazuje do Account.symbol_params_many()
3. Account wysyła żądanie gRPC do terminala
4. Sugar wyodrębnia 10 kluczowych pól z SymbolParams
5. Zwraca dataclass SymbolInfo

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kiedy używać

**Użyj `get_symbol_info()`, gdy:**

- Potrzebujesz wielu parametrów symbolu
- Walidujesz wolumen przed handlem
- Obliczasz wartości pip
- Formatujesz cenę z poprawną liczbą cyfr
- Sprawdzasz ograniczenia handlowe

**Nie używaj, gdy:**

- Potrzebujesz tylko bieżącej ceny (użyj `get_bid()`/`get_ask()`)
- Potrzebujesz tylko jednego parametru (użyj konkretnych metod)
- Potrzebujesz wszystkich symboli (użyj `get_all_symbols()`)

---

## 🔗 Przykłady

### Przykład 1: podstawowe informacje o symbolu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz informacje o EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Limity wolumenu: {info.volume_min} - {info.volume_max}")
    print(f"Krok wolumenu: {info.volume_step}")
    print(f"Wielkość kontraktu: {info.contract_size}")

# Wynik:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Limity wolumenu: 0.01 - 100.0
# Krok wolumenu: 0.01
# Wielkość kontraktu: 100000.0
```

### Przykład 2: walidacja wolumenu

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Pobierz informacje o symbolu
    info = await sugar.get_symbol_info(symbol)

    # Waliduj wolumen
    if desired_volume < info.volume_min:
        print(f"Wolumen zbyt mały (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Wolumen zbyt duży (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Zaokrąglij do najbliższego kroku
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Wolumen dostosowany: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Teraz handel jest bezpieczny
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Przykład 3: obliczanie wartości pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Oblicz wartość pip dla 1 lota
    # Dla forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"Wartość pip {symbol} (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Wielkość kontraktu: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Dla 0.1 lota
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} za pip")

# Wynik:
# Wartość pip EURUSD (1 lot):
#   Point: 1e-05
#   Wielkość kontraktu: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 za pip
```

---

## Częste pułapki

**Pułapka 1: brak obsługi ValueError**
```python
# BŁĄD: symbol nie istnieje
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Rozwiązanie:** opakuj w try-except lub najpierw sprawdź
```python
# Najpierw sprawdź, czy istnieje
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Pułapka 2: używanie nieaktualnych cen**
```python
# Ceny w SymbolInfo są migawką
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid i info.ask mają teraz 60 sekund!
```

**Rozwiązanie:** odśwież informacje lub użyj get_bid()/get_ask()
```python
# Dla bieżącej ceny użyj dedykowanych metod
current_bid = await sugar.get_bid("EURUSD")

# Lub odśwież informacje o symbolu
info = await sugar.get_symbol_info("EURUSD")
```

**Pułapka 3: mylenie point i pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimalna zmiana ceny (0.00001)
# Pip = 10 points (0.0001)

# Oblicz pips z points
spread_pips = info.spread / 10  # Przelicz points na pips
```

---

## Wskazówki

**Wskazówka 1: poprawne formatowanie cen**
```python
info = await sugar.get_symbol_info("EURUSD")

# Użyj digits do formatowania
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Cena: {formatted}")  # 1.08432 (5 miejsc dziesiętnych)
```

**Wskazówka 2: walidacja i dostosowanie wolumenu**
```python
def adjust_volume(desired, info):
    """Dostosuj wolumen do ograniczeń symbolu."""
    # Ogranicz do min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Zaokrąglij do kroku
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Wskazówka 3: buforuj informacje o symbolu**
```python
# Buforuj często używane symbole
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Pobierz informacje o symbolu z buforowaniem."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Użyj zbuforowanych informacji
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Zobacz także

- [get_all_symbols](get_all_symbols.md) - wyświetlenie wszystkich dostępnych symboli
- [is_symbol_available](is_symbol_available.md) - sprawdzenie, czy symbol istnieje
- [get_symbol_digits](get_symbol_digits.md) - pobranie samej liczby miejsc dziesiętnych
- [get_min_stop_level](get_min_stop_level.md) - pobranie minimalnej odległości SL/TP
