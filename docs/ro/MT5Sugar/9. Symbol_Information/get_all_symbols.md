# Listarea simbolurilor (`get_all_symbols`)

Returnează numele instrumentelor pe care le raportează serverul pentru contul conectat.

## Semnătură

```python
async def get_all_symbols(self) -> List[str]
```

Metoda nu primește parametri. Rezultatul este o listă de șiruri, vidă dacă serverul nu returnează simboluri.

## Cum funcționează

MT5Sugar apelează `get_symbol_params_many()` fără filtru, începând de la pagina 1 și cerând 100 de elemente pe pagină. Adună câmpurile `name` și se oprește când atinge totalul raportat sau când primește o pagină incompletă. Ordinea urmează răspunsul serverului.

## Exemple

```python
symbols = await sugar.get_all_symbols()
print(f"Simboluri disponibile în listă: {len(symbols)}")
for symbol in sorted(symbols)[:10]:
    print(symbol)
```

```python
symbols = await sugar.get_all_symbols()
# Caută perechi cunoscute, inclusiv variante cu sufix.
prefixes = ("EURUSD", "GBPUSD", "USDJPY")
matches = [symbol for symbol in symbols if symbol.startswith(prefixes)]
print(f"Potriviri cu perechile căutate: {', '.join(matches)}")
```

```python
symbols = await sugar.get_all_symbols()
prefix = search_text.strip().casefold()
suggestions = sorted(s for s in symbols if s.casefold().startswith(prefix))
print(f"Sugestii: {', '.join(suggestions[:10])}")
```

## Verificări și utilizări conexe

- Sortează sau filtrează explicit pentru afișare. Păstrează numele original când faci apeluri către broker.
- Poți reutiliza lista pentru căutare, completare automată sau grupare. Reîncarc-o după schimbarea contului ori când lista devine veche.
- Prezența în listă confirmă că serverul raportează simbolul. Condițiile de tranzacționare se verifică separat.

## Vezi și

- [get_symbol_info](get_symbol_info.md)
- [is_symbol_available](is_symbol_available.md)
- [get_symbol_digits](get_symbol_digits.md)
