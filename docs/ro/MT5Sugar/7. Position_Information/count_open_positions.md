# Numărarea pozițiilor deschise (`count_open_positions`)

Numără pozițiile deschise din cont sau doar pe cele pentru un simbol.

## Semnătură

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

- `symbol` — numele exact al simbolului sau `None` pentru toate simbolurile.
- **Rezultat:** număr întreg, inclusiv `0` când filtrul nu găsește poziții.

## Cum funcționează

MT5Sugar citește `position_infos` prin `MT5Service.get_opened_orders()`. Cu simbol explicit numără elementele cu `position.symbol == symbol`; fără simbol folosește lungimea listei. Folosește `has_open_position()` pentru un răspuns boolean.

## Exemple

```python
count = await sugar.count_open_positions()
print(f"Poziții deschise în cont: {count}")
```

```python
limit = 5
count = await sugar.count_open_positions()
remaining = max(0, limit - count)
print(f"Locuri rămase până la limita aplicației: {remaining}")
```

```python
from collections import Counter

# O singură citire este suficientă pentru distribuția pe simboluri.
by_symbol = Counter(p.symbol for p in await sugar.get_open_positions())
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    print(f"{symbol}: {by_symbol[symbol]} poziții")
```

## Verificări și utilizări conexe

- Numele simbolului este comparat exact; `0` este un rezultat valid.
- Reutilizează același număr în cadrul aceleiași evaluări. Actualizează-l înaintea unei acțiuni care depinde de starea curentă.
- Pentru a aștepta până când numărul ajunge la o țintă, verifică periodic cu pauză și termen-limită sau urmărește fluxul de identificatori. Verificarea nu rezervă locuri în cont.

## Vezi și

- [has_open_position](has_open_position.md)
- [get_open_positions](get_open_positions.md)
- [get_positions_by_symbol](get_positions_by_symbol.md)
- [close_all_positions](../6.%20Position_Management/close_all_positions.md)
