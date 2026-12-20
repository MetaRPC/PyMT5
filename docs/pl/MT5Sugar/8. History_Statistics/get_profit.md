# Pobierz zysk historyczny (`get_profit`)

> **Metoda Sugar:** oblicza łączny zrealizowany zysk/stratę dla wskazanego okresu.

**Informacje o API:**

* **Metoda:** `sugar.get_profit(period, from_date, to_date)`
* **Zwraca:** łączny zysk jako float
* **Warstwa:** HIGH (MT5Sugar)

---

## Sygnatura metody

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Łączny zrealizowany zysk/strata w walucie konta (dodatni = zysk, ujemny = strata) |

---

## 🏛️ Najważniejsze informacje

**Co robi:**

- Pobiera zamknięte pozycje dla okresu
- Sumuje pole profit ze wszystkich transakcji
- Zwraca łączny zrealizowany P&L
- Zwraca 0.0, jeśli brak transakcji

**Kluczowe zachowania:**

- Tylko zamknięte pozycje (zrealizowany zysk)
- Obejmuje zarówno zyski, jak i straty
- NIE odejmuje prowizji/swap (użyj `get_daily_stats` dla netto)
- Zwraca 0.0, jeśli brak transakcji (nie None)

---

## ⚡ Pod maską

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Łańcuch wywołań:**

1. Sugar wywołuje get_deals(), aby pobrać pozycje
2. Sugar sumuje pole order.profit ze wszystkich pozycji
3. Zwraca łączną sumę

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Wywołuje get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Metody wygodne

Wszystkie te metody wewnętrznie wywołują `get_profit()` z różnymi okresami:

```python
# Zysk z dzisiaj
profit = await sugar.get_profit_today()
# To samo co: await sugar.get_profit(Period.TODAY)

# Zysk z tego tygodnia (poniedziałek do dziś)
profit = await sugar.get_profit_this_week()
# To samo co: await sugar.get_profit(Period.THIS_WEEK)

# Zysk z tego miesiąca
profit = await sugar.get_profit_this_month()
# To samo co: await sugar.get_profit(Period.THIS_MONTH)

# Niestandardowy zakres dat
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Kiedy używać

**Użyj `get_profit()`, gdy:**

- Szybko sprawdzasz zysk za okres
- Śledzisz wyniki dzienne/tygodniowe/miesięczne
- Porównujesz rentowność między okresami
- Tworzysz raporty wyników

**Nie używaj, gdy:**

- Potrzebujesz szczegółów transakcji (użyj `get_deals()`)
- Potrzebujesz rozbicia na prowizję/swap (użyj `get_daily_stats()`)
- Potrzebujesz pływającego zysku (użyj `get_total_profit()`)

---

## 🔗 Przykłady

### Przykład 1: wyniki z dzisiaj

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz zysk z dzisiaj
    profit = await sugar.get_profit(Period.TODAY)
    # Lub: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Zysk z dzisiaj: ${profit:.2f}")
    elif profit < 0:
        print(f"Strata z dzisiaj: ${abs(profit):.2f}")
    else:
        print("Próg rentowności lub brak transakcji dzisiaj")

# Wynik:
# Zysk z dzisiaj: $125.50
```

### Przykład 2: śledzenie postępów tygodniowych

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Pobierz zysk z tego tygodnia
    weekly = await sugar.get_profit_this_week()

    # Pobierz saldo, aby obliczyć procent
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Wyniki z tego tygodnia:")
    print(f"  Zysk: ${weekly:.2f}")
    print(f"  Zwrot: {weekly_pct:+.2f}%")
```

### Przykład 3: porównanie miesięcy

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Porównaj ostatnie 3 miesiące
    months = [
        ("Styczeń", date(2024, 1, 1), date(2024, 1, 31)),
        ("Luty", date(2024, 2, 1), date(2024, 2, 29)),
        ("Marzec", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Wyniki miesięczne:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Wynik:
# Wyniki miesięczne:
#   Styczeń: $+250.30
#   Luty: $-45.20
#   Marzec: $+180.50
```

---

## Częste pułapki

**Pułapka 1: mylenie z pływającym zyskiem**
```python
# get_profit() = ZREALIZOWANY zysk (zamknięte pozycje)
realized = await sugar.get_profit_today()

# get_total_profit() = PŁYWAJĄCY zysk (otwarte pozycje)
floating = await sugar.get_total_profit()

# To są różne wartości!
print(f"Zrealizowany: ${realized:.2f}")
print(f"Pływający: ${floating:.2f}")
```

**Pułapka 2: oczekiwanie None zamiast 0**
```python
# Zwraca 0.0, jeśli brak transakcji, a nie None
profit = await sugar.get_profit_today()

if profit:  # 0.0 jest fałszywe, ale poprawne
    print("Osiągnięto zysk/stratę")
```

**Rozwiązanie:** porównuj jawnie
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Zysk: ${profit:.2f}")
elif profit < 0:
    print(f"Strata: ${abs(profit):.2f}")
else:
    print("Brak transakcji lub próg rentowności")
```

**Pułapka 3: brak uwzględnienia prowizji/swap**
```python
# get_profit() sumuje tylko pole order.profit
# Nie odejmuje osobno prowizji i swap
profit = await sugar.get_profit_today()
# To jest zysk brutto, nie netto
```

**Rozwiązanie:** użyj get_daily_stats dla rozbicia
```python
stats = await sugar.get_daily_stats()
print(f"Zysk brutto: ${stats.total_profit:.2f}")
print(f"Prowizja: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Zysk netto: ${stats.net_profit:.2f}")
```

---

## Wskazówki

**Wskazówka 1: dzienny cel zysku**
```python
# Ustaw dzienny cel zysku
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Osiągnięto cel: ${profit:.2f}")

    # Zakończ handel na ten dzień
    await sugar.close_all_positions()
```

**Wskazówka 2: porównaj dziś z wczoraj**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Dzisiaj: ${today:.2f}")
print(f"Wczoraj: ${yesterday:.2f}")
print(f"Zmiana: ${change:+.2f}")
```

**Wskazówka 3: zysk według dnia tygodnia**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Oblicz średni zysk według dnia tygodnia."""
    from collections import defaultdict

    # Pobierz dane z ostatniego miesiąca
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=pon, 6=niedz
        by_weekday[weekday].append(deal.profit)

    days = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Niedz']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} śr.")
```

---

## 📚 Zobacz także

- [get_deals](get_deals.md) - pobranie historycznych transakcji (pozycji)
- [get_daily_stats](get_daily_stats.md) - kompleksowe statystyki dzienne z prowizją/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - pływający zysk (otwarte pozycje)
