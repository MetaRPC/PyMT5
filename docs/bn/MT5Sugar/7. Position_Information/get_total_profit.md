# মোট floating profit সংগ্রহ (`get_total_profit`)

> **Sugar method:** সব খোলা position-এর মোট unrealized profit/loss ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_total_profit()`
* **ফেরত দেয়:** মোট floating P&L float হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Input parameters

None

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `float` | account currency-তে মোট floating P&L (ধনাত্মক হলে লাভ, ঋণাত্মক হলে ক্ষতি) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- সব খোলা position-এর profit/loss যোগ করে
- মোট unrealized P&L ফেরত দেয়
- position না থাকলে 0.0 ফেরত দেয়
- account currency-তে হিসাব করা হয় (USD, EUR, etc.)

**গুরুত্বপূর্ণ আচরণ:**

- সব খোলা position অন্তর্ভুক্ত করে
- Positive = total profit
- Negative = total loss
- position না থাকলে 0.0 ফেরত দেয় (not None)
- শুধু floating (unrealized) P&L

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. Sugar position_infos ধরে একে একে যায়
৩. প্রতিটি position-এর pos.profit যোগ করে
4. Returns total sum

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`get_total_profit()` ব্যবহার করুন, যখন:**

- account-এর সামগ্রিক performance পর্যবেক্ষণ করতে
- loss বেশি হলে সব position বন্ধ করার risk management-এ
- দৈনিক profit/loss পর্যবেক্ষণ
- Account-wide P&L limits

**ব্যবহার করবেন না, যখন:**

- নির্দিষ্ট symbol-এর profit দরকার হলে (`get_profit_by_symbol()` ব্যবহার করুন)
- realized profit দরকার হলে history method ব্যবহার করুন
- floating profit property দরকার হলে (`get_floating_profit()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic P&L Check

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # মোট profit দেখুন
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"মোট Profit: ${total:.2f}")
    elif total < 0:
        print(f"মোট Loss: ${abs(total):.2f}")
    else:
        print("breakeven অথবা কোনো position নেই")
```

### উদাহরণ ২: Stop Loss All Positions

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # সব বন্ধ করুন if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Current P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"সর্বোচ্চ loss-এর সীমায় পৌঁছেছে (${total_profit:.2f}), সব position বন্ধ করা হচ্ছে")
            closed = await sugar.close_all_positions()
            print(f"{closed}টি position বন্ধ হয়েছে")
            break

        await asyncio.sleep(5)
```

### উদাহরণ ৩: Profit Target

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # একাধিক position খুলুন
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"মোট profit ${target_profit} হওয়া পর্যন্ত পর্যবেক্ষণ করা হচ্ছে...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"লক্ষ্য অর্জিত: ${total:.2f}")

            # সব বন্ধ করুন and lock in profit
            await sugar.close_all_positions()
            break

        print(f"Current: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Confusing with floating_profit property**
```python
# দুটোই একই কাজ করে, তবে syntax আলাদা
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# Account_Properties group-এর get_floating_profit() ব্যবহার করুন
```

**সাধারণ ভুল ২: Expecting None instead of 0**
```python
# position না থাকলে 0.0 ফেরত দেয়, not None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("Profit/loss আছে")
```

**সমাধান:** Compare explicitly
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("P&L নেই অথবা কোনো position নেই")
```

**সাধারণ ভুল ৩: Using for realized profit**
```python
# ERROR: get_total_profit() শুধু খোলা position দেখায়
# বন্ধ position-এর profit এতে অন্তর্ভুক্ত নয়
profit = await sugar.get_total_profit()
# এটি শুধু floating (unrealized) profit
```

**সমাধান:** realized profit জানতে history method ব্যবহার করুন
```python
# floating profit (খোলা position)
floating = await sugar.get_total_profit()

# realized profit (আজ বন্ধ হওয়া position)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Calculate profit percentage**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**পরামর্শ ২: Compare to margin used**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"margin-এর তুলনায় return: {return_on_margin:+.2f}%")
```

**পরামর্শ ৩: Log profit changes**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L পরিবর্তিত হয়েছে: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 আরও দেখুন

- [get_profit_by_symbol](get_profit_by_symbol.md) - নির্দিষ্ট symbol-এর profit
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit()-এর মতোই
- [get_open_positions](get_open_positions.md) - সব position পান
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - সব বন্ধ করুন
