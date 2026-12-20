# BUY LIMIT order দিন (`buy_limit`)

> **Sugar method:** বর্তমান price-এর নিচে কেনার জন্য BUY LIMIT pending order দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | ট্রেডিংয়ের symbol (উল্লেখ না করলে default ব্যবহৃত হয়) |
| `volume` | `float` | না | `0.01` | lot-এ order-এর volume |
| `price` | `float` | হ্যাঁ | `0.0` | limit price (বর্তমান ASK-এর নিচে হতে হবে) |
| `comment` | `str` | না | `""` | order comment (terminal-এ দেখা যায়) |
| `magic` | `int` | না | `0` | order শনাক্ত করার Magic number |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | order-এর ticket number (অনন্য identifier) |

**যে error হতে পারে:**

- `ValueError` symbol উল্লেখ না করলে এবং default set না থাকলে
- `RuntimeError` order দিতে ব্যর্থ হলে (returned_code != 10009)

---

## 🏛️ মূল কথা

**এটি যা করে:**

- pending BUY LIMIT order তৈরি করে
- ASK price নির্ধারিত level-এ নেমে এলে order কার্যকর হয়
- কার্যকর হলে স্বয়ংক্রিয়ভাবে BUY position-এ রূপ নেয়
- কার্যকর বা cancel না হওয়া পর্যন্ত order pending থাকে

**গুরুত্বপূর্ণ আচরণ:**

- BUY LIMIT price বর্তমান ASK-এর নিচে হতে হবে
- নির্ধারিত price বা তার চেয়ে ভালো price-এ order execute হয়
- কম price-এ কেনার জন্য ব্যবহৃত হয় (buy the dip)
- slippage প্রয়োগ হয় না (limit order নির্ধারিত price-এই পূরণ হয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.buy_limit()
    ↓ OrderSendRequest তৈরি করে
MT5Service.place_order()
    ↓ call করে
MT5Account.order_send()
    ↓ gRPC protobuf request পাঠায়
TradingHelperService.OrderSend()
    ↓ MT5 Terminal-এ যায়
```

**কলের ধাপ:**

১. Sugar, TMT5_ORDER_TYPE_BUY_LIMIT-সহ OrderSendRequest তৈরি করে
2. Sugar request-সহ Service.place_order() call করে
3. Service request-টি Account.order_send()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
6. result.order থেকে order ticket ফেরত দেয়
7. price নির্ধারিত level-এ না পৌঁছানো পর্যন্ত order terminal-এ pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`buy_limit()` ব্যবহার করুন, যখন:**

- আরও কম price-এ কেনার জন্য pullback-এর অপেক্ষা করছেন
- price নির্দিষ্ট level-এ পৌঁছানোর আগেই entry পরিকল্পনা করছেন
- সঙ্গে সঙ্গে execute করে spread দিতে চান না
- buy the dip strategy ব্যবহার করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে position দরকার (`buy_market()` ব্যবহার করুন)
- বর্তমান price-এর ওপরে কিনতে চান (`buy_stop()` ব্যবহার করুন)
- price limit level-এ নাও পৌঁছাতে পারে (market order বিবেচনা করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Buy Limit Order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান ASK: 1.0850
    # বর্তমান price-এর নিচে 1.0840-এ BUY LIMIT দিন
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT order দেওয়া হয়েছে: #{ticket}")

# Output:
# BUY LIMIT order placed: #123456791
```

### উদাহরণ ২: একাধিক limit order (grid trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price: 1.0850
    # একাধিক level-এ BUY LIMIT order দিন
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"{price} দামে order #{ticket}")

    print(f"মোট {len(tickets)}টি order দেওয়া হয়েছে")
```

### উদাহরণ ৩: Conditional Limit Order

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price নিন
    ask = await sugar.get_ask()

    # বর্তমান price-এর ২০ pips নিচে limit order দিন
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips below

    # price যুক্তিসংগত কি না নিশ্চিত করুন
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"{limit_price} দামে BUY LIMIT set করা হয়েছে")
    else:
        print("হিসাব করা limit price বৈধ নয়")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Price above current ASK**
```python
# ERROR: BUY LIMIT বর্তমান price-এর নিচে হতে হবে
# বর্তমান ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**সমাধান:** limit price যেন বর্তমান ASK-এর নিচে থাকে তা নিশ্চিত করুন
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**সাধারণ ভুল ২: Wrong price format**
```python
# ERROR: price-এর বদলে pips ব্যবহার করা হয়েছে
ticket = await sugar.buy_limit(price=20)  # WRONG: 20 is not a price
```

**সমাধান:** pips নয়, প্রকৃত price ব্যবহার করুন
```python
# বর্তমান price নিন first
ask = await sugar.get_ask()  # 1.0850

# হিসাব করুন target price
target = ask - 0.0020  # 20 pips below for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: price-এর precision ঠিক রাখতে symbol-এর digits ব্যবহার করুন**
```python
# price-এ সঠিক সংখ্যক decimal place আছে কি না নিশ্চিত করুন
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# symbol-এর digits অনুযায়ী limit price round করুন
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**পরামর্শ ২: Monitor pending orders**
```python
# limit order দিন
ticket = await sugar.buy_limit(price=1.0840)

# order এখনও pending, নাকি পূরণ হয়েছে তা পরীক্ষা করুন
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"order {ticket} এখনও pending")
        break
else:
    print(f"order {ticket} পূরণ হয়েছে (এখন position)")
```

**পরামর্শ ৩: Combine with Stop Loss**
```python
# limit order দিন; পূরণ হলে SL যোগ করুন বা পরিবর্তন করুন
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# order পূরণ হওয়া পর্যন্ত অপেক্ষা করুন (এরপর position হবে)
# এরপর stop loss যোগ করুন
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("order এখনও পূরণ হয়নি")
```

---

## 📚 আরও দেখুন

- [sell_limit](sell_limit.md) — SELL LIMIT pending order দিন
- [buy_stop](buy_stop.md) — BUY STOP pending order দিন
- [buy_market](buy_market.md) - সঙ্গে সঙ্গে BUY position খুলুন
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP-সহ BUY LIMIT
