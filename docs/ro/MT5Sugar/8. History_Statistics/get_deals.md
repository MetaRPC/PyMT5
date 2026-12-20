# Citirea istoricului pozițiilor (`get_deals`)

MT5Sugar returnează înregistrări ale pozițiilor din istoric pentru perioada aleasă.

## Semnătură

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

- `period` — `Period.TODAY`, `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` sau `CUSTOM`. Săptămâna începe luni.
- `from_date`, `to_date` — limitele perioadei personalizate, ca obiecte `date`. Ambele sunt obligatorii cu `Period.CUSTOM`; dacă lipsesc, metoda ridică `ValueError`.
- **Rezultat:** lista obiectelor `PositionHistoryInfo` din răspunsul serverului. Dacă intervalul nu conține rezultate, lista este vidă.

## Cum funcționează

MT5Sugar transformă perioada în limite calendaristice folosind data locală a procesului și cheamă `MT5Service.get_positions_history()` cu `open_from` și `open_to`. Filtrul se aplică momentului **deschiderii** poziției. Rezultatul este sortat după deschidere și include prima pagină, cu până la 10.000 de poziții. Câmpurile includ identificatorul, simbolul, volumul, prețurile și valorile `profit`, `commission` și `swap`.

## Exemple

```python
deals = await sugar.get_deals_today()
print(f"Poziții din istoricul zilei, filtrate după deschidere: {len(deals)}")
for position in deals:
    print(f"{position.symbol}: rezultat brut {position.profit:+.2f}")
```

```python
deals = await sugar.get_deals_this_week()
wins = sum(p.profit > 0 for p in deals)
if deals:
    print(f"Rezultat brut: {sum(p.profit for p in deals):+.2f}")
    print(f"Ponderea pozițiilor profitabile: {wins / len(deals):.1%}")
else:
    print("Săptămâna curentă nu are înregistrări în intervalul de deschidere.")
```

```python
# start_date și end_date sunt datele calendaristice alese.
deals = await sugar.get_deals_date_range(start_date, end_date)
if deals:
    best = max(deals, key=lambda p: p.profit)
    worst = min(deals, key=lambda p: p.profit)
    average = sum(p.profit for p in deals) / len(deals)
    print(f"Cel mai mare rezultat: {best.profit:+.2f}; cel mai mic: {worst.profit:+.2f}.")
    print(f"Rezultat mediu per poziție: {average:+.2f}")
```

## Verificări și utilizări conexe

- Metodele `get_deals_today()`, `get_deals_yesterday()`, `get_deals_this_week()`, `get_deals_this_month()` și `get_deals_date_range()` transmit perioadele corespunzătoare.
- Dacă intervalul poate depăși limita paginii, cere intervale mai mici sau folosește paginarea din `MT5Service.get_positions_history()`.
- Verifică dacă lista este vidă înainte de a calcula media, extremele sau procentele.

## Vezi și

- [get_profit](get_profit.md)
- [get_daily_stats](get_daily_stats.md)
- [get_open_positions](../7.%20Position_Information/get_open_positions.md)
