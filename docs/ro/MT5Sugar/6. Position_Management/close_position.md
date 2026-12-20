# Închiderea integrală a unei poziții (`close_position`)

MT5Sugar trimite o cerere de închidere pentru poziția cu identificatorul dat. Folosește identificatorul din lista pozițiilor deschise.

## Semnătură

```python
async def close_position(self, ticket: int) -> bool
```

- `ticket` — identificatorul poziției deschise, de tip `int`.
- **Rezultat:** `True` dacă serverul confirmă finalizarea cu codul `10009`; `False` pentru celelalte coduri. Erorile de apel se pot propaga.

## Cum funcționează

MT5Sugar construiește un `OrderCloseRequest` și apelează `MT5Service.close_order()`. Serverul încearcă să închidă integral poziția printr-o tranzacție în sens opus. Pentru o închidere de volum mai mic, există `close_position_partial()`.

## Exemple

Fragmentele folosesc o instanță `sugar` deja conectată și se rulează într-un context asincron.

```python
# Folosește identificatorul confirmat al poziției.
if await sugar.close_position(position_ticket):
    print(f"Poziția nr. {position_ticket} a fost închisă.")
else:
    print(f"Închiderea poziției nr. {position_ticket} nu a fost confirmată.")
```

### Închidere condiționată de rezultat

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is not None and position.profit >= target_profit:
    closed = await sugar.close_position(position.ticket)
    print(f"Închidere confirmată: {'da' if closed else 'nu'}")
```

### Mai multe poziții

```python
for ticket in position_tickets:
    try:
        if not await sugar.close_position(ticket):
            print(f"Închidere neconfirmată pentru poziția nr. {ticket}.")
    except Exception as error:
        print(f"Eroare la închiderea poziției nr. {ticket}: {error}")
```

## Verificări și utilizări conexe

- Verifică rezultatul fiecărui apel. Poziția se poate închide între citirea listei și trimiterea cererii, iar piața poate refuza executarea.
- După un răspuns neconcludent, recitește poziția înainte de o nouă încercare.
- Dacă grupezi pozițiile după `magic`, filtrează întâi lista de poziții, apoi trimite cererile doar pentru identificatorii selectați.

## Vezi și

- [close_all_positions](close_all_positions.md)
- [close_position_partial](close_position_partial.md)
- [buy_market](../4.%20Simple_Trading/buy_market.md)
- [sell_market](../4.%20Simple_Trading/sell_market.md)
