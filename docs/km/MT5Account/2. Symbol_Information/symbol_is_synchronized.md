# ពិនិត្យថា Symbol សមកាលកម្ម

> **សំណើ៖** ពិនិត្យថាទិន្នន័យ symbol សមកាលកម្មជាមួយ server។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_is_synchronized(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolIsSynchronized` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** ពិនិត្យថាទិន្នន័យទីផ្សាររបស់ symbol កំពុងសមកាលកម្មជាមួយ server របស់ broker។
* **ហេតុអ្វីត្រូវការ។** ធានាថា symbol មានទិន្នន័យត្រឹមត្រូវ និងទាន់សម័យ មុនសួរតម្លៃ ឬដាក់ order។
* **ពេលណាគួរប្រើ។** បន្ទាប់ពីជ្រើស symbol មុនអានទិន្នន័យ tick ឬពេលផ្ទៀងថា symbol ប្រើបាន។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីផ្ទៀងថាទិន្នន័យ symbol មាន៖

* ពិនិត្យស្ថានភាពសមកាលកម្មរបស់ symbol មុនជួញដូរ
* ផ្ទៀងទិន្នន័យ symbol បន្ទាប់ពីហៅ `symbol_select()`
* ធានាថាទិន្នន័យ tick ទាន់សម័យ និងត្រឹមត្រូវ
* រកមូលហេតុទិន្នន័យទីផ្សារដែលបាត់ ឬចាស់
* ធ្វើ logic ព្យាយាមម្ដងទៀតពេលជ្រើស symbol
* ផ្ទៀងការភ្ជាប់ symbol មុនប្រតិបត្តិការ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_is_synchronized - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**សារស្នើ៖**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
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

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool` | `True` បើទិន្នន័យ symbol សមកាលកម្ម |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `SymbolIsSynchronizedData` ជាមួយវាល `bool` `synchronized`។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **យកតម្លៃ៖** object ដែលត្រឡប់មានវាល `.synchronized` (មិនមែន `.is_synchronized`)។
* **ការជ្រើស symbol៖** បើ `synchronized` ជា `False` ហៅ `symbol_select(symbol, True)` ដើម្បីបន្ថែម symbol ទៅ Market Watch។
* **ការពន្យាពេលសមកាលកម្ម៖** បន្ទាប់ពីជ្រើស symbol សមកាលកម្មអាចចំណាយ 1-2 វិនាទី។
* **logic ព្យាយាមម្ដងទៀត៖** សួរម្តងហើយម្តងទៀតដោយមានចន្លោះពេល ពេលរង់ចាំសមកាលកម្ម។
* **អាស្រ័យលើទិន្នន័យ tick៖** បើមិនសមកាលកម្ម `symbol_info_tick()` អាចត្រឡប់សូន្យ ឬតម្លៃចាស់។
* **មិនមែនជាកំហុស៖** ការត្រឡប់ `False` ជាស្ថានភាពធម្មតា មិនមែនជាកំហុស។

---

## 🔗 ឧទាហរណ៍

### 1) ពិនិត្យថា symbol សមកាលកម្ម

```python

# Check synchronization status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol is synchronized")
else:
    print("Symbol is NOT synchronized")
```

### 2) ធានាថា symbol សមកាលកម្ម មុនយក tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Get tick data only if symbol is synchronized"""

    # Check synchronization
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} not synchronized, selecting...")

        # Select symbol
        await account.symbol_select(symbol, True)

        # Wait a moment for synchronization
        import asyncio
        await asyncio.sleep(1)

        # Re-check
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # Now safe to get tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Usage
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) រង់ចាំសមកាលកម្ម ជាមួយ timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Wait for symbol to synchronize with timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Check current status
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronized")
            return True

        # Check timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout waiting for {symbol} synchronization")
            return False

        # Wait before next check
        await asyncio.sleep(check_interval)

# Usage
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Ready to trade")
else:
    print("Symbol not available")
```

### 4) ពិនិត្យ symbol ច្រើនជាបាច់

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Check synchronization status for multiple symbols"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Error checking {symbol}: {e}")
            results[symbol] = False

    # Display results
    print(f"{'Symbol':<10} {'Status':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synced"
        print(f"{symbol:<10} {status:<15}")

    return results

# Usage
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) ជ្រើស រួចរង់ចាំសមកាលកម្ម

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Select symbol and wait for synchronization"""

    # First check if already synchronized
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    # Select symbol
    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    # Retry with exponential backoff
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False

# Usage
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) ពិនិត្យសមកាលកម្ម ជាមួយប៉ារ៉ាម៉ែត្រ timeout

```python
from datetime import datetime, timedelta, timezone

# Set deadline for the call
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Symbol is synchronized")
    else:
        print("Symbol needs synchronization")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 7) ផ្ទៀងមុនប្រតិបត្តិការជួញដូរ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # Step 1: Check if symbol exists
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Symbol {symbol} does not exist")
        return False
    print(f"Symbol exists")

    # Step 2: Check if selected
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbol not selected, adding to Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Step 3: Check synchronization
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Waiting for synchronization...")

        # Wait up to 5 seconds
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Symbol {symbol} failed to synchronize")
            return False

    print(f"Symbol {symbol} is ready for trading")
    return True

# Usage
if await validate_symbol_ready(account, "EURUSD"):
    # Safe to place orders
    print("Proceeding with trade...")
else:
    print("Cannot trade - symbol not ready")
```

---

## 📚 មើលផងដែរ

* [symbol_select](./symbol_select.md) - ជ្រើស/ដក symbol ក្នុង Market Watch
* [symbol_exist](./symbol_exist.md) - ពិនិត្យថា symbol មាន
* [symbol_info_tick](./symbol_info_tick.md) - យកទិន្នន័យ tick បច្ចុប្បន្ន (symbol ត្រូវសមកាលកម្មសិន)
* [symbol_info_integer](./symbol_info_integer.md) - យកលក្ខណៈ integer របស់ symbol
