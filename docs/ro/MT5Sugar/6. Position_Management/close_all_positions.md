# Închiderea pozițiilor deschise (`close_all_positions`)

MT5Sugar solicită închiderea pozițiilor deschise, pentru întregul cont sau pentru un singur simbol.

## Semnătură

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

- `symbol` — numele exact al simbolului. Cu `None` sunt vizate pozițiile tuturor simbolurilor.
- **Rezultat:** numărul de poziții pentru care `close_position()` a returnat `True`.

## Cum funcționează

Metoda citește `position_infos` prin `MT5Service.get_opened_orders()`, aplică filtrul după simbol și trimite cererile pe rând. Dacă o cerere individuală eșuează, continuă cu pozițiile rămase. Ordinele în așteptare se gestionează separat.

## Exemple

```python
# Închide pozițiile pentru toate simbolurile.
closed = await sugar.close_all_positions()
print(f"Închideri confirmate: {closed}")
```

```python
symbol = "EURUSD"
closed = await sugar.close_all_positions(symbol)
remaining = await sugar.count_open_positions(symbol)
print(f"{symbol}: {closed} închideri confirmate, {remaining} poziții încă deschise.")
```

### Verificare la finalul sesiunii

```python
before = await sugar.get_total_profit()
closed = await sugar.close_all_positions()
remaining = await sugar.get_open_positions()
print(f"Rezultat nerealizat înainte de cereri: {before:+.2f}")
print(f"Poziții închise: {closed}; poziții rămase: {len(remaining)}")
```

## Verificări și utilizări conexe

- Numărul returnat poate fi mai mic decât numărul vizat. Verifică identificatorii rămași înainte de reluarea cererilor.
- Pentru închidere pe grupe, parcurge simbolurile dorite și apelează metoda separat pentru fiecare.
- Profitul nerealizat citit înaintea operațiunii este o estimare de moment. Confirmă rezultatul realizat în istoric.

## Vezi și

- [close_position](close_position.md)
- [close_position_partial](close_position_partial.md)
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md)
