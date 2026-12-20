# سمبل کا موجودہ tick (`symbol_info_tick`)

> **درخواست:** bid، ask، volume، time سمیت موجودہ tick۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_info_tick(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `SymbolInfoTick` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** تازہ ترین کوٹ snapshot۔
* **آپ کو کیوں چاہیے۔** live قیمت اور tick age۔
* **کب استعمال کریں۔** مارکیٹ آرڈر یا UI کوٹ کے لیے۔

---

## 🎯 مقصد

* BID/ASK/last
* volume اور وقت
* tick تازگی

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_info_tick — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**درخواست کا پیغام:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| Parameter   | Type                    | وضاحت          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | Symbol name          |
| `deadline`    | `datetime` (optional)             | gRPC کال کی آخری تاریخ (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event |

---

## ⬆️ آؤٹ پُٹ

| Field         | Type     | Python Type | وضاحت                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Tick time, Unix timestamp in the broker server's time zone (seconds)           |
| `time_utc`    | `int64`  | `int`       | `time` expressed in UTC (same instant)    |
| `bid`         | `double` | `float`     | Current best bid price                           |
| `ask`         | `double` | `float`     | Current best ask price                           |
| `last`        | `double` | `float`     | Last deal price (if applicable)                  |
| `volume`      | `uint64` | `int`       | Tick volume (number of ticks)                    |
| `time_msc`    | `int64`  | `int`       | Tick time in the broker server's time zone (milliseconds)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` expressed in UTC (same instant)|
| `flags`       | `uint32` | `int`       | Tick flags bitmask (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | Real volume (if provided by broker)              |

**واپسی کی قدر:** `MrpcMqlTick`؛ تمام tick فیلڈز۔

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** `execute_with_reconnect` کے ذریعے عارضی gRPC غلطیوں پر تحفظ۔
* **ڈیفالٹ timeout:** اگر `deadline` `None` ہو تو میتھڈ لامحدود انتظار کرے گی (یا سرور timeout تک)۔
* **سمبل sync:** درست ڈیٹا کے لیے سمبل selected اور synchronized ہونا چاہیے؛ bid/ask صفر ہوں تو پہلے `symbol_select()` اور `symbol_is_synchronized()`۔
* **Time فیلڈز:** `time` (سیکنڈ) اور `time_msc` (ملی سیکنڈ) بروکر سرور timezone میں Unix timestamps؛ UTC کے لیے `time_utc` / `time_msc_utc`۔
* **Spread حساب:** Spread = `ask - bid`؛ mid = `(ask + bid) / 2`۔
* **Volume فیلڈز:** `volume` tick count (`uint64`)؛ `volume_real` حقیقی traded volume (`double`)۔
* **Flags:** tick پراپرٹیز کا bitmask (bid/ask/last/volume change)۔
* **تازگی چیک:** پرانے ڈیٹا کے لیے `time` کو موجودہ timestamp سے موازنہ کریں۔
* **صفر ویلیوز:** zeros کا مطلب سمبل sync یا selected نہیں۔

---

## 🔗 استعمال کی مثالیں

### 1) Get current bid/ask and spread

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

### 2) Check tick freshness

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

### 3) Ensure symbol is synchronized before getting tick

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

### 4) Display volume information

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get tick with volume data
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Volume Information:")
print(f"  Tick volume (count): {tick.volume}")
print(f"  Real volume: {tick.volume_real}")
print(f"  Last trade price: {tick.last}")
```

### 5) Convert timestamps to readable format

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

### 6) Get tick with timeout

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

### 7) Validate tick data before trading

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

## 📚 مزید دیکھیں

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Check symbol synchronization status
* [symbol_select](./symbol_select.md) - Select/deselect symbol in Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Subscribe to real-time tick updates
* [symbol_info_double](./symbol_info_double.md) - Get symbol double properties
