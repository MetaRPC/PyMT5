# symbol অনুযায়ী position সংগ্রহ (`get_positions_by_symbol`)

> **Sugar method:** নির্দিষ্ট symbol-এর সব position ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_positions_by_symbol(symbol)`
* **ফেরত দেয়:** symbol-এর position-এর list (খালি হতে পারে)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Input parameters

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (যেমন, "EURUSD") |

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `list[PositionInfo]` | symbol-এর position-এর list (না থাকলে খালি list) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- সব খোলা position-কে symbol অনুযায়ী filter করে
- মিলে যাওয়া position-এর list ফেরত দেয়
- কোনো match না থাকলে খালি list ফেরত দেয়
- symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর আলাদা করে বিবেচনা করা হয়

**গুরুত্বপূর্ণ আচরণ:**

- list ফেরত দেয় (খালি হতে পারে)
- symbol হুবহু মিলতে হবে
- BUY ও SELL—দুই ধরনের position-ই অন্তর্ভুক্ত
- একই symbol-এ একাধিক position থাকতে পারে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. Sugar position_infos-কে symbol দিয়ে filter করে
3. মিলে যাওয়া position-এর list ফেরত দেয়
4. কোনো match না থাকলে খালি list ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`get_positions_by_symbol()` ব্যবহার করুন, যখন:**

- নির্দিষ্ট symbol-এর position পরিচালনা করতে
- নির্দিষ্ট symbol-এর exposure হিসাব করা
- একটি symbol-এর সব position বন্ধ করতে
- Symbol-focused strategies

**ব্যবহার করবেন না, যখন:**

- সব position দরকার হলে (`get_open_positions()` ব্যবহার করুন)
- শুধু সংখ্যা দরকার হলে (`count_open_positions(symbol)` ব্যবহার করুন)
- শুধু position আছে কি না দেখতে চাইলে (`has_open_position(symbol)` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Get EURUSD Positions

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD-এর সব position নিন
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD-এ কোনো position নেই")
    else:
        print(f"EURUSD position: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD position: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### উদাহরণ ২: Close All Symbol Positions

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # GBPUSD-এর সব position নিন
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{symbol}-এর {len(positions)}টি position বন্ধ করা হচ্ছে...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Closed #{pos.ticket}")

    print(f"{len(positions)}টির মধ্যে {closed}টি position বন্ধ হয়েছে")
```

### উদাহরণ ৩: Symbol Exposure Analysis

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # হিসাব করুন net exposure
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # হিসাব করুন P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol}-এর exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Case sensitivity**
```python
# ERROR: symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর গুরুত্বপূর্ণ
positions = await sugar.get_positions_by_symbol("eurusd")
# position-এর symbol "EURUSD" হলে [] ফেরত দেয়
```

**সমাধান:** Use uppercase symbol names
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# অথবা
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**সাধারণ ভুল ২: list কখনো খালি হয় না ধরে নেওয়া**
```python
# ERROR: position না থাকলে program crash করে
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**সমাধান:** list খালি কি না পরীক্ষা করুন
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD-এ কোনো position নেই")
```

**সাধারণ ভুল ৩: Modifying while iterating**
```python
# ERROR: loop চলার সময় position বন্ধ করা হচ্ছে
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration চলাকালে list আপডেট হবে না
```

**সমাধান:** Collect tickets first
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Calculate net position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# net exposure হিসাব করুন (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"নেট LONG: {net} lots")
elif net < 0:
    print(f"নেট SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**পরামর্শ ২: Find largest position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"সবচেয়ে বড় position: #{largest.ticket} ({largest.volume} lot)")
```

**পরামর্শ ৩: একবারে সব symbol পরীক্ষা করুন**
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # symbol অনুযায়ী group করুন
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 আরও দেখুন

- [get_open_positions](get_open_positions.md) - সব position পান
- [get_position_by_ticket](get_position_by_ticket.md) - Get specific position
- [count_open_positions](count_open_positions.md) - symbol অনুযায়ী গুনুন
- [get_profit_by_symbol](get_profit_by_symbol.md) - Symbol profit
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - সব বন্ধ করুন for symbol
