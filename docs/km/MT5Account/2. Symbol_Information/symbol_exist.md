# ពិនិត្យថា Symbol មាន

> **សំណើ៖** ពិនិត្យថា symbol ដែលមានឈ្មោះនេះមានលើវេទិកាជួញដូរ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_exist(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolExist` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** ពិនិត្យថា symbol មាន ហើយថាវាជាស្តង់ដារ ឬ custom។
* **ហេតុអ្វីត្រូវការ។** ផ្ទៀងឈ្មោះ symbol មុនជួញដូរ ឬមុនសួរទិន្នន័យ។
* **ពេលណាគួរប្រើ។** ប្រើមុនជួញដូរ ឬមុនជាវទិន្នន័យ symbol។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីផ្ទៀង symbol៖

* ពិនិត្យថា symbol មានលើវេទិកា
* បែងចែក symbol ស្តង់ដារ និង custom
* ផ្ទៀងអ្វីដែលអ្នកបញ្ចូល
* កុំឱ្យមានកំហុសពេលសួរ symbol ដែលមិនមាន
* ផ្ទៀងមុនជួញដូរ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_exist - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**សារស្នើ៖**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol ដែលត្រូវពិនិត្យ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល - `SymbolExistData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists` | `bool` | `bool` | `True` បើ symbol មាន |
| `is_custom` | `bool` | `bool` | `True` បើ symbol ជា custom (មិនមែនស្តង់ដារ) |

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **ប្រកាន់អក្សរធំតូច៖** ឈ្មោះ symbol ប្រកាន់អក្សរធំតូច។

---

## 🔗 ឧទាហរណ៍

### 1) ពិនិត្យថា symbol មាន

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD exists ({symbol_type})")
    else:
        print("[ERROR] EURUSD does not exist")
```

### 2) ផ្ទៀង symbol មុនជួញដូរ

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Validate symbol exists before trading"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Symbol {symbol} does not exist")
        return False

    print(f"[OK] Symbol {symbol} validated")
    return True

# Usage:
if await validate_symbol(account, "EURUSD"):
    # Place trade
    pass
```

### 3) ពិនិត្យ symbol ច្រើន

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Check which symbols exist"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Print results
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# Usage:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) ច្រោះ symbol ដែលត្រឹមត្រូវ

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filter out non-existent symbols"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} of {len(symbols)} symbols are valid")
    return valid_symbols

# Usage:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) សម្គាល់ symbol custom

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Get symbol type (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Usage:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD type: {symbol_type}")
```

---

## លំនាំធម្មតា

### ពិនិត្យថាមានរហ័ស

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Quick check if symbol exists"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 មើលផងដែរ

* [symbols_total](./symbols_total.md) - យកចំនួន symbol សរុប
* [symbol_name](./symbol_name.md) - យកឈ្មោះ symbol តាម index
* [symbol_select](./symbol_select.md) - បន្ថែម/ដក symbol ពី Market Watch
