# Închiderea parțială a unei poziții (`close_position_partial`)

Metoda caută poziția și trimite un ordin la piață în sens opus pentru volumul indicat.

## Semnătură

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

- `ticket` — identificatorul poziției deschise.
- `volume` — volumul de închis, în loturi. Folosește o valoare pozitivă, mai mică decât volumul curent, cu limitele și pasul cerute de simbol.
- **Rezultat:** `True` la codul de rezultat `10009`; `False` pentru celelalte coduri.
- Ridică `ValueError` dacă poziția lipsește sau dacă volumul cerut este cel puțin egal cu volumul ei.

## Cum funcționează

După citirea poziției, MT5Sugar folosește Bid pentru ordinul opus de vânzare și Ask pentru ordinul opus de cumpărare. Implementarea trimite `OrderSendRequest` fără a transmite identificatorul poziției în cererea de executare. Pe un cont de tip hedging, un ordin opus poate deschide o poziție separată. Verifică în modul contului folosit că volumul poziției vizate a scăzut.

## Exemple

### Solicitarea închiderii unei tranșe de 0,05 loturi

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position is not None and position.volume > 0.05:
    sent = await sugar.close_position_partial(position.ticket, 0.05)
    print(f"Executarea ordinului opus a fost confirmată: {'da' if sent else 'nu'}")
```

### Citirea volumului rămas

```python
# Recitește poziția după executare, înainte de a planifica următoarea tranșă.
position = await sugar.get_position_by_ticket(position_ticket)
if position is None:
    print("Poziția nu mai apare în lista pozițiilor deschise.")
else:
    print(f"Volum rămas: {position.volume:.2f} loturi.")
```

### Reducere condiționată de profit

```python
position = await sugar.get_position_by_ticket(position_ticket)
if position and position.profit >= target_profit and 0 < exit_volume < position.volume:
    outcome = await sugar.close_position_partial(position.ticket, exit_volume)
    print(f"Rezultat confirmat de server: {'da' if outcome else 'nu'}")
```

## Verificări și utilizări conexe

- Pentru o ieșire în tranșe sau un procent din volum, recitește volumul la fiecare etapă și aliniază tranșa la pasul simbolului. Verifică și volumul minim rămas.
- Folosește `close_position()` pentru închiderea integrală după identificator.
- Dacă strategia modifică și Stop Loss, aplică schimbarea separat pe poziția confirmată după reducerea volumului.

## Vezi și

- [close_position](close_position.md)
- [close_all_positions](close_all_positions.md)
- [modify_position_sltp](modify_position_sltp.md)
- [buy_market](../4.%20Simple_Trading/buy_market.md)
