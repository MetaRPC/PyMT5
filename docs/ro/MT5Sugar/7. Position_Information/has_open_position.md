# Verificarea existenței unei poziții deschise (`has_open_position`)

Verifică dacă există cel puțin o poziție deschisă în cont sau pentru un simbol ales.

## Semnătură

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

- `symbol` — numele exact al simbolului sau `None` pentru întregul cont.
- **Rezultat:** `True` dacă lista conține o poziție care corespunde filtrului, altfel `False`.

## Cum funcționează

Metoda citește pozițiile deschise prin `MT5Service.get_opened_orders()`. Cu simbol explicit verifică dacă vreun element are exact acel nume. Pentru a afla numărul pozițiilor folosește `count_open_positions()`.

## Exemple

```python
if await sugar.has_open_position():
    print("Contul are cel puțin o poziție deschisă.")
else:
    print("Contul nu are poziții deschise.")
```

```python
symbol = "EURUSD"
has_position = await sugar.has_open_position(symbol)
print(f"{symbol}: {'există poziții deschise' if has_position else 'nicio poziție deschisă'}")
```

```python
import asyncio

# Limitează așteptarea pentru a evita o buclă fără termen.
for _ in range(10):
    if not await sugar.has_open_position():
        print("Nu mai există poziții deschise.")
        break
    await asyncio.sleep(1)
else:
    print("Încă există poziții deschise după verificările programate.")
```

## Verificări și utilizări conexe

- Apelează metoda cu `await`. Un obiect corutină nu reprezintă rezultatul boolean.
- Respectă numele exact și sufixul simbolului. Pentru a verifica mai multe simboluri, citește o singură listă prin `get_open_positions()` și construiește o mulțime din numele lor.
- Poți folosi rezultatul ca precondiție într-un test asincron. Starea se poate schimba după verificare.

## Vezi și

- [count_open_positions](count_open_positions.md)
- [get_open_positions](get_open_positions.md)
- [get_positions_by_symbol](get_positions_by_symbol.md)
- [close_all_positions](../6.%20Position_Management/close_all_positions.md)
