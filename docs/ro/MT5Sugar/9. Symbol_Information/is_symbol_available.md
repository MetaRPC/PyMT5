# Verificarea existenței unui simbol (`is_symbol_available`)

Verifică dacă serverul recunoaște numele instrumentului.

## Semnătură

```python
async def is_symbol_available(self, symbol: str) -> bool
```

- `symbol` — numele exact al simbolului, inclusiv sufixul dacă brokerul îl folosește.
- **Rezultat:** indicatorul boolean de existență raportat de server.

## Cum funcționează

MT5Sugar apelează `MT5Service.symbol_exist(symbol)`, primește perechea `(exists, is_custom)` și returnează `exists`. Această verificare nu confirmă sincronizarea datelor, disponibilitatea unei cotații sau permisiunea de tranzacționare.

## Exemple

```python
symbol = "EURUSD"
exists = await sugar.is_symbol_available(symbol)
print(f"{symbol}: {'găsit' if exists else 'negăsit'}")
```

```python
symbol = entered_symbol.strip()
if symbol and await sugar.is_symbol_available(symbol):
    info = await sugar.get_symbol_info(symbol)
    print(f"Simbol găsit: {info.name}")
else:
    print("Verifică numele exact al simbolului în terminal.")
```

```python
# Validează mai multe nume printr-o singură listare a simbolurilor.
available = set(await sugar.get_all_symbols())
for symbol in requested_symbols:
    print(f"{symbol}: {'în listă' if symbol in available else 'absent din listă'}")
```

## Verificări și utilizări conexe

- Nu elimina sufixul sau schimba majusculele fără să verifici numele raportat de broker.
- Dacă numele alternativ este configurat în aplicație, verifică-l separat și transmite numele valid mai departe.
- Pentru citirea sigură a proprietăților tratează și `ValueError` din `get_symbol_info()`. Poți reutiliza rezultatul verificării pentru același simbol, iar o cerere de tranzacționare trebuie verificată în context propriu.

## Vezi și

- [get_symbol_info](get_symbol_info.md)
- [get_all_symbols](get_all_symbols.md)
- [get_symbol_digits](get_symbol_digits.md)
