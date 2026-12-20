# Citirea profitului brut din istoric (`get_profit`)

Însumează câmpul `profit` al pozițiilor returnate pentru perioada aleasă.

## Semnătură

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

- `period` — perioada calendaristică, implicit `Period.TODAY`. Sunt disponibile și `YESTERDAY`, `THIS_WEEK`, `THIS_MONTH` și `CUSTOM`.
- `from_date`, `to_date` — limite de tip `date`, necesare pentru `CUSTOM`.
- **Rezultat:** rezultatul brut, cu profituri și pierderi. Când nu există poziții în răspuns, suma este `0`.

## Cum funcționează

`get_profit()` apelează `get_deals()`, care filtrează istoricul după ora de deschidere. Se aplică limita de o pagină de până la 10.000 de poziții. Metoda însumează doar `profit`. Comisioanele și swapul se citesc separat din istoric sau prin `get_daily_stats()`.

## Exemple

```python
today = await sugar.get_profit_today()
print(f"Rezultat brut pentru pozițiile deschise azi și aflate în istoric: {today:+.2f}")
```

```python
week = await sugar.get_profit_this_week()
month = await sugar.get_profit_this_month()
print(f"Rezultat brut pentru săptămâna curentă: {week:+.2f}")
print(f"Rezultat brut pentru luna curentă: {month:+.2f}")
```

```python
from pymt5.mt5_sugar import Period

# start_date și end_date delimitează intervalul ales.
profit = await sugar.get_profit(Period.CUSTOM, start_date, end_date)
print(f"Rezultat brut în intervalul ales: {profit:+.2f}")
```

## Verificări și utilizări conexe

- Pentru rezultatul pozițiilor încă deschise, folosește `get_total_profit()`. O sumă zero nu distinge o listă vidă de rezultate care se compensează.
- Pentru comparația cu ziua anterioară, apelează `get_profit(Period.YESTERDAY)`. Pentru comparații între luni, transmite limitele exacte ale fiecărei luni.
- Poți compara rezultatul cu o țintă zilnică sau calcula totaluri pe zile ale săptămânii din `get_daily_stats()`. Valorile rămân grupate după data deschiderii.

## Vezi și

- [get_deals](get_deals.md)
- [get_daily_stats](get_daily_stats.md)
- [get_total_profit](../7.%20Position_Information/get_total_profit.md)
