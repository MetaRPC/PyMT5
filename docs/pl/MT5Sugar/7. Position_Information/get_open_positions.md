# Pobierz wszystkie otwarte pozycje (`get_open_positions`)

> **Metoda Sugar:** zwraca listę wszystkich aktualnie otwartych pozycji.

**Informacje o API:**

* **Metoda:** `sugar.get_open_positions()`
* **Zwraca:** listę obiektów pozycji
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_open_positions(self)
```

---

## 🔽 Parametry wejściowe

Brak

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `list[PositionInfo]` | Lista wszystkich otwartych pozycji (pusta lista, jeśli brak) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera z terminala wszystkie aktualnie otwarte pozycje
- Zwraca je jako listę Pythona
- Każda pozycja zawiera pełne informacje (ticket, symbol, wolumen, zysk itp.)
- Zwraca pustą listę, jeśli nie ma otwartych pozycji

**Kluczowe zachowania:**

- Zwraca rzeczywiste obiekty pozycji (nie podsumowanie)
- Lista może być pusta (brak pozycji)
- Każda pozycja ma: ticket, symbol, type, volume, price_open, profit, sl, tp itd.
- Sortowana według domyślnego trybu sortowania (0)

---

## ⚡ Pod maską

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Łańcuch wywołań:**

1. Sugar wywołuje Service.get_opened_orders() z sort_mode=0
2. Service przekazuje do Account.opened_orders()
3. Account wysyła żądanie gRPC do terminala
4. Terminal zwraca wszystkie otwarte pozycje
5. Sugar konwertuje position_infos na listę Pythona
6. Zwraca listę (może być pusta)

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Kiedy używać

**Użyj `get_open_positions()`, gdy:**

- Musisz przejść przez wszystkie pozycje
- Sprawdzasz szczegóły pozycji
- Budujesz własne filtry pozycji
- Monitorujesz wszystkie aktywne transakcje

**Nie używaj, gdy:**

- Potrzebujesz tylko liczby pozycji (użyj `count_open_positions()`)
- Sprawdzasz tylko istnienie pozycji (użyj `has_open_position()`)
- Potrzebujesz tylko konkretnej pozycji (użyj `get_position_by_ticket()`)

---

## 🔗 Przykłady

### Przykład 1: lista wszystkich pozycji

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz wszystkie pozycje
    positions = await sugar.get_open_positions()

    if not positions:
        print("Brak otwartych pozycji")
    else:
        print(f"Otwarte pozycje: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Zysk: ${pos.profit:.2f}")

# Wynik:
# Otwarte pozycje: 3
# #123456: EURUSD 0.1 lots, Zysk: $12.50
# #123457: GBPUSD 0.05 lots, Zysk: -$5.30
# #123458: USDJPY 0.2 lots, Zysk: $25.80
```

### Przykład 2: obliczanie statystyk

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Oblicz statystyki
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Łączna liczba pozycji: {len(positions)}")
        print(f"Łączny wolumen: {total_volume} lots")
        print(f"Łączny zysk: ${total_profit:.2f}")
        print(f"Zyskowne: {profitable}, Stratne: {losing}")
```

### Przykład 3: zamknięcie wszystkich zyskownych pozycji

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Zamknięto #{pos.ticket} z zyskiem ${pos.profit:.2f}")

    print(f"Zamknięto {closed_count} zyskownych pozycji")
```

---

## Częste pułapki

**Pułapka 1: założenie, że lista pozycji nigdy nie jest pusta**
```python
# BŁĄD: awaria, jeśli brak pozycji
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError, jeśli pusta
```

**Rozwiązanie:** zawsze sprawdzaj, czy lista jest pusta
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Brak otwartych pozycji")
```

**Pułapka 2: modyfikacja podczas iterowania**
```python
# BŁĄD: modyfikacja listy podczas iterowania
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Lista może się zmienić podczas iteracji
```

**Rozwiązanie:** iteruj po kopii lub najpierw zbierz tickety
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Pułapka 3: brak obsługi typów pozycji**
```python
# Traktowanie wszystkich pozycji jako BUY
for pos in positions:
    # pos.type może być SELL!
    pass
```

**Rozwiązanie:** sprawdzaj typ pozycji
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Pozycja BUY: {pos.symbol}")
    else:  # SELL
        print(f"Pozycja SELL: {pos.symbol}")
```

---

## Wskazówki

**Wskazówka 1: filtrowanie według wielu kryteriów**
```python
positions = await sugar.get_open_positions()

# Pobierz duże, zyskowne pozycje EUR
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Znaleziono {len(eur_profitable)} dużych, zyskownych pozycji EUR")
```

**Wskazówka 2: grupowanie według symbolu**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Pogrupuj pozycje według symbolu
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} poz, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Wskazówka 3: sortowanie według zysku**

```python
positions = await sugar.get_open_positions()

# Sortuj według zysku (malejąco)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Najlepsze wyniki:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Zobacz także

- [get_position_by_ticket](get_position_by_ticket.md) - pobranie konkretnej pozycji
- [get_positions_by_symbol](get_positions_by_symbol.md) - filtrowanie po symbolu
- [count_open_positions](count_open_positions.md) - pobranie liczby pozycji
- [has_open_position](has_open_position.md) - sprawdzenie, czy pozycje istnieją
