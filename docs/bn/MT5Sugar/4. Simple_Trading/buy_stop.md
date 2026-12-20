# BUY STOP order দিন (`buy_stop`)

> **Sugar method:** বর্তমান price-এর ওপরে কেনার জন্য BUY STOP pending order দেয় (breakout entry)।

**API-এর তথ্য:**

* **Method:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **ফেরত দেয়:** order-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def buy_stop(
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
| `price` | `float` | হ্যাঁ | `0.0` | stop price (বর্তমান ASK-এর ওপরে হতে হবে) |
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

- pending BUY STOP order তৈরি করে
- ASK price নির্ধারিত level-এ উঠলে order কার্যকর হয়
- কার্যকর হলে স্বয়ংক্রিয়ভাবে BUY position-এ রূপ নেয়
- কার্যকর বা cancel না হওয়া পর্যন্ত order pending থাকে

**গুরুত্বপূর্ণ আচরণ:**

- BUY STOP price বর্তমান ASK-এর ওপরে হতে হবে
- resistance ভেঙে price ওপরে গেলে কেনার breakout trading-এ ব্যবহৃত হয়
- stop price-এ পৌঁছালে market-এ execute হয় (ঠিক ওই price-এ হবে এমন নিশ্চয়তা নেই)
- trend-following strategy-তে কাজে লাগে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.buy_stop()
    ↓ OrderSendRequest তৈরি করে
MT5Service.place_order()
    ↓ call করে
MT5Account.order_send()
    ↓ gRPC protobuf request পাঠায়
TradingHelperService.OrderSend()
    ↓ MT5 Terminal-এ যায়
```

**কলের ধাপ:**

১. Sugar, TMT5_ORDER_TYPE_BUY_STOP-সহ OrderSendRequest তৈরি করে
2. Sugar request-সহ Service.place_order() call করে
3. Service request-টি Account.order_send()-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
6. result.order থেকে order ticket ফেরত দেয়
7. price stop level-এ না পৌঁছানো পর্যন্ত order pending থাকে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`buy_stop()` ব্যবহার করুন, যখন:**

- resistance-এর ওপরের breakout-এ trade করতে চান
- uptrend অনুসরণ করে buy momentum নিতে চান
- price দিক নিশ্চিত করলেই entry নিতে চান
- breakout strategy ব্যবহার করছেন

**ব্যবহার করবেন না, যখন:**

- সঙ্গে সঙ্গে position দরকার (`buy_market()` ব্যবহার করুন)
- আরও কম price-এ কিনতে চান (`buy_limit()` ব্যবহার করুন)
- stop level-এ পৌঁছানোর আগেই price ঘুরে যেতে পারে
- range-bound market-এ (false breakout-এর ঝুঁকি)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Breakout Entry

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান ASK: 1.0850
    # resistance level: 1.0870
    # resistance-এর ওপরে BUY STOP দিন
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP order দেওয়া হয়েছে: #{ticket}")

# Output:
# BUY STOP order placed: #123456793
```

### উদাহরণ ২: Multiple Breakout Levels

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান price: 1.0850
    # গুরুত্বপূর্ণ resistance level-গুলো
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # প্রতিটি resistance-এর সামান্য ওপরে BUY STOP দিন
        stop_price = resistance + 0.0005  # 5 pips above

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"{stop_price} দামে BUY STOP: #{ticket}")

    print(f"মোট breakout order: {len(tickets)}")
```

### উদাহরণ ৩: BUY STOP দিয়ে trend অনুসরণ

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # বর্তমান high নিন
    ask = await sugar.get_ask()

    # বর্তমান price-এর ২০ pips ওপরে BUY STOP দিন
    # uptrend চলতে থাকলেই শুধু entry নেবে
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips above

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"{stop_price} দামে BUY STOP (uptrend নিশ্চিত হলে)")
    print(f"Order: #{ticket}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Price below current ASK**
```python
# ERROR: BUY STOP বর্তমান price-এর ওপরে হতে হবে
# বর্তমান ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**সমাধান:** stop price যেন বর্তমান ASK-এর ওপরে থাকে তা নিশ্চিত করুন
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (above current)
ticket = await sugar.buy_stop(price=stop_price)
```

**সাধারণ ভুল ২: BUY STOP ও BUY LIMIT গুলিয়ে ফেলা**
```python
# BUY LIMIT: বর্তমান price-এর নিচে কিনুন (আরও ভালো price-এ)
# BUY STOP: বর্তমান price-এর ওপরে কিনুন (breakout হলে)

# বর্তমান price: 1.0850

# LIMIT: price 1.0840-এ নামলে কিনুন
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: price 1.0870-এ উঠলে কিনুন
buy_stop = await sugar.buy_stop(price=1.0870)
```

**সাধারণ ভুল ৩: False breakouts**
```python
# price stop level ছুঁয়ে আবার উল্টো দিকে যায়
# 1.0870-এ order কার্যকর হয়, এরপর price 1.0850-এ নামে
# ফল: সঙ্গে সঙ্গে loss হয়

# 1.0870-এ stop order দেওয়া হয়েছে
ticket = await sugar.buy_stop(price=1.0870)
# price হঠাৎ 1.0871-এ উঠে (order কার্যকর হয়)
# price আবার 1.0850-এ নেমে যায় (loss)
```

**সমাধান:** গুরুত্বপূর্ণ level-এর বাইরে buffer রেখে stop order দিন
```python
# resistance-এর বাইরে buffer রাখুন
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Combine with Stop Loss**
```python
# সঙ্গে সঙ্গে SL দেওয়ার পরিকল্পনাসহ BUY STOP দিন
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips below entry

# order দিন
ticket = await sugar.buy_stop(price=stop_price)

# order পূরণ হয়ে position হলে SL যোগ করুন
# position খোলার পর পর্যবেক্ষণ করুন এবং প্রয়োজনমতো পরিবর্তন করুন
```

**পরামর্শ ২: Use with daily high**
```python
# breakout strategy: গতকালের high-এর ওপরে কিনুন
yesterday_high = 1.0865

# ৫ pips ওপরে BUY STOP দিন
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 আরও দেখুন

- [sell_stop](sell_stop.md) — SELL STOP pending order দিন
- [buy_limit](buy_limit.md) — BUY LIMIT pending order দিন
- [buy_market](buy_market.md) - সঙ্গে সঙ্গে BUY position খুলুন
