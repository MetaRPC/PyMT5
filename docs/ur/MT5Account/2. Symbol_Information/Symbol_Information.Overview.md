# MT5Account — سمبل کی معلومات — جائزہ

> سمبل کی قیمتیں، پراپرٹیز، پیرامیٹرز اور ٹریڈنگ شرائط۔ واحد پراپرٹی یا مکمل سمبل ڈیٹا۔

## 📁 یہاں کیا ہے

* **[symbols_total](./symbols_total.md)** — دستیاب سمبلز کی **گنتی**
* **[symbol_exist](./symbol_exist.md)** — پلیٹ فارم پر سمبل **موجود ہے یا نہیں**
* **[symbol_name](./symbol_name.md)** — انڈیکس سے **سمبل کا نام**
* **[symbol_select](./symbol_select.md)** — Market Watch میں سمبل **شامل/ہٹائیں**
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** — سمبل ڈیٹا **sync ہے یا نہیں**
* **[symbol_info_double](./symbol_info_double.md)** — **ایک double** (BID، ASK، POINT، وغیرہ)
* **[symbol_info_integer](./symbol_info_integer.md)** — **ایک integer** (DIGITS، SPREAD، وغیرہ)
* **[symbol_info_string](./symbol_info_string.md)** — **ایک string** (DESCRIPTION، CURRENCY_BASE، وغیرہ)
* **[symbol_info_tick](./symbol_info_tick.md)** — **موجودہ tick** (BID، ASK، volume، time)
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** — سمبل اور آرڈر ٹائپ کے **margin rates**
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** — ہفتے کے دن **quote session**
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** — ہفتے کے دن **trade session**
* **[symbol_params_many](./symbol_params_many.md)** — **تمام پیرامیٹرز ایک ساتھ** (متعدد پراپرٹیز کے لیے تجویز کردہ)

---

## 📚 قدم بہ قدم ٹیوٹوریل

* **[symbols_total — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 سادہ الفاظ میں

* **symbols_total** — کتنے سمبل (تمام یا صرف Market Watch)
* **symbol_exist** — نام درست ہے؟
* **symbol_name** — پوزیشن نمبر سے نام
* **symbol_select** — Market Watch میں دکھائیں/چھپائیں
* **symbol_is_synchronized** — ڈیٹا تازہ ہے؟
* **symbol_info_*** — ایک قیمت/پراپرٹی
* **symbol_info_tick** — موجودہ قیمت snapshot
* **symbol_info_margin_rate** — margin ضروریات
* **symbol_info_session_*** — ٹریڈنگ اوقات
* **symbol_params_many** — سب کچھ ایک کال میں (سب سے موثر)

> عام اصول: **سب پراپرٹیز** — `symbol_params_many()`؛ **ایک** — `symbol_info_*`؛ **live قیمت** — `symbol_info_tick()`۔

---

## فوری انتخاب

| اگر چاہیے | استعمال | واپسی | اہم ان پُٹ |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| سمبلز کی گنتی | `symbols_total` | SymbolsTotalData | selected_only (bool) |
| سمبل موجود | `symbol_exist` | SymbolExistData | symbol name |
| انڈیکس سے نام | `symbol_name` | SymbolNameData | index, selected |
| Market Watch | `symbol_select` | SymbolSelectData | symbol, select |
| sync چیک | `symbol_is_synchronized` | SymbolIsSynchronizedData | symbol name |
| ایک double | `symbol_info_double` | SymbolInfoDoubleData | symbol, property enum |
| ایک integer | `symbol_info_integer` | SymbolInfoIntegerData | symbol, property enum |
| ایک string | `symbol_info_string` | SymbolInfoStringData | symbol, property enum |
| موجودہ tick | `symbol_info_tick` | MrpcMqlTick | symbol name |
| margin rates | `symbol_info_margin_rate` | SymbolInfoMarginRateData | symbol, order_type |
| quote session | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | symbol, day, session_index |
| trade session | `symbol_info_session_trade` | SymbolInfoSessionTradeData | symbol, day, session_index |
| تمام پیرامیٹرز (تجویز) | `symbol_params_many` | SymbolParamsManyData | symbol_name, pagination |

---

## ℹ️ کراس حوالے اور احتیاط

* **symbol_params_many** — متعدد پراپرٹیز کے لیے ایک کال (تجویز کردہ)
* **BID vs ASK** — BID فروخت، ASK خرید؛ spread = ASK − BID
* **DIGITS** — decimal places (مثلاً EURUSD پر 5 → 1.12345)
* **SPREAD** — points میں، pips نہیں (5-digit: 1 pip = 10 points)
* **Market Watch** — قیمتوں کے لیے سمبل MW میں ہونا چاہیے
* **Synchronization** — ٹریڈ سے پہلے `symbol_is_synchronized()`
* **Session times** — آدھی رات سے سیکنڈ — گھنٹہ:منٹ میں بدلیں
* **Tick** — snapshot کے لیے `symbol_info_tick()`

---

## 🟢 مختصر/snippets

(انگریزی مثالوں میں API نام اور کوڈ ویسے ہی — تفصیل اوپر جائزہ میں)

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
```

```python
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
```

```python
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD exists")
```

---

## 📚 مزید دیکھیں

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md)
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md)
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md)