# সর্বনিম্ন Stop Level পাওয়া (`get_min_stop_level`)

> **Sugar method:** Stop Loss ও Take Profit-এর জন্য অনুমোদিত ন্যূনতম দূরত্ব points-এ ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_min_stop_level(symbol)`
* **ফেরত দেয়:** ন্যূনতম stop level points-এ (integer)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | ন্যূনতম stop level points-এ (0 হলে কোনো সীমা নেই) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- price ও SL/TP-এর মধ্যে অনুমোদিত ন্যূনতম দূরত্ব বের করে
- মান points-এ ফেরত দেয় (pips-এ নয়)
- SL/TP বসানো যাচাই করতে ব্যবহৃত হয়
- Broker-defined restriction

**গুরুত্বপূর্ণ আচরণ:**

- ন্যূনতম সীমা না থাকলে 0 ফেরত দেয়
- মান points-এ (EURUSD: 1 point = 0.00001)
- SL ও TP—দুটির জন্য একই ন্যূনতম দূরত্ব প্রযোজ্য
- open price থেকে নয়, বর্তমান price থেকে মাপা হয়
- এই সীমা না মানলে trade reject হতে পারে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**কলের ধাপ:**

1. Sugar SYMBOL_TRADE_STOPS_LEVEL property-সহ Service.get_symbol_integer() call করে
2. Service অনুরোধটি Account.symbol_info_integer()-এ পাঠায়
3. Account property enum-সহ gRPC request পাঠায়
4. Terminal symbol-এর ন্যূনতম stop level আনে
5. points-এ integer মান ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## কখন ব্যবহার করবেন

**`get_min_stop_level()()` ব্যবহার করুন, যখন:**

- order দেওয়ার আগে SL/TP যাচাই করতে
- নিরাপদ SL/TP distance হিসাব করা
- order যাচাইয়ের logic তৈরি করা
- automated trading-এ error প্রতিরোধ করতে
- broker-এর শর্ত অনুযায়ী SL/TP সামঞ্জস্য করতে

**ব্যবহার করবেন না, যখন:**

- broker-এর কোনো সীমা নেই (তবু 0 ফেরত আসে)
- ন্যূনতম level আগে থেকেই জানা আছে
- order-এ SL/TP ব্যবহার করছেন না
- SL/TP ছাড়া শুধু market order দিচ্ছেন

---

## 🔗 উদাহরণ

### উদাহরণ ১: Check Minimum Stop Level

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ন্যূনতম stop level বের করুন
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: ন্যূনতম stop level-এর কোনো সীমা নেই")
    else:
        print(f"{symbol}: ন্যূনতম stop level = {min_level} points")

        # points-কে price-এ রূপান্তর করতে symbol info নিন
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"SL/TP-এর ন্যূনতম দূরত্ব: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: সর্বনিম্ন stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### উদাহরণ ২: Validate SL/TP Before Order

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # বর্তমান price ও ন্যূনতম level নিন
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # কাঙ্ক্ষিত SL price থেকে 10 points দূরে
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # যাচাই করুন
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL price-এর খুব কাছে")
        print(f"কাঙ্ক্ষিত দূরত্ব: {desired_sl_points} points")
        print(f"ন্যূনতম দূরত্ব: {min_level} points")

        # সর্বনিম্ন মান অনুযায়ী সমন্বয় করুন
        adjusted_sl = bid - (min_level * info.point)
        print(f"সামঞ্জস্য করা SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL যাচাই সফল হয়েছে")

        # order দেওয়া নিরাপদ
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### উদাহরণ ৩: Safe SL/TP Calculator

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get requirements
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # ব্যবহারকারী 50 pips SL/TP চান
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # সর্বনিম্ন মানের সঙ্গে তুলনা করুন
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"broker-এর ন্যূনতম সীমা অনুযায়ী {desired_pips} থেকে {actual_points/10} pips-এ সমন্বয় করা হয়েছে")

    # BUY order-এর SL/TP হিসাব করুন
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # order দিন
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"order দেওয়া হয়েছে: {ticket}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Confusing points and pips**
```python
# ERROR: min_level pips-এ নয়, points-এ
min_level = await sugar.get_min_stop_level("EURUSD")
# 2 pips নয়, 20 points ফেরত দেয়

# 20 points-এর বদলে SL 20 pips দূরে নির্ধারণ করা
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**সমাধান:** Use points directly
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# সঠিক: min_level আগে থেকেই points-এ আছে
sl = bid - (min_level * info.point)
```

**সাধারণ ভুল ২: Not checking for zero**
```python
# ন্যূনতম সীমা সব সময় আছে ধরে নেওয়া
min_level = await sugar.get_min_stop_level("EURUSD")

# 0 ফেরত এলে ন্যূনতম দূরত্ব প্রয়োজন নেই
# validation logic ব্যর্থ হতে পারে
if desired_points < min_level:  # Always False if min_level=0
    print("খুব কাছে")
```

**সমাধান:** Check for zero explicitly
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"খুব কাছে, minimum is {min_level} points")
```

**সাধারণ ভুল ৩: বর্তমান price-এর বদলে open price ব্যবহার করা**
```python
# ERROR: ন্যূনতম দূরত্ব open price নয়, বর্তমান price থেকে মাপা হয়
open_price = 1.08500
sl = open_price - (min_level * info.point)

# বর্তমান price সরে গেলে এই SL ন্যূনতম সীমা ভঙ্গ করতে পারে
```

**সমাধান:** সব সময় বর্তমান market price ব্যবহার করুন
```python
# BUY position-এর ক্ষেত্রে (BID-এর সঙ্গে যাচাই করুন)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL position-এর ক্ষেত্রে (ASK-এর সঙ্গে যাচাই করুন)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: SL/TP validator helper**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validate SL/TP meet minimum distance requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # No restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL পরীক্ষা করুন
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL খুব কাছে: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP পরীক্ষা করুন
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP খুব কাছে: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# ব্যবহার
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**পরামর্শ ২: Auto-adjust to minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Ensure SL/TP meets minimum requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    # কাঙ্ক্ষিত ও ন্যূনতম মানের মধ্যে বড়টি ব্যবহার করুন
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"broker-এর ন্যূনতম সীমা অনুযায়ী {desired_points} থেকে {actual_points} points-এ সমন্বয় করা হয়েছে")

    return actual_points

# ব্যবহার
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**পরামর্শ ৩: points-কে price-এ রূপান্তর করার helper**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calculate SL/TP prices ensuring minimum distance."""
    # ন্যূনতম মান নিন এবং সমন্বয় করুন
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# ব্যবহার
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 আরও দেখুন

- [get_symbol_info](get_symbol_info.md) - point value-সহ symbol parameter নিন
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP-সহ BUY খুলুন
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - position-এর SL/TP পরিবর্তন করুন
