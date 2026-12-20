# খোলা position গুনুন (`count_open_positions`)

> **Sugar method:** খোলা position-এর সংখ্যা ফেরত দেয়; চাইলে symbol দিয়ে filter করা যায়।

**API-এর তথ্য:**

* **Method:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **ফেরত দেয়:** position-এর সংখ্যা integer হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Input parameters

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | symbol দিয়ে filter করুন (None হলে সব গণনা হবে) |

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `int` | খোলা position-এর সংখ্যা (না থাকলে 0) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- খোলা position-এর সংখ্যা গণনা করে
- চাইলে symbol দিয়ে filter করে
- integer হিসেবে সংখ্যা ফেরত দেয়
- position না থাকলে 0 ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- symbol না দিলে সব position গোনে
- symbol দিলে শুধু সেই symbol-এর position গোনে
- symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর আলাদা করে বিবেচনা করা হয়
- সব সময় integer ফেরত দেয় (কখনো None নয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. symbol না দিলে len(position_infos) ফেরত দেয়
৩. symbol দিলে মিলে যাওয়া position গোনে
4. integer হিসেবে সংখ্যা ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`count_open_positions()` ব্যবহার করুন, যখন:**

- position-এর সংখ্যা জানতে
- সর্বোচ্চ position-এর সীমা নির্ধারণ করতে
- খোলা position-এর সংখ্যা পর্যবেক্ষণ করতে
- পরিসংখ্যান ও রিপোর্ট তৈরি করতে

**ব্যবহার করবেন না, যখন:**

- শুধু আছে কি না দেখতে চাইলে (`has_open_position()` ব্যবহার করুন)
- position-এর তথ্য দরকার হলে (`get_open_positions()` ব্যবহার করুন)
- নির্দিষ্ট position দরকার হলে (`get_position_by_ticket()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: খোলা position-এর সাধারণ গণনা

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # সব position গুনুন
    total = await sugar.count_open_positions()
    print(f"মোট খোলা position: {total}")

    # symbol অনুযায়ী গুনুন
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### উদাহরণ ২: সর্বোচ্চ position-এর সীমা নির্ধারণ

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # নতুন position খোলার আগে পরীক্ষা করুন
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"position খোলা হয়েছে #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"সর্বোচ্চ position-এর সীমায় পৌঁছেছে ({max_positions})")
```

### উদাহরণ ৩: প্রতিটি symbol-এর জন্য আলাদা সীমা

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD-এর position গুনুন
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} position খোলা হয়েছে ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol}-এর সর্বোচ্চ position-এর সীমায় পৌঁছেছে")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Case-sensitive symbol**
```python
# ERROR: symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর গুরুত্বপূর্ণ
count = await sugar.count_open_positions("eurusd")
# position-এর symbol "EURUSD" হলে 0 ফেরত দেয়
```

**সমাধান:** symbol বড় হাতের অক্ষরে লিখুন
```python
count = await sugar.count_open_positions("EURUSD")
```

**সাধারণ ভুল ২: Expecting None instead of 0**
```python
# count_open_positions 0 ফেরত দেয়, None নয়
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("খোলা position আছে")
```

**সমাধান:** সরাসরি তুলনা করুন, অথবা truthiness যাচাই করুন
```python
# দুটো পদ্ধতিই কাজ করে
if count > 0:
    print("খোলা position আছে")

if count:
    print("খোলা position আছে")
```

**সাধারণ ভুল ৩: count cache না করা**
```python
# অদক্ষ: loop-এর মধ্যে বারবার গণনা করা
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # প্রতিবার iteration-এ সব position আনে
        pass
```

**সমাধান:** একাধিকবার পরীক্ষা করলে গণনার ফল cache করুন
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # cache করা মান ব্যবহার করুন
        pass
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: position খোলার অবশিষ্ট সুযোগ পরীক্ষা**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """আর কতগুলো position খোলা যাবে তা বের করুন।"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# ব্যবহার
remaining = await get_remaining_capacity(sugar)
print(f"আরও {remaining}টি position খোলা যাবে")
```

**পরামর্শ ২: symbol অনুযায়ী position-এর বণ্টন বিশ্লেষণ**
```python
# বিভিন্ন symbol-এ position-এর বণ্টন বিশ্লেষণ করুন
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count}টি position")
```

**পরামর্শ ৩: নির্ধারিত সংখ্যা না হওয়া পর্যন্ত অপেক্ষা**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """position-এর সংখ্যা নির্ধারিত মানে পৌঁছানো পর্যন্ত অপেক্ষা করুন।"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current}টি position হয়েছে")
            break

        print(f"অপেক্ষা করা হচ্ছে... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 আরও দেখুন

- [has_open_position](has_open_position.md) - position আছে কি না পরীক্ষা করুন
- [get_open_positions](get_open_positions.md) - সব position পান
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol-এর position পান
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - সব বন্ধ করুন
