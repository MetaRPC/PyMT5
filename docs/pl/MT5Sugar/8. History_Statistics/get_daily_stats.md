# Pobierz statystyki dzienne (`get_daily_stats`)

> **Metoda Sugar:** zwraca kompleksowe statystyki handlowe dla konkretnego dnia.

**Informacje o API:**

* **Metoda:** `sugar.get_daily_stats(target_date)`
* **Zwraca:** dataclass `DailyStats` z kompletnymi statystykami
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Parametry wejściowe

| Parametr | Typ | Wymagany | Domyślnie | Opis |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Nie | `None` | Data, dla której pobrać statystyki (None = dzisiaj) |

---

## Wartość zwracana

dataclass `DailyStats` z następującymi polami:

| Pole | Typ | Opis |
|-------|------|-------------|
| `date` | `date` | Data tych statystyk |
| `deals_count` | `int` | Liczba zamkniętych pozycji |
| `profit` | `float` | Łączny zysk/strata brutto |
| `commission` | `float` | Łączna zapłacona prowizja |
| `swap` | `float` | Łączny swap (rolowanie) |
| `volume` | `float` | Łączny wolumen w lots |

**Pole wyliczane:**

- `net_profit = profit + commission + swap` (oblicz ręcznie)

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera wszystkie zamknięte pozycje dla wskazanego dnia
- Oblicza kompleksowe statystyki
- Zwraca ustrukturyzowany obiekt DailyStats
- Zawiera rozbicie na prowizję i swap

**Kluczowe zachowania:**

- Domyślnie dzisiaj, jeśli nie podano daty
- Pobiera do 10 000 pozycji
- Prowizja jest zwykle ujemna
- Swap może być dodatni lub ujemny
- Zwraca statystyki nawet przy braku transakcji (same zera)

---

## ⚡ Pod maską

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Łańcuch wywołań:**

1. Sugar konwertuje datę na zakres datetime (00:00:00 do 23:59:59)
2. Sugar wywołuje Service.get_positions_history() dla dnia
3. Sugar przechodzi przez history_positions
4. Sugar sumuje: profit, commission, swap, volume
5. Zwraca dataclass DailyStats z wynikami

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Kiedy używać

**Użyj `get_daily_stats()`, gdy:**

- Potrzebujesz pełnego rozbicia dziennego
- Śledzisz koszty prowizji
- Analizujesz zysk netto po opłatach
- Tworzysz dzienne raporty wyników
- Analizujesz wolumen

**Nie używaj, gdy:**

- Potrzebujesz tylko zysku brutto (użyj `get_profit()`)
- Potrzebujesz szczegółów transakcji (użyj `get_deals()`)
- Potrzebujesz statystyk z wielu dni (wywołaj wielokrotnie)

---

## 🔗 Przykłady

### Przykład 1: pełne statystyki z dzisiaj

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz dzisiejsze statystyki
    stats = await sugar.get_daily_stats()

    # Oblicz zysk netto
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Raport dzienny za {stats.date}:")
    print(f"  Transakcje: {stats.deals_count}")
    print(f"  Wolumen: {stats.volume} lots")
    print(f"  Zysk brutto: ${stats.profit:.2f}")
    print(f"  Prowizja: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Zysk netto: ${net_profit:.2f}")

# Wynik:
# Raport dzienny za 2026-02-03:
#   Transakcje: 12
#   Wolumen: 1.5 lots
#   Zysk brutto: $180.50
#   Prowizja: $-15.30
#   Swap: $-2.10
#   Zysk netto: $163.10
```

### Przykład 2: porównanie wielu dni

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz ostatnie 5 dni
    print("Wyniki z ostatnich 5 dni:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} transakcji, "
              f"${net:+.2f} P&L netto")

# Wynik:
# Wyniki z ostatnich 5 dni:
# 2026-02-03: 12 transakcji, $+163.10 P&L netto
# 2026-02-02: 8 transakcji, $-45.20 P&L netto
# 2026-02-01: 15 transakcji, $+220.50 P&L netto
```

### Przykład 3: analiza kosztów

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Oblicz koszty na transakcję
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analiza kosztów:")
        print(f"  Średnia prowizja na transakcję: ${avg_commission:.2f}")
        print(f"  Łączne koszty handlu: ${total_costs:.2f}")
        print(f"  Koszty jako % zysku brutto: {costs_pct:.1f}%")
```

---

## Częste pułapki

**Pułapka 1: zapominanie, że prowizja jest ujemna**
```python
stats = await sugar.get_daily_stats()

# BŁĄD: prowizja jest już ujemna, nie odejmuj jej ponownie
net_profit = stats.profit - stats.commission  # ŹLE!

# POPRAWNIE: prowizja jest ujemna, więc ją dodaj
net_profit = stats.profit + stats.commission  # DOBRZE
```

**Pułapka 2: brak sprawdzenia deals_count**
```python
stats = await sugar.get_daily_stats()

# Obliczanie średniej bez sprawdzenia zera
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError, jeśli brak transakcji
```

**Rozwiązanie:** zawsze najpierw sprawdzaj deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Pułapka 3: oczekiwanie, że dane historyczne istnieją**
```python
# Zapytanie o datę sprzed istnienia konta
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Zwraca same zera, a nie błąd
```

**Rozwiązanie:** sprawdź, czy dane istnieją
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Brak transakcji w tym dniu")
```

---

## Wskazówki

**Wskazówka 1: funkcja pomocnicza do obliczania zysku netto**
```python
def calculate_net(stats):
    """Oblicz zysk netto z DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Zysk netto: ${net:.2f}")
```

**Wskazówka 2: podsumowanie tygodniowe**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Zagreguj statystyki tygodniowe."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Pobierz ostatnie 7 dni
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Podsumowanie tygodniowe:")
    print(f"  Łączna liczba transakcji: {total_deals}")
    print(f"  Łączny wolumen: {total_volume} lots")
    print(f"  Zysk netto: ${net_profit:.2f}")
```

**Wskazówka 3: obliczanie profit factor**
```python
async def profit_factor():
    """Oblicz profit factor (zysk brutto / strata brutto)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Pobierz bieżący miesiąc
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Brak stratnych transakcji")
```

---

## 📚 Zobacz także

- [get_deals](get_deals.md) - pobranie historycznych transakcji
- [get_profit](get_profit.md) - pobranie zysku brutto za okres
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - pływający zysk
