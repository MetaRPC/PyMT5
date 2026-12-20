# យកឈ្មោះ Symbol តាម Index

> **សំណើ៖** យកឈ្មោះ symbol តាមលេខ index។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_name(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolName` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកឈ្មោះ symbol តាមលេខ index ក្នុងបញ្ជី symbol។
* **ហេតុអ្វីត្រូវការ។** រាប់ symbol តាមលំដាប់ ហើយដើរតាម symbol ដែលមានតាមកូដ។
* **ពេលណាគួរប្រើ។** ប្រើជាមួយ `symbols_total()` ដើម្បីដើរតាម symbol ទាំងអស់ ឬ symbol ក្នុង Market Watch។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីរាប់ symbol៖

* ដើរតាម symbol ដែលមានទាំងអស់
* យក symbol ក្នុង Market Watch តាមទីតាំង
* សរសេរបញ្ជី symbol តាមកូដ
* ធ្វើ UI ជ្រើស symbol
* ស្វែងរកឧបករណ៍ជួញដូរដែលមាន
* ផ្គូផ្គងលេខ index ទៅឈ្មោះ symbol

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_name - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**សារស្នើ៖**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index` | `int` (ចាំបាច់) | index របស់ symbol (ចាប់ពីសូន្យ ចាប់ផ្តើមនៅ 0) |
| `selected` | `bool` (ចាំបាច់) | `True` = តែ Market Watch, `False` = symbol ដែលមានទាំងអស់ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str` | ឈ្មោះ symbol នៅ index ដែលបញ្ជាក់ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolNameData` ជាមួយវាល `name` ដែលផ្ទុកឈ្មោះ symbol។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **យកតម្លៃ៖** object ដែលត្រឡប់មានវាល `.name` ដែលផ្ទុក string ឈ្មោះ symbol។
* **ជួរ index៖** index ត្រឹមត្រូវគឺ 0 ដល់ `symbols_total() - 1`។ index ក្រៅជួរនឹងបង្កើតកំហុស។
* **selected និងទាំងអស់៖** ប្រើ `selected=True` សម្រាប់ symbol ក្នុង Market Watch, `selected=False` សម្រាប់ symbol ទាំងអស់របស់ broker។
* **អាស្រ័យលើលំដាប់៖** លំដាប់ symbol អាចប្តូរ បើ Market Watch ត្រូវបានកែ។
* **index ចាប់ពីសូន្យ៖** symbol ទីមួយនៅ index 0 មិនមែន 1។
* **ប្រើជាមួយ symbols_total៖** ហៅ `symbols_total()` សិន ដើម្បីដឹងជួរ index ត្រឹមត្រូវ។

---

## 🔗 ឧទាហរណ៍

### 1) យក symbol ទាំងអស់ក្នុង Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Get list of all symbols in Market Watch"""

    # Get total count of Market Watch symbols
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Found {total} symbols in Market Watch")

    # Iterate and collect all symbol names
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Usage
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch symbols: {mw_symbols}")
```

### 2) យក symbol ទាំងអស់ពី broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Get list of ALL symbols available from broker"""

    # Get total count of all symbols
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Found {total} total symbols from broker")

    # Iterate and collect all symbol names
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Usage
all_symbols = await get_all_broker_symbols(account)
print(f"Total symbols available: {len(all_symbols)}")
```

### 3) បោះពុម្ព 10 symbol ដំបូងក្នុង Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Display first N symbols from Market Watch"""

    print(f"First {count} Market Watch symbols:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i}: {e}")
            break

# Usage
await print_first_symbols(account, count=10)
```

### 4) រក symbol តាមលំនាំអក្សរ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Find symbols matching a text pattern"""

    # Get total count
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Search for matching symbols
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Usage
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Found {len(usd_symbols)} symbols containing 'USD': {usd_symbols}")
```

### 5) ប្រៀបបញ្ជី Market Watch ជាមួយ symbol ដែលមានទាំងអស់

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Compare Market Watch symbols with all available symbols"""

    # Get Market Watch symbols
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Get all broker symbols
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Symbol Statistics:")
    print(f"  Market Watch: {mw_total} symbols")
    print(f"  Available from broker: {all_total} symbols")
    print(f"  Not in Market Watch: {all_total - mw_total} symbols")

# Usage
await compare_symbol_lists(account)
```

### 6) យក symbol ជាមួយការចាប់កំហុស

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Get symbols with robust error handling"""

    symbols = []

    try:
        # Get total count
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Iterate with error handling
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error getting symbol at index {i}: {e}")
                # Continue with next symbol
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbols")

    except Exception as e:
        print(f"Error getting symbol count: {e}")

    return symbols

# Usage
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) យកឈ្មោះ symbol ជាមួយ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Set deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"First symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 8) សរសេរវចនានុក្រម symbol ជាមួយ metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Build dictionary mapping indices to symbol info"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Get additional info
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Usage
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 មើលផងដែរ

* [symbols_total](./symbols_total.md) - យកចំនួន symbol សរុប (ប្រើមុនហៅ symbol_name)
* [symbol_exist](./symbol_exist.md) - ពិនិត្យថា symbol ជាក់លាក់មាន
* [symbol_select](./symbol_select.md) - បន្ថែម/ដក symbol ពី Market Watch
