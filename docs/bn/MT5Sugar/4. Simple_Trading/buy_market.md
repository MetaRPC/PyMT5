# market price-এ BUY position খুলুন (`buy_market`)

> **Sugar method:** একটি call-এ বর্তমান market price-এ BUY position খোলে।

**API-এর তথ্য:**

* **Method:** `sugar.buy_market(symbol, volume, comment, magic)`
* **ফেরত দেয়:** position-এর ticket number (`int`)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def buy_market(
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

- terminal থেকে বর্তমান ASK price সংগ্রহ করে
- BUY market order-এর request তৈরি করে
- ১০ points slippage tolerance-সহ order execute করে
- সফল হলে ticket number ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- price বাড়লে BUY-তে লাভ হয়
- ASK price ব্যবহার করে (এটি তুলনামূলক বেশি)
- Default slippage: 10 points
- order ব্যর্থ হলে exception তোলে
- market price-এ সঙ্গে সঙ্গে position খোলে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.buy_market()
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
২. Sugar TMT5_ORDER_TYPE_BUY-সহ OrderSendRequest তৈরি করে
3. Sugar request-সহ Service.place_order() call করে
4. Service request-টি Account.order_send()-এ পাঠায়
5. Account terminal-এ gRPC request পাঠায়
6. Sugar returned_code == 10009 (TRADE_RETCODE_DONE) কি না যাচাই করে
7. result.order থেকে ticket number ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## কখন ব্যবহার করবেন

**`buy_market()` ব্যবহার করুন, যখন:**

- price বাড়বে বলে আশা করছেন
- সঙ্গে সঙ্গে position খুলতে চান
- entry-তে Stop Loss বা Take Profit দরকার নেই (সাধারণ entry)
- সাধারণ trading strategy তৈরি করছেন

**ব্যবহার করবেন না, যখন:**

- entry-র সময় SL/TP দরকার (`buy_market_with_sltp()` ব্যবহার করুন)
- নির্দিষ্ট price-এ entry চান (`buy_limit()` বা `buy_stop()` ব্যবহার করুন)
- market বন্ধ অথবা liquidity কম
- price খুব দ্রুত বদলাচ্ছে (pending order বিবেচনা করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic BUY Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ডিফল্ট volume-এ (0.01 lot) BUY position খুলুন
    ticket = await sugar.buy_market()
    print(f"position খোলা হয়েছে: #{ticket}")

# Output:
# Position খোলা হয়েছে: #123456789
```

### উদাহরণ ২: BUY with Custom Parameters

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD-এ 0.1 lot-এর BUY position খুলুন
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### উদাহরণ ৩: Error Handling

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"সফল! Ticket: {ticket}")

        # trade-এর পর বর্তমান balance নিন
        balance = await sugar.get_balance()
        print(f"নতুন balance: ${balance}")

    except RuntimeError as e:
        print(f"order ব্যর্থ: {e}")
        # ব্যর্থতা সামলান (যেমন margin অপর্যাপ্ত বা market বন্ধ)
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: No symbol specified**
```python
# ERROR: default symbol set করা নেই
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**সমাধান:** সব সময় default set করুন অথবা symbol সরাসরি দিন
```python
# বিকল্প ১: default নির্ধারণ করুন
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# বিকল্প ২: স্পষ্টভাবে মান পাঠান
ticket = await sugar.buy_market(symbol="EURUSD")
```

**সাধারণ ভুল ২: Insufficient margin**
```python
# ERROR: account-এর margin যতটা অনুমতি দেয় তার চেয়ে বড় position খোলার চেষ্টা
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**সমাধান:** trade করার আগে free margin পরীক্ষা করুন
```python
free_margin = await sugar.get_free_margin()
# free margin অনুযায়ী নিরাপদ volume হিসাব করুন
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**সাধারণ ভুল ৩: Market closed**
```python
# ERROR: weekend বা ছুটির দিনে trade করার চেষ্টা
try:
    ticket = await sugar.buy_market()  # Market closed
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**সমাধান:** market hours পরীক্ষা করুন অথবা market বন্ধ থাকার অবস্থা ঠিকভাবে সামলান
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("market বন্ধ, পরে আবার চেষ্টা হবে")
    else:
        raise
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: পরে ব্যবহারের জন্য ticket সংরক্ষণ করুন**
```python
# position খুলে ticket সংরক্ষণ করুন
ticket = await sugar.buy_market(volume=0.1)

# পরে এই নির্দিষ্ট position বন্ধ করুন
await sugar.close_position(ticket)
```

**পরামর্শ ২: trade group করতে magic number ব্যবহার করুন**
```python
# Strategy 1-এর trade-এ magic 1000 ব্যবহার করুন
ticket1 = await sugar.buy_market(magic=1000)

# Strategy 2-এর trade-এ magic 2000 ব্যবহার করুন
ticket2 = await sugar.buy_market(magic=2000)

# magic number filter করে শুধু Strategy 1-এর trade বন্ধ করুন
```

**পরামর্শ ৩: Check price before opening**
```python
# entry price যুক্তিসংগত কি না যাচাই করুন
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# spread যুক্তিসংগত হলেই trade করুন
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"spread অনেক বেশি: {spread}")
```

---

## 📚 আরও দেখুন

- [sell_market](sell_market.md) - market-এ SELL position খুলুন
- [buy_limit](buy_limit.md) — BUY LIMIT pending order দিন
- [buy_stop](buy_stop.md) — BUY STOP pending order দিন
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP-সহ BUY position খুলুন
- [close_position](../6.%20Position_Management/close_position.md) - ticket দিয়ে position বন্ধ করুন
