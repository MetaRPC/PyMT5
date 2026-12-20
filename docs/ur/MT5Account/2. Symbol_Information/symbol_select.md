# Market Watch میں سمبل (`symbol_select`)

> **درخواست:** سمبل Market Watch میں شامل یا ہٹائیں۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `SymbolSelect` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** Market Watch visibility کنٹرول۔
* **آپ کو کیوں چاہیے۔** کوٹس sync اور ڈیٹا تک رسائی۔
* **کب استعمال کریں۔** ٹریڈ/کوٹ سے پہلے سمبل منتخب کریں۔

---

## 🎯 مقصد

* Market Watch میں شامل/ہٹانا
* کوٹس سبسکرپشن تیار
* sync سے پہلے select

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_select — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**درخواست کا پیغام:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| پیرامیٹر | قسم                    | وضاحت                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | Symbol name (e.g., "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = add to Market Watch, `False` = remove          |
| `deadline`    | `datetime` (optional)   | gRPC کال کی آخری تاریخ (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event                    |

---

## ⬆️ آؤٹ پُٹ

| Field     | Type   | Python Type | وضاحت                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` if operation succeeded, `False` if failed         |

**واپسی کی قدر:** `SymbolSelectData`؛ کامیابی کی حیثیت۔

---

## 🧱 Related enums

اس میتھڈ میں enum استعمال نہیں ہوتا۔

---

## 🧩 نوٹس اور تجاویز

* **ٹریڈنگ سے پہلے ضروری:** ٹریڈ یا ڈیٹا سبسکرپشن سے پہلے سمبل Market Watch میں ہونا چاہیے۔
* **Idempotent:** پہلے سے selected/removed سمبل پر دوبارہ عمل بھی success دیتا ہے۔
* **غیر موجود سمبل:** `success=False`۔
* **Market Watch انتظام:** MT5 میں نظر آنے والے سمبلز پروگرامی طور پر مینج کریں۔
* **کارکردگی:** غیر استعمال سمبلز ہٹانے سے کارکردگی بہتر اور ٹریفک کم۔
* **سمبل گروپس:** بروکر گروپس میں رکھتے ہیں — نام بالکل درست ہو، suffixes سمیت۔
* **Case sensitive:** عام طور پر uppercase۔
* **کامیابی:** ہمیشہ `data.success` چیک کریں۔

---

## 🔗 استعمال کی مثالیں

### 1) Add symbol to Market Watch (RECOMMENDED)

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

### 2) Remove symbol from Market Watch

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

### 3) Add multiple symbols with error handling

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

### 4) Setup trading environment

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

### 5) Cleanup unused symbols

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

### 6) Verify symbol selection with timeout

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

### 7) Prepare symbols for strategy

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

## 📚 مزید دیکھیں

* [symbol_exist](./symbol_exist.md) - Check if symbol exists on server
* [symbol_name](./symbol_name.md) - Get symbol name by index
* [symbols_total](./symbols_total.md) - Get total number of symbols
* [symbol_info_tick](./symbol_info_tick.md) - Get symbol tick data (requires symbol to be selected first)
