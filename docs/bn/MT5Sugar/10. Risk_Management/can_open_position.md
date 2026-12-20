# Position খোলা যাবে কি না যাচাই করুন (`can_open_position`)

> **Sugar method:** নির্দিষ্ট parameter-সহ position খোলা যাবে কি না যাচাই করে।

**API-এর তথ্য:**

* **Method:** `sugar.can_open_position(symbol, volume)`
* **ফেরত দেয়:** (can_open: bool, reason: str) tuple
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |
| `volume` | `float` | হ্যাঁ | - | lot-এ position-এর volume |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `Tuple[bool, str]` | প্রথম মান: খোলা গেলে True, নইলে False। দ্বিতীয় মান: reason string ("OK" অথবা error-এর বিবরণ) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- order দেওয়ার আগে সেটি যাচাই করে
- Checks margin requirements
- Checks symbol availability
- Checks volume constraints
- কারণসহ validation-এর ফলাফল ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- বর্তমান ASK price-এ BUY order অনুকরণ করে
- বাস্তবে order দেয় না
- MT5-এর order_check function ব্যবহার করে
- (success, message) tuple ফেরত দেয়
- Return code 0 = OK
- code শূন্য না হলে validation ব্যর্থ হয়েছে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**কলের ধাপ:**

1. বর্তমান price পেতে Sugar Service.get_symbol_tick() call করে
2. Sugar BUY order-সহ MrpcMqlTradeRequest তৈরি করে
3. Sugar request-টিকে OrderCheckRequest-এ wrap করে
4. Sugar, Service.check_order() call করে
5. Service অনুরোধটি Account.order_check()-এ পাঠায়
6. Account gRPC order check request পাঠায়
7. Terminal order-এর parameter যাচাই করে
8. code ও comment-সহ ফলাফল ফেরত দেয়
9. Sugar tuple ফেরত দেয় (success: bool, reason: str)

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## কখন ব্যবহার করবেন

**`can_open_position()()` ব্যবহার করুন, যখন:**
- order দেওয়ার আগে যাচাই করা
- Checking margin availability
- trading system-এ pre-flight check করতে
- Error prevention
- নিরাপদ trading application তৈরি করা

**ব্যবহার করবেন না, যখন:**
- order সফল হবে বলে আগে থেকেই নিশ্চিত থাকলে
- performance খুব গুরুত্বপূর্ণ হলে (এতে অতিরিক্ত call হয়)
- order validation অপ্রয়োজনীয় মনে হলে
- demo account দিয়ে পরীক্ষা করা

---

## 🔗 উদাহরণ

### উদাহরণ ১: Validate Before Opening

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # খোলা যাবে কি না যাচাই করুন
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"যাচাই সফল: {reason}")

        # খোলা নিরাপদ
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"order খোলা হয়েছে: {ticket}")
    else:
        print(f"position খোলা যাচ্ছে না: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### উদাহরণ ২: Check Margin Before Trading

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # বড় position খুলতে চান
    desired_volume = 10.0

    # সম্ভব কি না যাচাই করুন
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lot খোলা যাচ্ছে না: {reason}")

        # আরও ছোট size চেষ্টা করুন
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"{volume} lot খোলা যাবে")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"খোলা হয়েছে: {ticket}")
                break
    else:
        print(f"পুরো {desired_volume} lot খোলা যাবে")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### উদাহরণ ৩: Validate Multiple Symbols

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

    # একাধিক symbol পরীক্ষা করুন
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("কোন symbol-গুলোতে trade করা যাবে তা পরীক্ষা করা হচ্ছে:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\ntrade করা যায় ({len(tradable)}): {tradable}")
    print(f"trade করা যায় না ({len(not_tradable)}): {not_tradable}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Expecting detailed error messages**
```python
# ERROR: reason string-এ যথেষ্ট স্পষ্ট বিবরণ নাও থাকতে পারে
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # শুধু "Check failed: code=1" হতে পারে
```

**সমাধান:** Check specific conditions separately
```python
# margin আলাদাভাবে পরীক্ষা করুন
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"পর্যাপ্ত margin নেই: need ${margin_needed:.2f}, আছে ${free_margin:.2f}")
```

**সাধারণ ভুল ২: Assuming validation guarantees success**
```python
# validation সফল হলেও order ব্যর্থ হতে পারে
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # যাচাই ও order কার্যকর হওয়ার মাঝে market condition বদলে যেতে পারে
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**সমাধান:** Handle order errors
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"যাচাই সফল হওয়া সত্ত্বেও order ব্যর্থ: {e}")
```

**সাধারণ ভুল ৩: Validating only BUY orders**
```python
# can_open_position শুধু BUY order পরীক্ষা করে
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# তবে আপনি SELL খুলতে চাইতে পারেন
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**সমাধান:** margin-এর ক্ষেত্রে validation দিকনিরপেক্ষ
```python
# margin-এর দিক থেকে BUY/SELL validation একই রকম
# volume ও margin-এর requirement একই
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # দুই দিকের যেকোনোটি কাজ করার কথা
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Safe trading wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Open BUY position with validation."""
    # আগে যাচাই করুন
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"position খোলা যাচ্ছে না: {reason}")

    # position খুলুন
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# ব্যবহার
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"খোলা হয়েছে: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```

**পরামর্শ ২: Find maximum tradable volume**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Find maximum volume that can be opened."""
    volume = start_volume

    # সর্বোচ্চ মান খুঁজতে binary search করুন
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # অর্ধেক দিয়ে চেষ্টা করুন
        volume = volume / 2

    return 0.01  # Minimum

# ব্যবহার
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"সর্বোচ্চ volume: {max_vol} lots")
```

**পরামর্শ ৩: Pre-trade validation checklist**
```python
async def validate_trade(sugar, symbol, volume):
    """Complete trade validation."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # পরীক্ষা ১: symbol আছে কি না
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # ২ নম্বর যাচাই: position খোলা যাবে কি না
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # পরীক্ষা ৩: margin যাচাই
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"পর্যাপ্ত margin নেই: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# ব্যবহার
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"যাচাই: {message}")
print(f"যাচাইয়ের ধাপ: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 আরও দেখুন

- [calculate_required_margin](calculate_required_margin.md) - Calculate margin needed
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Check available margin
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Open BUY position
- [calculate_position_size](calculate_position_size.md) - নিরাপদ position size হিসাব করুন
