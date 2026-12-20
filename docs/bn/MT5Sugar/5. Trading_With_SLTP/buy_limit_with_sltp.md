# SL/TP-সহ BUY LIMIT order দিন (`buy_limit_with_sltp`)

> **Sugar method:** Stop Loss ও Take Profit-সহ BUY LIMIT pending order দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | হ্যাঁ | `0.0` | limit price (বর্তমান ASK-এর নিচে হতে হবে) |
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

- বর্তমান price-এর নিচে BUY LIMIT order দেয়
- pending order-এ SL/TP set করে
- order পূরণ হলে SL/TP স্বয়ংক্রিয়ভাবে কার্যকর হয়
- নির্দিষ্ট price এবং entry থেকে pips—দুইভাবেই মান দেওয়া যায়

**গুরুত্বপূর্ণ আচরণ:**

- BUY LIMIT price বর্তমান ASK-এর নিচে হতে হবে
- SL/TP বর্তমান price নয়, entry price থেকে হিসাব হয়
- BUY: SL entry-এর নিচে, TP entry-এর ওপরে
- pips-এর হিসাব entry price-কে ভিত্তি ধরে হয়
- price নির্ধারিত level-এ না পৌঁছানো পর্যন্ত order pending থাকে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.buy_limit_with_sltp()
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
৩. entry price থেকে SL/TP হিসাব করে: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
৪. TMT5_ORDER_TYPE_BUY_LIMIT ও SL/TP-সহ OrderSendRequest তৈরি করে
৫. Service → Account → gRPC পথে order পাঠায়
৬. order ticket ফেরত দেয়; order pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`buy_limit_with_sltp()` ব্যবহার করুন, যখন:**

- কম price-এ কিনতে এবং স্বয়ংক্রিয় risk management ব্যবহার করতে চান
- আগে থেকে ঠিক করা SL/TP-সহ entry পরিকল্পনা করছেন
- সুরক্ষাসহ buy the dip strategy ব্যবহার করছেন
- market নড়াচড়ার আগেই order প্রস্তুত করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে entry দরকার (`buy_market_with_sltp()` ব্যবহার করুন)
- order পূরণ হলে SL/TP পরিবর্তন করতে চান
- price limit level-এ নাও পৌঁছাতে পারে

---

## 🔗 উদাহরণ

### উদাহরণ ১: pips-এ সুরক্ষাসহ কম price-এ BUY

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান ASK: 1.0850
    # 1.0840-এ SL/TP-সহ BUY LIMIT দিন
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips below 1.0840 entry
        tp_pips=100,  # 100 pips above 1.0840 entry
        comment="Buy dip protected"
    )

    print(f"1.0840-এ BUY LIMIT order: #{ticket}")
    print(f"পূরণ হলে: SL=1.0790, TP=1.0940")
```

### উদাহরণ ২: Support Level Entry

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # support level: 1.0820
    support = 1.0820

    # নির্দিষ্ট SL/TP-সহ support level-এ BUY LIMIT দিন
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips below support
        tp=support + 0.0100,  # TP 100 pips above
        comment="Support bounce"
    )

    print(f"support {support}-এ order: #{ticket}")
```

### উদাহরণ ৩: Grid Trading with Protection

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান ASK: 1.0850
    # নিচের price level-গুলোতে grid আকারে BUY LIMIT order দিন
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"{entry_price} দামে grid order #{ticket}")

    print(f"মোট grid order: {len(tickets)}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: SL/TP হিসাব করতে বর্তমান price ব্যবহার করা**
```python
# ভুল: বর্তমান price থেকে SL/TP হিসাব করা হচ্ছে
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: SL/TP বর্তমান price (1.0850) নয়, entry (1.0840)-এর তুলনায় নির্ধারণ করতে হবে
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # WRONG: Based on current price
    tp=ask + 0.0100   # WRONG: Based on current price
)
```

**সমাধান:** entry price থেকে SL/TP হিসাব করুন অথবা pips ব্যবহার করুন
```python
entry_price = 1.0840

# বিকল্প ১: pips ব্যবহার করুন (entry থেকে স্বয়ংক্রিয় হিসাব)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# বিকল্প ২: entry price থেকে হিসাব করুন
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # From entry
    tp=entry_price + 0.0100   # From entry
)
```

**সাধারণ ভুল ২: entry price বর্তমান ASK-এর ওপরে রাখা**
```python
# ERROR: BUY LIMIT বর্তমান price-এর নিচে হতে হবে
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Above current ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**সমাধান:** limit price যেন বর্তমান ASK-এর নিচে থাকে তা নিশ্চিত করুন
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (below)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**সাধারণ ভুল ৩: Forgetting SL/TP direction**
```python
# ERROR: SL entry-এর ওপরে আর TP নিচে (দিক উল্টো!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # WRONG: Above entry
    tp=1.0830   # WRONG: Below entry
)
```

**সমাধান:** BUY হলে SL entry-এর নিচে, TP ওপরে দিন
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Below entry
    tp=entry + 0.0100   # Above entry
)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: সহজে order দিতে pips ব্যবহার করুন**
```python
# pips দিলে entry থেকে সঠিক SL/TP স্বয়ংক্রিয়ভাবে হিসাব হয়
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Will be 1.0790
    tp_pips=100,  # Will be 1.0940
    comment="Clean setup"
)
```

**পরামর্শ ২: জানা level-এ আগে থেকেই order দিন**
```python
# economic calendar অনুযায়ী support: 1.0820
# market level-এ পৌঁছানোর আগে order দিন
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# price 1.0820-এ নামা পর্যন্ত order অপেক্ষায় থাকবে
```

**পরামর্শ ৩: পরে order-এর status পরীক্ষা করুন**
```python
# order দিন
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# পরে পরীক্ষা করুন order পূরণ হয়েছে কি না
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"order #{ticket} পূরণ হয়েছে; এখন এটি position")
        break

if not filled:
    print(f"order #{ticket} এখনও pending")
```

---

## 📚 আরও দেখুন

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SL/TP-সহ SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) — market price-এ SL/TP-সহ BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — SL/TP ছাড়া BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — order পূরণের পর SL/TP পরিবর্তন করুন
