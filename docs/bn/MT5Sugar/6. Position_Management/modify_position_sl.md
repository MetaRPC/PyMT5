# position-এর শুধু Stop Loss পরিবর্তন করুন (`modify_position_sl`)

> **Sugar method:** position-এর শুধু Stop Loss পরিবর্তনের সহজ method।

**API-এর তথ্য:**

* **Method:** `sugar.modify_position_sl(ticket, sl)`
* **ফেরত দেয়:** পরিবর্তন সফল হলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | position-এর ticket number |
| `sl` | `float` | হ্যাঁ | - | নতুন Stop Loss price |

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

- শুধু Stop Loss price পরিবর্তন করে
- Take Profit অপরিবর্তিত রাখে
- `modify_position_sltp()`-এর সহজ wrapper
- শুধু SL পরিবর্তনের জন্য সহজ syntax

**গুরুত্বপূর্ণ আচরণ:**

- Take Profit অপরিবর্তিত থাকে
- broker-এর minimum stop level মানতে হবে
- position-এর দিক অনুযায়ী SL বৈধ হতে হবে
- ভেতরে `modify_position_sltp(ticket, sl=sl, tp=None)` call করে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar, sl parameter দিয়ে modify_position_sltp() call করে এবং tp=None রাখে
২. সম্পূর্ণ call chain-এর জন্য [modify_position_sltp](modify_position_sltp.md) দেখুন
৩. বর্তমান position-এর Take Profit value অপরিবর্তিত রাখা হয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## কখন ব্যবহার করবেন

**`modify_position_sl()` ব্যবহার করুন, যখন:**

- শুধু Stop Loss পরিবর্তন করতে চাইলে
- trailing stop strategy তৈরি করতে
- SL breakeven-এ সরাতে
- Take Profit অপরিবর্তিত রাখতে চাইলে

**ব্যবহার করবেন না, যখন:**

- SL ও TP দুটোই বদলাতে চাইলে (`modify_position_sltp()` ব্যবহার করুন)
- শুধু TP বদলাতে চাইলে (`modify_position_tp()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Move SL to Breakeven

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 30 pips profit হওয়া পর্যন্ত অপেক্ষা করুন
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL breakeven-এ সরান (TP আগের target-এই থাকবে)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL breakeven-এ সরানো হয়েছে: {entry_price}")
                break

        await asyncio.sleep(5)

```

### উদাহরণ ২: Tighten Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 50 pip SL-সহ position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"প্রাথমিক SL: {initial_sl}")

    # কিছুক্ষণ পর SL-এর দূরত্ব 30 pips করুন
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL কাছে আনা হয়েছে: {new_sl}")

```

### উদাহরণ ৩: Simple Trailing Stop

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # stop-কে price-এর সঙ্গে এগিয়ে নিন
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL শুধু ওপরে সরান
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL trailing করে সরানো হয়েছে: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Forgetting TP remains unchanged**
```python
# position-এর TP 1.0950 হলে সেটি 1.0950-এই থাকবে
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP মুছে যায়নি; 1.0950-এই আছে
```

**সমাধান:** TP-ও পরিবর্তন করতে `modify_position_sltp()` ব্যবহার করুন
```python
# দুটিই পরিবর্তন করুন
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**সাধারণ ভুল ২: Wrong SL direction**
```python
# 1.0850-এ BUY position
ticket = await sugar.buy_market()

# ERROR: SL entry price-এর ওপরে আছে
await sugar.modify_position_sl(ticket, sl=1.0900)  # Wrong direction
```

**সমাধান:** Remember BUY: SL below entry
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**সাধারণ ভুল ৩: Not checking return value**
```python
# broker-এর সীমা ইত্যাদির কারণে পরিবর্তন ব্যর্থ হতে পারে
await sugar.modify_position_sl(ticket, sl=1.0800)
# ব্যর্থ হলে SL বদলায়নি এমনও হতে পারে
```

**সমাধান:** Check return value
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL পরিবর্তন করা যায়নি")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Remove SL by setting to 0**
```python
# TP রেখে Stop Loss সরিয়ে দিন
await sugar.modify_position_sl(ticket, sl=0.0)
```

**পরামর্শ ২: সব position-এর SL একসঙ্গে পরিবর্তন করুন
```python
# সব position-এর stop breakeven-এ সরান
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL entry price-এ সরান
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"position #{pos.ticket}-এর stop breakeven-এ সরানো হয়েছে")
```

**পরামর্শ ৩: Incremental SL tightening**
```python
# price এগোলে ধীরে ধীরে SL কাছে আনুন
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressively tighter

for new_sl in stops:
    # SL কাছে আনার উপযুক্ত price movement-এর জন্য অপেক্ষা করুন
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL কাছে আনা হয়েছে: {new_sl}")
```

---

## 📚 আরও দেখুন

- [modify_position_tp](modify_position_tp.md) — শুধু Take Profit পরিবর্তন করুন
- [modify_position_sltp](modify_position_sltp.md) — SL ও TP দুটিই পরিবর্তন করুন
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP-সহ BUY position খুলুন
- [close_position](close_position.md) — position বন্ধ করুন
