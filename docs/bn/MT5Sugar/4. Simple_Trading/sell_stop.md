# SELL STOP order দিন (`sell_stop`)

> **Sugar method:** বর্তমান price-এর নিচে বিক্রির জন্য SELL STOP pending order দেয় (breakdown entry)।

**API-এর তথ্য:**

* **Method:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def sell_stop(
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
| `price` | `float` | হ্যাঁ | `0.0` | stop price (বর্তমান BID-এর নিচে হতে হবে) |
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

- pending SELL STOP order তৈরি করে
- BID price নির্ধারিত level-এ নামলে order কার্যকর হয়
- কার্যকর হলে স্বয়ংক্রিয়ভাবে SELL position-এ রূপ নেয়
- কার্যকর বা cancel না হওয়া পর্যন্ত order pending থাকে

**গুরুত্বপূর্ণ আচরণ:**

- SELL STOP price বর্তমান BID-এর নিচে হতে হবে
- support ভেঙে price নিচে গেলে বিক্রির breakdown trading-এ ব্যবহৃত হয়
- stop price-এ পৌঁছালে market-এ execute হয় (ঠিক ওই price-এ হবে এমন নিশ্চয়তা নেই)
- trend-following ও support breakdown strategy-তে কাজে লাগে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.sell_stop()
    ↓ OrderSendRequest তৈরি করে
MT5Service.place_order()
    ↓ call করে
MT5Account.order_send()
    ↓ gRPC protobuf request পাঠায়
TradingHelperService.OrderSend()
    ↓ MT5 Terminal-এ যায়
```

**কলের ধাপ:**

১. Sugar, TMT5_ORDER_TYPE_SELL_STOP-সহ OrderSendRequest তৈরি করে
2. Sugar request-সহ Service.place_order() call করে
3. Service request-টি Account.order_send()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
6. result.order থেকে order ticket ফেরত দেয়
7. price stop level-এ না পৌঁছানো পর্যন্ত order pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`sell_stop()` ব্যবহার করুন, যখন:**

- support-এর নিচে breakdown-এ trade করতে চান
- downtrend অনুসরণ করে sell momentum নিতে চান
- price দিক নিশ্চিত করলেই entry নিতে চান
- breakdown strategy ব্যবহার করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে position দরকার (`sell_market()` ব্যবহার করুন)
- আরও বেশি price-এ বিক্রি করতে চান (`sell_limit()` ব্যবহার করুন)
- stop level-এ পৌঁছানোর আগেই price ঘুরে যেতে পারে
- range-bound market-এ (false breakdown-এর ঝুঁকি)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Breakdown Entry

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান BID: 1.0850
    # support level: 1.0830
    # support-এর নিচে SELL STOP দিন
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP order দেওয়া হয়েছে: #{ticket}")

# Output:
# SELL STOP order placed: #123456794
```

### উদাহরণ ২: Multiple Support Levels

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price: 1.0850
    # গুরুত্বপূর্ণ support level-গুলো
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # প্রতিটি support-এর সামান্য নিচে SELL STOP দিন
        stop_price = support - 0.0005  # 5 pips below

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"{stop_price} দামে SELL STOP: #{ticket}")

    print(f"মোট breakdown order: {len(tickets)}")
```

### উদাহরণ ৩: SELL STOP দিয়ে trend অনুসরণ

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান low নিন
    bid = await sugar.get_bid()

    # বর্তমান price-এর ২০ pips নিচে SELL STOP দিন
    # downtrend চলতে থাকলেই শুধু entry নেবে
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips below

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"{stop_price} দামে SELL STOP (downtrend নিশ্চিত হলে)")
    print(f"Order: #{ticket}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Price above current BID**
```python
# ERROR: SELL STOP বর্তমান price-এর নিচে হতে হবে
# বর্তমান BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**সমাধান:** stop price যেন বর্তমান BID-এর নিচে থাকে তা নিশ্চিত করুন
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (below current)
ticket = await sugar.sell_stop(price=stop_price)
```

**সাধারণ ভুল ২: SELL STOP ও SELL LIMIT গুলিয়ে ফেলা**
```python
# SELL LIMIT: বর্তমান price-এর ওপরে বিক্রি করুন (আরও ভালো price-এ)
# SELL STOP: বর্তমান price-এর নিচে বিক্রি করুন (breakdown হলে)

# বর্তমান price: 1.0850

# LIMIT: price 1.0870-এ উঠলে বিক্রি করুন
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: price 1.0830-এ নামলে বিক্রি করুন
sell_stop = await sugar.sell_stop(price=1.0830)
```

**সাধারণ ভুল ৩: False breakdowns**
```python
# price stop level ছুঁয়ে আবার উল্টো দিকে যায়
# 1.0830-এ order কার্যকর হয়, এরপর price 1.0850-এ ওঠে
# ফল: সঙ্গে সঙ্গে loss হয়

# 1.0830-এ stop order দেওয়া হয়েছে
ticket = await sugar.sell_stop(price=1.0830)
# price হঠাৎ 1.0829-এ নামে (order কার্যকর হয়)
# price আবার 1.0850-এ ওঠে (loss)
```

**সমাধান:** গুরুত্বপূর্ণ level-এর বাইরে buffer রেখে stop order দিন
```python
# support-এর বাইরে buffer রাখুন
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Use with daily low**
```python
# breakdown strategy: গতকালের low-এর নিচে বিক্রি করুন
yesterday_low = 1.0835

# ৫ pips নিচে SELL STOP দিন
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**পরামর্শ ২: Combine with multiple timeframes**
```python
# একাধিক timeframe-এ support-এর নিচে SELL STOP দিন
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# সবচেয়ে শক্তিশালী (সর্বনিম্ন) support ব্যবহার করুন
main_support = min(h4_support, h1_support, m15_support)

# সবচেয়ে শক্তিশালী support-এর নিচে order দিন
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 আরও দেখুন

- [buy_stop](buy_stop.md) — BUY STOP pending order দিন
- [sell_limit](sell_limit.md) — SELL LIMIT pending order দিন
- [sell_market](sell_market.md) - সঙ্গে সঙ্গে SELL position খুলুন
