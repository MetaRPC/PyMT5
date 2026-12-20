# سمبل sync چیک (`symbol_is_synchronized`)

> **درخواست:** سمبل کا کوٹ ڈیٹا sync ہے یا نہیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** تازہ کوٹس/سелекشن کی حالت۔
* **آپ کو کیوں چاہیے۔** پرانے BID/ASK سے بچیں۔
* **کب استعمال کریں۔** symbol_info_tick() سے پہلے۔

---

## 🎯 مقصد

* ڈیٹا تازگی
* select + sync validate
* tick سے پہلے چیک

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_is_synchronized — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**درخواست کا پیغام:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| پیرامیٹر | قسم                    | وضاحت                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Symbol name to check                                    |
| `deadline`    | `datetime` (optional)   | gRPC کال کی آخری تاریخ (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event                    |

---

## ⬆️ آؤٹ پُٹ

| Field          | Type   | Python Type | وضاحت                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True if symbol data is synchronized        |

**واپسی کی قدر:** `SymbolIsSynchronizedData`؛ `synchronized` boolean۔

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** `execute_with_reconnect` کے ذریعے عارضی gRPC غلطیوں پر تحفظ۔
* **ڈیفالٹ timeout:** اگر `deadline` `None` ہو تو میتھڈ لامحدود انتظار کرے گی (یا سرور timeout تک)۔
* **ویلیو تک رسائی:** واپس آبجیکٹ میں `.synchronized` فیلڈ ہے (`.is_synchronized` نہیں)۔
* **سمبل سلیکشن:** اگر `synchronized` `False` ہو تو `symbol_select(symbol, True)` سے Market Watch میں شامل کریں۔
* **Sync تاخیر:** سمبل سلیکٹ کے بعد synchronization میں 1–2 سیکنڈ لگ سکتے ہیں۔
* **Retry منطق:** synchronization کا انتظار کرتے وقت delays کے ساتھ polling کریں۔
* **Tick ڈیٹا وابستگی:** sync نہ ہو تو `symbol_info_tick()` صفر یا پرانی ویلیوز دے سکتا ہے۔
* **غلطی نہیں:** `False` واپس آنا عام حالت ہے، error نہیں۔

---

## 🔗 استعمال کی مثالیں

### 1) Check if symbol is synchronized

```python

# Check synchronization status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Symbol is synchronized")
else:
    print("Symbol is NOT synchronized")
```

### 2) Ensure symbol is synchronized before getting tick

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

### 3) Wait for synchronization with timeout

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

### 4) Batch check multiple symbols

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

### 5) Select and wait for synchronization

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

### 6) Check synchronization with timeout parameter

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

### 7) Validate before trading operation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    صرف تب True جب سمبل موجود ہو، منتخب ہو، اور sync ہو۔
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

## 📚 مزید دیکھیں

* [symbol_select](./symbol_select.md) - Select/deselect symbol in Market Watch
* [symbol_exist](./symbol_exist.md) - Check if symbol exists
* [symbol_info_tick](./symbol_info_tick.md) - Get current tick data (requires synchronized symbol)
* [symbol_info_integer](./symbol_info_integer.md) - Get symbol integer properties
