# SL/TP-সহ SELL LIMIT order দিন (`sell_limit_with_sltp`)

> **Sugar method:** Stop Loss ও Take Profit-সহ SELL LIMIT pending order দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | না | `0.01` | lot-এ order-এর volume |
| `price` | `float` | হ্যাঁ | `0.0` | limit price (বর্তমান BID-এর ওপরে হতে হবে) |
| `sl` | `Optional[float]` | না | `None` | Stop Loss-এর নির্দিষ্ট price |
| `tp` | `Optional[float]` | না | `None` | Take Profit-এর নির্দিষ্ট price |
| `sl_pips` | `Optional[float]` | না | `None` | entry থেকে Stop Loss-এর দূরত্ব pips-এ (`sl`-এর বিকল্প) |
| `tp_pips` | `Optional[float]` | না | `None` | entry থেকে Take Profit-এর দূরত্ব pips-এ (`tp`-এর বিকল্প) |
| `comment` | `str` | না | `""` | order comment (terminal-এ দেখা যায়) |
| `magic` | `int` | না | `0` | order শনাক্ত করার Magic number |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | order-এর ticket number (unique identifier) |

**যে error হতে পারে:**

- `ValueError` symbol উল্লেখ না করলে এবং default set না থাকলে
- `RuntimeError` order দিতে ব্যর্থ হলে (returned_code != 10009)

---

## 🏛️ মূল কথা

**এটি যা করে:**

- বর্তমান price-এর ওপরে SELL LIMIT order দেয়
- pending order-এ SL/TP set করে
- order পূরণ হলে SL/TP স্বয়ংক্রিয়ভাবে কার্যকর হয়
- নির্দিষ্ট price এবং entry থেকে pips—দুইভাবেই মান দেওয়া যায়

**গুরুত্বপূর্ণ আচরণ:**

- SELL LIMIT price বর্তমান BID-এর ওপরে হতে হবে
- SL/TP বর্তমান price নয়, entry price থেকে হিসাব হয়
- SELL: SL entry-এর ওপরে, TP entry-এর নিচে
- pips-এর হিসাব entry price-কে ভিত্তি ধরে হয়
- price নির্ধারিত level-এ না পৌঁছানো পর্যন্ত order pending থাকে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar entry price parameter যাচাই করে
২. sl_pips বা tp_pips দিলে point value জানতে symbol info আনে
৩. entry price থেকে SL/TP হিসাব করে: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
৪. TMT5_ORDER_TYPE_SELL_LIMIT ও SL/TP-সহ OrderSendRequest তৈরি করে
৫. Service → Account → gRPC পথে order পাঠায়
৬. order ticket ফেরত দেয়; order pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`sell_limit_with_sltp()` ব্যবহার করুন, যখন:**

- বেশি price-এ বিক্রি করতে এবং স্বয়ংক্রিয় risk management ব্যবহার করতে চান
- আগে থেকে ঠিক করা SL/TP-সহ entry পরিকল্পনা করছেন
- সুরক্ষাসহ sell the rally strategy ব্যবহার করছেন
- market নড়াচড়ার আগেই order প্রস্তুত করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে entry দরকার (`sell_market_with_sltp()` ব্যবহার করুন)
- order পূরণ হলে SL/TP পরিবর্তন করতে চান
- price limit level-এ নাও পৌঁছাতে পারে

---

## 🔗 উদাহরণ

### উদাহরণ ১: pips-এ সুরক্ষাসহ rally-তে SELL

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান BID: 1.0850
    # 1.0870-এ SL/TP-সহ SELL LIMIT দিন
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips above 1.0870 entry
        tp_pips=100,  # 100 pips below 1.0870 entry
        comment="Sell rally protected"
    )

    print(f"1.0870-এ SELL LIMIT order: #{ticket}")
    print(f"পূরণ হলে: SL=1.0920, TP=1.0770")
```

### উদাহরণ ২: Resistance Level Entry

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # resistance level: 1.0900
    resistance = 1.0900

    # নির্দিষ্ট SL/TP-সহ resistance level-এ SELL LIMIT দিন
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Resistance rejection"
    )

    print(f"resistance {resistance}-এ order: #{ticket}")
```

### উদাহরণ ৩: Profit Target Ladder

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # আগে SELL position খুলুন
    sell_ticket = await sugar.sell_market(volume=0.3)

    # এরপর profit target হিসেবে SELL LIMIT order দিন
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"{entry} দামে profit target #{ticket}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: entry price বর্তমান BID-এর নিচে রাখা**
```python
# ERROR: SELL LIMIT বর্তমান price-এর ওপরে হতে হবে
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Below current BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**সমাধান:** limit price যেন বর্তমান BID-এর ওপরে থাকে তা নিশ্চিত করুন
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**সাধারণ ভুল ২: SELL-এর জন্য SL/TP-এর দিক উল্টো রাখা**
```python
# ERROR: SL entry-এর নিচে আর TP ওপরে (দিক উল্টো!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # WRONG: Below entry
    tp=1.0900   # WRONG: Above entry
)
```

**সমাধান:** SELL হলে SL entry-এর ওপরে, TP নিচে দিন
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Above entry (1.0920)
    tp=entry - 0.0100   # Below entry (1.0770)
)
```

**সাধারণ ভুল ৩: entry-এর বদলে বর্তমান price থেকে হিসাব করা**
```python
# ভুল: SL/TP entry-এর বদলে বর্তমান price থেকে নির্ধারণ করা হচ্ছে
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # WRONG: From current (1.0900)
    tp=bid - 0.0100   # WRONG: From current (1.0750)
)
# order 1.0870-এ পূরণ হলে SL মাত্র 30 pips দূরে থাকবে!
```

**সমাধান:** pips ব্যবহার করুন অথবা entry price থেকে হিসাব করুন
```python
entry = 1.0870

# বিকল্প ১: pips ব্যবহার করুন (স্বয়ংক্রিয় হিসাব)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 entry থেকে pips দূরত্ব
    tp_pips=100   # 100 entry থেকে pips দূরত্ব
)

# বিকল্প ২: entry থেকে হিসাব করুন
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # From entry
    tp=entry - 0.0100   # From entry
)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: গুরুত্বপূর্ণ level-এ আগে থেকে order দিন
```python
# বাজার resistance-এ পৌঁছানোর আগেই order দিন
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"resistance level-এ {len(tickets)}টি order দেওয়া হয়েছে")
```

**পরামর্শ ২: entry থেকে দূরত্ব অনুযায়ী Dynamic SL দিন
```python
# target কাছে হলে SL কম দূরত্বে রাখুন
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Close target = tight SL
    (1.0880, 40),  # Medium target = medium SL
    (1.0900, 50)   # Far target = wider SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**পরামর্শ ৩: ধাপে ধাপে position বাড়ানোর সঙ্গে মিলিয়ে ব্যবহার করুন
```python
# ছোট position খুলুন, limit order দিয়ে পরে আরও যোগ করুন
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# price resistance-এ rally করলে আরও যোগ করুন
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips above
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"প্রাথমিক: #{initial}, অতিরিক্ত: #{add_on}")
```

---

## 📚 আরও দেখুন

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — SL/TP-সহ BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP-সহ market price-এ SELL করুন
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — SL/TP ছাড়া SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — order পূরণের পর SL/TP পরিবর্তন করুন
