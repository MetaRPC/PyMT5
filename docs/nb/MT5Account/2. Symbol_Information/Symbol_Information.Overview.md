# MT5Account - Symbolinformasjon - Oversikt

> Symbolpriser, egenskaper, parametere og handelsvilkår. Spør etter enkeltstående egenskaper eller hent komplette symboldata.

## 📁 Hva som ligger her

* **[symbols_total](./symbols_total.md)** - **antall** tilgjengelige symboler.
* **[symbol_exist](./symbol_exist.md)** - **sjekk om symbolet finnes** på plattformen.
* **[symbol_name](./symbol_name.md)** - **hent symbolnavn** etter indeksposisjon.
* **[symbol_select](./symbol_select.md)** - **legg til / fjern symbol** fra Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **sjekk om symboldata** er synkronisert.
* **[symbol_info_double](./symbol_info_double.md)** - **én double-egenskap** (BID, ASK, POINT osv.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **én heltallsegenskap** (DIGITS, SPREAD osv.).
* **[symbol_info_string](./symbol_info_string.md)** - **én strengegenskap** (DESCRIPTION, CURRENCY_BASE osv.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **gjeldende tick-data** (BID, ASK, volum, tid).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **margin-satser** for symbol og ordretype.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **tider for kurssesjon** for ukedag.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **tider for handelsøkt** for ukedag.
* **[symbol_params_many](./symbol_params_many.md)** - **alle symbolparametere på én gang** (ANBEFALT for flere egenskaper).

---

## 📚 Steg-for-steg-veiledninger

Vil du ha detaljerte forklaringer med kode gjennomgått linje for linje? Se disse guidene:

* **[symbols_total - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Slik virker det](../HOW_IT_WORK/2.%20Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Enkelt forklart

* **symbols_total** - hvor mange symboler som er tilgjengelige (alle eller bare Market Watch).
* **symbol_exist** - sjekk om symbolnavnet er gyldig.
* **symbol_name** - hent symbolnavn etter posisjonsnummer.
* **symbol_select** - vis/skjul symbol i Market Watch.
* **symbol_is_synchronized** - bekreft at symboldata er oppdatert.
* **symbol_info_double** - hent én numerisk verdi (pris, spread osv.).
* **symbol_info_integer** - hent én heltallsverdi (siffer, spread i punkter osv.).
* **symbol_info_string** - hent én tekstverdi (beskrivelse, valuta osv.).
* **symbol_info_tick** - hent gjeldende prisøyeblikksbilde.
* **symbol_info_margin_rate** - hent margin-krav.
* **symbol_info_session_quote/trade** - hent handelstider.
* **symbol_params_many** - hent ALLE egenskaper i ett kall (mest effektivt).

> Tommelfingerregel: trenger du **alle egenskaper** - `symbol_params_many()` (ANBEFALT); trenger du **én egenskap** - `symbol_info_*`; trenger du **gjeldende pris** - `symbol_info_tick()`.

---

## Raskt valg

| Hvis du trenger                                      | Bruk                          | Returnerer                 | Viktige inndata                     |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Antall symboler                                      | `symbols_total`               | SymbolsTotalData (antall)  | selected_only (bool)                |
| Sjekk at symbolet finnes                             | `symbol_exist`                | SymbolExistData (bool)     | symbolnavn                          |
| Symbolnavn etter posisjon                            | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Legg til / fjern fra Market Watch                    | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Sjekk at data er synkronisert                        | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbolnavn                          |
| Én double-verdi                                      | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, egenskaps-enum              |
| Én heltallsverdi                                     | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, egenskaps-enum              |
| Én strengverdi                                       | `symbol_info_string`          | SymbolInfoStringData       | symbol, egenskaps-enum              |
| Gjeldende tick (BID/ASK/volum)                       | `symbol_info_tick`            | MrpcMqlTick                | symbolnavn                          |
| Margin-satser                                        | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Tider for kurssesjon                                 | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Tider for handelsøkt                                 | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ALLE symbolparametere (ANBEFALT)                     | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (valgfri), paginering   |

---

## ℹ️ Kryssreferanser og fallgruver

* **symbol_params_many** - ANBEFALT for å hente flere egenskaper (ett kall i stedet for mange).
* **BID mot ASK** - BID er salgspris, ASK er kjøpspris. Spread = ASK - BID.
* **DIGITS** - antall desimaler for symbolet (f.eks. 5 for EURUSD = 1.12345).
* **SPREAD** - gjeldende spread i punkter, ikke pip (for 5 siffer: 1 pip = 10 punkter).
* **Market Watch** - symboler må ligge i Market Watch for å få priser.
* **Synkronisering** - sjekk `symbol_is_synchronized()` før handel.
* **Sesjonstider** - returneres som sekunder fra midnatt (konverter til timer:minutter).
* **Tick-data** - bruk `symbol_info_tick()` for prisøyeblikksbilde i sanntid.

---

## 🟢 Minimale utdrag

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hent komplette symbolparametere (ANBEFALT)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Siffer: {info.digits}")
    print(f"Kontraktstørrelse: {info.trade_contract_size}")
```

```python
# Hent gjeldende tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Hent bestemte egenskaper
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
# Sjekk om symbolet finnes
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD finnes ({'egendefinert' if data.is_custom else 'standard'})")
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
# Legg symbol til i Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol lagt til i Market Watch")
```

```python
# Beregn spread i pip
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pip")
```

```python
# Hent alle symboler med parametere
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Totalt antall symboler: {data.symbols_total}")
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

print(f"Innledende margin: {rates.initial_margin_rate}")
print(f"Vedlikeholdsmargin: {rates.maintenance_margin_rate}")
```

```python
# Sjekk handelstider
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

print(f"Mandagshandel: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Se også

* **Kontoinformasjon:** [Account_Information.Overview](../1.%20Account_Information/Account_Information.Overview.md) - hent kontosaldo, egenkapital, leverage
* **Posisjoner og ordre:** [Positions_Orders.Overview](../3.%20Positions_Orders/Positions_Orders.Overview.md) - administrer åpne posisjoner og ordre
* **Handelsoperasjoner:** [Trading_Operations.Overview](../5.%20Trading_Operations/Trading_Operations.Overview.md) - plasser og administrer handler
