# Modificarea nivelului Take Profit (`modify_position_tp`)

Actualizează Take Profit la o poziție deschisă, păstrând Stop Loss la valoarea deja înregistrată.

## Semnătură

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

- `ticket` — identificatorul poziției.
- `tp` — noul Take Profit ca preț absolut. Valoarea `0.0` este transmisă explicit când soliciți eliminarea nivelului.
- **Rezultat:** `True` la confirmarea cu `10009`, altfel `False`. Dacă poziția lipsește, apelul ridică `ValueError`.

## Cum funcționează

Este echivalent cu `modify_position_sltp(ticket, sl=None, tp=tp)`. SL este preluat din poziția citită și transmis împreună cu noul TP.

## Exemple

### Adăugarea unui Take Profit

```python
ok = await sugar.modify_position_tp(position_ticket, 1.0950)
print(f"Nivelul TP a fost confirmat: {'da' if ok else 'nu'}")
```

### Extinderea țintei la o poziție de cumpărare

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position and position.type == 0 and proposed_tp > position.take_profit:
    # Verifică nivelul față de cotația curentă și distanța minimă.
    ok = await sugar.modify_position_tp(position.ticket, proposed_tp)
    print(f"Extinderea TP a fost confirmată: {'da' if ok else 'nu'}")
```

### Distanță calculată dintr-un indicator de volatilitate

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position:
    # Distanța estimată este deja exprimată în unități de preț.
    direction = 1 if position.type == 0 else -1
    target = position.price_open + direction * volatility_distance
    ok = await sugar.modify_position_tp(position.ticket, target)
    print(f"Ținta {target:.5f}: {'confirmată' if ok else 'neconfirmată'}")
```

## Verificări și utilizări conexe

- Pentru cumpărare, TP se află pe partea superioară a cotației de ieșire; pentru vânzare, pe partea inferioară. Verifică separarea minimă impusă de broker.
- Poți calcula ținta pe baza volumului sau o poți ajusta pe măsură ce evoluează poziția. Validează prețul și rezultatul fiecărei cereri.
- Eliminarea TP depinde de răspunsul serverului. Dacă actualizezi ambele niveluri, folosește `modify_position_sltp()`.

## Vezi și

- [modify_position_sltp](modify_position_sltp.md)
- [modify_position_sl](modify_position_sl.md)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)
- [close_position](close_position.md)
