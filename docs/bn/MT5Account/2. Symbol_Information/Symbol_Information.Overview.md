# MT5Account — Symbol-এর তথ্য: সংক্ষিপ্ত পরিচিতি

> symbol-এর price, property, parameter ও trading condition দেখুন। নির্দিষ্ট property বা symbol-এর সম্পূর্ণ data সংগ্রহ করুন।

## 📁 এই বিভাগে যা রয়েছে

* **[symbols_total](./symbols_total.md)** — উপলব্ধ symbol-এর **সংখ্যা**।
* **[symbol_exist](./symbol_exist.md)** — platform-এ **symbol আছে কি না যাচাই**।
* **[symbol_name](./symbol_name.md)** — index অনুযায়ী **symbol-এর নাম**।
* **[symbol_select](./symbol_select.md)** — Market Watch-এ **symbol যোগ বা সরানো**।
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** — **symbol-এর data synchronize হয়েছে কি না যাচাই**।
* **[symbol_info_double](./symbol_info_double.md)** — **একটি double property** (BID, ASK, POINT ইত্যাদি)।
* **[symbol_info_integer](./symbol_info_integer.md)** — **একটি integer property** (DIGITS, SPREAD ইত্যাদি)।
* **[symbol_info_string](./symbol_info_string.md)** — **একটি string property** (DESCRIPTION, CURRENCY_BASE ইত্যাদি)।
* **[symbol_info_tick](./symbol_info_tick.md)** — **সর্বশেষ tick data** (BID, ASK, volume, সময়)।
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** — symbol ও order type অনুযায়ী **margin rate**।
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** — সপ্তাহের নির্দিষ্ট দিনের **quote session-এর সময়**।
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** — সপ্তাহের নির্দিষ্ট দিনের **trading session-এর সময়**।
* **[symbol_params_many](./symbol_params_many.md)** — **একবারে symbol-এর সব parameter** (একাধিক property-এর জন্য সুপারিশকৃত)।

---

## 📚 ধাপে ধাপে টিউটোরিয়াল

কোডের প্রতিটি লাইনের বিস্তারিত ব্যাখ্যা চান? এই গাইডগুলো দেখুন:

* **[symbols_total - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 সহজভাবে বললে

* **symbols_total** — কতগুলো symbol আছে (সবগুলো, অথবা শুধু Market Watch-এ থাকা symbol)।
* **symbol_exist** — কোনো নামে symbol আছে কি না যাচাই করা।
* **symbol_name** — index অনুযায়ী symbol-এর নাম জানা।
* **symbol_select** — Market Watch-এ symbol দেখানো বা সরানো।
* **symbol_is_synchronized** — symbol-এর data হালনাগাদ হয়েছে কি না দেখা।
* **symbol_info_double** — price বা Spread-এর মতো double value নেওয়া।
* **symbol_info_integer** — DIGITS বা Spread points-এর মতো integer value নেওয়া।
* **symbol_info_string** — description বা currency-র মতো string value নেওয়া।
* **symbol_info_tick** — বর্তমান price-এর snapshot নেওয়া।
* **symbol_info_margin_rate** — প্রয়োজনীয় margin rate জানা।
* **symbol_info_session_quote/trade** — quote ও trading session-এর সময় জানা।
* **symbol_params_many** — এক call-এ সব property নেওয়া (সবচেয়ে কার্যকর পদ্ধতি)।

> সাধারণ নিয়ম: **সব property** দরকার হলে `symbol_params_many()` ব্যবহার করুন; **একটি property** দরকার হলে `symbol_info_*`; আর **বর্তমান price** দরকার হলে `symbol_info_tick()` ব্যবহার করুন।

---

## দ্রুত method বেছে নিন

| কী দরকার | ব্যবহার করুন | Return value | প্রধান input |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| symbol-এর সংখ্যা | `symbols_total` | SymbolsTotalData (সংখ্যা) | selected_only (bool) |
| symbol আছে কি না যাচাই | `symbol_exist` | SymbolExistData (bool) | symbol-এর নাম |
| index অনুযায়ী symbol-এর নাম | `symbol_name` | SymbolNameData (string) | index, selected |
| Market Watch-এ যোগ বা সরানো | `symbol_select` | SymbolSelectData (bool) | symbol, select |
| data synchronize হয়েছে কি না যাচাই | `symbol_is_synchronized` | SymbolIsSynchronizedData | symbol-এর নাম |
| একটি double মান | `symbol_info_double` | SymbolInfoDoubleData | symbol, property enum |
| একটি integer মান | `symbol_info_integer` | SymbolInfoIntegerData | symbol, property enum |
| একটি string মান | `symbol_info_string` | SymbolInfoStringData | symbol, property enum |
| বর্তমান tick (BID/ASK/volume) | `symbol_info_tick` | MrpcMqlTick | symbol-এর নাম |
| Margin rate | `symbol_info_margin_rate` | SymbolInfoMarginRateData | symbol, order_type |
| quote session-এর সময় | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | symbol, day, session_index |
| trading session-এর সময় | `symbol_info_session_trade` | SymbolInfoSessionTradeData | symbol, day, session_index |
| symbol-এর সব parameter (সুপারিশকৃত) | `symbol_params_many` | SymbolParamsManyData | symbol_name (ঐচ্ছিক), pagination |

---

## ℹ️ সংশ্লিষ্ট তথ্য ও গুরুত্বপূর্ণ সতর্কতা

* **symbol_params_many** — অনেকগুলো property পেতে সুপারিশকৃত (একাধিক call-এর বদলে একটি call)।
* **BID ও ASK** — BID হলো বিক্রির price, ASK হলো কেনার price। Spread = ASK - BID।
* **DIGITS** — price-এ দশমিকের পর কয়টি ঘর থাকবে (যেমন EURUSD-এ 5 হলে 1.12345)।
* **SPREAD** — Spread points-এ প্রকাশিত হয়, pips-এ নয় (5 decimal digit হলে: 1 pip = 10 points)।
* **Market Watch** — price পেতে symbol-গুলো Market Watch-এ থাকতে হবে।
* **Synchronization** — trading-এর আগে `symbol_is_synchronized()` দিয়ে যাচাই করুন।
* **Session-এর সময়** — মধ্যরাত থেকে পেরোনো সেকেন্ড হিসেবে ফেরত আসে (ঘণ্টা:মিনিটে রূপান্তর করুন)।
* **Tick data** — real-time price snapshot পেতে `symbol_info_tick()` ব্যবহার করুন।

---

## 🟢 সংক্ষিপ্ত কোড উদাহরণ

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# symbol-এর সম্পূর্ণ parameter পান (সুপারিশকৃত)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, দশমিক ঘরের সংখ্যা: {info.digits}")
    print(f"contract size: {info.trade_contract_size}")
```

```python
# বর্তমান tick পান
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# নির্দিষ্ট property-গুলো পান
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
# symbol বিদ্যমান কি না পরীক্ষা করুন
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD বিদ্যমান ({'custom' if data.is_custom else 'standard'})")
```

```python
# Market Watch-এর সব symbol পান
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch-এর symbol-সমূহ: {symbols}")
```

```python
# Market Watch-এ symbol যোগ করুন
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Market Watch-এ symbol যোগ করা হয়েছে")
```

```python
# পিপসে Spread গণনা করুন
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} পিপস")
```

```python
# parameter-সহ সব symbol পান
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"মোট symbol: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# margin রেট পান
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"প্রাথমিক margin: {rates.initial_margin_rate}")
print(f"রক্ষণাবেক্ষণ margin: {rates.maintenance_margin_rate}")
```

```python
# trading-এর সময় পরীক্ষা করুন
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

print(f"সোমবারের trading: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 আরও দেখুন

* **অ্যাকাউন্ট সম্পর্কিত তথ্য:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - অ্যাকাউন্টের ব্যালেন্স, ইকুইটি এবং লিভারেজ পান
* **position ও order:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - খোলা position এবং order পরিচালনা করুন
* **trading operation:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ট্রেড করুন এবং পরিচালনা করুন
