# market price-এ SELL position খুলুন (`sell_market`)

> **Sugar method:** একটি call-এ বর্তমান market price-এ SELL position খোলে।

**API-এর তথ্য:**

* **Method:** `sugar.sell_market(symbol, volume, comment, magic)`
* **ফেরত দেয়:** position-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | ট্রেডিংয়ের symbol (উল্লেখ না করলে default ব্যবহৃত হয়) |
| `volume` | `float` | না | `0.01` | lot-এ position-এর volume |
| `comment` | `str` | না | `""` | order comment (terminal-এ দেখা যায়) |
| `magic` | `int` | না | `0` | order শনাক্ত করার Magic number |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | position-এর ticket number (অনন্য identifier) |

**যে error হতে পারে:**

- `ValueError` symbol উল্লেখ না করলে এবং default set না থাকলে
- `RuntimeError` order execute করতে ব্যর্থ হলে (returned_code != 10009)

---

## 🏛️ মূল কথা

**এটি যা করে:**

- terminal থেকে বর্তমান BID price সংগ্রহ করে
- SELL market order-এর request তৈরি করে
- ১০ points slippage tolerance-সহ order execute করে
- সফল হলে ticket number ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- price কমলে SELL-এ লাভ হয়
- BID price ব্যবহার করে (এটি তুলনামূলক কম)
- Default slippage: 10 points
- order ব্যর্থ হলে exception তোলে
- market price-এ সঙ্গে সঙ্গে position খোলে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.sell_market()
    ↓ price সংগ্রহ করে
MT5Service.get_symbol_tick()
    ↓ OrderSendRequest তৈরি করে
MT5Service.place_order()
    ↓ call করে
MT5Account.order_send()
    ↓ gRPC protobuf request পাঠায়
TradingHelperService.OrderSend()
    ↓ MT5 Terminal-এ যায়
```

**কলের ধাপ:**

১. Sugar Service layer-এর মাধ্যমে বর্তমান tick সংগ্রহ করে
২. Sugar TMT5_ORDER_TYPE_SELL-সহ OrderSendRequest তৈরি করে
3. Sugar request-সহ Service.place_order() call করে
4. Service request-টি Account.order_send()-এ পাঠায়
5. Account terminal-এ gRPC request পাঠায়
6. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
7. result.order থেকে ticket number ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`sell_market()` ব্যবহার করুন, যখন:**

- price কমবে বলে আশা করছেন
- সঙ্গে সঙ্গে position খুলতে চান
- entry-তে Stop Loss বা Take Profit দরকার নেই (সাধারণ entry)
- সাধারণ trading strategy তৈরি করছেন

**ব্যবহার করবেন না, যখন:**

- entry-র সময় SL/TP দরকার (`sell_market_with_sltp()` ব্যবহার করুন)
- নির্দিষ্ট price-এ entry চান (`sell_limit()` বা `sell_stop()` ব্যবহার করুন)
- market বন্ধ অথবা liquidity কম
- price খুব দ্রুত বদলাচ্ছে (pending order বিবেচনা করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic SELL Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ডিফল্ট volume-এ (0.01 lot) SELL position খুলুন
    ticket = await sugar.sell_market()
    print(f"position খোলা হয়েছে: #{ticket}")

# Output:
# Position খোলা হয়েছে: #123456790
```

### উদাহরণ ২: SELL with Custom Parameters

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD-এ 0.1 lot-এর SELL position খুলুন
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### উদাহরণ ৩: Hedging Strategy (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # hedge করতে বিপরীতমুখী position খুলুন
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"hedge খোলা হয়েছে: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # পরে লাভে থাকা দিকটি পর্যবেক্ষণ করে বন্ধ করুন
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    except RuntimeError as e:
        print(f"hedge করা যায়নি: {e}")
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Confusing BUY and SELL**
```python
# ভুল: SELL মানে position বিক্রি করে বন্ধ করা—এমন ভাবা
# SELL নতুন position খোলে, যাতে price কমলে লাভ হয়
ticket = await sugar.sell_market()  # Opens new SELL position

# position বন্ধ করতে close_position() ব্যবহার করুন
await sugar.close_position(ticket)
```

**সমাধান:** মনে রাখুন, SELL দিলে short position খোলে
```python
# short (SELL) position খুলুন
sell_ticket = await sugar.sell_market()  # Profit if price drops

# সেই position বন্ধ করুন
await sugar.close_position(sell_ticket)
```

**সাধারণ ভুল ২: মনে মনে BID-এর বদলে ASK ধরে নেওয়া**
```python
# SELL-এ BID price ব্যবহার হয় (তুলনামূলক কম)
# বর্তমান price: BID=1.08430, ASK=1.08445
# SELL 1.08430 (BID)-এ খোলে
# price 1.08430-এর নিচে নামলে লাভ হবে
```

**সমাধান:** মনে রাখুন: SELL-এ BID, BUY-তে ASK ব্যবহৃত হয়
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL, BID-এ খোলে
sell_ticket = await sugar.sell_market()  # Opens at 1.08430
```

**সাধারণ ভুল ৩: price-এর দিক অনুযায়ী লাভ-ক্ষতি ভুল বোঝা**
```python
# ভুল: price বাড়লে লাভ হবে বলে আশা করা
ticket = await sugar.sell_market()
# price 1.0843 থেকে 1.0850-এ ওঠে
# ফল: LOSS (লাভ নয়)

# সঠিক: price কমলে লাভ হয়
ticket = await sugar.sell_market()
# price 1.0843 থেকে 1.0835-এ নামে
# ফল: PROFIT
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Check trend before SELL**
```python
# trend বুঝতে moving average crossover ব্যবহার করুন
current_price = await sugar.get_bid()

# price moving average-এর নিচে থাকলে SELL করুন (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**পরামর্শ ২: Combine with position monitoring**
```python
import asyncio

# SELL position খুলে profit পর্যবেক্ষণ করুন
ticket = await sugar.sell_market(volume=0.1)

# target না আসা পর্যন্ত position-এর profit পরীক্ষা করুন
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"বর্তমান profit: ${pos.profit:.2f}")

    # profit target পূরণ হলে position বন্ধ করুন
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**পরামর্শ ৩: SELL করার আগে spread পরীক্ষা করুন**
```python
# বিক্রির আগে spread কম আছে কি না নিশ্চিত করুন
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"SELL করার জন্য spread বেশি: {spread}")
```

---

## 📚 আরও দেখুন

- [buy_market](buy_market.md) - market-এ BUY position খুলুন
- [sell_limit](sell_limit.md) — SELL LIMIT pending order দিন
- [sell_stop](sell_stop.md) — SELL STOP pending order দিন
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP-সহ SELL position খুলুন
- [close_position](../6.%20Position_Management/close_position.md) - ticket দিয়ে position বন্ধ করুন
