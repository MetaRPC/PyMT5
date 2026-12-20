# সব position বন্ধ করুন (`close_all_positions`)

> **Sugar method:** সব খোলা position বন্ধ করে; চাইলে symbol অনুযায়ী filter করা যায়।

**API-এর তথ্য:**

* **Method:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **ফেরত দেয়:** বন্ধ হওয়া position-এর সংখ্যা (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | উল্লেখ করলে, শুধু এই symbol-এর position বন্ধ হবে |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | সফলভাবে বন্ধ হওয়া position-এর সংখ্যা |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- terminal থেকে সব খোলা position আনে
- একটি করে প্রতিটি position বন্ধ করে
- চাইলে symbol দিয়ে filter করে
- কিছু position বন্ধ না হলেও বাকিগুলো বন্ধ করার চেষ্টা চালায়

**গুরুত্বপূর্ণ আচরণ:**

- সফলভাবে বন্ধ হওয়া position-এর সংখ্যা ফেরত দেয়
- symbol দিলে সেই অনুযায়ী filter করে
- একটি position বন্ধে ব্যর্থ হলেও চালিয়ে যায় (error log হয়)
- position-এর তালিকা খালি হলেও নিরাপদে 0 ফেরত দেয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar, Service.get_opened_orders() call করে সব position আনে
২. Sugar position_infos list ধরে একে একে যায়
৩. symbol filter থাকলে অন্য symbol-এর position বাদ দেয়
৪. প্রতিটি position-এর জন্য ভেতরে close_position() call করে
৫. close_position True ফেরত দিলে সেটিকে সফল close হিসেবে গোনে
৬. কোনো close ব্যর্থ হলেও চালিয়ে যায় (error log করে)
৭. সফলভাবে বন্ধ হওয়া position-এর মোট সংখ্যা ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## কখন ব্যবহার করবেন

**`close_all_positions()` ব্যবহার করুন, যখন:**

- trading day/session শেষে position গুছিয়ে বন্ধ করতে
- জরুরি অবস্থায় সব position থেকে বের হতে
- strategy reset বা restart করতে
- পুরো account-এর risk management করতে

**ব্যবহার করবেন না, যখন:**

- নির্দিষ্ট position বন্ধ করতে চাইলে (`close_position()` ব্যবহার করুন)
- আংশিকভাবে বন্ধ করতে চাইলে (`close_position_partial()` ব্যবহার করুন)
- কিছু position খোলা রাখতে চাইলে

---

## 🔗 উদাহরণ

### উদাহরণ ১: Close All Positions (No Filter)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # কয়েকটি position খুলুন
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"খোলা position: #{ticket1}, #{ticket2}, #{ticket3}")

    # সব position বন্ধ করুন
    closed_count = await sugar.close_all_positions()

    print(f"{closed_count}টি position বন্ধ হয়েছে")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### উদাহরণ ২: Close Positions for Specific Symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # বিভিন্ন symbol-এ position খুলুন
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # শুধু EURUSD-এর position বন্ধ করুন
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"EURUSD-এর {eurusd_closed}টি position বন্ধ হয়েছে")
    print("GBPUSD-এর position এখনও খোলা")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### উদাহরণ ৩: End of Day Cleanup

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # দিনের trading logic...
    # (position খোলা, পর্যবেক্ষণ ইত্যাদি)

    # বিকেল ৫টায় সব position বন্ধ করুন
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("দিনের trading শেষ—সব position বন্ধ করা হচ্ছে")

            closed_count = await sugar.close_all_positions()
            print(f"{closed_count}টি position বন্ধ হয়েছে")

            # শেষ balance দেখান
            balance = await sugar.get_balance()
            print(f"শেষ balance: ${balance}")

            break

        await asyncio.sleep(60)  # Check every minute
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Expecting all positions to close**
```python
# কিছু position বন্ধ নাও হতে পারে
closed = await sugar.close_all_positions()

# ৫টি position থাকলেও হয়তো ৪টি বা ৩টি বন্ধ হবে
# (market condition-এর কারণে কিছু close ব্যর্থ হতে পারে)
```

**সমাধান:** Check return value and verify
```python
# বন্ধ করার আগে position-এর সংখ্যা নিন
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# সব position বন্ধ করুন
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"সতর্কতা: {initial_count}টির মধ্যে শুধু {closed_count}টি বন্ধ হয়েছে")
    # আবার চেষ্টা করুন অথবা কারণ খুঁজুন
```

**সাধারণ ভুল ২: Closing positions with pending orders**
```python
# close_all_positions() শুধু খোলা position বন্ধ করে, PENDING ORDER নয়
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # position খুলুন

closed = await sugar.close_all_positions()  # Only closes position
# pending order এখনও active আছে!
```

**সমাধান:** Cancel pending orders separately
```python
# position বন্ধ করুন
await sugar.close_all_positions()

# মনে রাখুন: close_all_positions() শুধু খোলা position বন্ধ করে; pending order
# এতে প্রভাব পড়ে না; service/account layer দিয়ে cancel করতে হবে।
```

**সাধারণ ভুল ৩: Not handling partial failures**
```python
# ৫টির মধ্যে ১টি ব্যর্থ হলে আপনার চোখ এড়িয়ে যেতে পারে
closed = await sugar.close_all_positions()
# কোনো বার্তা না দিয়ে চালিয়ে যায়; ৫-এর বদলে ৪ ফেরত দেয়
```

**সমাধান:** Log and check
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"{initial - closed}টি position বন্ধ করা যায়নি")

    # কোন position এখনও খোলা আছে পরীক্ষা করুন
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} এখনও খোলা")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Get total profit before closing**
```python
# সব বন্ধ করার আগে মোট profit/loss পরীক্ষা করুন
total_profit = await sugar.get_floating_profit()

print(f"মোট P&L: ${total_profit:.2f}")

# সব position বন্ধ করুন
closed = await sugar.close_all_positions()

print(f"${total_profit:.2f} P&L-সহ {closed}টি position বন্ধ হয়েছে")
```

**পরামর্শ ২: Close by symbol in sequence**
```python
# নিয়ন্ত্রণ সহজ করতে symbol ধরে position বন্ধ করুন
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: {count}টি position বন্ধ হয়েছে")
    total_closed += count

print(f"মোট বন্ধ হয়েছে: {total_closed}")
```

**পরামর্শ ৩: Retry on partial failure**
```python
# বাকি position বন্ধ করার জন্য আবার চেষ্টা করুন
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("সব position বন্ধ হয়েছে")
        break

    print(f"চেষ্টা {attempt + 1}: বাকি {remaining}টি position বন্ধ করা হচ্ছে")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("সব position বন্ধ হয়েছে")
        break

    await asyncio.sleep(2)  # Wait before retry
```

---

## 📚 আরও দেখুন

- [close_position](close_position.md) — ticket দিয়ে নির্দিষ্ট position বন্ধ করুন
- [close_position_partial](close_position_partial.md) — position-এর অংশবিশেষ বন্ধ করুন
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — মোট unrealized profit নিন
