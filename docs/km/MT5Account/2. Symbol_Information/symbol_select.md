# បន្ថែម ឬដក Symbol ពី Market Watch

> **សំណើ៖** បន្ថែម ឬដក symbol ពីបង្អួច Market Watch ដើម្បីឱ្យវាប្រើបានសម្រាប់ជួញដូរ និងជាវទិន្នន័យ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_select(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolSelect` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** បន្ថែម ឬដក symbol ពីបង្អួច Market Watch (ធ្វើឱ្យ symbol ប្រើបាន ឬមិនប្រើបាន សម្រាប់ជួញដូរ និងជាវទិន្នន័យ)។
* **ហេតុអ្វីត្រូវការ។** ត្រូវការមុនជួញដូរ ឬជាវទិន្នន័យ symbol។ MT5 អនុញ្ញាតប្រតិបត្តិការតែលើ symbol ក្នុង Market Watch។
* **ពេលណាគួរប្រើ។** មុនប្រតិបត្តិការជួញដូរ ឬជាវទិន្នន័យសម្រាប់ symbol មួយ។ ពេលសម្អាត symbol ដែលមិនប្រើ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីគ្រប់គ្រង Market Watch៖

* បន្ថែម symbol ទៅ Market Watch មុនជួញដូរ
* បើក symbol សម្រាប់ជាវតម្លៃ
* ដក symbol ដែលមិនប្រើ ដើម្បីបន្ថយបន្ទុក
* រៀបបរិយាកាសជួញដូរតាមកូដ
* សម្អាត Market Watch បន្ទាប់ពីវគ្គជួញដូរ
* ផ្ទៀងថា symbol ប្រើបានសម្រាប់ប្រតិបត្តិការ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_select - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**សារស្នើ៖**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol (ឧ. "EURUSD", "BTCUSD") |
| `select` | `bool` (ចាំបាច់) | `True` = បន្ថែមទៅ Market Watch, `False` = ដកចេញ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool` | `True` បើប្រតិបត្តិការជោគជ័យ, `False` បើបរាជ័យ |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolSelectData` ជាមួយស្ថានភាពជោគជ័យ។

---

## 🧱 enum ពាក់ព័ន្ធ

វិធីនេះមិនប្រើ enum។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ត្រូវមានមុនជួញដូរ៖** symbol ត្រូវនៅក្នុង Market Watch មុនពេលអ្នកជួញដូរ ឬជាវទិន្នន័យរបស់វា។
* **ប្រតិបត្តិការដដែលៗបាន៖** បន្ថែម symbol ដែលបានជ្រើសរួច ឬដក symbol ដែលបានដករួច ត្រឡប់ជោគជ័យ។
* **symbol ដែលមិនមាន៖** ជ្រើស symbol ដែលមិនមាន ត្រឡប់ `success=False`។
* **គ្រប់គ្រង Market Watch៖** ប្រើវិធីនេះដើម្បីកំណត់តាមកូដថា symbol ណាឃើញក្នុង MT5។
* **ល្បឿន៖** ដក symbol ដែលមិនប្រើចេញពី Market Watch អាចធ្វើឱ្យលឿនជាង និងបន្ថយចរាចរណ៍បណ្តាញ។
* **ក្រុម symbol៖** broker ខ្លះរៀប symbol ជាក្រុម។ ឈ្មោះ symbol ត្រូវត្រឹមត្រូវ រួមទាំងបច្ច័យ។
* **ប្រកាន់អក្សរធំតូច៖** ឈ្មោះ symbol ប្រកាន់អក្សរធំតូច (ជាធម្មតាអក្សរធំ)។
* **សញ្ញាជោគជ័យ៖** ពិនិត្យ `data.success` ជានិច្ច ដើម្បីផ្ទៀងថាប្រតិបត្តិការចប់ដោយជោគជ័យ។

---

## 🔗 ឧទាហរណ៍

### 1) បន្ថែម symbol ទៅ Market Watch (ណែនាំ)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Add symbol to Market Watch before trading"""

    # Add symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} added to Market Watch")
        return True
    else:
        print(f"Failed to add {symbol} to Market Watch")
        return False

# Usage
success = await add_to_market_watch(account, "EURUSD")
```

### 2) ដក symbol ពី Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Remove symbol from Market Watch to clean up"""

    # Remove symbol
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} removed from Market Watch")
        return True
    else:
        print(f"Failed to remove {symbol}")
        return False

# Usage
await remove_from_market_watch(account, "GBPJPY")
```

### 3) បន្ថែម symbol ច្រើន ជាមួយការចាប់កំហុស

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Add multiple symbols to Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAdded: {len(results['added'])}, Failed: {len(results['failed'])}")
    return results

# Usage
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) រៀបបរិយាកាសជួញដូរ

```python
async def setup_trading_symbols(account: MT5Account):
    """Setup symbols before trading session"""

    # Define required symbols
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Setting up trading environment...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} ready")
        else:
            print(f"  {symbol} FAILED - check symbol name")
            return False

    print("All symbols ready for trading!")
    return True

# Usage
if await setup_trading_symbols(account):
    print("Starting trading strategy...")
```

### 5) សម្អាត symbol ដែលមិនប្រើ

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Remove all symbols except specified ones"""

    # Get all symbols currently in Market Watch

    # Get total symbols
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # First collect all names: indices shift when symbols are removed,
    # so don't remove while iterating the list by index.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Then remove, in a separate loop, the ones not in the keep list
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removed: {symbol}")

    print(f"\nRemoved {len(removed)} symbols from Market Watch")
    return removed

# Usage
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) ផ្ទៀងការជ្រើស symbol ជាមួយ timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Select symbol with timeout"""

    # Calculate deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "added to" if select else "removed from"
        verb = "add" if select else "remove"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Failed to {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout or error selecting {symbol}: {e}")
        return False

# Usage
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) រៀប symbol សម្រាប់យុទ្ធសាស្ត្រ

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepare Market Watch for trading strategy

    Args:
        strategy_symbols: Dict of {symbol: should_select}
    """

    print("Configuring Market Watch for strategy...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Adding" if should_select else "Removing"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "to" if should_select else "from"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nResults: {success_count} succeeded, {fail_count} failed")

    if fail_count > 0:
        print("WARNING: Some symbols failed - check symbol names")
        return False

    return True

# Usage
strategy_config = {
    "EURUSD": True,   # Add
    "GBPUSD": True,   # Add
    "USDJPY": True,   # Add
    "XAUUSD": False,  # Remove
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch configured successfully!")
```

---

## 📚 មើលផងដែរ

* [symbol_exist](./symbol_exist.md) - ពិនិត្យថា symbol មានលើ server
* [symbol_name](./symbol_name.md) - យកឈ្មោះ symbol តាម index
* [symbols_total](./symbols_total.md) - យកចំនួន symbol សរុប
* [symbol_info_tick](./symbol_info_tick.md) - យកទិន្នន័យ tick របស់ symbol (symbol ត្រូវបានជ្រើសសិន)
