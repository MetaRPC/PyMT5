# MT5Account - Symbol Information - Oversigt

> Symbolpriser, egenskaber, parametre og handelsvilkår. Forespørg enkelte egenskaber eller hent komplette symboldata.

## 📁 Hvad der findes her

* **[symbols_total](./symbols_total.md)** - **antal** tilgængelige symboler.
* **[symbol_exist](./symbol_exist.md)** - **tjek om et symbol findes** på platformen.
* **[symbol_name](./symbol_name.md)** - **hent symbolnavn** ud fra indeksposition.
* **[symbol_select](./symbol_select.md)** - **tilføj/fjern symbol** fra Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **tjek om symboldata** er synkroniseret.
* **[symbol_info_double](./symbol_info_double.md)** - **enkelt double-egenskab** (BID, ASK, POINT osv.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **enkelt integer-egenskab** (DIGITS, SPREAD osv.).
* **[symbol_info_string](./symbol_info_string.md)** - **enkelt string-egenskab** (DESCRIPTION, CURRENCY_BASE osv.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **aktuelle tick-data** (BID, ASK, volumen, tid).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **margin-satser** for symbol og ordretype.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **quote-session-tider** for ugedag.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **trade-session-tider** for ugedag.
* **[symbol_params_many](./symbol_params_many.md)** - **alle symbolparametre på én gang** (ANBEFALES til flere egenskaber).

---

## 📚 Trin-for-trin-tutorials

Vil du have detaljerede forklaringer med linje-for-linje-gennemgang af koden? Se disse guides:

* **[symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 På almindeligt dansk

* **symbols_total** - hvor mange symboler der er tilgængelige (alle eller kun Market Watch).
* **symbol_exist** - tjek om et symbolnavn er gyldigt.
* **symbol_name** - hent symbolnavn ud fra positionsnummer.
* **symbol_select** - vis/skjul symbol i Market Watch.
* **symbol_is_synchronized** - bekræft at symboldata er opdaterede.
* **symbol_info_double** - hent én numerisk værdi (pris, spread osv.).
* **symbol_info_integer** - hent én heltalsværdi (digits, spread-points osv.).
* **symbol_info_string** - hent én tekstværdi (beskrivelse, valuta osv.).
* **symbol_info_tick** - hent et øjebliksbillede af den aktuelle pris.
* **symbol_info_margin_rate** - hent margin-krav.
* **symbol_info_session_quote/trade** - hent handelstider.
* **symbol_params_many** - hent ALLE egenskaber i ét kald (mest effektivt).

> Tommelfingerregel: brug for **alle egenskaber** - `symbol_params_many()` (ANBEFALES); brug for **én egenskab** - `symbol_info_*`; brug for **aktuel pris** - `symbol_info_tick()`.

---

## Hurtigt valg

| Hvis du har brug for                                 | Brug                          | Returnerer                 | Vigtigste input                     |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Antal symboler                                       | `symbols_total`               | SymbolsTotalData (antal)   | selected_only (bool)                |
| Tjek om symbol findes                                | `symbol_exist`                | SymbolExistData (bool)     | symbolnavn                          |
| Symbolnavn ud fra position                           | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Tilføj/fjern fra Market Watch                        | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Tjek om data er synkroniseret                        | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbolnavn                          |
| Enkelt double-værdi                                  | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, egenskabs-enum              |
| Enkelt integer-værdi                                 | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, egenskabs-enum              |
| Enkelt string-værdi                                  | `symbol_info_string`          | SymbolInfoStringData       | symbol, egenskabs-enum              |
| Aktuelt tick (BID/ASK/volumen)                       | `symbol_info_tick`            | MrpcMqlTick                | symbolnavn                          |
| Margin-satser                                        | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Quote-session-tider                                  | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Trade-session-tider                                  | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ALLE symbolparametre (ANBEFALES)                     | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (valgfri), paginering   |

---

## ℹ️ Krydshenvisninger og faldgruber

* **symbol_params_many** - ANBEFALES til at hente flere egenskaber (ét kald i stedet for mange).
* **BID vs ASK** - BID er salgsprisen, ASK er købsprisen. Spread = ASK - BID.
* **DIGITS** - antal decimaler for symbolet (f.eks. 5 for EURUSD = 1.12345).
* **SPREAD** - aktuelt spread i points, ikke pips (for 5 digits: 1 pip = 10 points).
* **Market Watch** - symboler skal være i Market Watch for at få priser.
* **Synkronisering** - tjek `symbol_is_synchronized()` før handel.
* **Session-tider** - returneres i sekunder fra midnat (konverter til timer:minutter).
* **Tick-data** - brug `symbol_info_tick()` til et realtids-øjebliksbillede af prisen.

---

## 🟢 Minimale kodestumper

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent komplette symbolparametre (ANBEFALES)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Kontraktstørrelse: {info.trade_contract_size}")
```

```python
# Hent aktuelt tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Hent specifikke egenskaber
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
# Tjek om et symbol findes
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD findes ({'custom' if data.is_custom else 'standard'})")
```

```python
# Hent alle Market Watch-symboler
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch-symboler: {symbols}")
```

```python
# Tilføj symbol til Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol tilføjet til Market Watch")
```

```python
# Beregn spread i pips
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
# Hent alle symboler med parametre
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Symboler i alt: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Hent margin-satser
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Startmargin: {rates.initial_margin_rate}")
print(f"Vedligeholdelsesmargin: {rates.maintenance_margin_rate}")
```

```python
# Tjek handelstider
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

print(f"Handel mandag: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Se også

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hent kontosaldo, egenkapital, gearing
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - administrer åbne positioner og ordrer
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - placer og administrer handler
