# Pobierz pozycję po tickecie (`get_position_by_ticket`)

> **Metoda Sugar:** zwraca konkretną pozycję na podstawie numeru ticketu.

**Informacje o API:**

* **Metoda:** `sugar.get_position_by_ticket(ticket)`
* **Zwraca:** obiekt pozycji lub `None`, jeśli nie znaleziono
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Tak | - | Numer ticketu pozycji do znalezienia |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `PositionInfo \| None` | Obiekt pozycji, jeśli znaleziono, `None`, jeśli nie znaleziono |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Wyszukuje pozycję o konkretnym numerze ticketu
- Zwraca pełne informacje o pozycji, jeśli ją znajdzie
- Zwraca `None`, jeśli nie znajdzie pozycji
- Przeszukuje wszystkie otwarte pozycje

**Kluczowe zachowania:**

- Zwraca None (nie wyjątek), jeśli nie znaleziono
- Przeszukuje tylko otwarte pozycje (nie zamknięte)
- Zwraca pierwsze dopasowanie (tickety są unikatowe)
- Pełny obiekt pozycji ze wszystkimi polami

---

## ⚡ Pod maską

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders()
2. Sugar przechodzi przez listę position_infos
3. Porównuje każdy pos.ticket z docelowym ticketem
4. Zwraca obiekt pozycji przy dopasowaniu
5. Zwraca None, jeśli nie znaleziono dopasowania

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Kiedy używać

**Użyj `get_position_by_ticket()`, gdy:**

- Potrzebujesz szczegółów konkretnej pozycji
- Masz numer ticketu z poprzedniej operacji
- Sprawdzasz, czy konkretna pozycja jest nadal otwarta
- Monitorujesz konkretną transakcję

**Nie używaj, gdy:**

- Potrzebujesz wszystkich pozycji (użyj `get_open_positions()`)
- Sprawdzasz tylko istnienie (użyj `has_open_position()`)
- Potrzebujesz pozycji według symbolu (użyj `get_positions_by_symbol()`)

---

## 🔗 Przykłady

### Przykład 1: sprawdzenie statusu pozycji

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Otwarto pozycję #{ticket}")

    # Później: pobierz szczegóły pozycji
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Znaleziono pozycję:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Wolumen: {position.volume}")
        print(f"  Zysk: ${position.profit:.2f}")
    else:
        print(f"Nie znaleziono pozycji #{ticket} (już zamknięta?)")
```

### Przykład 2: monitorowanie pozycji do celu

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otwórz pozycję
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitorowanie pozycji #{ticket} do zysku ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Pozycja zamknięta (osiągnięto SL/TP lub zamknięto ręcznie)")
            break

        print(f"Bieżący zysk: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Osiągnięto cel, zamykanie pozycji")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Przykład 3: weryfikacja wielu pozycji

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Otwórz kilka pozycji
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Później: zweryfikuj, że wszystkie są nadal otwarte
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Nadal otwarte: {len(still_open)}")
    print(f"Zamknięte: {len(closed)}")
```

---

## Częste pułapki

**Pułapka 1: brak sprawdzenia None**
```python
# BŁĄD: awaria, jeśli pozycja zamknięta
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError, jeśli None
```

**Rozwiązanie:** zawsze sprawdzaj None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Nie znaleziono pozycji")
```

**Pułapka 2: użycie złego ticketu**
```python
# Ticket ze złożenia zlecenia (zlecenie oczekujące)
order_ticket = await sugar.buy_limit(price=1.0840)

# BŁĄD: ticket zlecenia oczekującego != ticket pozycji
position = await sugar.get_position_by_ticket(order_ticket)
# Zwraca None, dopóki zlecenie się nie zrealizuje
```

**Rozwiązanie:** rozróżniaj tickety zleceń i pozycji
```python
# Gdy zlecenie limit się zrealizuje, staje się pozycją o TYM SAMYM tickecie
order_ticket = await sugar.buy_limit(price=1.0840)

# Poczekaj na realizację zlecenia...
# Potem staje się pozycją
position = await sugar.get_position_by_ticket(order_ticket)
```

**Pułapka 3: powtarzane wywołania w ciasnej pętli**
```python
# Nieefektywne: wielokrotne pobieranie wszystkich pozycji
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Pobiera WSZYSTKIE pozycje w każdej iteracji
    await asyncio.sleep(0.1)  # 10 razy na sekundę!
```

**Rozwiązanie:** używaj rozsądnego interwału odpytywania
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Raz na 5 sekund
```

---

## Wskazówki

**Wskazówka 1: buforuj dane pozycji**

```python
# Unikaj powtarzanych wyszukiwań
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Użyj zbuforowanych danych do wielu operacji
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Wskazówka 2: śledź pozycję między operacjami**
```python
# Otwórz i śledź pozycję
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Po pewnym czasie
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Ruch {pips_moved:.1f} pips od wejścia")
```

**Wskazówka 3: zbiorcze sprawdzenie wielu ticketów**

```python
async def check_tickets(sugar, tickets):
    """Efektywnie sprawdź wiele ticketów."""
    # Pobierz wszystkie pozycje jednorazowo
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtruj w pamięci
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Użycie
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Znaleziono {len(positions)} z {len(tickets)} pozycji")
```

---

## 📚 Zobacz także

- [get_open_positions](get_open_positions.md) - pobranie wszystkich pozycji
- [get_positions_by_symbol](get_positions_by_symbol.md) - filtrowanie po symbolu
- [has_open_position](has_open_position.md) - sprawdzenie, czy pozycje istnieją
- [close_position](../6.%20Position_Management/close_position.md) - zamknięcie pozycji
