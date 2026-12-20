# យកលក្ខណៈ Integer របស់ Symbol

> **សំណើ៖** យកតម្លៃលក្ខណៈប្រភេទ integer របស់ symbol។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_integer(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoInteger` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកតម្លៃលក្ខណៈប្រភេទ integer មួយរបស់ symbol (DIGITS, SPREAD, TRADE_MODE ។ល។)។
* **ហេតុអ្វីត្រូវការ។** យកលក្ខណៈ integer ជាក់លាក់ ដោយមិនទាញទិន្នន័យ symbol ទាំងអស់។
* **ពេលណាគួរប្រើ។** ប្រើ `symbol_params_many()` បើត្រូវការលក្ខណៈច្រើន។ ប្រើវិធីនេះ បើសួរលក្ខណៈតែមួយ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីសួរលក្ខណៈ integer ជាក់លាក់របស់ symbol៖

* យក digits របស់ symbol (ខ្ទង់ទសភាគ)
* ពិនិត្យ spread បច្ចុប្បន្នគិតជា point
* សួររបៀបជួញដូរ និងរបៀបប្រតិបត្តិ
* យកពេល (ពេលចាប់ផ្តើម, ពេលផុតកំណត់)
* ពិនិត្យប៉ារ៉ាម៉ែត្រ volume
* យកកម្រិត stop និង freeze
* សួរការកំណត់ swap rollover
* តាមដានរបៀប order និង filling

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_integer - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**សារស្នើ៖**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `property` | `SymbolInfoIntegerProperty` (enum) | លក្ខណៈដែលត្រូវយក (DIGITS, SPREAD ។ល។) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int` | តម្លៃ integer របស់លក្ខណៈ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolInfoIntegerData` ជាមួយវាល `value` ដែលផ្ទុកលក្ខណៈដែលសួរ។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python ប្រើផ្លូវ enum ពេញពីម៉ូឌុល market_info។

### `SymbolInfoIntegerProperty`

កំណត់ក្នុង `mt5-term-api-market-info.proto`។

### ស្ថានភាព Symbol និងការបង្ហាញ

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | ទង់ថា symbol មាន |
| `SYMBOL_SELECT` | 7 | symbol ត្រូវបានជ្រើសក្នុង Market Watch |
| `SYMBOL_VISIBLE` | 8 | symbol ឃើញក្នុង Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | ការពន្យាពេលជាវ |
| `SYMBOL_CUSTOM` | 3 | ទង់ symbol custom |
| `SYMBOL_BACKGROUND_COLOR` | 4 | ពណ៌ផ្ទៃខាងក្រោយ |
| `SYMBOL_CHART_MODE` | 5 | របៀប chart |

### ចំណាត់ថ្នាក់

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | វិស័យ |
| `SYMBOL_INDUSTRY` | 2 | ឧស្សាហកម្ម |

### ពេល និងភាពច្បាស់

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | ពេលតម្លៃចុងក្រោយ |
| `SYMBOL_TIME_MSC` | 16 | ពេលតម្លៃចុងក្រោយគិតជាមិល្លីវិនាទី |
| `SYMBOL_DIGITS` | 17 | ខ្ទង់ក្រោយចុចទសភាគ |
| `SYMBOL_START_TIME` | 23 | ពេលចាប់ផ្តើមរបស់ symbol |
| `SYMBOL_EXPIRATION_TIME` | 24 | ពេលផុតកំណត់របស់ symbol |

### Spread និង Volume

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | តម្លៃ spread គិតជា point |
| `SYMBOL_SPREAD_FLOAT` | 18 | ទង់ spread អណ្តែត |
| `SYMBOL_VOLUME` | 12 | volume នៃ deal ចុងក្រោយ |
| `SYMBOL_VOLUMEHIGH` | 13 | volume ខ្ពស់បំផុតក្នុងថ្ងៃ |
| `SYMBOL_VOLUMELOW` | 14 | volume ទាបបំផុតក្នុងថ្ងៃ |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | ចំនួនសំណើអតិបរមាដែលបង្ហាញក្នុង DOM |

### ទិន្នន័យ Session

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | ចំនួន deal ក្នុង session បច្ចុប្បន្ន |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | ចំនួន order ទិញ |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | ចំនួន order លក់ |

### លក្ខណៈជួញដូរ

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | របៀបគណនាតម្លៃកិច្ចសន្យា |
| `SYMBOL_TRADE_MODE` | 22 | របៀបជួញដូរដែលអនុញ្ញាតសម្រាប់ symbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | ចម្ងាយអប្បបរមារបស់ stop |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | ចម្ងាយដែលបង្កកប្រតិបត្តិការជួញដូរ |
| `SYMBOL_TRADE_EXEMODE` | 27 | របៀបប្រតិបត្តិ deal |

### របៀប Order និងផុតកំណត់

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | ទង់របៀបផុតកំណត់ដែលអនុញ្ញាត |
| `SYMBOL_FILLING_MODE` | 32 | ទង់របៀប filling ដែលអនុញ្ញាត |
| `SYMBOL_ORDER_MODE` | 33 | ទង់ប្រភេទ order ដែលអនុញ្ញាត |
| `SYMBOL_ORDER_GTC_MODE` | 34 | របៀបផុតកំណត់ GTC របស់ order រង់ចាំ |

### Swap និង Margin

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | គំរូគណនា swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | ថ្ងៃក្នុងសប្តាហ៍ដែលគិត swap 3 ថ្ងៃ |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | គណនា margin hedged ដោយប្រើជើងធំជាង |

### Option

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | ប្រភេទ option |
| `SYMBOL_OPTION_RIGHT` | 36 | សិទ្ធិ option (Call/Put) |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# Check spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **យកតម្លៃ៖** object `SymbolInfoIntegerData` ដែលត្រឡប់មានវាល `.value` ដែលផ្ទុកចំនួនគត់។
* **របៀបជួញដូរ៖** លក្ខណៈរបៀបត្រឡប់ទង់ចំនួនគត់។ មើលឯកសារ MT5 សម្រាប់អត្ថន័យទង់។
* **timestamp៖** លក្ខណៈ TIME និង TIME_MSC ត្រឡប់ Unix timestamp (វិនាទី ឬមិល្លីវិនាទី)។
* **ឯកតា spread៖** SYMBOL_SPREAD ត្រឡប់ spread គិតជា point មិនមែន pip។
* **ទង់ 0 ឬ 1៖** លក្ខណៈដូច SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE ត្រឡប់ 0 ឬ 1។

---

## 🔗 ឧទាហរណ៍

### 1) យក digits និង spread របស់ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get digits (decimal places)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # Output: Digits: 5

# Get spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) ពិនិត្យថា symbol ត្រូវបានជ្រើសក្នុង Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Symbol is in MarketWatch")
else:
    print("Symbol is NOT in MarketWatch")
```

### 3) យករបៀបជួញដូរ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Map to trade mode names
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Trade mode: {mode_name} (value: {result.value})")
```

### 4) យក timestamp តម្លៃចុងក្រោយ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Get timestamp in seconds
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Convert to datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Last quote time: {quote_time}")

# Or get milliseconds timestamp
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Last quote time (ms precision): {quote_time_msc}")
```

### 5) ពិនិត្យកម្រិត stop មុនដាក់ order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Minimum stops level: {stops_level} points")
print(f"SL/TP must be at least {stops_level} points away from current price")
```

### 6) យកកម្រិត freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"Orders cannot be modified when price is within {freeze_level} points")
else:
    print("No freeze level set")
```

### 7) ពិនិត្យប្រភេទ order ដែលអនុញ្ញាត

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE is a bitfield
order_flags = result.value

# Check specific order types (example flag values)
if order_flags & 1:
    print("Market orders allowed")
if order_flags & 2:
    print("Limit orders allowed")
if order_flags & 4:
    print("Stop orders allowed")
if order_flags & 8:
    print("Stop Limit orders allowed")
```

---

## 📚 មើលផងដែរ

* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double
* [symbol_info_string](./symbol_info_string.md) - យកលក្ខណៈ string
* [symbol_params_many](./symbol_params_many.md) - យកប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ
