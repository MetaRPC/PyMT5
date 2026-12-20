# position-এর SL/TP পরিবর্তন করুন (`modify_position_sltp`)

> **Sugar method:** খোলা position-এর Stop Loss এবং/অথবা Take Profit পরিবর্তন করে।

**API-এর তথ্য:**

* **Method:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **ফেরত দেয়:** পরিবর্তন সফল হলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | position-এর ticket number |
| `sl` | `Optional[float]` | না | `None` | নতুন Stop Loss price (বর্তমানটি রাখতে `None` দিন) |
| `tp` | `Optional[float]` | না | `None` | নতুন Take Profit price (বর্তমানটি রাখতে `None` দিন) |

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

- ticket দিয়ে বর্তমান position খুঁজে আনে
- Stop Loss এবং/অথবা Take Profit পরিবর্তন করে
- যে value পরিবর্তন করা হয়নি, সেটি আগের মতো রাখে
- terminal-এ পরিবর্তনটি যাচাই করে

**গুরুত্বপূর্ণ আচরণ:**

- বর্তমান SL বা TP অপরিবর্তিত রাখতে `None` দিন
- broker-এর minimum stop level মানতে হবে
- position-এর দিক অনুযায়ী SL/TP বৈধ হতে হবে
- পরিবর্তন ব্যর্থ হলে False ফেরত দেয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar, Service.get_opened_orders() দিয়ে সব position আনে
২. Sugar মিলে যাওয়া ticket-এর position খোঁজে
৩. position না পেলে ValueError তোলে
৪. নতুন value None হলে বর্তমান SL/TP রেখে দেয়
৫. ticket ও নতুন SL/TP-সহ OrderModifyRequest তৈরি করে
৬. Sugar Service.modify_order() call করে
৭. Service request-টি Account.order_modify()-এ পাঠায়
৮. returned_code == 10009 হলে True ফেরত দেয়, False otherwise

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## কখন ব্যবহার করবেন

**`modify_position_sltp()` ব্যবহার করুন, যখন:**

- position লাভে গেলে Stop Loss সমন্বয় করতে
- position খোলার পর Take Profit set করতে
- trailing stop strategy তৈরি করতে
- risk management সমন্বয় করতে

**ব্যবহার করবেন না, যখন:**

- শুধু SL পরিবর্তন করতে চাইলে (`modify_position_sl()` ব্যবহার করুন)
- শুধু TP পরিবর্তন করতে চাইলে (`modify_position_tp()` ব্যবহার করুন)
- position আগে থেকেই বন্ধ

---

## 🔗 উদাহরণ

### উদাহরণ ১: Add SL/TP to Existing Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন without SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"position খোলা হয়েছে: #{ticket}")

    # খোলার পর SL/TP যোগ করুন
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950   # Take Profit at 1.0950
    )

    if success:
        print("SL/TP সফলভাবে যোগ হয়েছে")
    else:
        print("SL/TP যোগ করা যায়নি")

```

### উদাহরণ ২: Move Stop Loss to Breakeven

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850-এ BUY position খুলুন
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # position পর্যবেক্ষণ করুন
    while True:
        current_price = await sugar.get_bid()

        # 30 pips profit হলে SL breakeven-এ সরান
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Move SL to entry (breakeven)
                tp=None          # Keep TP unchanged
            )

            if success:
                print("Stop Loss breakeven-এ সরানো হয়েছে")
                break

        await asyncio.sleep(5)

```

### উদাহরণ ৩: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY position খুলুন
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # প্রাথমিক SL set করুন
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # stop-কে price-এর সঙ্গে এগিয়ে নিন
    while True:
        current_price = await sugar.get_bid()

        # সবচেয়ে অনুকূল price update করুন
        if current_price > best_price:
            best_price = current_price

            # নতুন SL হিসাব করুন
            new_sl = best_price - trailing_distance

            # SL শুধু ওপরে সরান, never down
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL সরিয়ে নেওয়া হয়েছে: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Wrong SL/TP direction**
```python
# 1.0850-এ BUY position খোলা হয়েছে
ticket = await sugar.buy_market()

# ERROR: SL entry-এর ওপরে, TP নিচে (দিক উল্টো!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # WRONG: SL above entry
    tp=1.0800   # WRONG: TP below entry
)
# পরিবর্তনটি ব্যর্থ হওয়ার সম্ভাবনা আছে
```

**সমাধান:** মনে রাখুন, BUY হলে SL entry-এর নিচে এবং TP ওপরে
```python
# 1.0850-এ BUY position
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct: SL below entry
    tp=1.0950   # Correct: TP above entry
)
```

**সাধারণ ভুল ২: Not handling position not found**
```python
# position আগেই বন্ধ হয়েছে অথবা ticket বৈধ নয়
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**সমাধান:** Check position exists first
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"position {ticket} পাওয়া যায়নি")
```

**সাধারণ ভুল ৩: SL/TP বর্তমান price-এর খুব কাছে রাখা
```python
# broker-এর stop level-এর ন্যূনতম দূরত্ব 10 pips
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL মাত্র 2 pips দূরে, broker-এর minimum হলো 10
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Too close!
)
# False ফেরত দেয়
```

**সমাধান:** Respect broker's minimum stop level
```python
bid = await sugar.get_bid()

# broker-এর minimum দূরত্ব অন্তত রাখুন (যেমন 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips away
)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Modify only what you need**
```python
# শুধু SL পরিবর্তন করুন, TP অপরিবর্তিত রাখুন
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# শুধু TP পরিবর্তন করুন, SL অপরিবর্তিত রাখুন
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# দুটিই পরিবর্তন করুন
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**পরামর্শ ২: Remove SL/TP by setting to 0**
```python
# Stop Loss ও Take Profit সরিয়ে দিন
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**পরামর্শ ৩: Batch modify multiple positions**
```python
# সব position-এর SL পরিবর্তন করুন
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # লাভে থাকা সব position-এর SL breakeven-এ সরান
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Entry price
            tp=None
        )
        print(f"position #{pos.ticket}-এর stop breakeven-এ সরানো হয়েছে")
```

---

## 📚 আরও দেখুন

- [modify_position_sl](modify_position_sl.md) — শুধু Stop Loss পরিবর্তন করুন
- [modify_position_tp](modify_position_tp.md) — শুধু Take Profit পরিবর্তন করুন
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP-সহ BUY position খুলুন
- [close_position](close_position.md) — position বন্ধ করুন completely
