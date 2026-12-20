# SL/TP-সহ SELL position খুলুন (`sell_market_with_sltp`)

> **Sugar method:** একটি call-এ Stop Loss ও Take Profit-সহ market price-এ SELL position খোলে।

**API-এর তথ্য:**

* **Method:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ফেরত দেয়:** position-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def sell_market_with_sltp(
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

- বর্তমান BID price-এ SELL position খোলে
- Stop Loss ও Take Profit স্বয়ংক্রিয়ভাবে set করে
- নির্দিষ্ট price এবং pips—দুইভাবেই মান দেওয়া যায়
- symbol-এর point value ব্যবহার করে pips থেকে SL/TP হিসাব করে

**গুরুত্বপূর্ণ আচরণ:**

- SELL: SL entry-এর ওপরে, TP entry-এর নিচে
- নির্দিষ্ট price (`sl`, `tp`) অথবা pips (`sl_pips`, `tp_pips`)—দুইভাবেই মান দেওয়া যায়
- pips-এর হিসাব: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- pips দিলে symbol info সংগ্রহ করে
- Default slippage: 10 points

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.sell_market_with_sltp()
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

১. Sugar বর্তমান tick (BID price) সংগ্রহ করে
২. sl_pips বা tp_pips দিলে point value জানতে symbol info আনে
৩. SL/TP price হিসাব করে: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
৪. stop_loss ও take_profit field-সহ OrderSendRequest তৈরি করে
৫. Service → Account → gRPC পথে order পাঠায়
৬. সফল হলে ticket number ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`sell_market_with_sltp()` ব্যবহার করুন, যখন:**

- entry থেকেই risk management দরকার (SL/TP আবশ্যক)
- price হিসাব না করে pips-এ SL/TP set করতে চান
- নির্দিষ্ট risk/reward-সহ automated strategy তৈরি করছেন
- নির্দিষ্ট risk রেখে price কমবে বলে আশা করছেন

**ব্যবহার করবেন না, যখন:**

- পরে SL/TP যোগ করতে চাইলে `sell_market()` চালিয়ে `modify_position_sltp()` ব্যবহার করুন
- order পরিবর্তনের জটিল logic দরকার হলে
- শুরুতে SL/TP দেওয়া বাধ্যতামূলক নয়

---

## 🔗 উদাহরণ

### উদাহরণ ১: Using Pips (Recommended)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pips SL ও 100 pips TP-সহ SELL খুলুন
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips above entry
        tp_pips=100,  # Take Profit 100 pips below entry
        comment="1:2 risk/reward"
    )

    print(f"SELL position খোলা হয়েছে: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### উদাহরণ ২: Using Absolute Prices

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price নিন
    bid = await sugar.get_bid()  # 1.0850

    # নির্দিষ্ট SL/TP price-সহ SELL position খুলুন
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss at 1.0900 (above entry)
        tp=1.0750,  # Take Profit at 1.0750 (below entry)
        comment="Resistance/Support levels"
    )

    print(f"{bid} দামে SELL")
    print(f"SL: 1.0900, TP: 1.0750")
```

### উদাহরণ ৩: Downtrend Strategy

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # downtrend চলছে কি না দেখুন (সরলীকৃত উদাহরণ)
    bid = await sugar.get_bid()

    # downtrend চলবে ধরে SELL position খুলুন
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tight stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL position: #{ticket}")
    print(f"ঝুঁকি/মুনাফার অনুপাত: 1:3")

    # position পর্যবেক্ষণ করুন
    floating_profit = await sugar.get_floating_profit()
    print(f"বর্তমান P&L: ${floating_profit:.2f}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: SELL-এর জন্য SL/TP-এর দিক উল্টো রাখা
```python
# ERROR: SL entry-এর নিচে আর TP ওপরে (দিক উল্টো!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # WRONG: SL below entry
    tp=1.0900   # WRONG: TP above entry
)
# order ব্যর্থ হতে পারে অথবা সঙ্গে সঙ্গে কার্যকর হতে পারে
```

**সমাধান:** মনে রাখুন, SELL হলে SL entry-এর ওপরে এবং TP নিচে দিন
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correct: SL above entry (50 pips)
    tp=1.0750   # Correct: TP below entry (100 pips)
)
```

**সাধারণ ভুল ২: BUY ও SELL-এর SL/TP logic গুলিয়ে ফেলা
```python
# BUY: SL নিচে, TP ওপরে
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips BELOW entry
    tp_pips=100  # 100 pips ABOVE entry
)

# SELL: SL ওপরে, TP নিচে (বিপরীত দিক!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ABOVE entry
    tp_pips=100  # 100 pips BELOW entry
)
```

**সাধারণ ভুল ৩: একাধিক trade-এ একই নির্দিষ্ট price ব্যবহার করা
```python
# ERROR: market price বদলে যাওয়ায় আগের SL/TP price আর বৈধ নেই
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# এক ঘণ্টা পরে price 1.0800-এ
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Still valid but very far (100 pips!)
    tp=1.0750   # Already hit! Order fails
)
```

**সমাধান:** একই নিয়মে দূরত্ব রাখতে pips ব্যবহার করুন
```python
# বর্তমান price যাই হোক, এটি কাজ করবে
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# পরেও সঠিকভাবে কাজ করবে
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: entry আরও ভালো হলে SELL position-এ trailing করুন
```python
# price কমতে থাকলে আরও ভালো entry-এর জন্য অপেক্ষা করুন
initial_bid = await sugar.get_bid()  # 1.0850

# ৬০ সেকেন্ড অপেক্ষা করুন
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# আরও ভালো entry (price কমেছে)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**পরামর্শ ২: Combine with resistance levels**
```python
# resistance-এ sell করুন, SL রাখুন resistance-এর ওপরে
resistance = 1.0900
bid = await sugar.get_bid()

# resistance-এর কাছাকাছি থাকলেই trade করুন
if abs(bid - resistance) < 0.0010:  # Within 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Sell at resistance"
    )
```

**পরামর্শ ৩: একাধিক position দিয়ে ধাপে ধাপে যোগ করুন
```python
# আলাদা TP level-সহ একাধিক SELL position খুলুন
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"ধাপে ধাপে মোট {len(tickets)}টি position খোলা হয়েছে")
```

---

## 📚 আরও দেখুন

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP-সহ BUY খুলুন
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SL/TP-সহ SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) — SL/TP ছাড়া SELL position খুলুন
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — position খোলার পর SL/TP পরিবর্তন করুন
