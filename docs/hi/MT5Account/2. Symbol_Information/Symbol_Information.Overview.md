# MT5Account - symbol की जानकारी - Overview

> symbol की prices, प्रॉपर्टी, parameters और trading conditions। अलग-अलग प्रॉपर्टी query करें या symbol का पूरा data प्राप्त करें।

## 📁 इस समूह में क्या है

* **[symbols_total](./symbols_total.md)** - उपलब्ध symbols की **कुल संख्या**।
* **[symbol_exist](./symbol_exist.md)** - platform पर **जाँचें कि symbol मौजूद है या नहीं**।
* **[symbol_name](./symbol_name.md)** - index के आधार पर symbol का **नाम प्राप्त करें**।
* **[symbol_select](./symbol_select.md)** - Market Watch में symbol **जोड़ें/हटाएँ**।
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - जाँचें कि **symbol data synchronized है या नहीं**।
* **[symbol_info_double](./symbol_info_double.md)** - **एक double प्रॉपर्टी** (BID, ASK, POINT आदि)।
* **[symbol_info_integer](./symbol_info_integer.md)** - **एक integer प्रॉपर्टी** (DIGITS, SPREAD आदि)।
* **[symbol_info_string](./symbol_info_string.md)** - **एक string प्रॉपर्टी** (DESCRIPTION, CURRENCY_BASE आदि)।
* **[symbol_info_tick](./symbol_info_tick.md)** - **मौजूदा tick data** (BID, ASK, volume, time)।
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - symbol और order type के **margin rates**।
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - सप्ताह के दिन के अनुसार **quote session का समय**।
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - सप्ताह के दिन के अनुसार **trading session का समय**।
* **[symbol_params_many](./symbol_params_many.md)** - एक ही बार में **symbol के सभी parameters** (कई प्रॉपर्टी के लिए अनुशंसित)।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

हर पंक्ति के code की विस्तृत व्याख्या चाहिए? ये guides देखें:

* **[symbols_total - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 आसान शब्दों में

* **symbols_total** - उपलब्ध symbols की संख्या (सभी या केवल Market Watch वाले)।
* **symbol_exist** - जाँचें कि symbol का नाम मान्य है या नहीं।
* **symbol_name** - सूची में स्थान के आधार पर symbol का नाम प्राप्त करें।
* **symbol_select** - Market Watch में symbol दिखाएँ या छिपाएँ।
* **symbol_is_synchronized** - जाँचें कि symbol का data नया है या नहीं।
* **symbol_info_double** - एक numeric value प्राप्त करें (जैसे price या spread)।
* **symbol_info_integer** - एक integer value प्राप्त करें (जैसे digits या spread points)।
* **symbol_info_string** - एक text value प्राप्त करें (जैसे description या currency)।
* **symbol_info_tick** - मौजूदा price snapshot प्राप्त करें।
* **symbol_info_margin_rate** - margin requirements प्राप्त करें।
* **symbol_info_session_quote/trade** - quote और trading sessions का समय प्राप्त करें।
* **symbol_params_many** - एक ही call में सभी properties प्राप्त करें (सबसे प्रभावी तरीका)।

> सामान्य नियम: **सभी properties** चाहिए हों तो `symbol_params_many()` (RECOMMENDED) इस्तेमाल करें; **एक property** के लिए `symbol_info_*`; और **मौजूदा price** के लिए `symbol_info_tick()` इस्तेमाल करें।

---

## जल्दी चुनें

| ज़रूरत                                          | इस्तेमाल करें                           | लौटने वाला data                    | मुख्य inputs                          |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| symbols की संख्या                                     | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| symbol मौजूद है या नहीं जाँचें                                  | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| position के अनुसार symbol का नाम                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Market Watch में जोड़ें/हटाएँ                         | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| data synchronized है या नहीं जाँचें                              | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| एक double value                                  | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| एक integer value                                 | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| एक string value                                  | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| मौजूदा tick (BID/ASK/volume)                        | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| margin rates                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| quote session का समय                                  | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| trading session का समय                                  | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| symbol के सभी parameters (अनुशंसित)                  | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ संबंधित जानकारी और ध्यान देने योग्य बातें

* **symbol_params_many** - कई प्रॉपर्टी पाने के लिए अनुशंसित (कई calls की जगह एक call)।
* **BID vs ASK** - BID बेचने की कीमत है, ASK खरीदने की। Spread = ASK - BID।
* **DIGITS** - symbol की कीमत में दशमलव स्थानों की संख्या (जैसे EURUSD के लिए 5 = 1.12345)।
* **SPREAD** - मौजूदा spread points में होता है, pips में नहीं (5 digits पर: 1 pip = 10 points)।
* **Market Watch** - कीमतें पाने के लिए symbols का Market Watch में होना ज़रूरी है।
* **Synchronization** - trading से पहले `symbol_is_synchronized()` जाँचें।
* **Session times** - आधी रात से बीते seconds में लौटते हैं (इन्हें hours:minutes में बदलें)।
* **Tick data** - real-time price snapshot के लिए `symbol_info_tick()` इस्तेमाल करें।

---

## 🟢 छोटे उदाहरण

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: complete symbol parameters (RECOMMENDED)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, दशमलव अंक: {info.digits}")
    print(f"contract size: {info.trade_contract_size}")
```

```python
# प्राप्त करें: current tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# प्राप्त करें: specific properties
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
# जाँचें: if symbol exists
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD exists ({'custom' if data.is_custom else 'standard'})")
```

```python
# प्राप्त करें: all Market Watch symbols
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch के symbols: {symbols}")
```

```python
# जोड़ें: symbol to Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] symbol को Market Watch में जोड़ दिया गया")
```

```python
# गणना करें: spread in pips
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
# प्राप्त करें: all symbols with parameters
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"कुल symbols: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# प्राप्त करें: margin rates
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"शुरुआती margin: {rates.initial_margin_rate}")
print(f"maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# जाँचें: trading hours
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

print(f"सोमवार का trading समय: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 यह भी देखें

* **खाते की जानकारी:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - balance, equity और leverage देखें
* **Positions और Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - खुली positions और orders manage करें
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trades दें और manage करें
