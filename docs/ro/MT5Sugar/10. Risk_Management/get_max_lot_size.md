# Citirea volumului maxim pe ordin (`get_max_lot_size`)

Citește limita maximă de volum raportată pentru instrument.

## Semnătură

```python
async def get_max_lot_size(self, symbol: str) -> float
```

- `symbol` — numele exact al simbolului.
- **Rezultat:** limita maximă în loturi, ca `float`.

## Cum funcționează

MT5Sugar apelează `MT5Service.get_symbol_double()` cu `SYMBOL_VOLUME_MAX`. Valoarea este o proprietate a simbolului. Volumul executabil pentru contul curent depinde și de marja liberă, de pozițiile existente, de pasul de volum și de celelalte limite ale brokerului.

## Exemple

```python
symbol = "EURUSD"
max_lots = await sugar.get_max_lot_size(symbol)
print(f"{symbol}: volum maxim raportat per ordin {max_lots:.2f} loturi.")
```

```python
info = await sugar.get_symbol_info("EURUSD")
steps = requested_volume / info.volume_step
on_step = abs(steps - round(steps)) < 1e-8
within_limits = info.volume_min <= requested_volume <= info.volume_max
print(f"Volum valid pentru limite și pas: {'da' if on_step and within_limits else 'nu'}")
```

```python
# Rotunjește în jos pentru a nu depăși volumul cerut sau limita simbolului.
from decimal import Decimal

info = await sugar.get_symbol_info("EURUSD")
step = Decimal(str(info.volume_step))
upper = min(Decimal(str(requested_volume)), Decimal(str(info.volume_max)))
adjusted = (upper // step) * step
if adjusted < Decimal(str(info.volume_min)):
    print("Volumul calculat este sub minimul permis.")
else:
    print(f"Volum aliniat la pas: {adjusted} loturi.")
```

## Verificări și utilizări conexe

- Citește limitele pentru fiecare simbol. Valoarea maximă poate fi diferită între instrumente și conturi.
- Verifică împreună `volume_min`, `volume_max` și `volume_step`. Rotunjirea zecimală poate muta un rezultat deasupra limitei.
- Verifică marja și cererea înainte de trimitere. O limită maximă admisă de simbol nu confirmă că același volum poate fi executat în cont.

## Vezi și

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md)
- [calculate_position_size](calculate_position_size.md)
- [can_open_position](can_open_position.md)
