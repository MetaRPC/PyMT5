# SL/TP-সহ BUY position খুলুন (`buy_market_with_sltp`)

> **Sugar method:** একটি call-এ Stop Loss ও Take Profit-সহ market price-এ BUY position খোলে।

**API-এর তথ্য:**

* **Method:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ফেরত দেয়:** position-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | ট্রেডিংয়ের symbol (উল্লেখ না করলে default ব্যবহৃত হয়) |
| `volume` | `float` | না | `0.01` | lot-এ position-এর volume |
| `sl` | `Optional[float]` | না | `None` | Stop Loss-এর নির্দিষ্ট price |
| `tp` | `Optional[float]` | না | `None` | Take Profit-এর নির্দিষ্ট price |
| `sl_pips` | `Optional[float]` | না | `None` | Stop Loss-এর দূরত্ব pips-এ (`sl`-এর বিকল্প) |
| `tp_pips` | `Optional[float]` | না | `None` | Take Profit-এর দূরত্ব pips-এ (`tp`-এর বিকল্প) |
| `comment` | `str` | না | `""` | order comment (terminal-এ দেখা যায়) |
| `magic` | `int` | না | `0` | order শনাক্ত করার Magic number |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | position-এর ticket number (unique identifier) |

**যে error হতে পারে:**

- `ValueError` symbol উল্লেখ না করলে এবং default set না থাকলে
- `RuntimeError` order execute করতে ব্যর্থ হলে (returned_code != 10009)

---

## 🏛️ মূল কথা

**এটি যা করে:**

- বর্তমান ASK price-এ BUY position খোলে
- Stop Loss ও Take Profit স্বয়ংক্রিয়ভাবে set করে
- নির্দিষ্ট price এবং pips—দুইভাবেই মান দেওয়া যায়
- symbol-এর point value ব্যবহার করে pips থেকে SL/TP হিসাব করে

**গুরুত্বপূর্ণ আচরণ:**

- BUY: SL entry-এর নিচে, TP entry-এর ওপরে
- নির্দিষ্ট price (`sl`, `tp`) অথবা pips (`sl_pips`, `tp_pips`)—দুইভাবেই মান দেওয়া যায়
- pips-এর হিসাব: `price ± (pips × point × 10)`
- pips দিলে symbol info সংগ্রহ করে
- Default slippage: 10 points

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar বর্তমান tick (ASK price) সংগ্রহ করে
২. sl_pips বা tp_pips দিলে point value জানতে symbol info আনে
৩. SL/TP price হিসাব করে: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
৪. stop_loss ও take_profit field-সহ OrderSendRequest তৈরি করে
৫. Service → Account → gRPC পথে order পাঠায়
৬. সফল হলে ticket number ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`buy_market_with_sltp()` ব্যবহার করুন, যখন:**

- entry থেকেই risk management দরকার (SL/TP আবশ্যক)
- price হিসাব না করে pips-এ SL/TP set করতে চান
- নির্দিষ্ট risk/reward-সহ automated strategy তৈরি করছেন
- position খোলার সঙ্গে সঙ্গেই সুরক্ষা দিতে চান

**ব্যবহার করবেন না, যখন:**

- পরে SL/TP যোগ করতে চাইলে `buy_market()` চালিয়ে `modify_position_sltp()` ব্যবহার করুন
- order পরিবর্তনের জটিল logic দরকার হলে
- শুরুতে SL/TP দেওয়া বাধ্যতামূলক নয়

---

## 🔗 উদাহরণ

### উদাহরণ ১: Using Pips (Recommended)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL ও 100 pips TP-সহ BUY খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips below entry
        tp_pips=100,  # Take Profit 100 pips above entry
        comment="1:2 risk/reward"
    )

    print(f"BUY position খোলা হয়েছে: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### উদাহরণ ২: Using Absolute Prices

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price নিন
    ask = await sugar.get_ask()  # 1.0850

    # নির্দিষ্ট SL/TP price-সহ BUY position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950,  # Take Profit at 1.0950
        comment="Support/Resistance levels"
    )

    print(f"{ask} দামে BUY")
    print(f"SL: 1.0800, TP: 1.0950")
```

### উদাহরণ ৩: ঝুঁকি ব্যবস্থাপনার কৌশল

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # নির্দিষ্ট risk: account balance-এর 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # 50 pip SL অনুযায়ী volume হিসাব করুন
    # EURUSD-এর ক্ষেত্রে: 0.1 lot-এ 1 pip ≈ $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplified

    # 1:2 risk/reward-সহ position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (balance-এর 1%, মোট ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: pips ও price একসঙ্গে গুলিয়ে ফেলা**
```python
# ERROR: sl/tp-এর সঙ্গে sl_pips/tp_pips একসঙ্গে ব্যবহার করবেন না
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # Pips
)
# দুটোই ব্যবহৃত হবে; tp_pips, tp-এর value বদলে দেবে
```

**সমাধান:** নির্দিষ্ট price অথবা pips—যেকোনো একটি ব্যবহার করুন, দুটো একসঙ্গে নয়
```python
# বিকল্প ১: সব দূরত্ব pips-এ দিন
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# বিকল্প ২: সব price নির্দিষ্ট করে দিন
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**সাধারণ ভুল ২: BUY-এর জন্য SL/TP-এর দিক উল্টো রাখা**
```python
# ERROR: SL entry-এর ওপরে আর TP নিচে (দিক উল্টো!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # WRONG: SL above entry
    tp=1.0800   # WRONG: TP below entry
)
# order ব্যর্থ হতে পারে অথবা সঙ্গে সঙ্গে কার্যকর হতে পারে
```

**সমাধান:** মনে রাখুন, BUY হলে SL নিচে এবং TP ওপরে
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct: SL below entry (50 pips)
    tp=1.0950   # Correct: TP above entry (100 pips)
)
```

**সাধারণ ভুল ৩: SL/TP entry-এর খুব কাছে রাখা**
```python
# ERROR: broker-এর minimum stop level মানা হয়নি
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Too close (broker min is 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**সমাধান:** broker-এর minimum stop level যাচাই করুন
```python
# যুক্তিসংগত দূরত্বে SL/TP দিন
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Above broker minimum
    tp_pips=40
)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Quick 1:2 risk/reward ratio**
```python
# 1:2 R/R পেতে TP, SL-এর দ্বিগুণ রাখুন
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**পরামর্শ ২: বিভিন্ন symbol-এ একইভাবে risk নির্ধারণ করতে pips ব্যবহার করুন
```python
# বিভিন্ন symbol-এ একই pip value ব্যবহার করা যায়
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} position: #{ticket}")
```

**পরামর্শ ৩: প্রকৃত risk amount হিসাব করুন
```python
# trade-এর আগে dollar-এ প্রকৃত risk যাচাই করুন
sl_pips = 50
volume = 0.1

# EURUSD-এর ক্ষেত্রে: 0.1 lot-এ 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"{volume} lot-এ {sl_pips} pip SL দিলে risk: ${risk_dollars}")

if risk_dollars <= 100:  # Max risk check
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 আরও দেখুন

- [sell_market_with_sltp](sell_market_with_sltp.md) — SL/TP-সহ SELL position খুলুন
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — SL/TP-সহ BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) — SL/TP ছাড়া BUY position খুলুন
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — position খোলার পর SL/TP পরিবর্তন করুন
