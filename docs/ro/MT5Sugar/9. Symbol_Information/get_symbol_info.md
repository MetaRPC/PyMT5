# Citirea proprietăților unui simbol (`get_symbol_info`)

MT5Sugar reunește zece proprietăți ale instrumentului într-un obiect `SymbolInfo`.

## Semnătură

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

- `symbol` — numele simbolului folosit ca filtru.
- **Rezultat:** obiect `SymbolInfo` cu `name`, `bid`, `ask`, `spread`, `digits`, `point`, `volume_min`, `volume_max`, `volume_step` și `contract_size`.
- Ridică `ValueError` dacă filtrul nu returnează niciun rezultat.

## Cum funcționează

Metoda cere `MT5Service.get_symbol_params_many(name_filter=symbol)` și construiește obiectul din primul rezultat. Dacă filtrul brokerului poate returna mai multe potriviri, compară `info.name` cu simbolul așteptat. `spread` este exprimat în puncte, iar `point` este valoarea unui punct în unități de preț. `contract_size` este mărimea contractului per lot.

## Exemple

```python
info = await sugar.get_symbol_info("EURUSD")
print(f"{info.name}: Bid {info.bid:.{info.digits}f}, Ask {info.ask:.{info.digits}f}")
print(f"Spread raportat: {info.spread} puncte. Mărimea contractului: {info.contract_size}.")
```

```python
info = await sugar.get_symbol_info("EURUSD")
volume = 0.10
steps = volume / info.volume_step
within_limits = info.volume_min <= volume <= info.volume_max
on_step = abs(steps - round(steps)) < 1e-8
print(f"Volum compatibil cu limitele simbolului: {'da' if within_limits and on_step else 'nu'}")
```

```python
info = await sugar.get_symbol_info("EURUSD")
# Pentru EURUSD, un pip este 0,0001. Rezultatul este în moneda cotată.
pip_size = 0.0001
pip_value = info.contract_size * pip_size
print(f"Valoarea orientativă a unui pip pentru un lot: {pip_value:.2f} în moneda cotată.")
```

## Verificări și utilizări conexe

- Tratează `ValueError` pentru un simbol necunoscut și folosește numele exact, inclusiv sufixul brokerului.
- Folosește `digits` pentru afișarea prețului și verifică pasul real de tranzacționare înainte de a trimite un ordin.
- Poți păstra temporar proprietățile stabile. Pentru cotații noi, cere un tick. Valoarea unui pip în moneda contului poate necesita conversie.

## Vezi și

- [get_all_symbols](get_all_symbols.md)
- [is_symbol_available](is_symbol_available.md)
- [get_symbol_digits](get_symbol_digits.md)
- [get_min_stop_level](get_min_stop_level.md)
