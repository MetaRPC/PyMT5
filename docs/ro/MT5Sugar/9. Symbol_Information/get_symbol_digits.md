# Citirea preciziei cotației (`get_symbol_digits`)

Returnează numărul de zecimale folosite pentru afișarea prețului unui simbol.

## Semnătură

```python
async def get_symbol_digits(self, symbol: str) -> int
```

- `symbol` — numele simbolului.
- **Rezultat:** numărul de zecimale, ca `int`.

## Cum funcționează

MT5Sugar apelează `MT5Service.get_symbol_integer()` cu proprietatea Protobuf `SYMBOL_DIGITS`. `digits` descrie precizia de afișare; `point` este o unitate de preț, iar pasul minim admis pentru tranzacționare poate fi diferit.

## Exemple

```python
symbol = "EURUSD"
digits = await sugar.get_symbol_digits(symbol)
bid = await sugar.get_bid(symbol)
print(f"{symbol} Bid: {bid:.{digits}f}")
```

```python
digits = await sugar.get_symbol_digits(symbol)
rounded = round(candidate_price, digits)
# Rotunjirea zecimală nu înlocuiește verificarea pasului de preț.
print(f"Preț la precizia de afișare: {rounded:.{digits}f}")
```

```python
for symbol in ["EURUSD", "USDJPY"]:
    info = await sugar.get_symbol_info(symbol)
    print(f"{symbol}: Bid {info.bid:.{info.digits}f}, Ask {info.ask:.{info.digits}f}")
```

## Verificări și utilizări conexe

- Nu folosi același număr de zecimale pentru toate instrumentele.
- Pentru perechile valutare obișnuite, convenția pentru pip diferă între cotațiile cu trei sau cinci zecimale și alte instrumente. Pentru valoarea monetară a unui pip, ține cont și de mărimea contractului și de monedă.
- Afișează prețul în formatul ales pentru utilizator. Transmite către SDK o valoare numerică și verifică separat pasul de preț pentru ordine.

## Vezi și

- [get_symbol_info](get_symbol_info.md)
- [get_bid](../3.%20Prices_Quotes/get_bid.md)
- [get_ask](../3.%20Prices_Quotes/get_ask.md)
