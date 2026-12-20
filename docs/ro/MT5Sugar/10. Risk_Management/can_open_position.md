# Verificarea preliminară a unei cereri (`can_open_position`)

Testează prin `order_check` o cerere ipotetică de cumpărare la piață.

## Semnătură

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

- `symbol` — numele simbolului.
- `volume` — volumul în loturi.
- **Rezultat:** perechea `(can_open, reason)`. Codul de verificare `0` produce `(True, "OK")`. Alte coduri sau erori prinse în timpul verificării produc `False` și o descriere.

## Cum funcționează

MT5Sugar citește tickul și construiește un `OrderCheckRequest` pentru BUY la Ask, cu politica de executare IOC și durata GTC. Transmite cererea prin `MT5Service.check_order()`. O eroare la citirea tickului poate fi propagată, deoarece citirea are loc înaintea blocului care tratează erorile de verificare.

## Exemple

```python
ok, reason = await sugar.can_open_position("EURUSD", 0.1)
if ok:
    print("Cererea de cumpărare a trecut verificarea.")
else:
    print(f"Cererea nu a trecut verificarea: {reason}")
```

```python
symbol, volume = "EURUSD", 0.1
free = await sugar.get_free_margin()
required = await sugar.calculate_required_margin(symbol, volume)
if free >= required:
    ok, reason = await sugar.can_open_position(symbol, volume)
    print(f"Rezultatul verificării: {'acceptată' if ok else reason}")
else:
    print(f"Marjă estimată: {required:.2f}; marjă liberă: {free:.2f}")
```

```python
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    try:
        ok, reason = await sugar.can_open_position(symbol, 0.1)
        print(f"{symbol}: {'verificare reușită' if ok else reason}")
    except Exception as error:
        print(f"{symbol}: citirea sau pregătirea cererii a eșuat: {error}")
```

## Verificări și utilizări conexe

- Motivul poate conține doar codul de verificare sau textul excepției. API-ul de nivel intermediar expune câmpurile detaliate ale răspunsului.
- Rezultatul descrie condițiile la momentul verificării și nu garantează executarea ulterioară.
- Pentru o vânzare sau o cerere cu altă politică, alte niveluri SL/TP ori alt preț, construiește cererea efectivă pentru `MT5Service.check_order()`. Pentru comparații între volume, folosește valorile admise de simbol și verifică fiecare cerere separat.

## Vezi și

- [calculate_required_margin](calculate_required_margin.md)
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md)
- [buy_market](../4.%20Simple_Trading/buy_market.md)
- [calculate_position_size](calculate_position_size.md)
