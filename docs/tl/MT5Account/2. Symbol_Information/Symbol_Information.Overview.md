# MT5Account - Impormasyon ng Symbol - Pangkalahatang-ideya

> Presyo ng symbol, property, parameter, at kondisyon sa trading. Mag-query ng indibidwal na property o kunin ang buong data ng symbol.

## 📁 Ano ang makikita rito

* **[symbols_total](./symbols_total.md)** - **bilang** ng available na symbol.
* **[symbol_exist](./symbol_exist.md)** - **suriin kung may symbol** sa platform.
* **[symbol_name](./symbol_name.md)** - **kunin ang pangalan ng symbol** ayon sa posisyon ng index.
* **[symbol_select](./symbol_select.md)** - **magdagdag/tanggal ng symbol** sa Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **suriin kung naka-sync ang data** ng symbol.
* **[symbol_info_double](./symbol_info_double.md)** - **isang double property** (BID, ASK, POINT, atbp.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **isang integer property** (DIGITS, SPREAD, atbp.).
* **[symbol_info_string](./symbol_info_string.md)** - **isang string property** (DESCRIPTION, CURRENCY_BASE, atbp.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **kasalukuyang tick data** (BID, ASK, volume, time).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **margin rate** para sa symbol at uri ng order.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **oras ng quote session** ayon sa araw ng linggo.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **oras ng trade session** ayon sa araw ng linggo.
* **[symbol_params_many](./symbol_params_many.md)** - **lahat ng parameter ng symbol sa isang tawag** (INIREREKOMENDA kapag maraming property ang kailangan).

---

## 📚 Tutorial nang sunud-sunod

Gusto mo ng detalyadong paliwanag na may code line-by-line? Tingnan ang mga gabay na ito:

* **[symbols_total - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Paano gumagana](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Sa madaling salita

* **symbols_total** — ilan ang available na symbol (lahat o Market Watch lang).
* **symbol_exist** — suriin kung valid ang pangalan ng symbol.
* **symbol_name** — kunin ang pangalan ng symbol ayon sa numero ng posisyon.
* **symbol_select** — ipakita/itago ang symbol sa Market Watch.
* **symbol_is_synchronized** — tiyaking updated ang data ng symbol.
* **symbol_info_double** — kunin ang isang numeric value (presyo, spread, atbp.).
* **symbol_info_integer** — kunin ang isang integer value (digits, spread points, atbp.).
* **symbol_info_string** — kunin ang isang text value (description, currency, atbp.).
* **symbol_info_tick** — kunin ang snapshot ng kasalukuyang presyo.
* **symbol_info_margin_rate** — kunin ang margin requirement.
* **symbol_info_session_quote/trade** — kunin ang oras ng trading.
* **symbol_params_many** — kunin ang LAHAT ng property sa isang tawag (pinaka-matipid).

> Rule of thumb: kailangan mo ng **lahat ng property** — `symbol_params_many()` (INIREREKOMENDA); kailangan mo ng **isang property** — `symbol_info_*`; kailangan mo ng **kasalukuyang presyo** — `symbol_info_tick()`.

---

## Mabilisang pagpili

| Kung kailangan mo ng                                  | Gamitin                       | Nagbabalik                  | Pangunahing input                   |
| ----------------------------------------------------- | ----------------------------- | --------------------------- | ----------------------------------- |
| Bilang ng symbol                                      | `symbols_total`               | SymbolsTotalData (count)    | selected_only (bool)                |
| Suriin kung may symbol                                | `symbol_exist`                | SymbolExistData (bool)      | symbol name                         |
| Pangalan ng symbol ayon sa posisyon                   | `symbol_name`                 | SymbolNameData (string)     | index, selected                     |
| Magdagdag/tanggal sa Market Watch                     | `symbol_select`               | SymbolSelectData (bool)     | symbol, select                      |
| Suriin kung naka-sync ang data                        | `symbol_is_synchronized`      | SymbolIsSynchronizedData    | symbol name                         |
| Isang double value                                    | `symbol_info_double`          | SymbolInfoDoubleData        | symbol, property enum               |
| Isang integer value                                   | `symbol_info_integer`         | SymbolInfoIntegerData       | symbol, property enum               |
| Isang string value                                    | `symbol_info_string`          | SymbolInfoStringData        | symbol, property enum               |
| Kasalukuyang tick (BID/ASK/volume)                    | `symbol_info_tick`            | MrpcMqlTick                 | symbol name                         |
| Margin rate                                           | `symbol_info_margin_rate`     | SymbolInfoMarginRateData    | symbol, order_type                  |
| Oras ng quote session                                 | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData  | symbol, day, session_index          |
| Oras ng trade session                                 | `symbol_info_session_trade`   | SymbolInfoSessionTradeData  | symbol, day, session_index          |
| LAHAT ng parameter ng symbol (INIREREKOMENDA)         | `symbol_params_many`          | SymbolParamsManyData        | symbol_name (opsyonal), pagination  |

---

## ℹ️ Mga kaugnay na tala at karaniwang bitag

* **symbol_params_many** — INIREREKOMENDA kapag maraming property ang kailangan (isang tawag imbes na marami).
* **BID vs ASK** — BID ang presyo ng pagbenta, ASK ang presyo ng pagbili. Spread = ASK - BID.
* **DIGITS** — bilang ng decimal place ng symbol (hal., 5 para sa EURUSD = 1.12345).
* **SPREAD** — kasalukuyang spread sa points, hindi pips (sa 5-digit: 1 pip = 10 points).
* **Market Watch** — dapat nasa Market Watch ang symbol para makakuha ng presyo.
* **Synchronization** — suriin ang `symbol_is_synchronized()` bago mag-trade.
* **Session time** — ibinabalik bilang segundo mula hatinggabi (i-convert sa oras:minuto).
* **Tick data** — gamitin ang `symbol_info_tick()` para sa real-time na snapshot ng presyo.

---

## 🟢 Maikling halimbawa

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Kunin ang buong parameter ng symbol (INIREREKOMENDA)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Kunin ang kasalukuyang tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Kunin ang partikular na property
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
# Suriin kung may symbol
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] May EURUSD ({'custom' if data.is_custom else 'standard'})")
```

```python
# Kunin ang lahat ng symbol sa Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch symbols: {symbols}")
```

```python
# Magdagdag ng symbol sa Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Nadagdag ang symbol sa Market Watch")
```

```python
# Kalkulahin ang spread sa pips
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
# Kunin ang lahat ng symbol na may parameter
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Kabuuang symbol: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Kunin ang margin rate
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial margin: {rates.initial_margin_rate}")
print(f"Maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# Suriin ang oras ng trading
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

print(f"Trading Lunes: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Tingnan din

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) — balance, equity, leverage ng account
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) — pamamahala ng bukas na posisyon at order
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) — paglagay at pamamahala ng trade