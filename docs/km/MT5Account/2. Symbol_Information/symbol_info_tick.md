# យក Tick បច្ចុប្បន្នរបស់ Symbol

> **សំណើ៖** យកទិន្នន័យ tick បច្ចុប្បន្នរបស់ symbol (bid, ask, last, volume, ពេល)។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.symbol_info_tick(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `SymbolInfoTick` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **client កម្រិតទាប (បង្កើតស្វ័យប្រវត្តិ)៖** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 ចំណុចសំខាន់

* **វាជាអ្វី។** យក tick ចុងក្រោយរបស់ symbol ជាមួយតម្លៃ bid/ask, volume និងពេល។
* **ហេតុអ្វីត្រូវការ។** យកទិន្នន័យភ្លាមៗសម្រាប់តម្លៃ គណនា spread និងពិនិត្យភាពស្រស់ មុនជួញដូរ។
* **ពេលណាគួរប្រើ។** ប្រើសម្រាប់សួរ tick ម្តង។ បើចង់បានបច្ចុប្បន្នភាពបន្ត ប្រើវិធី stream `on_symbol_tick()`។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកទិន្នន័យទីផ្សារបច្ចុប្បន្ន៖

* បង្ហាញតម្លៃ bid/ask ផ្ទាល់ក្នុង UI
* គណនា spread បច្ចុប្បន្ន
* ពិនិត្យភាពស្រស់នៃតម្លៃ (អាយុ tick)
* យកតម្លៃជួញដូរចុងក្រោយ និង volume
* ផ្ទៀងទិន្នន័យទីផ្សារ មុនដាក់ order
* តាមដានពេល tick ដើម្បីវាស់ latency

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**-> [symbol_info_tick - របៀបដំណើរការ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**សារស្នើ៖**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ----------- | ----------------------- | -------------------- |
| `symbol` | `str` (ចាំបាច់) | ឈ្មោះ symbol |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime តាម UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

---

## ⬆️ លទ្ធផល

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time` | `int64` | `int` | ពេល tick, Unix timestamp តាមល្វែងម៉ោង server របស់ broker (វិនាទី) |
| `time_utc` | `int64` | `int` | `time` បញ្ជាក់ជា UTC (ពេលតែមួយ) |
| `bid` | `double` | `float` | តម្លៃ bid ល្អបំផុតបច្ចុប្បន្ន |
| `ask` | `double` | `float` | តម្លៃ ask ល្អបំផុតបច្ចុប្បន្ន |
| `last` | `double` | `float` | តម្លៃ deal ចុងក្រោយ (បើមាន) |
| `volume` | `uint64` | `int` | volume tick (ចំនួន tick) |
| `time_msc` | `int64` | `int` | ពេល tick តាមល្វែងម៉ោង server របស់ broker (មិល្លីវិនាទី) |
| `time_msc_utc` | `int64` | `int` | `time_msc` បញ្ជាក់ជា UTC (ពេលតែមួយ) |
| `flags` | `uint32` | `int` | bitmask ទង់ tick (ទង់ tick របស់ MT5) |
| `volume_real` | `double` | `float` | volume ពិត (បើ broker ផ្តល់) |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `MrpcMqlTick` ជាមួយវាលទិន្នន័យ tick ទាំងអស់។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** ការពារកំហុស gRPC បណ្តោះអាសន្ន ហើយភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ server timeout)។
* **សមកាលកម្ម symbol៖** symbol ត្រូវបានជ្រើស និងសមកាលកម្ម ទើបទិន្នន័យត្រឹមត្រូវ។ បើ bid/ask ជាសូន្យ ហៅ `symbol_select()` និង `symbol_is_synchronized()` សិន។
* **វាលពេល៖** `time` (វិនាទី) និង `time_msc` (មិល្លីវិនាទី) ជា Unix timestamp តាមល្វែងម៉ោង server របស់ broker។ ប្រើ `time_utc` / `time_msc_utc` សម្រាប់ពេលតែមួយជា UTC។
* **គណនា spread៖** spread = `ask - bid`។ តម្លៃកណ្តាល = `(ask + bid) / 2`។
* **វាល volume៖** `volume` ជាចំនួន tick (uint64) `volume_real` ជា volume ជួញដូរពិត (double)។
* **វាល flags៖** bitmask បញ្ជាក់លក្ខណៈ tick (bid ប្តូរ, ask ប្តូរ, last ប្តូរ, volume ប្តូរ)។
* **ពិនិត្យភាពស្រស់៖** ប្រៀប `time` ជាមួយពេលបច្ចុប្បន្ន ដើម្បីឃើញទិន្នន័យចាស់។
* **តម្លៃសូន្យ៖** បើទិន្នន័យ tick ជាសូន្យ symbol អាចមិនទាន់សមកាលកម្ម ឬមិនទាន់ជ្រើស។

---

## 🔗 ឧទាហរណ៍

### 1) យក bid/ask និង spread បច្ចុប្បន្ន

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get current tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Mid: {(tick.bid + tick.ask) / 2}")
```

### 2) ពិនិត្យភាពស្រស់របស់ tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Get tick and check age
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick age: {age_seconds} seconds")

    if age_seconds > 5:
        print("Warning: Tick data may be stale!")
    else:
        print("Tick data is fresh")
else:
    print("No tick time available")
```

### 3) ធានាថា symbol សមកាលកម្ម មុនយក tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Check if symbol is synchronized
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} not synchronized, selecting...")

    # Select symbol
    await account.symbol_select(symbol, True)

    # Wait for synchronization
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronized: {sync_status.is_synchronized}")

# Now get tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) បង្ហាញព័ត៌មាន volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get tick with volume data
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volume Information:")
print(f"  Tick volume (count): {tick.volume}")
print(f"  Real volume: {tick.volume_real}")
print(f"  Last trade price: {tick.last}")
```

### 5) បម្លែង timestamp ឱ្យអានបាន

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Get tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Convert timestamps
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick time: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick time (ms): {time_msc_dt.isoformat()}")
    print(f"Milliseconds precision: {tick.time_msc_utc % 1000}ms")
```

### 6) យក tick ជាមួយ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Create cancellation event
cancel_event = asyncio.Event()

# Set deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick retrieved: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

### 7) ផ្ទៀងទិន្នន័យ tick មុនជួញដូរ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Validate that tick data is fresh and valid for trading"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Check bid/ask are non-zero
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Invalid prices: bid={tick.bid}, ask={tick.ask}")
            return False

        # Check spread is reasonable (not zero, not too wide)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Invalid spread: {spread}")
            return False

        # Check tick freshness (less than 10 seconds old)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} seconds")
                return False

        print(f"Tick validation passed")
        return True

    except Exception as e:
        print(f"Validation error: {e}")
        return False

# Usage
if await validate_tick(account, "EURUSD"):
    print("Ready to place order")
else:
    print("Tick validation failed, cannot trade")
```

---

## 📚 មើលផងដែរ

* [symbol_is_synchronized](./symbol_is_synchronized.md) - ពិនិត្យស្ថានភាពសមកាលកម្មរបស់ symbol
* [symbol_select](./symbol_select.md) - ជ្រើស/ដក symbol ក្នុង Market Watch
* [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - ជាវបច្ចុប្បន្នភាព tick ជាទិន្នន័យភ្លាមៗ
* [symbol_info_double](./symbol_info_double.md) - យកលក្ខណៈ double របស់ symbol
