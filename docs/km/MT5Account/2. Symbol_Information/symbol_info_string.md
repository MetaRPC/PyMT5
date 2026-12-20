# យកលក្ខណៈ String របស់ Symbol

> **សំណើ៖** យកតម្លៃលក្ខណៈប្រភេទ string របស់ symbol។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_string(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoString` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកតម្លៃលក្ខណៈប្រភេទ string មួយរបស់ symbol (DESCRIPTION, CURRENCY_BASE, PATH ។ល។)។
* **ហេតុអ្វីត្រូវការ។** យកលក្ខណៈអត្ថបទជាក់លាក់ ដូចជាកូដរូបិយប័ណ្ណ ការពិពណ៌នា និង metadata។
* **ពេលណាគួរប្រើ។** ប្រើ `symbol_params_many()` បើត្រូវការលក្ខណៈច្រើន។ ប្រើវិធីនេះ បើសួរលក្ខណៈតែមួយ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីសួរលក្ខណៈ string ជាក់លាក់របស់ symbol៖

* យកការពិពណ៌នា និងឈ្មោះបង្ហាញរបស់ symbol
* យកកូដរូបិយប័ណ្ណ (base, profit, margin)
* ពិនិត្យផ្លូវ symbol និងការចាត់ថ្នាក់
* យកព័ត៌មាន exchange និង ISIN
* សួររូបមន្ត symbol និង metadata
* ពិនិត្យព័ត៌មានធនាគារ និងប្រទេស

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_string - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**សារស្នើ៖**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `property` | `SymbolInfoStringProperty` (enum) | លក្ខណៈដែលត្រូវយក (DESCRIPTION, PATH ។ល។) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str` | តម្លៃ string របស់លក្ខណៈ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolInfoStringData` ជាមួយវាល `value` ដែលផ្ទុកលក្ខណៈដែលសួរ។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **កំណត់សម្គាល់៖** ក្នុងកូដ Python ប្រើផ្លូវ enum ពេញពីម៉ូឌុល market_info។

### `SymbolInfoStringProperty`

កំណត់ក្នុង `mt5-term-api-market-info.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | basis របស់ symbol |
| `SYMBOL_CATEGORY` | 1 | ប្រភេទ symbol |
| `SYMBOL_COUNTRY` | 2 | ប្រទេសរបស់ symbol |
| `SYMBOL_SECTOR_NAME` | 3 | ឈ្មោះវិស័យ |
| `SYMBOL_INDUSTRY_NAME` | 4 | ឈ្មោះឧស្សាហកម្ម |
| `SYMBOL_CURRENCY_BASE` | 5 | រូបិយប័ណ្ណ base |
| `SYMBOL_CURRENCY_PROFIT` | 6 | រូបិយប័ណ្ណ profit |
| `SYMBOL_CURRENCY_MARGIN` | 7 | រូបិយប័ណ្ណ margin |
| `SYMBOL_BANK` | 8 | ធនាគារ feeder |
| `SYMBOL_DESCRIPTION` | 9 | ការពិពណ៌នា symbol |
| `SYMBOL_EXCHANGE` | 10 | ឈ្មោះ exchange |
| `SYMBOL_FORMULA` | 11 | រូបមន្តសម្រាប់ symbol custom |
| `SYMBOL_ISIN` | 12 | កូដ ISIN |
| `SYMBOL_PAGE` | 13 | URL ទំព័រវេប |
| `SYMBOL_PATH` | 14 | ផ្លូវ symbol ក្នុងមែកធាង symbol |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Description: {desc.value}")

# Get currency pair
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pair: {base.value}/{profit.value}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **យកតម្លៃ៖** object `SymbolInfoStringData` ដែលត្រឡប់មានវាល `.value` ដែលផ្ទុក string។
* **លក្ខណៈរូបិយប័ណ្ណ៖** CURRENCY_BASE, CURRENCY_PROFIT និង CURRENCY_MARGIN ចាំបាច់សម្រាប់គណនា margin និងចំណេញ។
* **ទម្រង់ផ្លូវ៖** SYMBOL_PATH ប្រើសញ្ញា backslash (ឧ. "Forex\\Majors\\EURUSD")។
* **តម្លៃទទេ៖** លក្ខណៈខ្លះអាចត្រឡប់ string ទទេ បើ broker មិនកំណត់។
* **កូដ ISIN៖** មានតែសម្រាប់មូលបត្រដូចជាភាគហ៊ុន និងសញ្ញាប័ណ្ណ។

---

## 🔗 ឧទាហរណ៍

### 1) យកការពិពណ៌នា symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Description: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) យករូបិយប័ណ្ណបី (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get all three currency codes
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD Currencies:")
print(f"  Base: {base.value}")      # XAU (Gold)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) យកផ្លូវ symbol ហើយបំបែកឋានានុក្រម

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Parse path hierarchy
path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) យកកូដ ISIN សម្រាប់ភាគហ៊ុន

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN not available")
```

### 5) យកឈ្មោះ exchange

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) បង្ហាញ metadata របស់ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Display comprehensive string metadata for a symbol"""

    # Get description
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Get path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Get currencies
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol Metadata: {symbol}")
    print(f"  Description: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Base Currency: {base_curr.value}")
    print(f"  Profit Currency: {profit_curr.value}")

# Usage
await display_symbol_metadata(account, "EURUSD")
```

### 7) យក symbol ជាមួយ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Description: {result.value}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 មើលផងដែរ

* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double
* [symbol_info_integer](./symbol_info_integer.md) - យកលក្ខណៈ integer
* [symbol_params_many](./symbol_params_many.md) - យកប៉ារ៉ាម៉ែត្រ symbol ទាំងអស់ក្នុងពេលតែមួយ
