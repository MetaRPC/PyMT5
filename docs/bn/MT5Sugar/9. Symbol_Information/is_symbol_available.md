# Symbol ব্যবহারযোগ্য কি না যাচাই করুন (`is_symbol_available`)

> **Sugar method:** trading symbol আছে এবং ব্যবহারযোগ্য কি না পরীক্ষা করে।

**API-এর তথ্য:**

* **Method:** `sugar.is_symbol_available(symbol)`
* **ফেরত দেয়:** symbol থাকলে তা জানানো boolean মান
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol to check (e.g., "EURUSD") |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | symbol থাকলে ও ব্যবহারযোগ্য হলে `True`, অন্যথায় `False` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- broker-এ symbol আছে কি না পরীক্ষা করে
- symbol বর্তমানে উপলভ্য কি না যাচাই করে
- trading-এর আগে দ্রুত যাচাই
- boolean (True/False) ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- symbol না থাকলে False ফেরত দেয়
- symbol বন্ধ থাকলে False ফেরত দেয়
- symbol-এর নাম case-sensitive
- দ্রুত একক query (batch নয়)
- symbol trade করা যায় কি না যাচাই করে না (শুধু আছে কি না দেখে)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**কলের ধাপ:**

1. Sugar symbol name-সহ Service.symbol_exist() call করে
2. Service অনুরোধটি Account.symbol_exist()-এ পাঠায়
3. Account terminal-এ gRPC request পাঠায়
4. Terminal symbol আছে কি না পরীক্ষা করে
5. tuple ফেরত দেয় (exists: bool, unknown)
6. Sugar exists boolean বের করে ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## কখন ব্যবহার করবেন

**`is_symbol_available()()` ব্যবহার করুন, যখন:**

- trade করার আগে user input যাচাই করতে
- info আনার আগে symbol আছে কি না পরীক্ষা করতে
- trading loop-এ error প্রতিরোধ করতে
- configuration-এ symbol যাচাই করা
- নিরাপদ trading application তৈরি করা

**ব্যবহার করবেন না, যখন:**

- symbol আছে জানা থাকলে (পরীক্ষা বাদ দিন)
- symbol-এর সম্পূর্ণ তথ্য দরকার হলে (`get_symbol_info()` ব্যবহার করুন)
- সব symbol-এর তালিকা দরকার হলে (`get_all_symbols()` ব্যবহার করুন)
- symbol hardcode করা এবং বৈধ বলে জানা আছে

---

## 🔗 উদাহরণ

### উদাহরণ ১: trade করার আগে symbol যাচাই

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # symbol আছে কি না পরীক্ষা করুন
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} উপলভ্য")

        # trading করা নিরাপদ
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"order দেওয়া হয়েছে: {ticket}")
    else:
        print(f"{symbol} এই broker-এ উপলভ্য নয়")

# Output:
# EURUSD উপলভ্য
# Order placed: 123456789
```

### উদাহরণ ২: Validate User Input

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ব্যবহারকারী symbol দেবেন
    user_symbol = input("Enter symbol: ").upper()

    # যাচাই করুন
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Error: '{user_symbol}' is not available")
        print("symbol-এর নাম যাচাই করে আবার চেষ্টা করুন")
        return

    # বৈধ symbol নিয়ে এগিয়ে যান
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Example interaction:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# symbol-এর নাম যাচাই করে আবার চেষ্টা করুন
```

### উদাহরণ ৩: Validate Symbol List

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # User's watchlist
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # যাচাই করুন all symbols
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"বৈধ symbol ({len(valid_symbols)}): {valid_symbols}")
    print(f"অবৈধ symbol ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# ব্যবহারযোগ্য symbol (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Case sensitivity**
```python
# ERROR: symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর গুরুত্বপূর্ণ
exists = await sugar.is_symbol_available("eurusd")
# broker "EURUSD" ব্যবহার করলে False ফেরত দেয়
```

**সমাধান:** Always use uppercase
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**সাধারণ ভুল ২: Assuming available means tradable**
```python
# symbol আছে, তবে এই মুহূর্তে trade করা নাও যেতে পারে
if await sugar.is_symbol_available("EURUSD"):
    # symbol আছে, তবে এমন হতে পারে:
    # - Market closed
    # - Trading disabled
    # - Insufficient margin
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**সমাধান:** Handle trade errors separately
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"trade ব্যর্থ হয়েছে: {e}")
```

**সাধারণ ভুল ৩: Checking before every operation**
```python
# অপ্রয়োজনীয় পুনরায় পরীক্ষা
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**সমাধান:** Check once, then proceed
```python
# একবার যাচাই যথেষ্ট
if await sugar.is_symbol_available("EURUSD"):
    # এরপরের সব call কাজ করবে
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Validate with fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Try primary symbol, fall back if unavailable."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} উপলভ্য নয়, ব্যবহার করা হচ্ছে {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# ব্যবহার
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**পরামর্শ ২: Batch validation helper**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validate multiple symbols efficiently."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# ব্যবহার
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"বৈধ: {valid}")
print(f"অবৈধ: {invalid}")
```

**পরামর্শ ৩: Safe symbol getter**
```python
async def get_symbol_info_safe(symbol: str):
    """Get symbol info with existence check."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# ব্যবহার
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"info পাওয়া গেছে: {info.name}")
except ValueError as e:
    print(f"Error: {e}")
```

---

## 📚 আরও দেখুন

- [get_symbol_info](get_symbol_info.md) - সম্পূর্ণ symbol info সংগ্রহrmation
- [get_all_symbols](get_all_symbols.md) - সব উপলভ্য symbol-এর list দেখুন
- [get_symbol_digits](get_symbol_digits.md) - Get decimal places
