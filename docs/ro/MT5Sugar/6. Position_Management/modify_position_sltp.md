# Modificarea nivelurilor SL și TP ale unei poziții (`modify_position_sltp`)

Actualizează Stop Loss și Take Profit la o poziție deschisă.

## Semnătură

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

- `ticket` — identificatorul poziției.
- `sl`, `tp` — niveluri exprimate ca prețuri absolute. `None` păstrează nivelul existent pentru câmpul respectiv. Valoarea `0.0` este trimisă explicit și poate elimina nivelul dacă serverul acceptă cererea.
- **Rezultat:** `True` dacă răspunsul are codul `10009`; `False` pentru celelalte coduri.
- Ridică `ValueError` dacă poziția nu apare în lista pozițiilor deschise.

## Cum funcționează

MT5Sugar citește pozițiile prin `get_opened_orders()`, preia valorile neschimbate și trimite un `OrderModifyRequest` prin `MT5Service.modify_order()`. Pentru o poziție de cumpărare, Stop Loss se plasează în mod obișnuit sub cotația de ieșire, iar Take Profit peste aceasta. La vânzare, sensurile se inversează. Brokerul validează distanțele și precizia prețului.

## Exemple

### Stabilirea ambelor niveluri

```python
ok = await sugar.modify_position_sltp(position_ticket, sl=1.0800, tp=1.0950)
print(f"Modificare confirmată: {'da' if ok else 'nu'}")
```

### Mutarea SL la prețul de deschidere când cotația permite

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is not None:
    # Verifică distanța minimă față de cotația curentă înainte de apel.
    ok = await sugar.modify_position_sltp(position.ticket, sl=position.price_open)
    print(f"Mutarea SL a fost confirmată: {'da' if ok else 'nu'}")
```

### Ajustarea progresivă a Stop Loss

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is not None and position.type == 0:
    bid = await sugar.get_bid(position.symbol)
    proposed_sl = bid - trail_distance
    # Mută SL în sus doar dacă noul nivel este valid pentru simbol.
    if proposed_sl > position.stop_loss:
        ok = await sugar.modify_position_sltp(position.ticket, sl=proposed_sl)
        print(f"Ajustarea SL a fost confirmată: {'da' if ok else 'nu'}")
```

## Verificări și utilizări conexe

- Dacă modifici un singur nivel, omite celălalt parametru sau transmite `None` pentru el.
- Tratează `ValueError` dacă poziția s-a închis între citire și apel. Verifică și rezultatul boolean.
- La modificări în grup, calculează nivelul pentru fiecare simbol și poziție. Respectă distanța minimă, pasul de preț și regulile brokerului.

## Vezi și

- [modify_position_sl](modify_position_sl.md)
- [modify_position_tp](modify_position_tp.md)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)
- [close_position](close_position.md)
