# המתנה לעדכון מחיר (`wait_for_price`)

> **מתודת Sugar:** ממתינה לעדכון מחיר תקין עם פסק זמן ניתן להגדרה.

**מידע על ה-API:**

* **מתודה:** `sugar.wait_for_price(symbol: Optional[str] = אין, timeout: float = 5.0)`
* **מחזיר:** `PriceInfo` dataclass when price is received
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | Symbol name (uses default if not specified) |
| `timeout` | `float` | לא | `5.0` | Maximum wait time in seconds |

---

## ערך מוחזר

| Field | סוג | תיאור |
|-------|------|-------------|
| `symbol` | `str` | Symbol name |
| `bid` | `float` | מחיר BID נוכחי (sell price) |
| `ask` | `float` | מחיר ASK נוכחי (buy price) |
| `spread` | `float` | Current spread (ask - bid) |
| `time` | `datetime` | Price timestamp |

---

## 🏛️ עיקרי הדברים

**מה המתודה עושה:**

- Attempts to fetch price within timeout period
- Uses asyncio.timeout for time-limited operation
- Raises TimeoutError if no price received in time
- Returns PriceInfo on success

**התנהגויות עיקריות:**

- Raises `ערךError` if no symbol specified and no default set
- Raises `TimeoutError` if timeout expires before price received
- ברירת מחדל timeout is 5 seconds
- Internally calls `get_price_info()`

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.wait_for_price()
    ↓ עטיפה בפסק זמן
MT5Sugar.get_price_info()
    ↓ קריאה ל-
MT5Service.get_symbol_tick()
    ↓ קריאה ל-
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar wraps get_price_info() with asyncio.timeout context
2. If price received within timeout, returns PriceInfo
3. If timeout expires, raises TimeoutError with descriptive message
4. Timeout mechanism prevents indefinite hanging

---

## מתי להשתמש

**כדאי להשתמש ב-`wait_for_price()` כאשר:**

- Starting up and need to ensure market connection
- Validating symbol has live quotes
- Need price with timeout guarantee
- Building robust startup sequences

**מתי לא להשתמש:**

- You know market is open (use `get_price_info()`)
- Need streaming updates (use position profit streaming)
- Timeout isn't important (use `get_price_info()`)

---

## 🔗 דוגמאות

### דוגמה 1: Safe Connection Startup

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Wait up to 10 שניות for valid price
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connection validated! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Failed to get price: {e}")
        await sugar.disconnect()
        return

    # Continue with trading logic
    await sugar.disconnect()
```

### דוגמה 2: Multiple Symbol Validation

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: No quotes available")

    await sugar.disconnect()
```

### דוגמה 3: Retry with Exponential Backoff

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Success on attempt {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"ניסיון {attempt + 1} נכשל, retrying...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("All attempts נכשל")

    await sugar.disconnect()
```

---

## מלכודות נפוצות

**מלכודת 1: Too short timeout**
```python
# שגיאה: Timeout too short for slow connections
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Fails even with valid connection
    pass
```

**פתרון:** השתמשו ב-reasonable timeout (5-10 seconds)
```python
# Give enough time for network and terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**מלכודת 2: Using during market close**
```python
# Market closed, will always פסק זמן
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Expected during weekends/holidays
    pass
```

**פתרון:** Check market hours first or handle timeout gracefully
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Market may be closed or symbol unavailable")
```

**מלכודת 3: Not handling TimeoutError**
```python
# שגיאה: Unhandled exception crashes program
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**פתרון:** Always wrap in try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Handle פסק זמן gracefully
    logger.error(f"Price timeout: {e}")
```

---

## טיפים למתקדמים

**טיפ 1: Validate connection after connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# Ensure connection is fully operational
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connection ready")
except TimeoutError:
    print("Connection established but no market data")
```

**טיפ 2: השתמשו ב-for market hours detection**
```python
# Quick market availability check
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Market {'open' if market_open else 'closed'}")
```

**טיפ 3: Combine with symbol selection**
```python
# Ensure symbol is selected and has quotes
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Wait for price to confirm selection worked
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} selected and receiving quotes")
except TimeoutError:
    print(f"{symbol} selection נכשל or no quotes")
```

---

## 📚 ראו גם

- [get_price_info](get_price_info.md) — קבלת price without timeout
- [get_bid](get_bid.md) — קבלת only BID price
- [get_ask](get_ask.md) — קבלת only ASK price
- [get_spread](get_spread.md) — קבלת only spread