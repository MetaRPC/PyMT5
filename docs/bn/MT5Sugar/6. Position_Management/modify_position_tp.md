# position-এর শুধু Take Profit পরিবর্তন করুন (`modify_position_tp`)

> **Sugar method:** position-এর শুধু Take Profit পরিবর্তনের সহজ method।

**API-এর তথ্য:**

* **Method:** `sugar.modify_position_tp(ticket, tp)`
* **ফেরত দেয়:** পরিবর্তন সফল হলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | position-এর ticket number |
| `tp` | `float` | হ্যাঁ | - | নতুন Take Profit price |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | পরিবর্তন সফল হলে (return_code == 10009) `True`, নইলে `False` |

**যে error হতে পারে:**
- দেওয়া ticket-এর position না পাওয়া গেলে `ValueError`

---

## 🏛️ মূল কথা

**এটি যা করে:**

- শুধু Take Profit price পরিবর্তন করে
- Stop Loss অপরিবর্তিত রাখে
- `modify_position_sltp()`-এর সহজ wrapper
- শুধু TP পরিবর্তনের জন্য সহজ syntax

**গুরুত্বপূর্ণ আচরণ:**

- Stop Loss অপরিবর্তিত থাকে
- broker-এর minimum stop level মানতে হবে
- position-এর দিক অনুযায়ী TP বৈধ হতে হবে
- ভেতরে `modify_position_sltp(ticket, sl=None, tp=tp)` call করে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar, tp parameter দিয়ে modify_position_sltp() call করে এবং sl=None রাখে
২. সম্পূর্ণ call chain-এর জন্য [modify_position_sltp](modify_position_sltp.md) দেখুন
৩. বর্তমান position-এর Stop Loss value অপরিবর্তিত রাখা হয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## কখন ব্যবহার করবেন

**`modify_position_tp()` ব্যবহার করুন, যখন:**

- শুধু Take Profit পরিবর্তন করতে চাইলে
- profit target আরও দূরে সরাতে
- TP নেই এমন position-এ TP যোগ করতে
- Stop Loss অপরিবর্তিত রাখতে চাইলে

**ব্যবহার করবেন না, যখন:**

- SL ও TP দুটোই বদলাতে চাইলে (`modify_position_sltp()` ব্যবহার করুন)
- শুধু SL বদলাতে চাইলে (`modify_position_sl()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Add TP to Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন without TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # No TP initially
    )

    print(f"Position খোলা হয়েছে: #{ticket} শুধু SL-সহ")

    # পরে Take Profit যোগ করুন
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"{tp_price} price-এ TP যোগ হয়েছে")

```

### উদাহরণ ২: Extend Profit Target

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # কম ঝুঁকির TP-সহ position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"প্রাথমিক TP: {initial_tp} (50 pips)")

    # trend চলতে থাকলে TP বাড়ান
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP-এর দূরত্ব 100 pips করুন
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP-এর দূরত্ব বাড়িয়ে {new_tp} করা হয়েছে (100 pips)")

```

### উদাহরণ ৩: Dynamic TP Based on Volatility

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # সাম্প্রতিক price movement অনুযায়ী TP হিসাব করুন (সরলীকৃত উদাহরণ)
    # বাস্তবে ATR বা volatility মাপার অন্য পদ্ধতি ব্যবহার করুন
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # বর্তমান spread-এর ৩ গুণ দূরে TP set করুন
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamic TP {tp_price}-এ set করা হয়েছে")
        print(f"TP-এর দূরত্ব: {tp_distance:.5f}")

```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Forgetting SL remains unchanged**
```python
# position-এর SL 1.0800 হলে সেটি 1.0800-এই থাকবে
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL মুছে যায়নি; 1.0800-এই আছে
```

**সমাধান:** SL-ও পরিবর্তন করতে `modify_position_sltp()` ব্যবহার করুন
```python
# দুটিই পরিবর্তন করুন
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**সাধারণ ভুল ২: Wrong TP direction**
```python
# 1.0850-এ BUY position
ticket = await sugar.buy_market()

# ERROR: TP entry price-এর নিচে আছে
await sugar.modify_position_tp(ticket, tp=1.0800)  # Wrong direction
```

**সমাধান:** Remember BUY: TP above entry
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**সাধারণ ভুল ৩: Setting TP too close**
```python
# broker minimum distance বজায় রাখতে বলে
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP মাত্র 2 pips দূরে, broker-এর minimum হলো 10
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False ফেরত দেয়
```

**সমাধান:** Respect broker's minimum stop level
```python
bid = await sugar.get_bid()

# broker-এর minimum দূরত্ব অন্তত রাখুন (যেমন 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Remove TP by setting to 0**
```python
# SL রেখে Take Profit সরিয়ে দিন
await sugar.modify_position_tp(ticket, tp=0.0)
```

**পরামর্শ ২: position size অনুযায়ী TP নির্ধারণ করুন
```python
# position বড় হলে TP কাছে রাখুন (risk কমাতে)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # বড় position: কম ঝুঁকির TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # ছোট position: বেশি দূরের TP (100 pips)
        tp = pos.price_open + 0.0100

    # BUY position-এর ক্ষেত্রে
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**পরামর্শ ৩: Progressive TP adjustment**
```python
# position লাভে এগোলে TP আরও দূরে সরান
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive targets

for new_tp in tps:
    # price বর্তমান TP-এর কাছে আসা পর্যন্ত অপেক্ষা করুন
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP-এর দূরত্ব বাড়িয়ে {new_tp} করা হয়েছে")
```

---

## 📚 আরও দেখুন

- [modify_position_sl](modify_position_sl.md) — শুধু Stop Loss পরিবর্তন করুন
- [modify_position_sltp](modify_position_sltp.md) — SL ও TP দুটিই পরিবর্তন করুন
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP-সহ BUY position খুলুন
- [close_position](close_position.md) — position বন্ধ করুন
