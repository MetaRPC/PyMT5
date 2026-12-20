# MT5Account - Symbolin tiedot - Yleiskatsaus

> Symbolien hinnat, ominaisuudet, parametrit ja kaupankäyntiehdot. Kysele yksittäisiä ominaisuuksia tai hae symbolin täydelliset tiedot.

## 📁 Mitä täällä on

* **[symbols_total](./symbols_total.md)** - käytettävissä olevien symbolien **määrä**.
* **[symbol_exist](./symbol_exist.md)** - **tarkista symbolin olemassaolo** alustalla.
* **[symbol_name](./symbol_name.md)** - **hae symbolin nimi** indeksisijainnin perusteella.
* **[symbol_select](./symbol_select.md)** - **lisää/poista symboli** Market Watchista.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **tarkista, onko symbolin data** synkronoitu.
* **[symbol_info_double](./symbol_info_double.md)** - **yksittäinen double-ominaisuus** (BID, ASK, POINT jne.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **yksittäinen kokonaislukuominaisuus** (DIGITS, SPREAD jne.).
* **[symbol_info_string](./symbol_info_string.md)** - **yksittäinen merkkijono-ominaisuus** (DESCRIPTION, CURRENCY_BASE jne.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **nykyinen tick-data** (BID, ASK, volyymi, aika).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **marginaalikertoimet** symbolille ja toimeksiantotyypille.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **noteeraussession ajat** viikonpäivälle.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **kaupankäyntisession ajat** viikonpäivälle.
* **[symbol_params_many](./symbol_params_many.md)** - **kaikki symbolin parametrit kerralla** (SUOSITELTU usealle ominaisuudelle).

---

## 📚 Vaiheittaiset oppaat

Haluatko yksityiskohtaiset selitykset rivi riviltä etenevällä koodin erittelyllä? Katso nämä oppaat:

* **[symbols_total - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Kuinka se toimii](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Yksinkertaisesti sanottuna

* **symbols_total** - kuinka monta symbolia on käytettävissä (kaikki tai vain Market Watch).
* **symbol_exist** - tarkista, onko symbolin nimi kelvollinen.
* **symbol_name** - hae symbolin nimi sijaintinumeron perusteella.
* **symbol_select** - näytä/piilota symboli Market Watchissa.
* **symbol_is_synchronized** - varmista, että symbolin data on ajan tasalla.
* **symbol_info_double** - hae yksi numeerinen arvo (hinta, spread jne.).
* **symbol_info_integer** - hae yksi kokonaislukuarvo (digits, spread-pisteet jne.).
* **symbol_info_string** - hae yksi tekstiarvo (kuvaus, valuutta jne.).
* **symbol_info_tick** - hae nykyisen hinnan tilannekuva.
* **symbol_info_margin_rate** - hae marginaalivaatimukset.
* **symbol_info_session_quote/trade** - hae kaupankäyntiajat.
* **symbol_params_many** - hae KAIKKI ominaisuudet yhdellä kutsulla (tehokkain).

> Nyrkkisääntö: tarvitsetko **kaikki ominaisuudet** - `symbol_params_many()` (SUOSITELTU); tarvitsetko **yhden ominaisuuden** - `symbol_info_*`; tarvitsetko **nykyisen hinnan** - `symbol_info_tick()`.

---

## Pikavalinta

| Jos tarvitset                                        | Käytä                         | Palauttaa                  | Tärkeimmät syötteet                 |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Symbolien määrä                                      | `symbols_total`               | SymbolsTotalData (määrä)   | selected_only (bool)                |
| Tarkista symbolin olemassaolo                        | `symbol_exist`                | SymbolExistData (bool)     | symbolin nimi                       |
| Symbolin nimi sijainnin perusteella                  | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Lisää/poista Market Watchista                        | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Tarkista datan synkronointi                          | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbolin nimi                       |
| Yksittäinen double-arvo                              | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property (enum)             |
| Yksittäinen kokonaislukuarvo                         | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property (enum)             |
| Yksittäinen merkkijonoarvo                           | `symbol_info_string`          | SymbolInfoStringData       | symbol, property (enum)             |
| Nykyinen tick (BID/ASK/volyymi)                      | `symbol_info_tick`            | MrpcMqlTick                | symbolin nimi                       |
| Marginaalikertoimet                                  | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Noteeraussession ajat                                | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Kaupankäyntisession ajat                             | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| KAIKKI symbolin parametrit (SUOSITELTU)              | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (valinnainen), sivutus  |

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **symbol_params_many** - SUOSITELTU usean ominaisuuden hakemiseen (yksi kutsu usean sijaan).
* **BID vs ASK** - BID on myyntihinta, ASK on ostohinta. Spread = ASK - BID.
* **DIGITS** - symbolin desimaalien määrä (esim. 5 EURUSD:lle = 1.12345).
* **SPREAD** - nykyinen spread pisteinä, ei pipseinä (5-numeroiselle: 1 pip = 10 pistettä).
* **Market Watch** - symbolien on oltava Market Watchissa, jotta hinnat saadaan.
* **Synkronointi** - tarkista `symbol_is_synchronized()` ennen kaupankäyntiä.
* **Session-ajat** - palautetaan sekunteina keskiyöstä (muunna muotoon tunnit:minuutit).
* **Tick-data** - käytä `symbol_info_tick()` reaaliaikaiseen hinnan tilannekuvaan.

---

## 🟢 Minimaaliset koodinpätkät

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Hae täydelliset symbolin parametrit (SUOSITELTU)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Sopimuskoko: {info.trade_contract_size}")
```

```python
# Hae nykyinen tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Hae tietyt ominaisuudet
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
# Tarkista, onko symboli olemassa
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD on olemassa ({'mukautettu' if data.is_custom else 'vakio'})")
```

```python
# Hae kaikki Market Watch -symbolit
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch -symbolit: {symbols}")
```

```python
# Lisää symboli Market Watchiin
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symboli lisätty Market Watchiin")
```

```python
# Laske spread pipseinä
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
# Hae kaikki symbolit parametreineen
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Symboleja yhteensä: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Hae marginaalikertoimet
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Alkumarginaali: {rates.initial_margin_rate}")
print(f"Ylläpitomarginaali: {rates.maintenance_margin_rate}")
```

```python
# Tarkista kaupankäyntiajat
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

print(f"Maanantain kaupankäynti: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Katso myös

* **Tilin tiedot:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - hae tilin saldo, equity, vipuvaikutus
* **Positiot ja toimeksiannot:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - hallitse avoimia positioita ja toimeksiantoja
* **Kaupankäyntioperaatiot:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - lähetä ja hallitse kauppoja
