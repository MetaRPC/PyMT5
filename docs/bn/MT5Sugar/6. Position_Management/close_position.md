# সম্পূর্ণ position বন্ধ করুন (`close_position`)

> **Sugar method:** একটি call-এ ticket number দিয়ে খোলা position বন্ধ করে।

**API-এর তথ্য:**

* **Method:** `sugar.close_position(ticket: int)`
* **ফেরত দেয়:** সফল হলে `True`, নইলে `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | হ্যাঁ | - | যে position বন্ধ করবেন তার ticket number |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | position বন্ধ হলে (return_code == 10009) `True`, নইলে `False` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- ticket number দিয়ে সম্পূর্ণ position বন্ধ করে
- স্বয়ংক্রিয়ভাবে বিপরীত market order তৈরি করে (BUY→SELL, SELL→BUY)
- সফলতা boolean হিসেবে জানায়
- terminal থেকে পাওয়া return code যাচাই করে

**গুরুত্বপূর্ণ আচরণ:**

- BUY position BID price-এ SELL দিয়ে বন্ধ হয়
- SELL position ASK price-এ BUY দিয়ে বন্ধ হয়
- বন্ধ করতে ব্যর্থ হলে exception না তুলে False ফেরত দেয়
- সফল হলে terminal থেকে position সরিয়ে ফেলা হয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

১. Sugar ticket-সহ OrderCloseRequest তৈরি করে
২. Sugar Service.close_order() call করে
৩. Service request-টি Account.order_close()-এ পাঠায়
৪. Account terminal-এ gRPC request পাঠায়
৫. terminal position বন্ধ করতে বিপরীত market order তৈরি করে
৬. Sugar return_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
৭. সফল হলে True, ব্যর্থ হলে False ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## কখন ব্যবহার করবেন

**`close_position()` ব্যবহার করুন, যখন:**

- position পুরোপুরি বন্ধ করতে চাইলে
- নিজে profit নিতে বা loss কমাতে
- জরুরি অবস্থায় position বন্ধ করতে
- trading session শেষে position গুছিয়ে বন্ধ করতে

**ব্যবহার করবেন না, যখন:**

- আংশিক close চাইলে (`close_position_partial()` ব্যবহার করুন)
- সব position বন্ধ করতে চাইলে (`close_all_positions()` ব্যবহার করুন)
- position আগে থেকেই বন্ধ

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Position Close

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"position খোলা হয়েছে: #{ticket}")

    # position বন্ধ করুন
    success = await sugar.close_position(ticket)

    if success:
        print(f"position #{ticket} সফলভাবে বন্ধ হয়েছে")
    else:
        print(f"position #{ticket} বন্ধ করা যায়নি")
```

### উদাহরণ ২: Close with Profit Check

```python
async def close_with_profit_check():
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

    # profit পর্যবেক্ষণ করুন
    while True:
        profit = await sugar.get_floating_profit()
        print(f"বর্তমান profit: ${profit:.2f}")

        # profit >= $50 বা loss >= $20 হলে position বন্ধ করুন
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"${profit:.2f} profit-এ position বন্ধ হয়েছে")
                break
            else:
                print("বন্ধ করা যায়নি, আবার চেষ্টা করছি...")

        await asyncio.sleep(5)
```

### উদাহরণ ৩: Close Multiple Positions

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # একাধিক position খুলুন
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"position {i+1}: #{ticket}")

    # প্রতিটি position বন্ধ করুন
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"#{ticket} বন্ধ হয়েছে")
        else:
            print(f"#{ticket} বন্ধ করা যায়নি")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Not checking return value**
```python
# ভুল: close সব সময় সফল হবে ধরে নেওয়া
await sugar.close_position(ticket)
# close ব্যর্থ হলে position এখনও খোলা থাকতে পারে!
```

**সমাধান:** Always check return value
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"position {ticket} বন্ধ করা যায়নি")
    # ব্যর্থতা সামলান (আবার চেষ্টা, alert ইত্যাদি)
```

**সাধারণ ভুল ২: আগেই বন্ধ position আবার বন্ধ করতে যাওয়া**
```python
# position বন্ধ করুন
await sugar.close_position(ticket)

# ERROR: আবার বন্ধ করার চেষ্টা হচ্ছে
await sugar.close_position(ticket)  # False ফেরত দেয়
```

**সমাধান:** Track closed positions
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# পরে বন্ধ করার আগে যাচাই করুন
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**সাধারণ ভুল ৩: Ignoring market conditions**
```python
# weekend-এ market বন্ধ থাকে
success = await sugar.close_position(ticket)  # False ফেরত দেয়
```

**সমাধান:** market hours যাচাই করুন অথবা market বন্ধ থাকার অবস্থা ঠিকভাবে সামলান
```python
success = await sugar.close_position(ticket)

if not success:
    # market বন্ধ, connection সমস্যা ইত্যাদি হতে পারে
    print("Close failed - check market status")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Use with try-except for robustness**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("position বন্ধ হয়েছে")
    else:
        print("close call False ফেরত দিয়েছে")

except Exception as e:
    print(f"position বন্ধ করতে exception হয়েছে: {e}")
```

**পরামর্শ ২: Combine with position profit check**
```python
# বন্ধ করার আগে শেষ profit-এর value নিন
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"${profit:.2f} profit-এ বন্ধ হয়েছে")
```

**পরামর্শ ৩: Close positions by magic number**
```python
# সব position নিন
positions_data = await sugar._service.get_opened_orders()

# নির্দিষ্ট magic number-যুক্ত position-গুলোই বন্ধ করুন
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"magic {magic_to_close}-এর position বন্ধ হয়েছে: #{pos.ticket}")
```

---

## 📚 আরও দেখুন

- [close_all_positions](close_all_positions.md) — সব খোলা position বন্ধ করুন
- [close_position_partial](close_position_partial.md) — position-এর অংশবিশেষ বন্ধ করুন
- [buy_market](../4.%20Simple_Trading/buy_market.md) — BUY position খুলুন
- [sell_market](../4.%20Simple_Trading/sell_market.md) — SELL position খুলুন
