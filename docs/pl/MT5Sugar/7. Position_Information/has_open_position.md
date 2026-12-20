# Sprawdź, czy istnieją pozycje (`has_open_position`)

> **Metoda Sugar:** szybkie sprawdzenie, czy są otwarte jakiekolwiek pozycje (opcjonalnie filtrowane po symbolu).

**Informacje o API:**

* **Metoda:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Zwraca:** `True`, jeśli pozycje istnieją, w przeciwnym razie `False`
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Filtruj po symbolu (None = sprawdź dowolny symbol) |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `bool` | `True`, jeśli pozycje istnieją (pasujące do filtra), w przeciwnym razie `False` |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Sprawdza, czy istnieją jakiekolwiek otwarte pozycje
- Opcjonalnie filtruje po symbolu
- Zwraca wartość logiczną (True/False)
- Efektywne sprawdzenie bez pobierania pełnych szczegółów

**Kluczowe zachowania:**

- Bez symbolu: sprawdza DOWOLNĄ otwartą pozycję
- Z symbolem: sprawdza tylko pozycje dla tego symbolu
- Dopasowanie symbolu uwzględnia wielkość liter
- Zwraca False, jeśli brak pozycji

---

## ⚡ Pod maską

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Jeśli brak symbolu: sprawdza, czy długość position_infos > 0
3. Jeśli podano symbol: sprawdza, czy jakaś pozycja pasuje do symbolu
4. Zwraca True, jeśli znaleziono, w przeciwnym razie False

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `has_open_position()`, gdy:**

- Szybko sprawdzasz istnienie przed operacjami
- Weryfikujesz brak pozycji przed działaniem
- Budujesz logikę warunkową opartą na pozycjach
- Wykonujesz kontrole wstępne

**Nie używaj, gdy:**

- Potrzebujesz liczby pozycji (użyj `count_open_positions()`)
- Potrzebujesz szczegółów pozycji (użyj `get_open_positions()`)
- Potrzebujesz konkretnej pozycji (użyj `get_position_by_ticket()`)

---

## 🔗 Przykłady

### Przykład 1: sprawdzenie przed otwarciem

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otwórz tylko, jeśli nie ma pozycji
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Otwarto pozycję #{ticket}")
    else:
        print("Są już otwarte pozycje, pomijam")
```

### Przykład 2: sprawdzenie konkretnego symbolu

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Sprawdź konkretny symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Pozycje EURUSD: {'Tak' if has_eurusd else 'Nie'}")
    print(f"Pozycje GBPUSD: {'Tak' if has_gbpusd else 'Nie'}")

    # Otwórz tylko, jeśli nie ma EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Przykład 3: czekaj, aż wszystkie zostaną zamknięte

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Zamknij wszystkie pozycje
    await sugar.close_all_positions()

    print("Oczekiwanie na zamknięcie wszystkich pozycji...")

    # Czekaj, aż nie pozostanie żadna pozycja
    while await sugar.has_open_position():
        print("Nadal są otwarte pozycje...")
        await asyncio.sleep(2)

    print("Wszystkie pozycje zamknięte")
```

---

## Częste pułapki

**Pułapka 1: symbol wrażliwy na wielkość liter**
```python
# BŁĄD: wielkość liter w symbolu ma znaczenie
has_pos = await sugar.has_open_position("eurusd")
# Zwraca False, jeśli pozycje mają symbol "EURUSD"
```

**Rozwiązanie:** używaj symboli pisanych wielkimi literami
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Pułapka 2: mylenie z liczbą**
```python
# has_open_position zwraca bool, a nie liczbę
if await sugar.has_open_position():
    # Nie wiadomo, ILE jest pozycji
    pass
```

**Rozwiązanie:** użyj count, jeśli potrzebujesz liczby
```python
count = await sugar.count_open_positions()
print(f"Liczba pozycji: {count}")
```

**Pułapka 3: brak await (metoda asynchroniczna)**
```python
# BŁĄD: zapomniany await
if sugar.has_open_position():  # Brak await
    pass
```

**Rozwiązanie:** zawsze używaj await dla metod asynchronicznych
```python
if await sugar.has_open_position():
    pass
```

---

## Wskazówki

**Wskazówka 1: wzorzec szybkiego sprawdzenia wstępnego**
```python
# Typowy wzorzec: sprawdź przed działaniem
if await sugar.has_open_position("EURUSD"):
    print("Już handluję EURUSD")
else:
    # Można bezpiecznie otworzyć nową pozycję
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Wskazówka 2: sprawdzenie wielu symboli**
```python
# Efektywnie sprawdź wiele symboli
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: handel")
    else:
        print(f"{symbol}: brak pozycji")
```

**Wskazówka 3: użyj jako asercji**
```python
# Upewnij się, że przed testem nie ma pozycji
assert not await sugar.has_open_position(), "Trzeba zacząć bez pozycji"

# Uruchom logikę testu
ticket = await sugar.buy_market(volume=0.01)

# Zweryfikuj, że pozycja została otwarta
assert await sugar.has_open_position(), "Pozycja powinna być otwarta"
```

---

## 📚 Zobacz także

- [count_open_positions](count_open_positions.md) - pobranie liczby pozycji
- [get_open_positions](get_open_positions.md) - pobranie wszystkich pozycji
- [get_positions_by_symbol](get_positions_by_symbol.md) - pobranie pozycji dla symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - zamknięcie wszystkich
