# position-এর অংশবিশেষ বন্ধ করুন (`close_position_partial`)

> **Sugar method:** নির্দিষ্ট volume-এর অংশবিশেষ position বন্ধ করে।

**API-এর তথ্য:**

* **Method:** `sugar.close_position_partial(ticket, volume)`
* **ফেরত দেয়:** আংশিকভাবে বন্ধ করা সফল হলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | position-এর ticket number |
| `volume` | `float` | হ্যাঁ | - | যে volume বন্ধ করবেন (position-এর volume-এর চেয়ে কম হতে হবে) |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | আংশিক close সফল হলে (return_code == 10009) `True`, নইলে `False` |

**যে error হতে পারে:**

- position না পাওয়া গেলে `ValueError`
- volume >= position volume হলে `ValueError`

---

## 🏛️ মূল কথা

**এটি যা করে:**

- খোলা position-এর নির্দিষ্ট volume বন্ধ করে
- বাকি volume একই position-এ থেকে যায়
- নির্দিষ্ট volume-এর জন্য বিপরীত market order তৈরি করে
- volume কমলেও আগের position-এর ticket একই থাকে

**গুরুত্বপূর্ণ আচরণ:**

- volume অবশ্যই position-এর মোট volume-এর কম হতে হবে
- BUY position BID price-এ SELL দিয়ে বন্ধ হয়
- SELL position ASK price-এ BUY দিয়ে বন্ধ হয়
- বাকি position-এর ticket number একই থাকে
- ডিফল্ট ১০ points slippage ব্যবহার করে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar সব position এনে মেলে এমন ticket খোঁজে
২. position না পেলে ValueError তোলে
৩. volume < position.volume কি না যাচাই করে (>= হলে error তোলে)
৪. বিপরীত order type নির্ধারণ করে (BUY→SELL, SELL→BUY)
৫. বর্তমান tick price আনে (SELL-এর জন্য BID, BUY-এর জন্য ASK)
৬. বিপরীত operation ও আংশিক volume-সহ OrderSendRequest তৈরি করে
৭. Service.place_order() দিয়ে order পাঠায়
৮. returned_code == 10009 হলে True ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`close_position_partial()` ব্যবহার করুন, যখন:**

- নির্দিষ্ট target-এ আংশিক profit নিতে
- ধাপে ধাপে position কমাতে
- position খোলা রেখেই exposure কমাতে
- ধাপে ধাপে exit strategy তৈরি করতে

**ব্যবহার করবেন না, যখন:**

- পুরো position বন্ধ করতে চাইলে (`close_position()` ব্যবহার করুন)
- volume position-এর volume-এর সমান বা বেশি হলে
- position আগে থেকেই বন্ধ

---

## 🔗 উদাহরণ

### উদাহরণ ১: Take Half Profit

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.1 lot-এর position খুলুন
    ticket = await sugar.buy_market(volume=0.10)
    print(f"position খোলা হয়েছে: #{ticket}, 0.10 lot")

    # profit হওয়া পর্যন্ত অপেক্ষা করুন (সরলীকৃত উদাহরণ)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # position-এর অর্ধেক বন্ধ করুন
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("0.05 lot বন্ধ হয়েছে, 0.05 lot বাকি আছে")
    else:
        print("আংশিক close ব্যর্থ হয়েছে")

```

### উদাহরণ ২: Tiered Exit Strategy

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 0.3 lot-এর position খুলুন
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"position: #{ticket}, {entry_price} দামে 0.30 lot")

    # ৩ ধাপে exit করুন
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # price target-এ পৌঁছানো পর্যন্ত অপেক্ষা করুন
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — {close_volume} lot বন্ধ হয়েছে")
                    break

            await asyncio.sleep(5)

    print("সব target পূরণ হয়েছে, position পুরোপুরি বন্ধ")

```

### উদাহরণ ৩: Risk Reduction on Profit

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position খুলুন
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 50 pips profit হলে 75% বন্ধ করুন, বাকি 25% চলতে দিন
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 0.15 lot (75%) বন্ধ করুন, 0.05 lot (25%) রাখুন
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("75% বন্ধ হয়েছে; বাকি 25% trailing stop-সহ খোলা থাকছে")

                # বাকি 0.05 lot-এর stop breakeven-এ সরান
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Volume too large**
```python
# position-এর volume 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# ERROR: 0.10 lot বা তার বেশি close করা যাবে না
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**সমাধান:** position-এর volume-এর চেয়ে কম volume বন্ধ করুন
```python
# পুরোটা নয়, অংশবিশেষ বন্ধ করুন
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**সাধারণ ভুল ২: Not tracking remaining volume**
```python
# 0.10 lot খুলুন
ticket = await sugar.buy_market(volume=0.10)

# 0.05 lot বন্ধ করুন
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: 0.06 lot বন্ধ করা যাবে না (বাকি আছে শুধু 0.05 lot)
await sugar.close_position_partial(ticket, volume=0.06)
```

**সমাধান:** Track or check remaining volume
```python
# বন্ধ করার আগে position-এর volume পরীক্ষা করুন
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"বাকি volume: {remaining}")

        # শুধু যতটুকু বাকি আছে ততটুকুই বন্ধ করুন
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**সাধারণ ভুল ৩: একাধিক partial close-এর পর volume update না করা**
```python
# 0.30 lot খুলুন
ticket = await sugar.buy_market(volume=0.30)

# ধাপে ধাপে বন্ধ করুন
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# ERROR: position পুরোপুরি বন্ধ; এই ticket দিয়ে আর আংশিক close করা যাবে না
await sugar.close_position_partial(ticket, 0.05)
```

**সমাধান:** Check if position still exists
```python
# প্রতিটি partial close-এর পর position এখনও আছে কি না যাচাই করুন
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # position এখনও খোলা আছে কি না পরীক্ষা করুন
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("position পুরোপুরি বন্ধ হয়েছে")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Scale out with percentage**
```python
# position-এর বর্তমান volume নিন
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # position-এর ৫০% বন্ধ করুন
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"50% বন্ধ হয়েছে: {close_volume} lot")
```

**পরামর্শ ২: Combine with SL adjustment**
```python
# আংশিক close করে বাকি অংশের SL breakeven-এ সরান
entry_price = 1.0850

# ৫০% বন্ধ করুন
await sugar.close_position_partial(ticket, volume=0.05)

# বাকি position-এর SL breakeven-এ সরান
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**পরামর্শ ৩: Pyramid exit strategy**
```python
# pyramid পদ্ধতিতে exit করুন (আগে বড় অংশ বন্ধ করুন)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Close half
    (0.10, "33%"),  # Close third of remaining
    (0.05, "17%")   # Let small amount run
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"{label} বন্ধ হয়েছে: {volume} lot")

    await asyncio.sleep(60)  # Wait between exits
```

---

## 📚 আরও দেখুন

- [close_position](close_position.md) — পুরো position বন্ধ করুন
- [close_all_positions](close_all_positions.md) — সব position বন্ধ করুন
- [modify_position_sltp](modify_position_sltp.md) — SL/TP পরিবর্তন করুন
- [buy_market](../4.%20Simple_Trading/buy_market.md) — BUY position খুলুন
