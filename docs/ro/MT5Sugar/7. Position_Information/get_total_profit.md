# Citirea rezultatului nerealizat total (`get_total_profit`)

Însumează profitul și pierderea pozițiilor deschise ale contului.

## Semnătură

```python
async def get_total_profit(self) -> float
```

Metoda nu primește argumente. Returnează suma câmpurilor `profit` ale pozițiilor deschise și `0` când lista este vidă.

## Cum funcționează

MT5Sugar citește `position_infos` prin `get_opened_orders()` și adună câmpurile `profit`. `get_floating_profit()` citește separat proprietatea `ACCOUNT_PROFIT` a contului. Pentru rezultatul realizat al pozițiilor închise folosește istoricul.

## Exemple

```python
total = await sugar.get_total_profit()
print(f"Rezultat nerealizat total: {total:+.2f}")
```

```python
total = await sugar.get_total_profit()
if total <= -loss_limit:
    print(f"Pragul de pierdere a fost atins: {total:+.2f}")
elif total >= profit_target:
    print(f"Ținta de profit a fost atinsă: {total:+.2f}")
```

```python
total = await sugar.get_total_profit()
balance = await sugar.get_balance()
margin = await sugar.get_margin()
if balance > 0:
    print(f"Rezultat nerealizat ca procent din sold: {total / balance:+.2%}")
print(f"Marjă utilizată: {margin:.2f}; rezultat nerealizat: {total:+.2f}")
```

## Verificări și utilizări conexe

- Un rezultat zero poate însemna că nu există poziții sau că rezultatele lor se compensează.
- Pragurile de profit sau pierdere pot semnala momentul în care aplicația solicită închiderea. Verifică rezultatul fiecărei închideri separat.
- Pentru un jurnal de evoluție, înregistrează periodic ora citirii și valoarea returnată. Rezultatul se poate schimba între citiri.

## Vezi și

- [get_profit_by_symbol](get_profit_by_symbol.md)
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md)
- [get_open_positions](get_open_positions.md)
- [close_all_positions](../6.%20Position_Management/close_all_positions.md)
