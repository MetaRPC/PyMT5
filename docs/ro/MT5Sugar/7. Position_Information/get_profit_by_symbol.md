# Citirea rezultatului nerealizat pentru un simbol (`get_profit_by_symbol`)

Adună profitul și pierderea pozițiilor deschise pentru un singur simbol.

## Semnătură

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

- `symbol` — numele exact al simbolului.
- **Rezultat:** suma valorilor `profit` din pozițiile corespunzătoare sau `0` când lista filtrată este vidă.

## Cum funcționează

Metoda citește pozițiile prin `MT5Service.get_opened_orders()`, filtrează după `position.symbol` și însumează `position.profit`. Pentru rezultatul tuturor simbolurilor se folosește `get_total_profit()`.

## Exemple

```python
profit = await sugar.get_profit_by_symbol("EURUSD")
print(f"EURUSD: rezultat nerealizat {profit:+.2f}")
```

```python
from collections import defaultdict

# Grupează o singură citire, astfel încât totalurile să provină din același răspuns.
profit_by_symbol = defaultdict(float)
for position in await sugar.get_open_positions():
    profit_by_symbol[position.symbol] += position.profit

for symbol, profit in sorted(profit_by_symbol.items(), key=lambda item: item[1], reverse=True):
    print(f"{symbol}: {profit:+.2f}")
```

```python
symbol = "EURUSD"
positions = await sugar.get_positions_by_symbol(symbol)
volume = sum(p.volume for p in positions)
profit = sum(p.profit for p in positions)
print(f"{symbol}: {volume:.2f} loturi, rezultat {profit:+.2f}.")
if positions and profit <= -symbol_loss_limit:
    print(f"Pragul de pierdere pentru {symbol} a fost atins.")
```

## Verificări și utilizări conexe

- Diferențele de majuscule sau de sufix pot produce un rezultat zero. Pentru a distinge lipsa pozițiilor de un rezultat cumulat zero, verifică lista sau numărul pozițiilor.
- Pentru a identifica simbolul cu cel mai bun sau cel mai slab rezultat, sortează totalurile din aceeași citire.
- Dacă regula aplicației solicită închiderea la atingerea unui prag, transmite simbolul la `close_all_positions(symbol)` și verifică pozițiile rămase.

## Vezi și

- [get_total_profit](get_total_profit.md)
- [get_positions_by_symbol](get_positions_by_symbol.md)
- [count_open_positions](count_open_positions.md)
- [close_all_positions](../6.%20Position_Management/close_all_positions.md)
