# Modificarea nivelului Stop Loss (`modify_position_sl`)

Actualizează Stop Loss la o poziție deschisă, păstrând Take Profit la valoarea deja înregistrată.

## Semnătură

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

- `ticket` — identificatorul poziției deschise.
- `sl` — noul Stop Loss ca preț absolut. Pentru eliminare, `0.0` este transmis explicit, sub rezerva acceptării de către server.
- **Rezultat:** `True` la confirmarea cu `10009`, altfel `False`. Dacă poziția nu există, apelul ridică `ValueError`.

## Cum funcționează

Este echivalent cu `modify_position_sltp(ticket, sl=sl, tp=None)`. Metoda folosește nivelul TP din poziția citită și verifică rezultatul cererii.

## Exemple

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is not None:
    # Încearcă mutarea la prețul de deschidere, dacă distanța față de piață o permite.
    ok = await sugar.modify_position_sl(position.ticket, position.price_open)
    print(f"Mutarea la prețul de deschidere a fost confirmată: {'da' if ok else 'nu'}")
```

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position and position.type == 0:
    # Pentru cumpărare, ajustează SL în sus către Bid, fără a-l depăși.
    bid = await sugar.get_bid(position.symbol)
    candidate = bid - trail_distance
    if candidate > position.stop_loss:
        ok = await sugar.modify_position_sl(position.ticket, candidate)
        print(f"Ajustarea SL a fost confirmată: {'da' if ok else 'nu'}")
```

```python
for position in await sugar.get_positions_by_symbol(symbol):
    # Nivelurile au fost calculate separat pentru fiecare poziție.
    if position.ticket in validated_sl_by_ticket:
        ok = await sugar.modify_position_sl(position.ticket, validated_sl_by_ticket[position.ticket])
        print(f"Poziția nr. {position.ticket}: {'SL modificat' if ok else 'modificare neconfirmată'}")
```

## Verificări și utilizări conexe

- Pentru o poziție de vânzare, mutarea favorabilă este în jos. Nivelul de oprire trebuie să rămână pe partea corectă a cotației Ask.
- Aplică ajustări progresive doar după verificarea distanței minime și a preciziei simbolului.
- Folosește metoda pentru un singur nivel. Pentru a modifica și TP în aceeași cerere, apelează `modify_position_sltp()`.

## Vezi și

- [modify_position_sltp](modify_position_sltp.md)
- [modify_position_tp](modify_position_tp.md)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)
- [close_position](close_position.md)
