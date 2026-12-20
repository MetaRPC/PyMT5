# SELL LIMIT order দিন (`sell_limit`)

> **Sugar method:** বর্তমান price-এর ওপরে বিক্রির জন্য SELL LIMIT pending order দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def sell_limit(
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
| `price` | `float` | হ্যাঁ | `0.0` | limit price (বর্তমান BID-এর ওপরে হতে হবে) |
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

- pending SELL LIMIT order তৈরি করে
- BID price নির্ধারিত level-এ উঠলে order কার্যকর হয়
- কার্যকর হলে স্বয়ংক্রিয়ভাবে SELL position-এ রূপ নেয়
- কার্যকর বা cancel না হওয়া পর্যন্ত order pending থাকে

**গুরুত্বপূর্ণ আচরণ:**

- SELL LIMIT price বর্তমান BID-এর ওপরে হতে হবে
- নির্ধারিত price বা তার চেয়ে ভালো price-এ order execute হয়
- বেশি price-এ বিক্রির জন্য ব্যবহৃত হয় (sell the rally)
- slippage প্রয়োগ হয় না (limit order নির্ধারিত price-এই পূরণ হয়)

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.sell_limit()
    ↓ OrderSendRequest তৈরি করে
MT5Service.place_order()
    ↓ call করে
MT5Account.order_send()
    ↓ gRPC protobuf request পাঠায়
TradingHelperService.OrderSend()
    ↓ MT5 Terminal-এ যায়
```

**কলের ধাপ:**

১. Sugar, TMT5_ORDER_TYPE_SELL_LIMIT-সহ OrderSendRequest তৈরি করে
2. Sugar request-সহ Service.place_order() call করে
3. Service request-টি Account.order_send()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
6. result.order থেকে order ticket ফেরত দেয়
7. price নির্ধারিত level-এ না পৌঁছানো পর্যন্ত order terminal-এ pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`sell_limit()` ব্যবহার করুন, যখন:**

- আরও বেশি price-এ বিক্রির জন্য rally-এর অপেক্ষা করছেন
- price নির্দিষ্ট level-এ পৌঁছানোর আগেই entry পরিকল্পনা করছেন
- price আগে বাড়বে, পরে কমবে—এমন আশা করছেন (sell the top)
- sell the rally strategy ব্যবহার করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে position দরকার (`sell_market()` ব্যবহার করুন)
- বর্তমান price-এর নিচে বিক্রি করতে চান (`sell_stop()` ব্যবহার করুন)
- price limit level-এ নাও পৌঁছাতে পারে (market order বিবেচনা করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Sell Limit Order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান BID: 1.0850
    # বর্তমান price-এর ওপরে 1.0860-এ SELL LIMIT দিন
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT order দেওয়া হয়েছে: #{ticket}")

# Output:
# SELL LIMIT order placed: #123456792
```

### উদাহরণ ২: Take Profit Targets

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # আগে BUY position খুলুন
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY position: #{buy_ticket}")

    # profit target হিসেবে SELL LIMIT order দিন
    # বর্তমান price: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"{price} দামে profit target #{ticket}")
```

### উদাহরণ ৩: Resistance Level Selling

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # জানা resistance level
    resistance = 1.0900

    # বর্তমান price
    bid = await sugar.get_bid()

    # price resistance-এর নিচে থাকলেই order দিন
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"resistance {resistance}-এ SELL LIMIT: #{ticket}")

        # resistance পর্যন্ত দূরত্ব
        pips_away = (resistance - bid) / 0.0001
        print(f"resistance {pips_away:.1f} pips দূরে")
    else:
        print("price ইতিমধ্যে resistance level-এর ওপরে")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Price below current BID**
```python
# ERROR: SELL LIMIT বর্তমান price-এর ওপরে হতে হবে
# বর্তমান BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**সমাধান:** limit price বর্তমান BID-এর ওপরে আছে কি না নিশ্চিত করুন
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (above current)
ticket = await sugar.sell_limit(price=limit_price)
```

**সাধারণ ভুল ২: Confusing with BUY close**
```python
# ভুল: SELL LIMIT-কে BUY position বন্ধ করার order ভাবা
buy_ticket = await sugar.buy_market()

# এতে BUY position বন্ধ হয় না
# এটি নতুন pending SELL LIMIT order তৈরি করে
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY position বন্ধ করতে এটি ব্যবহার করুন:
await sugar.close_position(buy_ticket)
```

**সাধারণ ভুল ৩: বর্তমান price থেকে অনেক দূরে order দেওয়া**
```python
# price অনেক দূরে হলে order কখনও পূরণ নাও হতে পারে
bid = await sugar.get_bid()  # 1.0850

# ৫০০ pips ওপরে order দিলে price সেখানে নাও পৌঁছাতে পারে
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# order অনির্দিষ্টকাল pending থাকতে পারে
```

**সমাধান:** Use realistic price targets
```python
bid = await sugar.get_bid()

# যুক্তিসংগত target: ২০–৫০ pips ওপরে
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Grid selling strategy**
```python
# বর্তমান price-এর ওপরে একাধিক SELL LIMIT order দিন
bid = await sugar.get_bid()

# প্রতি ১০ pips অন্তর grid তৈরি করুন
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid level {i}: {price}")
```

**পরামর্শ ২: Combine with support/resistance**
```python
# technical analysis অনুযায়ী resistance-এ order দিন
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# ওপরের সবচেয়ে কাছের resistance-এ SELL LIMIT দিন
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"resistance {level}-এ order দেওয়া হয়েছে")
        break
```

---

## 📚 আরও দেখুন

- [buy_limit](buy_limit.md) — BUY LIMIT pending order দিন
- [sell_stop](sell_stop.md) — SELL STOP pending order দিন
- [sell_market](sell_market.md) - সঙ্গে সঙ্গে SELL position খুলুন
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP-সহ SELL LIMIT
