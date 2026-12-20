# Estimarea marjei necesare (`calculate_required_margin`)

Cere terminalului să calculeze marja pentru un ordin ipotetic.

## Semnătură

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

- `symbol` — simbolul tranzacționat.
- `volume` — volumul ordinului, în loturi.
- `order_type` — valoarea din enumerarea tipurilor de ordin. Dacă este `None`, metoda folosește tipul BUY.
- **Rezultat:** marja estimată, în moneda contului, ca `float`.

## Cum funcționează

MT5Sugar citește tickul, folosește Ask pentru BUY și Bid pentru celelalte valori ale argumentului, construiește `OrderCalcMarginRequest` și apelează direct `MT5Account.order_calc_margin()`. Apelul nu plasează ordinul. Pentru o cerere la un preț ales, folosește API-ul care permite transmiterea explicită a prețului.

## Exemple

```python
symbol, volume = "EURUSD", 0.1
needed = await sugar.calculate_required_margin(symbol, volume)
free = await sugar.get_free_margin()
print(f"Marjă estimată: {needed:.2f}; marjă liberă: {free:.2f}")
if free < needed:
    print("Marja liberă este sub necesarul estimat.")
```

```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

symbol = "EURUSD"
buy_margin = await sugar.calculate_required_margin(symbol, 0.1, trade_pb2.ORDER_TYPE_TF_BUY)
sell_margin = await sugar.calculate_required_margin(symbol, 0.1, trade_pb2.ORDER_TYPE_TF_SELL)
print(f"Marjă estimată la cumpărare: {buy_margin:.2f}; la vânzare: {sell_margin:.2f}.")
```

```python
free = await sugar.get_free_margin()
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    margin = await sugar.calculate_required_margin(symbol, 0.1)
    print(f"{symbol}: marjă estimată {margin:.2f}; disponibil la citire {free:.2f}.")
```

## Verificări și utilizări conexe

- Compară estimarea cu marja liberă recent citită, care ține cont de pozițiile și condițiile curente ale contului.
- Pentru a compara mai multe volume, testează valori conforme cu limitele și pasul simbolului. Repetă calculul dacă se schimbă prețul sau volumul.
- Pentru o proiecție orientativă a nivelului marjei poți compara capitalul propriu cu suma dintre marja utilizată și cea estimată. Efectul real depinde de regulile contului, de pozițiile existente și de modul de calcul al brokerului. Verifică cererea înainte de executare.

## Vezi și

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md)
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md)
- [can_open_position](can_open_position.md)
- [calculate_position_size](calculate_position_size.md)
