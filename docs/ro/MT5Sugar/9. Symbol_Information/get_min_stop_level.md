# Citirea distanței minime pentru nivelurile SL și TP (`get_min_stop_level`)

Citește distanța minimă raportată de terminal pentru nivelurile stop ale unui simbol.

## Semnătură

```python
async def get_min_stop_level(self, symbol: str) -> int
```

- `symbol` — numele simbolului.
- **Rezultat:** distanța minimă, în puncte, ca `int`.

## Cum funcționează

MT5Sugar apelează `MT5Service.get_symbol_integer()` cu `SYMBOL_TRADE_STOPS_LEVEL`. Pentru conversia în unități de preț, înmulțește valoarea cu `point` al simbolului. Pragul raportat nu include toate verificările pe care le poate aplica serverul.

## Exemple

```python
symbol = "EURUSD"
points = await sugar.get_min_stop_level(symbol)
info = await sugar.get_symbol_info(symbol)
distance = points * info.point
print(f"{symbol}: prag raportat de {points} puncte, adică {distance:.{info.digits}f} în unități de preț.")
```

```python
symbol = "EURUSD"
info = await sugar.get_symbol_info(symbol)
price = await sugar.get_price_info(symbol)
min_distance = await sugar.get_min_stop_level(symbol) * info.point
# Pentru o poziție BUY, Bid este cotația de referință la ieșire.
sl_ok = sl < price.bid and price.bid - sl >= min_distance
tp_ok = tp > price.bid and tp - price.bid >= min_distance
print(f"Verificare orientativă pentru SL și TP: {'trecută' if sl_ok and tp_ok else 'netrecută'}")
```

```python
min_points = await sugar.get_min_stop_level(symbol)
info = await sugar.get_symbol_info(symbol)
# Alege distanța mai mare dintre pragul raportat și distanța planificată.
effective_distance = max(planned_points, min_points) * info.point
print(f"Distanță planificată în unități de preț: {effective_distance:.{info.digits}f}")
```

## Verificări și utilizări conexe

- Distanța este raportată în puncte. Transformă separat în pips, conform convenției simbolului.
- Un prag zero este valoarea raportată în acel moment; serverul poate aplica alte condiții la primirea ordinului.
- Verifică nivelurile față de cotația relevantă la momentul cererii, sensul tranzacției, pasul prețului și eventualele restricții de modificare.

## Vezi și

- [get_symbol_info](get_symbol_info.md)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md)
