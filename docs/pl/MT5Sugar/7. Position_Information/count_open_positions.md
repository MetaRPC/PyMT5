# Policz otwarte pozycje (`count_open_positions`)

> **Metoda Sugar:** zwraca liczbę otwartych pozycji (opcjonalnie filtrowaną po symbolu).

**Informacje o API:**

* **Metoda:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Zwraca:** liczbę pozycji jako liczbę całkowitą
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Nie | `None` | Filtruj po symbolu (None = licz wszystkie) |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `int` | Liczba otwartych pozycji (0, jeśli brak) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Zlicza otwarte pozycje
- Opcjonalnie filtruje po symbolu
- Zwraca liczbę całkowitą
- Zwraca 0, jeśli brak pozycji

**Kluczowe zachowania:**

- Bez symbolu: liczy WSZYSTKIE pozycje
- Z symbolem: liczy tylko ten symbol
- Dopasowanie symbolu uwzględnia wielkość liter
- Zawsze zwraca liczbę całkowitą (nigdy None)

---

## ⚡ Pod maską

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Jeśli brak symbolu: zwraca len(position_infos)
3. Jeśli podano symbol: liczy pasujące pozycje
4. Zwraca liczbę całkowitą

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `count_open_positions()`, gdy:**

- Potrzebujesz liczby pozycji
- Ograniczasz maksymalną liczbę pozycji
- Monitorujesz liczbę pozycji
- Tworzysz statystyki i raporty

**Nie używaj, gdy:**

- Sprawdzasz tylko istnienie (użyj `has_open_position()`)
- Potrzebujesz szczegółów pozycji (użyj `get_open_positions()`)
- Potrzebujesz konkretnej pozycji (użyj `get_position_by_ticket()`)

---

## 🔗 Przykłady

### Przykład 1: podstawowe liczenie pozycji

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Policz wszystkie pozycje
    total = await sugar.count_open_positions()
    print(f"Łączna liczba otwartych pozycji: {total}")

    # Policz według symbolu
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Przykład 2: ograniczenie maksymalnej liczby pozycji

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Sprawdź przed otwarciem
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Otwarto pozycję #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Osiągnięto maksymalną liczbę pozycji ({max_positions})")
```

### Przykład 3: limity dla konkretnego symbolu

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Policz pozycje EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Otwarto pozycję {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Osiągnięto maks. liczbę pozycji {symbol}")
```

---

## Częste pułapki

**Pułapka 1: symbol wrażliwy na wielkość liter**
```python
# BŁĄD: wielkość liter w symbolu ma znaczenie
count = await sugar.count_open_positions("eurusd")
# Zwraca 0, jeśli pozycje mają symbol "EURUSD"
```

**Rozwiązanie:** używaj symboli pisanych wielkimi literami
```python
count = await sugar.count_open_positions("EURUSD")
```

**Pułapka 2: oczekiwanie None zamiast 0**
```python
# count_open_positions zwraca 0, a nie None
count = await sugar.count_open_positions()

if count:  # To działa (0 jest fałszywe)
    print("Są pozycje")
```

**Rozwiązanie:** porównuj jawnie lub korzystaj z logicznej wartości
```python
# Oba działają
if count > 0:
    print("Są pozycje")

if count:
    print("Są pozycje")
```

**Pułapka 3: brak buforowania liczby**
```python
# Nieefektywne: wielokrotne liczenie w pętli
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Pobiera wszystkie pozycje w każdej iteracji
        pass
```

**Rozwiązanie:** buforuj liczbę, jeśli sprawdzasz wielokrotnie
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Użyj zbuforowanej wartości
        pass
```

---

## Wskazówki

**Wskazówka 1: sprawdzenie dostępnej pojemności pozycji**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Sprawdź, ile jeszcze pozycji można otworzyć."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Użycie
remaining = await get_remaining_capacity(sugar)
print(f"Można otworzyć jeszcze {remaining} pozycji")
```

**Wskazówka 2: analiza rozkładu symboli**
```python
# Przeanalizuj rozkład pozycji między symbolami
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} pozycji")
```

**Wskazówka 3: czekaj, aż liczba osiągnie cel**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Czekaj, aż liczba pozycji osiągnie oczekiwaną."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Osiągnięto {current} pozycji")
            break

        print(f"Oczekiwanie... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Zobacz także

- [has_open_position](has_open_position.md) - sprawdzenie, czy pozycje istnieją
- [get_open_positions](get_open_positions.md) - pobranie wszystkich pozycji
- [get_positions_by_symbol](get_positions_by_symbol.md) - pobranie pozycji dla symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - zamknięcie wszystkich
