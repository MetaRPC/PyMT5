# MT5Account - ព័ត៌មាន Symbol - ទិដ្ឋភាពទូទៅ

> តម្លៃ symbol លក្ខណៈ ប៉ារ៉ាម៉ែត្រ និងលក្ខខណ្ឌជួញដូរ។ សួរលក្ខណៈមួយៗ ឬយកទិន្នន័យ symbol ពេញ។

## 📁 អ្វីនៅទីនេះ

* **[symbols_total](./symbols_total.md)** - **រាប់** symbol ដែលមាន។
* **[symbol_exist](./symbol_exist.md)** - **ពិនិត្យថា symbol មាន** លើវេទិកា។
* **[symbol_name](./symbol_name.md)** - **យកឈ្មោះ symbol** តាមលេខ index។
* **[symbol_select](./symbol_select.md)** - **បន្ថែម/ដក symbol** ពី Market Watch។
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **ពិនិត្យថាទិន្នន័យ symbol** សមកាលកម្មហើយ។
* **[symbol_info_double](./symbol_info_double.md)** - **លក្ខណៈ double មួយ** (BID, ASK, POINT ។ល។)។
* **[symbol_info_integer](./symbol_info_integer.md)** - **លក្ខណៈ integer មួយ** (DIGITS, SPREAD ។ល។)។
* **[symbol_info_string](./symbol_info_string.md)** - **លក្ខណៈ string មួយ** (DESCRIPTION, CURRENCY_BASE ។ល។)។
* **[symbol_info_tick](./symbol_info_tick.md)** - **ទិន្នន័យ tick បច្ចុប្បន្ន** (BID, ASK, volume, ពេល)។
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **អត្រា margin** សម្រាប់ symbol និងប្រភេទ order។
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **ម៉ោង session តម្លៃ** តាមថ្ងៃក្នុងសប្តាហ៍។
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **ម៉ោង session ជួញដូរ** តាមថ្ងៃក្នុងសប្តាហ៍។
* **[symbol_params_many](./symbol_params_many.md)** - **ប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ** (ណែនាំ បើត្រូវការលក្ខណៈច្រើន)។

---

## 📚 មេរៀនម្តងមួយជំហាន

ចង់បានការពន្យល់លម្អិត ពន្លាលកូដម្តងមួយបន្ទាត់? មើលមគ្គុទេសក៍ទាំងនេះ៖

* **[symbols_total - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 ពន្យល់ឱ្យងាយ

* **symbols_total** - មាន symbol ប៉ុន្មាន (ទាំងអស់ ឬតែ Market Watch)។
* **symbol_exist** - ពិនិត្យថាឈ្មោះ symbol ត្រឹមត្រូវ។
* **symbol_name** - យកឈ្មោះ symbol តាមលេខទីតាំង។
* **symbol_select** - បង្ហាញ/លាក់ symbol ក្នុង Market Watch។
* **symbol_is_synchronized** - ផ្ទៀងថាទិន្នន័យ symbol ទាន់សម័យ។
* **symbol_info_double** - យកតម្លៃលេខមួយ (តម្លៃ, spread ។ល។)។
* **symbol_info_integer** - យកតម្លៃចំនួនគត់មួយ (digits, spread គិតជា point ។ល។)។
* **symbol_info_string** - យកអត្ថបទមួយ (ការពិពណ៌នា, រូបិយប័ណ្ណ ។ល។)។
* **symbol_info_tick** - យកតម្លៃពេលនេះ។
* **symbol_info_margin_rate** - យកតម្រូវការ margin។
* **symbol_info_session_quote/trade** - យកម៉ោងជួញដូរ។
* **symbol_params_many** - យកលក្ខណៈទាំងអស់ក្នុងការហៅតែម្តង (សន្សំជាងគេ)។

> គោលការណ៍៖ ត្រូវការ **លក្ខណៈទាំងអស់** - `symbol_params_many()` (ណែនាំ); ត្រូវការ **លក្ខណៈមួយ** - `symbol_info_*`; ត្រូវការ **តម្លៃបច្ចុប្បន្ន** - `symbol_info_tick()`។

---

## ជ្រើសរហ័ស

| បើអ្នកត្រូវការ | ប្រើ | ត្រឡប់ | បញ្ចូលសំខាន់ |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| ចំនួន symbol | `symbols_total` | SymbolsTotalData (ចំនួន) | selected_only (`bool`) |
| ពិនិត្យថា symbol មាន | `symbol_exist` | SymbolExistData (`bool`) | ឈ្មោះ symbol |
| ឈ្មោះ symbol តាមទីតាំង | `symbol_name` | SymbolNameData (string) | index, selected |
| បន្ថែម/ដកពី Market Watch | `symbol_select` | SymbolSelectData (`bool`) | symbol, select |
| ពិនិត្យទិន្នន័យសមកាលកម្ម | `symbol_is_synchronized` | SymbolIsSynchronizedData | ឈ្មោះ symbol |
| តម្លៃ double មួយ | `symbol_info_double` | SymbolInfoDoubleData | symbol, enum លក្ខណៈ |
| តម្លៃ integer មួយ | `symbol_info_integer` | SymbolInfoIntegerData | symbol, enum លក្ខណៈ |
| តម្លៃ string មួយ | `symbol_info_string` | SymbolInfoStringData | symbol, enum លក្ខណៈ |
| tick បច្ចុប្បន្ន (BID/ASK/volume) | `symbol_info_tick` | MrpcMqlTick | ឈ្មោះ symbol |
| អត្រា margin | `symbol_info_margin_rate` | SymbolInfoMarginRateData | symbol, order_type |
| ម៉ោង session តម្លៃ | `symbol_info_session_quote` | SymbolInfoSessionQuoteData | symbol, day, session_index |
| ម៉ោង session ជួញដូរ | `symbol_info_session_trade` | SymbolInfoSessionTradeData | symbol, day, session_index |
| ប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ (ណែនាំ) | `symbol_params_many` | SymbolParamsManyData | symbol_name (ស្រេចចិត្ត), ទាញតាមទំព័រ |

---

## ℹ️ តំណពាក់ព័ន្ធ និងចំណុចប្រុង

* **symbol_params_many** - ណែនាំ បើយកលក្ខណៈច្រើន (ការហៅតែម្តង ជំនួសការហៅច្រើន)។
* **BID និង ASK** - BID ជាតម្លៃលក់ ASK ជាតម្លៃទិញ។ spread = ASK - BID។
* **DIGITS** - ចំនួនខ្ទង់ទសភាគរបស់ symbol (ឧ. 5 សម្រាប់ EURUSD = 1.12345)។
* **SPREAD** - spread បច្ចុប្បន្នគិតជា point មិនមែន pip (5 ខ្ទង់៖ 1 pip = 10 point)។
* **Market Watch** - symbol ត្រូវនៅក្នុង Market Watch ទើបបានតម្លៃ។
* **សមកាលកម្ម** - ពិនិត្យ `symbol_is_synchronized()` មុនជួញដូរ។
* **ម៉ោង session** - ត្រឡប់ជាវិនាទីពីអធ្រាត្រ (បម្លែងទៅ ម៉ោង:នាទី)។
* **ទិន្នន័យ tick** - ប្រើ `symbol_info_tick()` សម្រាប់តម្លៃពេលនេះ ជាទិន្នន័យភ្លាមៗ។

---

## 🟢 កូដខ្លី

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get complete symbol parameters (RECOMMENDED)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Get current tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Get specific properties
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
# Check if symbol exists
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD exists ({'custom' if data.is_custom else 'standard'})")
```

```python
# Get all Market Watch symbols
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch symbols: {symbols}")
```

```python
# Add symbol to Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol added to Market Watch")
```

```python
# Calculate spread in pips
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
# Get all symbols with parameters
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Total symbols: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Get margin rates
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial margin: {rates.initial_margin_rate}")
print(f"Maintenance margin: {rates.maintenance_margin_rate}")
```

```python
# Check trading hours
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

print(f"Monday trading: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 មើលផងដែរ

* **ព័ត៌មានគណនី៖** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - យក balance, equity, leverage គណនី
* **ទីតាំង និង order៖** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - គ្រប់គ្រងទីតាំងបើក និង order
* **ប្រតិបត្តិការជួញដូរ៖** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ដាក់ និងគ្រប់គ្រងការជួញដូរ
