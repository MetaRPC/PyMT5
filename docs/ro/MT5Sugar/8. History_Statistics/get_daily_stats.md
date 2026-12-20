# Citirea statisticilor zilnice (`get_daily_stats`)

Construiește un obiect `DailyStats` din pozițiile din istoric al căror moment de deschidere se încadrează în ziua cerută.

## Semnătură

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

- `target_date` — ziua calendaristică, ca obiect `date`. Dacă lipsește, metoda folosește `date.today()` din procesul Python.
- **Rezultat:** `DailyStats` cu `date`, `deals_count`, `profit`, `commission`, `swap` și `volume`. Câmpurile numerice sunt zero dacă răspunsul nu conține poziții.

## Cum funcționează

MT5Sugar cere prima pagină de până la 10.000 de poziții prin `get_positions_history()`, cu `open_from` la începutul zilei și `open_to` la sfârșitul ei. Adună separat profitul, comisionul, swapul și volumul. Pentru a combina componentele, folosește semnele raportate în cont. Atunci când costurile sunt deja semnate, rezultatul net se calculează prin `profit + commission + swap`.

## Exemple

```python
stats = await sugar.get_daily_stats()
print(f"{stats.date}: {stats.deals_count} poziții, volum {stats.volume:.2f} loturi.")
print(f"Profit brut: {stats.profit:+.2f}; comision: {stats.commission:+.2f}; swap: {stats.swap:+.2f}.")
```

```python
from datetime import date, timedelta

today = date.today()
week_start = today - timedelta(days=today.weekday())
for offset in range(today.weekday() + 1):
    stats = await sugar.get_daily_stats(week_start + timedelta(days=offset))
    net = stats.profit + stats.commission + stats.swap
    print(f"{stats.date}: {stats.deals_count} poziții, rezultat net estimat {net:+.2f}")
```

```python
stats = await sugar.get_daily_stats()
if stats.deals_count:
    average_commission = stats.commission / stats.deals_count
    print(f"Comision mediu raportat per poziție: {average_commission:+.2f}")
else:
    print("Nu există poziții în istoric pentru ziua selectată.")
```

## Verificări și utilizări conexe

- Verifică dacă `deals_count` este pozitiv înainte de calcularea unei medii.
- Evită scăderea din nou a unui comision pe care serverul îl raportează deja cu semn negativ. Swapul poate fi pozitiv sau negativ.
- Pentru factorul de profit, folosește înregistrările individuale din `get_deals()`: împarte suma profiturilor la valoarea absolută a pierderilor, dacă aceasta este pozitivă. Totalul zilnic singur nu conține cele două sume separat.

## Vezi și

- [get_deals](get_deals.md)
- [get_profit](get_profit.md)
- [get_total_profit](../7.%20Position_Information/get_total_profit.md)
