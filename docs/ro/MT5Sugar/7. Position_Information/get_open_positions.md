# Citirea pozițiilor deschise (`get_open_positions`)

MT5Sugar returnează o listă Python cu pozițiile deschise ale contului.

## Semnătură

```python
async def get_open_positions(self)
```

Metoda nu primește parametri. Rezultatul este o listă de obiecte Protobuf `PositionInfo`, vidă dacă nu există poziții deschise. Fiecare obiect include, printre altele, `ticket`, `symbol`, `type`, `volume`, `price_open`, `price_current`, `profit`, `stop_loss` și `take_profit`.

## Cum funcționează

Metoda cere `MT5Service.get_opened_orders(sort_mode=0)` și convertește câmpul repetat `position_infos` în listă. Ordinele în așteptare sunt în alt câmp al răspunsului. Citirea arată starea de la momentul cererii.

## Exemple

```python
positions = await sugar.get_open_positions()
if not positions:
    print("Nu există poziții deschise.")
for position in positions:
    direction = "cumpărare" if position.type == 0 else "vânzare"
    print(f"Poziția nr. {position.ticket}: {position.symbol}, {direction}, {position.volume} loturi.")
```

```python
positions = await sugar.get_open_positions()
total_volume = sum(p.volume for p in positions)
total_profit = sum(p.profit for p in positions)
print(f"Volum total: {total_volume:.2f} loturi. Rezultat nerealizat: {total_profit:+.2f}.")
```

```python
# Selectează pozițiile profitabile dintr-o singură citire.
tickets = [p.ticket for p in await sugar.get_open_positions() if p.profit > 0]
for ticket in tickets:
    closed = await sugar.close_position(ticket)
    print(f"Poziția nr. {ticket}: {'închisă' if closed else 'închidere neconfirmată'}")
```

## Filtrare, grupare și sortare

- Folosește o singură listă pentru filtre succesive după simbol, tip și rezultat. Verifică dacă lista este vidă înainte de `min()`, `max()` sau indexare.
- Grupează după `position.symbol` pentru rapoarte pe instrumente. Pentru o ordonare după rezultat, folosește `sorted(positions, key=lambda p: p.profit, reverse=True)`.
- Pozițiile se pot schimba între citire și o operațiune ulterioară. Verifică rezultatul fiecărei închideri.

## Vezi și

- [get_position_by_ticket](get_position_by_ticket.md)
- [get_positions_by_symbol](get_positions_by_symbol.md)
- [count_open_positions](count_open_positions.md)
- [has_open_position](has_open_position.md)
