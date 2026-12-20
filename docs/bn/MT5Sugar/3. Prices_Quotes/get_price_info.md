# দামের সম্পূর্ণ তথ্য সংগ্রহ (`get_price_info`)

> **Sugar method:** একটি call-এ দামের সব তথ্য (BID, ASK, spread, timestamp) ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **ফেরত দেয়:** bid, ask, spread, time ও symbol-সহ `PriceInfo` dataclass
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Input parameters

| Parameter | Type | প্রয়োজনীয় | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | symbol-এর নাম (উল্লেখ না করলে default ব্যবহৃত হয়) |

---

## Return value

| Field | Type | বিবরণ |
|-------|------|-------------|
| `symbol` | `str` | সিম্বলের নাম |
| `bid` | `float` | বর্তমান BID price (বিক্রির দাম) |
| `ask` | `float` | বর্তমান ASK price (কেনার দাম) |
| `spread` | `float` | বর্তমান spread (ask - bid) |
| `time` | `datetime` | দামের সময় |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- MT5 terminal থেকে সম্পূর্ণ tick data আনে
- স্বয়ংক্রিয়ভাবে spread হিসাব করে
- গোছানো `PriceInfo` dataclass ফেরত দেয়
- symbol না দিলে default symbol ব্যবহার করে

**গুরুত্বপূর্ণ আচরণ:**

- symbol উল্লেখ না করলে এবং default set না থাকলে `ValueError` তোলে
- real-time market data ফেরত দেয়
- spread হিসাব করা হয়; terminal-এর spread field থেকে নেওয়া হয় না

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**কলের ধাপ:**

1. Sugar symbol যাচাই করে (default ব্যবহার করে, না থাকলে error তোলে)
2. Service, Account layer-এর মাধ্যমে tick সংগ্রহ করে
3. Account terminal-এ gRPC request পাঠায়
4. Sugar হিসাব করা spread-সহ result-টি `PriceInfo` dataclass-এ রাখে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## কখন ব্যবহার করবেন

**`get_price_info()` ব্যবহার করুন, যখন:**

- timestamp-সহ দামের সম্পূর্ণ snapshot দরকার
- price monitoring system তৈরি করছেন
- নির্দিষ্ট সময়সহ price data log করতে চান
- আলাদা call-এর বদলে গোছানো data চান

**ব্যবহার করবেন না, যখন:**

- শুধু BID বা ASK দরকার (`get_bid()` বা `get_ask()` ব্যবহার করুন)
- শুধু spread দরকার (`get_spread()` ব্যবহার করুন)
- streaming update দরকার (এর বদলে position profit streaming ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: দামের প্রাথমিক তথ্য

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # দামের সম্পূর্ণ তথ্য নিন
    price = await sugar.get_price_info()

    print(f"সিম্বল: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"সময়: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### উদাহরণ ২: নির্দিষ্ট symbol-এর দাম

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # একাধিক symbol-এর price নিন
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### উদাহরণ ৩: দাম log করার ব্যবস্থা

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # প্রতি ৫ সেকেন্ডে price log করুন
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: default symbol set করা নেই**
```python
# ERROR: symbol উল্লেখ করা হয়নি
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**সমাধান:** সব সময় symbol উল্লেখ করুন বা default set করুন
```python
# বিকল্প ১: default set করুন
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# বিকল্প ২: সরাসরি parameter দিন
price = await sugar.get_price_info("EURUSD")
```

**সাধারণ ভুল ২: পুরোনো price data ব্যবহার করা**
```python
# price একটি snapshot; নিজে থেকে live update হয় না
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60 সেকেন্ড আগের পুরোনো price দেখায়
```

**সমাধান:** ব্যবহারের আগে সব সময় নতুন data নিন
```python
# দরকার হলে নতুন snapshot নিন
price = await sugar.get_price_info()
print(price.bid)  # বর্তমান price
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: সহজে ব্যবহারের জন্য গোছানো data**

```python
price = await sugar.get_price_info()

# সব field সহজে পাওয়া যায়
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**পরামর্শ ২: price যাচাইয়ে ব্যবহার**

```python
price = await sugar.get_price_info()

# spread অতিরিক্ত বেশি কি না পরীক্ষা করুন
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"সতর্কতা: spread অনেক বেশি ({price.spread})")
```

**পরামর্শ ৩: symbol info-এর সঙ্গে মিলিয়ে ব্যবহার**

```python
# price নিয়ে account currency-তে হিসাব করুন
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# সঠিক format দিতে symbol-এর digits অনুযায়ী price ব্যবহার করুন
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 আরও দেখুন

- [get_bid](get_bid.md) - শুধু BID price নিন
- [get_ask](get_ask.md) - শুধু ASK price নিন
- [get_spread](get_spread.md) - শুধু spread নিন
- [wait_for_price](wait_for_price.md) - price update-এর জন্য অপেক্ষা করুন with timeout
