# MT5Account - symbol தகவல் - அறிமுகம்

> வர்த்தகக் குறியீடுகளின் விலைகள், பண்புகள், அளவுருக்கள், வர்த்தக நிபந்தனைகள் ஆகியவற்றை இந்த API மூலம் பெறலாம். தேவைக்கேற்ப ஒரு பண்பை மட்டும் கேட்கலாம் அல்லது அனைத்துத் தரவையும் ஒரே அழைப்பில் பெறலாம்.

## 📁 இந்தப் பிரிவில் உள்ளவை

* **[symbols_total](./symbols_total.md)** - கிடைக்கும் symbol-களின் **எண்ணிக்கை**.
* **[symbol_exist](./symbol_exist.md)** - platform-இல் symbol **உள்ளதா எனச் சரிபார்க்க**.
* **[symbol_name](./symbol_name.md)** - index அடிப்படையில் symbol பெயரைப் **பெற**.
* **[symbol_select](./symbol_select.md)** - Market Watch-இல் symbol-ஐ **சேர்க்க/நீக்க**.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - symbol data **ஒத்திசைந்துள்ளதா எனச் சரிபார்க்க**.
* **[symbol_info_double](./symbol_info_double.md)** - **ஒரு `double` மதிப்பு** (எ.கா., `BID`, `ASK`, `POINT`).
* **[symbol_info_integer](./symbol_info_integer.md)** - **ஒரு முழு எண் மதிப்பு** (எ.கா., `DIGITS`, `SPREAD`).
* **[symbol_info_string](./symbol_info_string.md)** - **ஒரு உரை மதிப்பு** (எ.கா., `DESCRIPTION`, `CURRENCY_BASE`).
* **[symbol_info_tick](./symbol_info_tick.md)** - **சமீபத்திய tick தரவு** (`BID`, `ASK`, வர்த்தக அளவு, நேரம்).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - symbol மற்றும் order வகைக்கான **margin rate-கள்**.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - வாரத்தின் ஒவ்வொரு நாளுக்குமான **quote session நேரங்கள்**.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - வாரத்தின் ஒவ்வொரு நாளுக்குமான **trade session நேரங்கள்**.
* **[symbol_params_many](./symbol_params_many.md)** - பல பண்புகள் தேவைப்பட்டால் **வர்த்தகக் குறியீட்டின் அளவுருக்கள் அனைத்தையும் ஒரே அழைப்பில்** பெறலாம்.

---

## 📚 படிப்படியான வழிகாட்டிகள்

ஒவ்வொரு code வரியும் விளக்கப்பட்டுள்ள வழிகாட்டிகள் கீழே உள்ளன.

* **[symbols_total - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 எளிமையான விளக்கம்

* **symbols_total** - கிடைக்கும் symbol-களின் எண்ணிக்கை (அனைத்தும் அல்லது Market Watch மட்டும்).
* **symbol_exist** - symbol பெயர் செல்லுபடியாகிறதா எனச் சரிபார்க்க.
* **symbol_name** - position எண்ணின் அடிப்படையில் symbol பெயரைப் பெற.
* **symbol_select** - Market Watch-இல் symbol-ஐக் காட்ட அல்லது மறைக்க.
* **symbol_is_synchronized** - symbol data புதுப்பித்த நிலையில் உள்ளதா என உறுதிப்படுத்த.
* **symbol_info_double** - ஒரு எண் மதிப்பைப் பெற (விலை, spread போன்றவை).
* **symbol_info_integer** - ஒரு integer மதிப்பைப் பெற (இலக்கங்கள், spread point-கள் போன்றவை).
* **symbol_info_string** - ஒரு text மதிப்பைப் பெற (விளக்கம், நாணயம் போன்றவை).
* **symbol_info_tick** - தற்போதைய விலை snapshot-ஐப் பெற.
* **symbol_info_margin_rate** - margin தேவைகளைப் பெற.
* **symbol_info_session_quote/trade** - சந்தை நேரங்களைப் பெற.
* **symbol_params_many** - அனைத்து property-களையும் ஒரே call-இல் பெறுதல் (மிகவும் திறமையான முறை).

> பொதுவான வழிகாட்டி: **அனைத்து property-களும்** தேவைப்பட்டால் - `symbol_params_many()` (RECOMMENDED); **ஒரு property** தேவைப்பட்டால் - `symbol_info_*`; **தற்போதைய விலை** தேவைப்பட்டால் - `symbol_info_tick()`.

---

## விரைவான தேர்வு

| தேவை                                          | பயன்படுத்தவும்                           | திரும்ப வரும் மதிப்பு                    | முக்கிய உள்ளீடுகள்                          |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| symbol-களின் எண்ணிக்கை                                     | `symbols_total`               | symbolsTotalData (count)   | selected_only (bool)                |
| symbol உள்ளதா எனச் சரிபார்க்கவும்                                  | `symbol_exist`                | symbolExistData (bool)     | வர்த்தகக் குறியீட்டின் பெயர்                         |
| symbol பெயர் by position                              | `symbol_name`                 | symbolNameData (string)    | index, selected                     |
| Market Watch-இல் சேர்க்க/நீக்க                         | `symbol_select`               | symbolSelectData (bool)    | symbol, select                      |
| data ஒத்திசைந்துள்ளதா எனச் சரிபார்க்கவும்                              | `symbol_is_synchronized`      | symbolIsSynchronizedData   | வர்த்தகக் குறியீட்டின் பெயர்                         |
| ஒரு double மதிப்பு                                  | `symbol_info_double`          | symbolInfoDoubleData       | symbol, property enum               |
| ஒரு integer மதிப்பு                                 | `symbol_info_integer`         | symbolInfoIntegerData      | symbol, property enum               |
| ஒரு string மதிப்பு                                  | `symbol_info_string`          | symbolInfoStringData       | symbol, property enum               |
| தற்போதைய tick (BID/ASK/volume)                        | `symbol_info_tick`            | MrpcMqlTick                | வர்த்தகக் குறியீட்டின் பெயர்                         |
| margin விகிதங்கள்                                         | `symbol_info_margin_rate`     | symbolInfoMarginRateData   | symbol, order_type                  |
| quote session நேரங்கள்                                  | `symbol_info_session_quote`   | symbolInfoSessionQuoteData | symbol, day, session_index          |
| trading session நேரங்கள்                                  | `symbol_info_session_trade`   | symbolInfoSessionTradeData | symbol, day, session_index          |
| அனைத்து symbol parameters (பரிந்துரைக்கப்படுகிறது)                  | `symbol_params_many`          | symbolParamsManyData       | symbol_name (விருப்பம்), pagination  |

---

## ℹ️ தொடர்புடைய குறிப்புகள் மற்றும் கவனிக்க வேண்டியவை

* **symbol_params_many** - பல property-களைப் பெற பரிந்துரைக்கப்படுகிறது (பல call-களுக்குப் பதிலாக ஒரே call).
* **BID vs ASK** - BID என்பது விற்கும் விலை; ASK என்பது வாங்கும் விலை. Spread = ASK - BID.
* **DIGITS** - symbol-க்கான தசம இலக்கங்களின் எண்ணிக்கை (e.g., 5 for EURUSD = 1.12345).
* **SPREAD** - தற்போதைய Spread (point-களில்; pips-இல் அல்ல) (for 5-digit: 1 pip = 10 points).
* **Market Watch** - விலைகளைப் பெற symbols Market Watch-இல் இருக்க வேண்டும்.
* **Synchronization** - trading தொடங்கும் முன் `symbol_is_synchronized()` மூலம் ஒத்திசைவைச் சரிபார்க்கவும்.
* **Session times** - நள்ளிரவிலிருந்து விநாடிகளாகத் திரும்பும் (மணி:நிமிடமாக மாற்றவும்).
* **Tick data** - நிகழ்நேர விலை snapshot-க்காக `symbol_info_tick()`-ஐப் பயன்படுத்தவும்.

---

## 🟢 குறைந்தபட்ச code துணுக்குகள்

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbol-இன் அனைத்து parameter-களையும் பெறுதல் (பரிந்துரைக்கப்படுகிறது)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"விற்பனை விலை (BID): {info.bid}, ASK: {info.ask}")
    print(f"விலை இடைவெளி: {info.spread}, தசம இலக்கங்கள்: {info.digits}")
    print(f"contract அளவு: {info.trade_contract_size}")
```

```python
# தற்போதைய tick-ஐப் பெறுதல்
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"விற்பனை விலை (BID): {tick.bid}, ASK: {tick.ask}")
print(f"விலை இடைவெளி: {tick.ask - tick.bid}")
```

```python
# குறிப்பிட்ட property-களைப் பெறுதல்
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"விற்பனை விலை (BID): {bid_data.value:.{digits_data.value}f}")
```

```python
# symbol உள்ளதா எனச் சரிபார்த்தல்
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD உள்ளது ({'custom' if data.is_custom else 'standard'})")
```

```python
# Market Watch-இல் உள்ள எல்லா symbol-களையும் பெறுதல்
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch symbol-கள்: {symbols}")
```

```python
# Market Watch-இல் symbol-ஐச் சேர்த்தல்
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] symbol Market Watch-இல் சேர்க்கப்பட்டது")
```

```python
# Spread-ஐ pips-ஆகக் கணக்கிடுதல்
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"விலை இடைவெளி: {spread_pips:.1f} pips")
```

```python
# symbols அனைத்தையும் பெறுதல் with parameters
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"மொத்த symbols: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# margin விகிதங்களைப் பெறுதல்
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"ஆரம்ப margin: {rates.initial_margin_rate}")
print(f"position-ஐத் தொடர்ந்து வைத்திருக்க வேண்டிய margin: {rates.maintenance_margin_rate}")
```

```python
# trading நேரங்களைச் சரிபார்த்தல்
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

print(f"திங்கட்கிழமை trading: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 மேலும் பார்க்க

* **அக்கவுண்ட் தகவல்:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - account balance, equity, leverage ஆகியவற்றைப் பெறுதல்
* **Positions மற்றும் orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - திறந்த position மற்றும் order-களை நிர்வகித்தல்
* **வர்த்தகச் செயல்பாடுகள்:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - trade-களை இடவும் நிர்வகிக்கவும்
