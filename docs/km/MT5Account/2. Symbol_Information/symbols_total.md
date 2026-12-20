# យកចំនួន Symbol សរុប

> **សំណើ៖** ចំនួនសរុបនៃ symbol ដែលមានលើវេទិកាជួញដូរ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbols_total(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolsTotal` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យកចំនួនសរុបនៃ symbol ដែលមានលើវេទិកា។
* **ហេតុអ្វីត្រូវការ។** មើលថាមាន symbol ប៉ុន្មាន ទាំងអស់ ឬតែ symbol ក្នុង Market Watch។
* **ពេលណាគួរប្រើ។** ប្រើសម្រាប់រាប់ symbol រហ័ស។ បើចង់ដើរតាម symbol ម្តងមួយ ប្រើ `symbol_params_many()` (ការហៅតែម្តង) ជំនួសការហៅ `symbol_name()` ច្រើនដង។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកចំនួន symbol៖

* ពិនិត្យចំនួន symbol សរុបលើវេទិកា
* រាប់ symbol ក្នុង Market Watch
* ផ្ទៀងថា symbol មាន
* ពិនិត្យរហ័ស មុនដើរតាម symbol
* តាមដានការប្រែប្រួលបញ្ជី symbol

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbols_total - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**សារស្នើ៖**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**ការផ្គូផ្គងប៉ារ៉ាម៉ែត្រ៖**
- ប៉ារ៉ាម៉ែត្រ Python `selected_only` ផ្គូផ្គងទៅវាល protobuf `mode`

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (ចាំបាច់) | `True` = រាប់តែ symbol ក្នុង Market Watch, `False` = រាប់ទាំងអស់ |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**របៀបប្រើ៖**

```python
from datetime import datetime, timedelta

# Count all symbols
data = await account.symbols_total(selected_only=False)

# Count only Market Watch symbols
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ លទ្ធផល - `SymbolsTotalData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int` | ចំនួន symbol សរុប |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolsTotalData` ជាមួយវាល `total`។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

វិធីនេះមិនប្រើ enum។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **Market Watch និងទាំងអស់៖** `selected_only=True` រាប់តែ symbol ដែលឃើញក្នុង Market Watch។ `False` រាប់ symbol ដែលមានទាំងអស់។
* **ត្រូវភ្ជាប់សិន៖** ហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` មុន។
* **សុវត្ថិភាព thread៖** ហៅព្រមគ្នាពី task asyncio ច្រើនបាន។
* **ល្បឿន៖** ការហៅនេះស្រាល។ ប្រើបានស្រួលសម្រាប់ផ្ទៀង មុនប្រតិបត្តិការ។
* **ប្រភេទត្រឡប់៖** វិធីនេះត្រឡប់ object protobuf `SymbolsTotalData` (ប្រភេទ Python ត្រូវនឹងប្រភេទវាល)។

---

## 🔗 ឧទាហរណ៍

### 1) យកចំនួន symbol សរុប

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Count all symbols
        data_all = await account.symbols_total(selected_only=False)
        print(f"Total symbols available: {data_all.total}")

        # Count Market Watch symbols
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch symbols: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ប្រៀប Market Watch ជាមួយ symbol ទាំងអស់

```python
async def compare_symbol_counts(account: MT5Account):
    """Compare Market Watch vs all available symbols"""
    # Get counts
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nSymbol Statistics:")
    print(f"  All available: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Not in Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Usage:
stats = await compare_symbol_counts(account)
```

### 3) ពិនិត្យថាមាន symbol

```python
async def has_symbols(account: MT5Account) -> bool:
    """Check if any symbols are available"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symbols available")
        return True
    else:
        print("[WARNING] No symbols available")
        return False

# Usage:
if await has_symbols(account):
    print("Ready to trade")
```

### 4) តាមដានការប្រែប្រួលចំនួន symbol

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitor for changes in symbol count"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbol added to Market Watch: {count} total")
                else:
                    print(f"[-] Symbol removed from Market Watch: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} symbols")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) ផ្ទៀងមុនដើរតាម symbol

```python
async def iterate_symbols_safe(account: MT5Account):
    """Safely iterate through symbols with validation"""
    # Check count first
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] No symbols in Market Watch")
        return []

    print(f"[OK] Found {data.total} symbols")

    # Now safe to iterate
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Usage:
symbols = await iterate_symbols_safe(account)
print(f"Symbols: {symbols}")
```

### 6) គណនាការប្រើ Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calculate Market Watch usage statistics"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch Usage:")
    print(f"  Using {used} of {total} symbols ({usage_pct:.1f}%)")

    return result

# Usage:
usage = await calculate_mw_usage(account)
```

### 7) រង់ចាំ symbol ផ្ទុក

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Wait until minimum number of symbols available"""
    import time
    start_time = time.time()

    print(f"Waiting for at least {min_symbols} symbol(s)...")

    while True:
        # Check timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # Check symbol count
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symbols loaded")
            return count

        print(f"[INFO] Waiting... ({count} symbols)")
        await asyncio.sleep(check_interval)

# Usage:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) កត់ត្រាស្ថិតិ symbol

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Log comprehensive symbol statistics"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Usage:
await log_symbol_statistics(account)
```

---

## លំនាំធម្មតា

### រាប់រហ័ស

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Get Market Watch symbol count"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### ផ្ទៀងថា symbol ផ្ទុកហើយ

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Check if symbols are loaded"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 មើលផងដែរ

* [symbol_params_many](./symbol_params_many.md) - យកប៉ារ៉ាម៉ែត្រពេញសម្រាប់ symbol ទាំងអស់ (ណែនាំ បើដើរតាម symbol)
* [symbol_name](./symbol_name.md) - យកឈ្មោះ symbol តាម index
* [symbol_exist](./symbol_exist.md) - ពិនិត្យថា symbol ជាក់លាក់មាន
* [symbol_select](./symbol_select.md) - បន្ថែម/ដក symbol ពី Market Watch
