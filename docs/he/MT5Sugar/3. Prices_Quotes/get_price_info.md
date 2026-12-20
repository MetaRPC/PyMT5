# קבלת מידע מחיר מלא (`get_price_info`)

> **מתודת Sugar:** מחזירה נתוני מחיר מלאים (BID, ASK, ספרד, חותמת זמן) בקריאה אחת.

**מידע על ה-API:**

* **מתודה:** `sugar.get_price_info(symbol: Optional[str] = אין)`
* **מחזיר:** `PriceInfo` dataclass with bid, ask, spread, time, symbol
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | Symbol name (uses default if not specified) |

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

- Fetches complete tick data from MT5 terminal
- Calculates spread automatically
- Returns structured PriceInfo dataclass
- Uses default symbol if not specified

**התנהגויות עיקריות:**

- Raises `ערךError` if no symbol specified and no default set
- Returns real-time market data
- Spread is calculated (not from terminal spread field)

---

## ⚡ מאחורי הקלעים

```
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

1. Sugar validates symbol (uses default or raises error)
2. Service retrieves tick via Account layer
3. Account sends gRPC request to terminal
4. Sugar wraps result in PriceInfo dataclass with calculated spread

---

## מתי להשתמש

**כדאי להשתמש ב-`get_price_info()` כאשר:**

- You need complete price snapshot with timestamp
- Building price monitoring systems
- Need to log price data with exact time
- Want structured data instead of separate calls

**מתי לא להשתמש:**

- You only need BID or ASK (use `get_bid()` or `get_ask()`)
- You only need spread (use `get_spread()`)
- Need streaming updates (use position profit streaming instead)

---

## 🔗 דוגמאות

### דוגמה 1: Basic Price Information

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get complete price info
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# פלט:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### דוגמה 2: Price for Specific Symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Get prices for multiple symbols
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### דוגמה 3: Price Logging System

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Log prices every 5 שניות
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## מלכודות נפוצות

**מלכודת 1: No default symbol set**
```python
# שגיאה: No symbol specified
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**פתרון:** Always specify symbol or set default
```python
# Option 1: Set default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Option 2: Pass explicitly
price = await sugar.get_price_info("EURUSD")
```

**מלכודת 2: Using stale price data**
```python
# Price is snapshot, not live-updating
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Shows old price from 60 שניות ago
```

**פתרון:** Always fetch fresh data before using
```python
# Get new snapshot when needed
price = await sugar.get_price_info()
print(price.bid)  # Current price
```

---

## טיפים למתקדמים

**טיפ 1: Structured data for easy access**

```python
price = await sugar.get_price_info()

# Clean access to all fields
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**טיפ 2: השתמשו ב-for price validation**

```python
price = await sugar.get_price_info()

# Check if spread is too wide
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"Warning: Wide spread detected ({price.spread})")
```

**טיפ 3: Combine with symbol info**

```python
# Get price and calculate in account currency
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Use price with symbol digits for proper formatting
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 ראו גם

- [get_bid](get_bid.md) — קבלת only BID price
- [get_ask](get_ask.md) — קבלת only ASK price
- [get_spread](get_spread.md) — קבלת only spread
- [wait_for_price](wait_for_price.md) — המתנה ל-for price update with timeout