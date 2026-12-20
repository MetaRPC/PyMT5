# Citirea pozițiilor pentru un simbol (`get_positions_by_symbol`)

Returnează o listă cu pozițiile deschise pentru instrumentul ales.

## Semnătură

```python
async def get_positions_by_symbol(self, symbol: str)
```

- `symbol` — numele exact al simbolului, inclusiv eventualul sufix al brokerului.
- **Rezultat:** listă de obiecte `PositionInfo`. O listă vidă înseamnă că nu există poziții deschise pentru simbolul transmis.

## Cum funcționează

MT5Sugar cere pozițiile deschise prin `MT5Service.get_opened_orders()` și păstrează elementele pentru care `position.symbol == symbol`. Comparația ține cont de majuscule și minuscule.

## Exemple

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
print(f"Poziții EURUSD deschise: {len(positions)}")
for position in positions:
    print(f"Poziția nr. {position.ticket}: volum {position.volume:.2f} loturi.")
```

```python
# Pentru a închide toate pozițiile unui simbol, folosește filtrul direct.
closed = await sugar.close_all_positions("EURUSD")
print(f"Închideri EURUSD confirmate: {closed}")
```

```python
positions = await sugar.get_positions_by_symbol("EURUSD")
buy_volume = sum(p.volume for p in positions if p.type == 0)
sell_volume = sum(p.volume for p in positions if p.type == 1)
print(f"Cumpărare: {buy_volume:.2f}, vânzare: {sell_volume:.2f}, net: {buy_volume - sell_volume:+.2f}")
```

## Verificări și utilizări conexe

- Verifică lista înainte de indexare. Pentru poziția cu cel mai mare volum, folosește `max(positions, key=lambda p: p.volume, default=None)`.
- Pentru mai multe simboluri, citește pozițiile o dată și grupează-le după `symbol`.
- Pentru operațiuni care modifică pozițiile, păstrează o listă de identificatori ai pozițiilor vizate și recitește starea după executare.

## Vezi și

- [get_open_positions](get_open_positions.md)
- [get_position_by_ticket](get_position_by_ticket.md)
- [count_open_positions](count_open_positions.md)
- [get_profit_by_symbol](get_profit_by_symbol.md)
- [close_all_positions](../6.%20Position_Management/close_all_positions.md)
