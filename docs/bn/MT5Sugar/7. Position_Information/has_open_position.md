# খোলা position আছে কি না পরীক্ষা (`has_open_position`)

> **Sugar method:** কোনো position খোলা আছে কি না দ্রুত পরীক্ষা করে; চাইলে symbol দিয়ে filter করা যায়।

**API-এর তথ্য:**

* **Method:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **ফেরত দেয়:** position থাকলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Input parameters

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | symbol দিয়ে filter করুন (None হলে যেকোনো symbol পরীক্ষা হবে) |

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `bool` | filter-এর সঙ্গে মেলে এমন position থাকলে `True`, নইলে `False` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- কোনো position খোলা আছে কি না পরীক্ষা করে
- চাইলে symbol দিয়ে filter করে
- boolean (True/False) ফেরত দেয়
- সম্পূর্ণ তথ্য না এনেই কার্যকরভাবে পরীক্ষা করে

**গুরুত্বপূর্ণ আচরণ:**

- symbol না দিলে যেকোনো খোলা position আছে কি না দেখে
- symbol দিলে শুধু সেই symbol-এর position দেখে
- symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর আলাদা করে বিবেচনা করা হয়
- position না থাকলে False ফেরত দেয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. symbol না দিলে position_infos-এর length > 0 কি না দেখে
৩. symbol দিলে অন্তত একটি position মেলে কি না দেখে
৪. পেলে True, নইলে False ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`has_open_position()` ব্যবহার করুন, যখন:**

- operation-এর আগে position আছে কি না দ্রুত দেখতে
- কোনো action-এর আগে position নেই কি না যাচাই করতে
- position অনুযায়ী conditional logic চালাতে
- Pre-flight checks

**ব্যবহার করবেন না, যখন:**

- position-এর সংখ্যা দরকার হলে (`count_open_positions()` ব্যবহার করুন)
- position-এর তথ্য দরকার হলে (`get_open_positions()` ব্যবহার করুন)
- নির্দিষ্ট position দরকার হলে (`get_position_by_ticket()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Check Before Opening

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # কোনো position খোলা না থাকলেই শুধু নতুনটি খুলুন
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"position খোলা হয়েছে #{ticket}")
    else:
        print("খোলা position আছে, তাই এ ধাপ বাদ দেওয়া হচ্ছে")
```

### উদাহরণ ২: Symbol-Specific Check

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # নির্দিষ্ট symbol পরীক্ষা করুন
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD position: {'Yes' if has_eurusd else 'No'}")
    print(f"GBPUSD position: {'Yes' if has_gbpusd else 'No'}")

    # EURUSD position না থাকলেই শুধু খুলুন
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### উদাহরণ ৩: Wait Until All Closed

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # সব বন্ধ করুন positions
    await sugar.close_all_positions()

    print("সব position বন্ধ হওয়ার জন্য অপেক্ষা করা হচ্ছে...")

    # কোনো position বাকি না থাকা পর্যন্ত অপেক্ষা করুন
    while await sugar.has_open_position():
        print("এখনো খোলা position আছে...")
        await asyncio.sleep(2)

    print("সব position বন্ধ হয়েছে")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Case-sensitive symbol**
```python
# ERROR: symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর গুরুত্বপূর্ণ
has_pos = await sugar.has_open_position("eurusd")
# position-এর symbol "EURUSD" হলে False ফেরত দেয়
```

**সমাধান:** symbol বড় হাতের অক্ষরে লিখুন
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**সাধারণ ভুল ২: Confusing with count**
```python
# has_open_position count নয়, bool ফেরত দেয়
if await sugar.has_open_position():
    # position-এর সংখ্যা জানা যায় না
    pass
```

**সমাধান:** সংখ্যা জানতে count ব্যবহার করুন
```python
count = await sugar.count_open_positions()
print(f"{count}টি position আছে")
```

**সাধারণ ভুল ৩: Not awaiting (async method)**
```python
# ERROR: Forgetting await
if sugar.has_open_position():  # Missing await
    pass
```

**সমাধান:** Always await async methods
```python
if await sugar.has_open_position():
    pass
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Quick pre-check pattern**
```python
# কাজের আগে পরীক্ষা করা একটি প্রচলিত পদ্ধতি
if await sugar.has_open_position("EURUSD"):
    print("EURUSD-এ ইতিমধ্যে ট্রেড চলছে")
else:
    # নতুন position খোলা নিরাপদ
    await sugar.buy_market("EURUSD", volume=0.1)
```

**পরামর্শ ২: Multiple symbol check**
```python
# একাধিক symbol দক্ষভাবে পরীক্ষা করুন
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: trading")
    else:
        print(f"{symbol}: flat")
```

**পরামর্শ ৩: Use as assertion**
```python
# পরীক্ষা করার আগে নিশ্চিত করুন কোনো position খোলা নেই
assert not await sugar.has_open_position(), "Must start with no positions"

# পরীক্ষার logic চালান
ticket = await sugar.buy_market(volume=0.01)

# position খোলা হয়েছে কি না নিশ্চিত করুন
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 আরও দেখুন

- [count_open_positions](count_open_positions.md) - Get position count
- [get_open_positions](get_open_positions.md) - সব position পান
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol-এর position পান
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - সব বন্ধ করুন
