# MT5Account - Symboolinformatie - Overzicht

> Symboolprijzen, eigenschappen, parameters en handelsvoorwaarden. Vraag afzonderlijke eigenschappen op of haal alle symboolgegevens op.

## 📁 Wat hier staat

* **[symbols_total](./symbols_total.md)** - **aantal** beschikbare symbolen.
* **[symbol_exist](./symbol_exist.md)** - **controleren of een symbool bestaat** op het platform.
* **[symbol_name](./symbol_name.md)** - **symboolnaam ophalen** op basis van de indexpositie.
* **[symbol_select](./symbol_select.md)** - **symbool toevoegen/verwijderen** uit Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **controleren of de symboolgegevens** gesynchroniseerd zijn.
* **[symbol_info_double](./symbol_info_double.md)** - **één double-eigenschap** (BID, ASK, POINT, enz.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **één geheel getal-eigenschap** (DIGITS, SPREAD, enz.).
* **[symbol_info_string](./symbol_info_string.md)** - **één tekst-eigenschap** (DESCRIPTION, CURRENCY_BASE, enz.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **huidige tickgegevens** (BID, ASK, volume, tijd).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **margetarieven** voor symbool en ordertype.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **tijden van de koerssessies** per dag van de week.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **tijden van de handelssessies** per dag van de week.
* **[symbol_params_many](./symbol_params_many.md)** - **alle symboolparameters in één keer** (AANBEVOLEN voor meerdere eigenschappen).

---

## 📚 Stapsgewijze tutorials

Wil je gedetailleerde uitleg met een regel-voor-regel-analyse van de code? Bekijk deze gidsen:

* **[symbols_total - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Hoe het werkt](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Simpel gezegd

* **symbols_total** - hoeveel symbolen beschikbaar zijn (alle of alleen die in Market Watch).
* **symbol_exist** - controleren of een symboolnaam geldig is.
* **symbol_name** - de symboolnaam ophalen op basis van het positienummer.
* **symbol_select** - een symbool tonen/verbergen in Market Watch.
* **symbol_is_synchronized** - controleren of de symboolgegevens actueel zijn.
* **symbol_info_double** - één numerieke waarde ophalen (prijs, spread, enz.).
* **symbol_info_integer** - één geheel getal-waarde ophalen (cijfers, spread points, enz.).
* **symbol_info_string** - één tekstwaarde ophalen (beschrijving, valuta, enz.).
* **symbol_info_tick** - een momentopname van de huidige prijs ophalen.
* **symbol_info_margin_rate** - de margevereisten ophalen.
* **symbol_info_session_quote/trade** - de handelstijden ophalen.
* **symbol_params_many** - ALLE eigenschappen ophalen in één aanroep (het meest efficiënt).

> Vuistregel: heb je **alle eigenschappen** nodig - `symbol_params_many()` (AANBEVOLEN); heb je **één eigenschap** nodig - `symbol_info_*`; heb je de **huidige prijs** nodig - `symbol_info_tick()`.

---

## Snelle keuze

| Als je nodig hebt                                    | Gebruik                       | Retourneert                | Belangrijkste invoer                |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Aantal symbolen                                      | `symbols_total`               | SymbolsTotalData (aantal)  | selected_only (bool)                |
| Controleren of een symbool bestaat                   | `symbol_exist`                | SymbolExistData (bool)     | symboolnaam                         |
| Symboolnaam op positie                               | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Toevoegen/verwijderen uit Market Watch               | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Controleren of gegevens gesynchroniseerd zijn        | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symboolnaam                         |
| Eén double-waarde                                    | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property-enum               |
| Eén geheel getal-waarde                              | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property-enum               |
| Eén tekstwaarde                                      | `symbol_info_string`          | SymbolInfoStringData       | symbol, property-enum               |
| Huidige tick (BID/ASK/volume)                        | `symbol_info_tick`            | MrpcMqlTick                | symboolnaam                         |
| Margetarieven                                        | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Tijden van koerssessies                              | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Tijden van handelssessies                            | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ALLE symboolparameters (AANBEVOLEN)                  | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optioneel), paginering |

---

## ℹ️ Kruisverwijzingen en valkuilen

* **symbol_params_many** - AANBEVOLEN om meerdere eigenschappen op te halen (één aanroep in plaats van vele).
* **BID vs ASK** - BID is de verkoopprijs, ASK is de koopprijs. Spread = ASK - BID.
* **DIGITS** - aantal decimalen voor het symbool (bijv. 5 voor EURUSD = 1.12345).
* **SPREAD** - huidige spread in points, niet in pips (voor 5 cijfers: 1 pip = 10 points).
* **Market Watch** - symbolen moeten in Market Watch staan om prijzen op te halen.
* **Synchronisatie** - controleer `symbol_is_synchronized()` vóór het handelen.
* **Sessietijden** - worden teruggegeven in seconden vanaf middernacht (converteer naar uren:minuten).
* **Tickgegevens** - gebruik `symbol_info_tick()` voor een realtime momentopname van de prijs.

---

## 🟢 Minimale snippets

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Volledige symboolparameters ophalen (AANBEVOLEN)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contractgrootte: {info.trade_contract_size}")
```

```python
# Huidige tick ophalen
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Specifieke eigenschappen ophalen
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
# Controleren of een symbool bestaat
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD bestaat ({'custom' if data.is_custom else 'standard'})")
```

```python
# Alle Market Watch-symbolen ophalen
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch-symbolen: {symbols}")
```

```python
# Symbool toevoegen aan Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbool toegevoegd aan Market Watch")
```

```python
# Spread in pips berekenen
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
# Alle symbolen met parameters ophalen
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Totaal aantal symbolen: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Margetarieven ophalen
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initiële marge: {rates.initial_margin_rate}")
print(f"Onderhoudsmarge: {rates.maintenance_margin_rate}")
```

```python
# Handelstijden controleren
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

print(f"Handel op maandag: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Zie ook

* **Accountinformatie:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - saldo, equity en hefboom van de account ophalen
* **Posities en orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - open posities en orders beheren
* **Handelsoperaties:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trades plaatsen en beheren
