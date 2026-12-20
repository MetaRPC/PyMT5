# Citirea unei poziții după identificator (`get_position_by_ticket`)

Caută o poziție deschisă după identificatorul său.

## Semnătură

```python
async def get_position_by_ticket(self, ticket: int)
```

- `ticket` — identificatorul poziției, de tip `int`.
- **Rezultat:** obiectul Protobuf `PositionInfo` corespunzător sau `None` dacă poziția nu apare în lista curentă.

## Cum funcționează

Metoda cere lista pozițiilor deschise prin `MT5Service.get_opened_orders()` și o parcurge până găsește un `position.ticket` egal cu valoarea transmisă. Identificatorul ordinului sau al execuției poate fi diferit de cel al poziției.

## Exemple

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is None:
    print(f"Poziția nr. {position_ticket} nu apare în lista pozițiilor deschise.")
else:
    print(f"{position.symbol}: {position.volume} loturi, rezultat {position.profit:+.2f}.")
```

### Urmărirea poziției până la un prag

```python
import asyncio

for _ in range(10):
    position = await sugar.get_position_by_ticket(position_ticket)
    if position is None or position.profit >= target_profit:
        break
    print(f"Rezultatul poziției nr. {position_ticket}: {position.profit:+.2f}")
    await asyncio.sleep(1)
```

### Verificarea unui grup de identificatori

```python
# Indexează o singură citire pentru toate pozițiile urmărite.
by_ticket = {p.ticket: p for p in await sugar.get_open_positions()}
for ticket in position_tickets:
    print(f"Poziția nr. {ticket}: {'deschisă' if ticket in by_ticket else 'absentă din listă'}")
```

## Verificări și utilizări conexe

- Verifică `None` înainte de a citi câmpurile obiectului.
- Folosește identificatorul poziției confirmat după executarea ordinului.
- Pentru monitorizare frecventă, reutilizează o citire în cadrul aceleiași verificări sau folosește un flux. Recitește starea după o operațiune care poate modifica poziția.

## Vezi și

- [get_open_positions](get_open_positions.md)
- [get_positions_by_symbol](get_positions_by_symbol.md)
- [has_open_position](has_open_position.md)
- [close_position](../6.%20Position_Management/close_position.md)
