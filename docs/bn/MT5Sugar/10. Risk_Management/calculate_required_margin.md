# হিসাব করুন Required Margin (`calculate_required_margin`)

> **Sugar method:** নির্দিষ্ট parameter-সহ position খুলতে প্রয়োজনীয় margin হিসাব করে।

**API-এর তথ্য:**

* **Method:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **ফেরত দেয়:** account-এর মুদ্রায় প্রয়োজনীয় margin (float)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |
| `volume` | `float` | হ্যাঁ | - | lot-এ position-এর volume |
| `order_type` | `Optional[int]` | না | `None` | order type enum (ডিফল্ট BUY) |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `float` | account-এর মুদ্রায় প্রয়োজনীয় margin (e.g., USD) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- position খুলতে প্রয়োজনীয় margin হিসাব করে
- MT5-এর অন্তর্নির্মিত margin হিসাব ব্যবহার করে
- leverage ও symbol-এর বৈশিষ্ট্য বিবেচনায় নেয়
- account currency-তে পরিমাণ ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- type উল্লেখ না করলে BUY order ধরে
- বর্তমান market price ব্যবহার করে (BUY-এর জন্য ASK, SELL-এর জন্য BID)
- Calculation: `margin = (volume × contract_size × price) / leverage`
- Service layer এড়িয়ে সরাসরি Account call করে
- MT5 থেকে প্রকৃত প্রয়োজনীয় margin ফেরত দেয়

**সূত্র:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**কলের ধাপ:**

1. বর্তমান price পেতে Sugar Service.get_symbol_tick() call করে
2. Sugar order_type অনুযায়ী price নির্ধারণ করে (BUY-এর জন্য ASK, SELL-এর জন্য BID)
3. Sugar symbol, type, volume ও price-সহ OrderCalcMarginRequest তৈরি করে
4. Sugar Service থেকে Account instance নেয়
5. Sugar সরাসরি Account.order_calc_margin() call করে
6. Account margin হিসাবের gRPC request পাঠায়
7. Terminal সঠিক margin requirement হিসাব করে
8. float হিসেবে margin মান ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## কখন ব্যবহার করবেন

**`calculate_required_margin()()` ব্যবহার করুন, যখন:**

- trade-এর আগে যথেষ্ট margin আছে কি না পরীক্ষা করতে
- সর্বোচ্চ কত বড় position নেওয়া সম্ভব তা হিসাব করতে
- Risk management calculations
- Pre-trade validation
- Margin level monitoring

**ব্যবহার করবেন না, যখন:**

- সঠিক margin দরকার না হলে (আনুমানিক হিসাব ব্যবহার করুন)
- আনুমানিক margin আগে থেকেই জানা
- Not margin-constrained
- Performance is critical

---

## 🔗 উদাহরণ

### উদাহরণ ১: Check Margin Before Trading

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # হিসাব করুন required margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # ব্যবহারযোগ্য margin দেখুন
    free_margin = await sugar.get_free_margin()

    print(f"প্রয়োজনীয় margin: ${margin_needed:.2f}")
    print(f"উপলভ্য margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("যথেষ্ট margin আছে — position খোলা হচ্ছে")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"order খোলা হয়েছে: {ticket}")
    else:
        print("পর্যাপ্ত margin নেই")
        shortage = margin_needed - free_margin
        print(f"ঘাটতি: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### উদাহরণ ২: Calculate Maximum Affordable Volume

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ব্যবহারযোগ্য margin দেখুন
    free_margin = await sugar.get_free_margin()

    print(f"উপলভ্য margin: ${free_margin:.2f}")

    # সর্বোচ্চ volume খুঁজতে binary search করুন
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol-এর step অনুযায়ী round করুন
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"সর্বোচ্চ সম্ভব volume: {best_volume} lots")
    print(f"প্রয়োজনীয় margin: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### উদাহরণ ৩: বিভিন্ন symbol-এর margin তুলনা

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"এর জন্য প্রয়োজনীয় margin:{volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # ব্যবহারযোগ্য margin দেখুন
    free_margin = await sugar.get_free_margin()
    print(f"\nউপলভ্য margin: ${free_margin:.2f}")

    # সবচেয়ে কম margin লাগে এমন symbol খুঁজুন
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\ntrade করতে সবচেয়ে কম খরচ: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Not accounting for existing positions**
```python
# ERROR: free margin-এ খোলা position-এর margin আগে থেকেই বিবেচিত
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# এটাই সঠিক — খোলা position-এর কারণে free_margin আগেই কমে গেছে
if margin_needed <= free_margin:
    # খোলা নিরাপদ
```

**সাধারণ ভুল ২: Using old margin calculation**
```python
# ERROR: price বদলালে margin-ও বদলায়
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# margin-এর হিসাবটি এখন পুরোনো
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**সমাধান:** Calculate immediately before trading
```python
# trade-এর ঠিক আগে নতুন করে margin হিসাব করুন
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # সঙ্গে সঙ্গে execute করুন
    await sugar.buy_market("EURUSD", volume=1.0)
```

**সাধারণ ভুল ৩: Ignoring order_type parameter**
```python
# বেশিরভাগ ক্ষেত্রে BUY/SELL-এর margin একই
# তবে কিছু symbol-এ দিকভেদে margin আলাদা হতে পারে

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# default হিসেবে BUY ব্যবহৃত হয়
```

**সমাধান:** প্রয়োজন হলে order type উল্লেখ করুন
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY-এর ক্ষেত্রে
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL-এর ক্ষেত্রে
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Margin checker helper**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Check if sufficient margin for position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"পর্যাপ্ত margin নেই: need ${margin_needed:.2f}, "
            f"আছে ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# ব্যবহার
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"খোলা যাচ্ছে না: {e}")
```

**পরামর্শ ২: Calculate margin level after trade**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Show how margin level would change after trade."""
    # বর্তমান অবস্থা
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # অতিরিক্ত প্রয়োজনীয় margin হিসাব করুন
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # trade-এর পরের state অনুকরণ করুন
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("বর্তমান state:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Free margin: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nখোলার পর {volume} lot {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Free margin: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nসতর্কতা: Margin Level 100%-এর নিচে নেমে যাবে!")

# ব্যবহার
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**পরামর্শ ৩: লক্ষ্য margin level বজায় রাখার উপযুক্ত volume বের করুন**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calculate volume that maintains target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # সর্বোচ্চ কত অতিরিক্ত margin ব্যবহার করা যাবে হিসাব করুন
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"margin level ইতিমধ্যে লক্ষ্যের নিচে")
        return 0.0

    # binary search পদ্ধতিতে volume খুঁজুন
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol-এর step অনুযায়ী round করুন
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# ব্যবহার
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"200% margin level বজায় রাখতে নিরাপদ volume: {volume} lots")
```

---

## 📚 আরও দেখুন

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Get available margin
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - margin level-এর শতকরা হার দেখুন
- [can_open_position](can_open_position.md) - position খোলা যাবে কি না যাচাই করুন
- [calculate_position_size](calculate_position_size.md) - risk অনুযায়ী position size হিসাব করুন
