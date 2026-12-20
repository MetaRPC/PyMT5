# Pobierz historyczne transakcje (`get_deals`)

> **Metoda Sugar:** pobiera zamknięte pozycje (transakcje) dla wskazanego okresu.

**Informacje o API:**

* **Metoda:** `sugar.get_deals(period, from_date, to_date)`
* **Zwraca:** listę obiektów zamkniętych pozycji
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nie | `Period.TODAY` | Enum okresu (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nie | `None` | Data początkowa (wymagana, jeśli period=CUSTOM) |
| `to_date` | `Optional[date]` | Nie | `None` | Data końcowa (wymagana, jeśli period=CUSTOM) |

---

## Wartość zwracana

| Typ | Opis |
|------|-------------|
| `List` | Lista obiektów zamkniętych pozycji (pusta lista, jeśli brak transakcji) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera zamknięte pozycje z historii
- Obsługuje predefiniowane okresy przez enum Period
- Zwraca pełne szczegóły pozycji (ticket, symbol, profit, commission, swap itd.)
- Pobiera do 10 000 pozycji na żądanie

**Kluczowe zachowania:**

- Używa positions_history (obejmuje profit/commission/swap)
- Sortowane rosnąco po czasie otwarcia
- Zwraca pustą listę, jeśli brak transakcji
- Okres CUSTOM wymaga from_date i to_date

---

## ⚡ Pod maską

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Łańcuch wywołań:**

1. Sugar konwertuje enum Period na zakres datetime
2. Sugar wywołuje Service.get_positions_history() z zakresem dat
3. Service przekazuje do Account.positions_history()
4. Account wysyła żądanie gRPC do terminala
5. Zwraca listę history_positions (do 10 000)

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Metody wygodne

Wszystkie te metody wewnętrznie wywołują `get_deals()` z różnymi okresami:

```python
# Transakcje z dzisiaj
deals = await sugar.get_deals_today()
# To samo co: await sugar.get_deals(Period.TODAY)

# Transakcje z wczoraj
deals = await sugar.get_deals_yesterday()
# To samo co: await sugar.get_deals(Period.YESTERDAY)

# Transakcje z tego tygodnia (poniedziałek do dziś)
deals = await sugar.get_deals_this_week()
# To samo co: await sugar.get_deals(Period.THIS_WEEK)

# Transakcje z tego miesiąca
deals = await sugar.get_deals_this_month()
# To samo co: await sugar.get_deals(Period.THIS_MONTH)

# Niestandardowy zakres dat
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# To samo co: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kiedy używać

**Użyj `get_deals()`, gdy:**

- Analizujesz historię handlu
- Obliczasz statystyki (win rate, śr. zysk itp.)
- Przeglądasz przeszłe transakcje
- Budujesz dziennik handlowy

**Nie używaj, gdy:**

- Potrzebujesz tylko sumy zysku (użyj `get_profit()`)
- Potrzebujesz bieżących otwartych pozycji (użyj `get_open_positions()`)
- Potrzebujesz danych w czasie rzeczywistym (to są dane historyczne)

---

## 🔗 Przykłady

### Przykład 1: transakcje z dzisiaj

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz transakcje z dzisiaj
    deals = await sugar.get_deals(Period.TODAY)
    # Lub: deals = await sugar.get_deals_today()

    print(f"Transakcje z dzisiaj: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Zysk: ${deal.profit:.2f}")

# Wynik:
# Transakcje z dzisiaj: 5
# #123456: EURUSD 0.1 lots, Zysk: $12.50
# #123457: GBPUSD 0.05 lots, Zysk: -$3.20
```

### Przykład 2: wyniki z tego tygodnia

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz transakcje z tego tygodnia
    deals = await sugar.get_deals_this_week()

    if deals:
        # Oblicz statystyki
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Wyniki z tego tygodnia:")
        print(f"  Łączna liczba transakcji: {total_trades}")
        print(f"  Win rate: {win_rate:.1f}%")
        print(f"  Łączny P&L: ${total_profit:.2f}")
```

### Przykład 3: analiza niestandardowego zakresu dat

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz transakcje ze stycznia 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Lub: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analizuj według symbolu
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Styczeń 2024 według symbolu:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} transakcji, ${profit:.2f}")
```

---

## Częste pułapki

**Pułapka 1: brak from_date/to_date dla okresu CUSTOM**
```python
# BŁĄD: CUSTOM wymaga dat
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Rozwiązanie:** zawsze podawaj daty dla CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Pułapka 2: założenie, że lista nigdy nie jest pusta**
```python
# BŁĄD: awaria, jeśli brak transakcji
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError, jeśli pusta
```

**Rozwiązanie:** sprawdzaj, czy lista jest pusta
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Brak transakcji dzisiaj")
```

**Pułapka 3: przekroczenie limitu 10 000 pozycji**
```python
# Pobierz transakcje za cały rok
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Zwraca maks. 10 000 pozycji
```

**Rozwiązanie:** dziel duże zakresy dat
```python
# Pobieraj transakcje miesiąc po miesiącu dla dużych zakresów
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Wskazówki

**Wskazówka 1: obliczanie win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Win rate: {win_rate:.1f}%")
```

**Wskazówka 2: znajdź najlepszą/najgorszą transakcję**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Najlepsza transakcja: #{best.ticket} ${best.profit:.2f}")
    print(f"Najgorsza transakcja: #{worst.ticket} ${worst.profit:.2f}")
```

**Wskazówka 3: średni zysk na transakcję**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Średnio na transakcję: ${avg_profit:.2f}")
```

---

## 📚 Zobacz także

- [get_profit](get_profit.md) - pobranie łącznego zysku za okres
- [get_daily_stats](get_daily_stats.md) - kompleksowe statystyki dzienne
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - bieżące pozycje
