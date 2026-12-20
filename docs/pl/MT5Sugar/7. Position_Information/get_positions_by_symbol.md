# Pobierz pozycje według symbolu (`get_positions_by_symbol`)

> **Metoda Sugar:** zwraca wszystkie pozycje dla konkretnego symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_positions_by_symbol(symbol)`
* **Zwraca:** listę pozycji dla symbolu (może być pusta)
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Tak | - | Symbol handlowy (np. "EURUSD") |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `list[PositionInfo]` | Lista pozycji dla symbolu (pusta lista, jeśli brak) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Filtruje wszystkie otwarte pozycje po symbolu
- Zwraca listę pasujących pozycji
- Zwraca pustą listę, jeśli brak dopasowań
- Dopasowanie symbolu uwzględnia wielkość liter

**Kluczowe zachowania:**

- Zwraca listę (może być pusta)
- Wymagane dokładne dopasowanie symbolu
- Obejmuje zarówno pozycje BUY, jak i SELL
- Obsługuje wiele pozycji dla tego samego symbolu

---

## ⚡ Pod maską

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Sugar filtruje position_infos po symbolu
3. Zwraca listę pasujących pozycji
4. Zwraca pustą listę, jeśli brak dopasowań

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `get_positions_by_symbol()`, gdy:**

- Zarządzasz pozycjami dla konkretnego symbolu
- Obliczasz ekspozycję dla danego symbolu
- Zamykasz wszystkie pozycje dla symbolu
- Realizujesz strategie skupione na symbolu

**Nie używaj, gdy:**

- Potrzebujesz wszystkich pozycji (użyj `get_open_positions()`)
- Potrzebujesz tylko liczby (użyj `count_open_positions(symbol)`)
- Sprawdzasz tylko istnienie (użyj `has_open_position(symbol)`)

---

## 🔗 Przykłady

### Przykład 1: pobranie pozycji EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz wszystkie pozycje EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Brak pozycji EURUSD")
    else:
        print(f"Pozycje EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Wynik:
# Pozycje EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Przykład 2: zamknięcie wszystkich pozycji symbolu

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Pobierz wszystkie pozycje GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Zamykanie {len(positions)} pozycji {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Zamknięto #{pos.ticket}")

    print(f"Zamknięto {closed}/{len(positions)} pozycji")
```

### Przykład 3: analiza ekspozycji na symbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Oblicz ekspozycję netto
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Oblicz P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Ekspozycja {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NETTO: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Częste pułapki

**Pułapka 1: wrażliwość na wielkość liter**
```python
# BŁĄD: wielkość liter w symbolu ma znaczenie
positions = await sugar.get_positions_by_symbol("eurusd")
# Zwraca [], jeśli pozycje mają symbol "EURUSD"
```

**Rozwiązanie:** używaj nazw symboli pisanych wielkimi literami
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# lub
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Pułapka 2: założenie, że lista nigdy nie jest pusta**
```python
# BŁĄD: awaria, jeśli brak pozycji
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError, jeśli pusta
```

**Rozwiązanie:** sprawdzaj, czy lista jest pusta
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Brak pozycji EURUSD")
```

**Pułapka 3: modyfikacja podczas iterowania**
```python
# BŁĄD: zamykanie pozycji podczas iterowania
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Lista nie zaktualizuje się podczas iteracji
```

**Rozwiązanie:** najpierw zbierz tickety
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Wskazówki

**Wskazówka 1: obliczanie pozycji netto**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Oblicz ekspozycję netto (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Netto LONG: {net} lots")
elif net < 0:
    print(f"Netto SHORT: {abs(net)} lots")
else:
    print("Brak ekspozycji (zabezpieczone)")
```

**Wskazówka 2: znajdź największą pozycję**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Największa pozycja: #{largest.ticket} ({largest.volume} lots)")
```

**Wskazówka 3: sprawdź wszystkie symbole naraz**
```python
async def analyze_all_symbols(sugar):
    """Przeanalizuj ekspozycję dla wszystkich handlowanych symboli."""
    all_positions = await sugar.get_open_positions()

    # Pogrupuj według symbolu
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} poz, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Zobacz także

- [get_open_positions](get_open_positions.md) - pobranie wszystkich pozycji
- [get_position_by_ticket](get_position_by_ticket.md) - pobranie konkretnej pozycji
- [count_open_positions](count_open_positions.md) - liczenie według symbolu
- [get_profit_by_symbol](get_profit_by_symbol.md) - zysk dla symbolu
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - zamknięcie wszystkich dla symbolu
