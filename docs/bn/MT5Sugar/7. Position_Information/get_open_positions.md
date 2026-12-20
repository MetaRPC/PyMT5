# সব খোলা position সংগ্রহ (`get_open_positions`)

> **Sugar method:** বর্তমানে খোলা সব position-এর list ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_open_positions()`
* **ফেরত দেয়:** position object-এর list
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_open_positions(self)
```

---

## 🔽 Input parameters

None

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `list[PositionInfo]` | সব খোলা position-এর list (না থাকলে খালি list) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- terminal থেকে বর্তমানে খোলা সব position আনে
- Python list হিসেবে ফেরত দেয়
- প্রতিটি position-এ ticket, symbol, volume, profit ইত্যাদির সম্পূর্ণ তথ্য থাকে
- কোনো position খোলা না থাকলে খালি list ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- সংক্ষিপ্ত তথ্য নয়, সম্পূর্ণ position object ফেরত দেয়
- খোলা position না থাকলে list খালি হতে পারে
- প্রতিটি position-এ ticket, symbol, type, volume, price_open, profit, sl, tp ইত্যাদি থাকে
- ডিফল্ট sort mode (0) অনুযায়ী সাজানো

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**কলের ধাপ:**

১. Sugar, sort_mode=0 দিয়ে Service.get_opened_orders() call করে
২. Service request-টি Account.opened_orders()-এ পাঠায়
৩. Account terminal-এ gRPC request পাঠায়
৪. terminal সব খোলা position ফেরত দেয়
৫. Sugar position_infos-কে Python list-এ রূপান্তর করে
৬. list ফেরত দেয় (খালি হতে পারে)

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## কখন ব্যবহার করবেন

**`get_open_positions()` ব্যবহার করুন, যখন:**

- সব position ধরে কাজ করতে
- position-এর বিস্তারিত তথ্য দেখা
- নিজস্ব filter তৈরি করতে
- সব active trade পর্যবেক্ষণ করতে

**ব্যবহার করবেন না, যখন:**

- শুধু সংখ্যা দরকার হলে (`count_open_positions()` ব্যবহার করুন)
- শুধু position আছে কি না দেখতে চাইলে (`has_open_position()` ব্যবহার করুন)
- শুধু নির্দিষ্ট position দরকার হলে (`get_position_by_ticket()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: List All Positions

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # সব position পান
    positions = await sugar.get_open_positions()

    if not positions:
        print("কোনো খোলা position নেই")
    else:
        print(f"খোলা position: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# খোলা position: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### উদাহরণ ২: Calculate Statistics

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # হিসাব করুন stats
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"মোট position: {len(positions)}")
        print(f"মোট Volume: {total_volume} lots")
        print(f"মোট Profit: ${total_profit:.2f}")
        print(f"লাভে আছে: {profitable}, ক্ষতিতে আছে: {losing}")
```

### উদাহরণ ৩: Close All Profitable Positions

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Closed #{pos.ticket} with ${pos.profit:.2f} profit")

    print(f"লাভে থাকা {closed_count}টি position বন্ধ করা হয়েছে")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: positions list কখনো খালি হয় না ধরে নেওয়া**
```python
# ERROR: position না থাকলে program crash করে
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**সমাধান:** list খালি কি না সব সময় পরীক্ষা করুন
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("কোনো position খোলা নেই")
```

**সাধারণ ভুল ২: Modifying while iterating**
```python
# ERROR: iterate করার সময় list পরিবর্তন করা
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration চলাকালে list পরিবর্তিত হতে পারে
```

**সমাধান:** list-এর copy-তে iterate করুন, অথবা আগে ticket-গুলো সংগ্রহ করুন
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**সাধারণ ভুল ৩: Not handling position types**
```python
# সব position-কে BUY ধরে নেওয়া
for pos in positions:
    # pos.type, SELL-ও হতে পারে!
    pass
```

**সমাধান:** Check position type
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Filter by multiple criteria**
```python
positions = await sugar.get_open_positions()

# EUR-এ লাভে থাকা বড় position খুঁজুন
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"EUR-এ লাভে থাকা বড় {len(eur_profitable)}টি position পাওয়া গেছে")
```

**পরামর্শ ২: Group by symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# symbol অনুযায়ী position-গুলো group করুন
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**পরামর্শ ৩: Sort by profit**

```python
positions = await sugar.get_open_positions()

# profit অনুযায়ী সাজান (বেশি থেকে কম)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("সেরা ফল করা symbol-গুলো:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 আরও দেখুন

- [get_position_by_ticket](get_position_by_ticket.md) - Get specific position
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filter by symbol
- [count_open_positions](count_open_positions.md) - Get position count
- [has_open_position](has_open_position.md) - position আছে কি না পরীক্ষা করুন
