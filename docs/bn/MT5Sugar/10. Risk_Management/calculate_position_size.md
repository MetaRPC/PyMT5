# হিসাব করুন Position Size (`calculate_position_size`)

> **Sugar method:** account-এর risk percentage ও stop loss অনুযায়ী উপযুক্ত position size হিসাব করে।

**API-এর তথ্য:**

* **Method:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **ফেরত দেয়:** lot-এ position size (float)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |
| `risk_percent` | `float` | হ্যাঁ | - | balance-এর তুলনায় risk-এর হার (যেমন 2% বোঝাতে 2.0) |
| `sl_pips` | `float` | হ্যাঁ | - | Stop Loss-এর দূরত্ব pips-এ |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `float` | symbol-এর সীমা অনুযায়ী সমন্বিত উপযুক্ত position size, lot-এ |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- নির্দিষ্ট risk percentage অনুযায়ী position size হিসাব করে
- প্রচলিত forex risk management formula ব্যবহার করে
- symbol-এর volume সীমা অনুযায়ী স্বয়ংক্রিয়ভাবে সমন্বয় করে
- order-এ ব্যবহারের উপযোগী volume ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- Formula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Pip value হিসাবের সূত্র: `point × 10 × contract_size`
- symbol-এর volume_step অনুযায়ী round করে
- volume_min ও volume_max-এর মধ্যে সীমাবদ্ধ রাখে
- বর্তমান account balance-এর ভিত্তিতে হিসাব করে

**Risk management formula:**

1. account currency-তে risk-এর পরিমাণ হিসাব করুন
2. 1 lot-এর pip value হিসাব করুন
3. volume হিসাব করুন = risk_amount / (sl_pips × pip_value)
4. round করে symbol-এর সীমার মধ্যে রাখুন

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**কলের ধাপ:**

1. বর্তমান balance পেতে Sugar get_balance() call করে
2. symbol-এর parameter পেতে Sugar get_symbol_info() call করে
3. Sugar balance ও risk_percent থেকে risk_amount হিসাব করে
4. Sugar point ও contract_size ব্যবহার করে pip_value হিসাব করে
5. Sugar formula ব্যবহার করে raw volume হিসাব করে
6. Sugar volume-কে volume_step অনুযায়ী round করে
7. Sugar volume_min ও volume_max-এর মধ্যে সীমাবদ্ধ রাখে
8. Returns final volume

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- ব্যবহার করে: get_balance (line 386), get_symbol_info (line 1615)

---

## কখন ব্যবহার করবেন

**`calculate_position_size()()` ব্যবহার করুন, যখন:**

- নির্দিষ্ট percentage-ভিত্তিক risk management বাস্তবায়ন করতে
- automated trading system তৈরি করা
- নিরাপদ position size হিসাব করা
- risk অনুযায়ী position size নির্ধারণ করা
- money management-এর নিয়ম মেনে চলা

**ব্যবহার করবেন না, যখন:**

- নির্দিষ্ট lot size ব্যবহার করা
- Manual position sizing
- stop loss ব্যবহার না করা
- আরও জটিল risk হিসাব দরকার হলে
- position size আগে থেকেই নির্ধারিত

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic 2% Risk Per Trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risk 2% per trade
    sl_pips = 50  # 50 pip stop loss

    # position size হিসাব করুন
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # account-এর তথ্য নিন
    balance = await sugar.get_balance()

    print(f"অ্যাকাউন্টের Balance: ${balance:.2f}")
    print(f"প্রতি trade-এ risk: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop Loss: {sl_pips} pips")
    print(f"Position size: {volume} lots")

    # হিসাব করা size দিয়ে order দিন
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"order দেওয়া হয়েছে: {ticket}")

# Output:
# অ্যাকাউন্টের Balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop Loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### উদাহরণ ২: Different Risk Levels

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # বিভিন্ন risk level পরীক্ষা করুন
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"এর position size, {symbol} with {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# 30 pip SL-সহ EURUSD-এর position size:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### উদাহরণ ৩: কম ও বেশি দূরত্বের Stop Loss তুলনা

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # বিভিন্ন stop loss দূরত্ব
    stop_losses = [20, 50, 100, 200]

    print(f"এই ঝুঁকিতে position size: {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Using points instead of pips**
```python
# ERROR: sl_pips-এ pips দিতে হয়, points নয়
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 20 pips-এর বদলে 200 pips ধরে হিসাব হবে, ফলে volume 10 গুণ কম হবে
```

**সমাধান:** Convert points to pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**সাধারণ ভুল ২: Not checking minimum volume**
```python
# SL খুব কাছাকাছি বা risk কম হলে volume ন্যূনতম সীমার চেয়ে কম হতে পারে
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# হিসাব 0.001 হলেও volume_min (0.01) ফেরত দেয়
```

**সমাধান:** Check what you get
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"সতর্কতা: ন্যূনতম volume ব্যবহার করা হচ্ছে {volume}")
    print("risk% বাড়ানো অথবা stop loss-এর দূরত্ব বাড়ানোর কথা বিবেচনা করুন")
```

**সাধারণ ভুল ৩: Balance changes during trading**
```python
# প্রাথমিক balance ধরে volume হিসাব করা হয়েছে
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# কয়েকটি trade-এর পর balance বদলে গেছে
# কিন্তু আগের volume হিসাবই ব্যবহার করা হচ্ছে
await sugar.buy_market("EURUSD", volume=volume)  # ঝুঁকি 2%-এর বেশি বা কম হতে পারে
```

**সমাধান:** Recalculate before each trade
```python
# প্রতিটি trade-এর আগে নতুন করে হিসাব করুন
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# সঙ্গে সঙ্গে এটি ব্যবহার করুন
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: যাচাই-সহ নিরাপদ position size নির্ধারণ**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calculate position size with validation."""
    # হিসাব করুন
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # সীমা নির্ধারণ করুন
    info = await sugar.get_symbol_info(symbol)

    # সর্বনিম্ন সীমায় আছে কি না পরীক্ষা করুন
    if volume == info.volume_min:
        print(f"WARNING: ন্যূনতম volume-এ আছে {volume}")
        print(f"প্রকৃত risk এর চেয়ে বেশি হতে পারে: {risk_pct}%")

    # সর্বোচ্চ সীমায় আছে কি না পরীক্ষা করুন
    if volume == info.volume_max:
        print(f"WARNING: সর্বোচ্চ volume-এ আছে {volume}")
        print(f"Risk ছাড়িয়ে গেছে {risk_pct}% - risk কমান অথবা SL-এর দূরত্ব বাড়ান")

    return volume

# ব্যবহার
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**পরামর্শ ২: Calculate actual dollar risk**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calculate and display dollar risk."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # symbol-এর তথ্য নিন
    info = await sugar.get_symbol_info(symbol)

    # হিসাব করুন pip value
    pip_value = info.point * 10 * info.contract_size

    # হিসাব করুন dollar risk
    dollar_risk = sl_pips * pip_value * volume

    print(f"Balance: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"প্রকৃত risk: ${dollar_risk:.2f}")

# ব্যবহার
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**পরামর্শ ৩: Multi-position risk allocation**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # ঝুঁকির পরিমাণ সমানভাবে ভাগ করুন
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# ব্যবহার
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# প্রতিটি position-এ 2% risk (3টি position-এ মোট 6%)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 আরও দেখুন

- [calculate_required_margin](calculate_required_margin.md) - position-এর margin হিসাব করুন
- [can_open_position](can_open_position.md) - position খোলা যাবে কি না যাচাই করুন
- [get_balance](../2.%20Account_Properties/get_balance.md) - Get account balance
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Get symbol parameters
