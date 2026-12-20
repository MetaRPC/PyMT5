# ticket দিয়ে position খুঁজুন (`get_position_by_ticket`)

> **Sugar method:** ticket number দিয়ে নির্দিষ্ট position ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_position_by_ticket(ticket)`
* **ফেরত দেয়:** position object; না পেলে `None`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Input parameters

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | যে position খুঁজবেন তার ticket number |

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `PositionInfo \| None` | পাওয়া গেলে Position object, না পেলে `None` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- নির্দিষ্ট ticket number-এর position খোঁজে
- পেলে position-এর সম্পূর্ণ তথ্য ফেরত দেয়
- position না পেলে `None` ফেরত দেয়
- সব খোলা position খুঁজে দেখে

**গুরুত্বপূর্ণ আচরণ:**

- না পেলে exception না তুলে None ফেরত দেয়
- শুধু খোলা position খোঁজে (বন্ধ position নয়)
- প্রথম match ফেরত দেয় (ticket অনন্য)
- সব field-সহ সম্পূর্ণ position object

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. Sugar position_infos list ধরে একে একে যায়
৩. প্রতিটি pos.ticket-এর সঙ্গে দেওয়া ticket মেলায়
৪. মিলে গেলে position object ফেরত দেয়
৫. না মিললে None ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`get_position_by_ticket()` ব্যবহার করুন, যখন:**

- নির্দিষ্ট position-এর তথ্য দরকার
- আগের operation থেকে ticket number আছে
- নির্দিষ্ট position এখনও খোলা কি না যাচাই
- Monitoring specific trade

**ব্যবহার করবেন না, যখন:**

- সব position দরকার হলে (`get_open_positions()` ব্যবহার করুন)
- শুধু আছে কি না দেখতে চাইলে (`has_open_position()` ব্যবহার করুন)
- symbol অনুযায়ী position দরকার হলে (`get_positions_by_symbol()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Check Position Status

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position খুলুন
    ticket = await sugar.buy_market(volume=0.1)
    print(f"position খোলা হয়েছে #{ticket}")

    # পরে position-এর বিস্তারিত তথ্য নিন
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"position পাওয়া গেছে:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"#{ticket} নম্বরের position পাওয়া যায়নি (ইতিমধ্যে বন্ধ হয়েছে?)")
```

### উদাহরণ ২: Monitor Position Until Target

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position খুলুন
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"${target_profit} profit না হওয়া পর্যন্ত #{ticket} position পর্যবেক্ষণ করা হচ্ছে")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("position বন্ধ হয়েছে (SL/TP hit করেছে অথবা হাতে বন্ধ করা হয়েছে)")
            break

        print(f"বর্তমান profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("লক্ষ্যে পৌঁছেছে, position বন্ধ করা হচ্ছে")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### উদাহরণ ৩: Verify Multiple Positions

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # কয়েকটি position খুলুন
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # পরে যাচাই করুন যে সবগুলো এখনো খোলা আছে
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"এখনও খোলা: {len(still_open)}")
    print(f"Closed: {len(closed)}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Not checking for None**
```python
# ERROR: position বন্ধ হয়ে গেলে program crash করে
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**সমাধান:** Always check for None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("position পাওয়া যায়নি")
```

**সাধারণ ভুল ২: Using wrong ticket**
```python
# order দেওয়ার সময় পাওয়া ticket (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: pending order-এর ticket ও position-এর ticket এক নয়
position = await sugar.get_position_by_ticket(order_ticket)
# order পূরণ না হওয়া পর্যন্ত None ফেরত দেয়
```

**সমাধান:** order ও position-এর ticket আলাদা করে শনাক্ত করুন
```python
# limit order পূরণ হলে একই ticket-সহ position হয়ে যায়
order_ticket = await sugar.buy_limit(price=1.0840)

# order পূরণ হওয়া পর্যন্ত অপেক্ষা করুন...
# এরপর এটি position-এ রূপ নেয়
position = await sugar.get_position_by_ticket(order_ticket)
```

**সাধারণ ভুল ৩: tight loop-এ বারবার call করা**
```python
# অদক্ষ: বারবার সব position আনা
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # প্রতিটি iteration-এ সব position আনে
    await asyncio.sleep(0.1)  # 10 times per second!
```

**সমাধান:** Use reasonable polling interval
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Cache position data**

```python
# বারবার lookup করা এড়িয়ে চলুন
position = await sugar.get_position_by_ticket(ticket)

if position:
    # একাধিক কাজের জন্য cache করা data ব্যবহার করুন
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**পরামর্শ ২: Track position across operations**
```python
# position খুলে সেটি track করুন
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# কিছুক্ষণ পর
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moved {pips_moved:.1f} entry থেকে pips দূরত্ব")
```

**পরামর্শ ৩: Batch check multiple tickets**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # সব position পান once
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # memory-তে filter করুন
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# ব্যবহার
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(tickets)}টি ticket-এর মধ্যে {len(positions)}টি position পাওয়া গেছে")
```

---

## 📚 আরও দেখুন

- [get_open_positions](get_open_positions.md) - সব position পান
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filter by symbol
- [has_open_position](has_open_position.md) - position আছে কি না পরীক্ষা করুন
- [close_position](../6.%20Position_Management/close_position.md) - Close position
