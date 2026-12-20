# MT5Account - Symbolinformation - Översikt

> Symbolers priser, egenskaper, parametrar och handelsvillkor. Fråga efter enskilda egenskaper eller hämta fullständiga symboldata.

## 📁 Vad som finns här

* **[symbols_total](./symbols_total.md)** - **antal** tillgängliga symboler.
* **[symbol_exist](./symbol_exist.md)** - **kontrollera om en symbol finns** på plattformen.
* **[symbol_name](./symbol_name.md)** - **hämta symbolnamn** efter indexposition.
* **[symbol_select](./symbol_select.md)** - **lägg till/ta bort symbol** från Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **kontrollera om symboldata** är synkroniserade.
* **[symbol_info_double](./symbol_info_double.md)** - **en enda double-egenskap** (BID, ASK, POINT, osv.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **en enda integer-egenskap** (DIGITS, SPREAD, osv.).
* **[symbol_info_string](./symbol_info_string.md)** - **en enda string-egenskap** (DESCRIPTION, CURRENCY_BASE, osv.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **aktuella tickdata** (BID, ASK, volym, tid).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **marginalsatser** för symbol och ordertyp.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **tider för noteringssession** för veckodag.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **tider för handelssession** för veckodag.
* **[symbol_params_many](./symbol_params_many.md)** - **alla symbolparametrar på en gång** (REKOMMENDERAD för flera egenskaper).

---

## 📚 Steg-för-steg-handledningar

Vill du ha detaljerade förklaringar med en rad-för-rad-genomgång av koden? Läs dessa guider:

* **[symbols_total - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Så fungerar det](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 På enkel svenska

* **symbols_total** - hur många symboler som är tillgängliga (alla eller endast Market Watch).
* **symbol_exist** - kontrollera om ett symbolnamn är giltigt.
* **symbol_name** - hämta symbolnamn efter positionsnummer.
* **symbol_select** - visa/dölj symbol i Market Watch.
* **symbol_is_synchronized** - verifiera att symboldata är aktuella.
* **symbol_info_double** - hämta ett numeriskt värde (pris, spread, osv.).
* **symbol_info_integer** - hämta ett heltalsvärde (siffror, spread-points, osv.).
* **symbol_info_string** - hämta ett textvärde (beskrivning, valuta, osv.).
* **symbol_info_tick** - hämta en ögonblicksbild av aktuellt pris.
* **symbol_info_margin_rate** - hämta marginalkrav.
* **symbol_info_session_quote/trade** - hämta handelstider.
* **symbol_params_many** - hämta ALLA egenskaper i ett enda anrop (mest effektivt).

> Tumregel: behöver du **alla egenskaper** - `symbol_params_many()` (REKOMMENDERAD); behöver du **en egenskap** - `symbol_info_*`; behöver du **aktuellt pris** - `symbol_info_tick()`.

---

## Quick choose

| Om du behöver                                        | Använd                        | Returnerar                 | Viktiga indata                      |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Antal symboler                                       | `symbols_total`               | SymbolsTotalData (antal)   | selected_only (bool)                |
| Kontrollera att en symbol finns                      | `symbol_exist`                | SymbolExistData (bool)     | symbolnamn                          |
| Symbolnamn efter position                            | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Lägg till/ta bort från Market Watch                  | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Kontrollera att data är synkroniserade               | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbolnamn                          |
| Ett enda double-värde                                | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property-enum               |
| Ett enda integer-värde                               | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property-enum               |
| Ett enda string-värde                                | `symbol_info_string`          | SymbolInfoStringData       | symbol, property-enum               |
| Aktuell tick (BID/ASK/volym)                         | `symbol_info_tick`            | MrpcMqlTick                | symbolnamn                          |
| Marginalsatser                                       | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Tider för noteringssession                           | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Tider för handelssession                             | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ALLA symbolparametrar (REKOMMENDERAD)                | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (valfri), paginering    |

---

## ℹ️ Korsreferenser och fallgropar

* **symbol_params_many** - REKOMMENDERAD för att hämta flera egenskaper (ett enda anrop i stället för många).
* **BID vs ASK** - BID är säljpris, ASK är köppris. Spread = ASK - BID.
* **DIGITS** - antal decimaler för symbolen (t.ex. 5 för EURUSD = 1.12345).
* **SPREAD** - aktuell spread i points, inte pips (för 5 siffror: 1 pip = 10 points).
* **Market Watch** - symboler måste finnas i Market Watch för att hämta priser.
* **Synkronisering** - kontrollera `symbol_is_synchronized()` innan du handlar.
* **Sessionstider** - returneras i sekunder från midnatt (konvertera till timmar:minuter).
* **Tickdata** - använd `symbol_info_tick()` för en ögonblicksbild av priset i realtid.

---

## 🟢 Minimala kodsnuttar

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hämta alla symbolparametrar (REKOMMENDERAD)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Siffror: {info.digits}")
    print(f"Kontraktsstorlek: {info.trade_contract_size}")
```

```python
# Hämta aktuell tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Hämta specifika egenskaper
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Kontrollera om en symbol finns
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD finns ({'anpassad' if data.is_custom else 'standard'})")
```

```python
# Hämta alla Market Watch-symboler
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch-symboler: {symbols}")
```

```python
# Lägg till en symbol i Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol tillagd i Market Watch")
```

```python
# Beräkna spread i pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Hämta alla symboler med parametrar
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Totalt antal symboler: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Hämta marginalsatser
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial marginal: {rates.initial_margin_rate}")
print(f"Underhållsmarginal: {rates.maintenance_margin_rate}")
```

```python
# Kontrollera handelstider
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Handel måndag: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Se även

* **Kontoinformation:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hämta kontots saldo, equity och hävstång
* **Positioner och order:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - hantera öppna positioner och order
* **Handelsoperationer:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - lägg och hantera affärer
