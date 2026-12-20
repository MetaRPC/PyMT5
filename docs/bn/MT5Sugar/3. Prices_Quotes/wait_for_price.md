# দামের update-এর জন্য অপেক্ষা (`wait_for_price`)

> **Sugar method:** নির্ধারিত timeout পর্যন্ত অপেক্ষা করে বৈধ price update পাওয়ার চেষ্টা করে।

**API-এর তথ্য:**

* **Method:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **ফেরত দেয়:** price পেলে `PriceInfo` dataclass ফেরত দেয়
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Input parameters

| Parameter | Type | প্রয়োজনীয় | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | না | `None` | symbol-এর নাম (উল্লেখ না করলে default ব্যবহৃত হয়) |
| `timeout` | `float` | না | `5.0` | সর্বোচ্চ অপেক্ষার সময় (সেকেন্ডে) |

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

- timeout-এর মধ্যে price আনার চেষ্টা করে
- সময়সীমা নির্ধারণে asyncio.timeout ব্যবহার করে
- সময়ের মধ্যে price না পেলে TimeoutError তোলে
- সফল হলে PriceInfo ফেরত দেয়

**গুরুত্বপূর্ণ আচরণ:**

- symbol উল্লেখ না করলে এবং default set না থাকলে `ValueError` তোলে
- price আসার আগেই timeout শেষ হলে `TimeoutError` তোলে
- ডিফল্ট timeout is 5 seconds
- ভেতরে `get_price_info()` call করে

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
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

১. Sugar, asyncio.timeout context দিয়ে get_price_info() call-টি wrap করে
২. timeout-এর মধ্যে price এলে PriceInfo ফেরত দেয়
৩. timeout শেষ হলে ব্যাখ্যাসহ message দিয়ে TimeoutError তোলে
৪. timeout-এর কারণে operation অনির্দিষ্টকাল আটকে থাকে না

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- get_price_info-এর ভেতরের call: `src/pymt5/mt5_sugar.py:530`

---

## কখন ব্যবহার করবেন

**`wait_for_price()` ব্যবহার করুন, যখন:**

- শুরুতে market connection সচল কি না নিশ্চিত করতে
- symbol-এ live quote আসছে কি না যাচাই করতে
- দরকার price with timeout guarantee
- নির্ভরযোগ্য startup sequence তৈরি করতে

**ব্যবহার করবেন না, যখন:**

- market খোলা আছে নিশ্চিত জানেন (use `get_price_info()`)
- দরকার streaming updates (position profit streaming ব্যবহার করুন)
- timeout গুরুত্বপূর্ণ নয় (use `get_price_info()`)

---

## 🔗 উদাহরণ

### উদাহরণ ১: নিরাপদে connection চালু করা

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # বৈধ price-এর জন্য সর্বোচ্চ ১০ সেকেন্ড অপেক্ষা করুন
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"connection যাচাই হয়েছে! BID: {price.bid}")

    except TimeoutError as e:
        print(f"price পাওয়া যায়নি: {e}")
        await sugar.disconnect()
        return

    # এরপর trading logic চালান
    await sugar.disconnect()
```

### উদাহরণ ২: একাধিক symbol যাচাই

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: ঠিক আছে (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: কোনো quote পাওয়া যায়নি")

    await sugar.disconnect()
```

### উদাহরণ ৩: ক্রমশ timeout বাড়িয়ে আবার চেষ্টা

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"{attempt + 1}-তম চেষ্টায় সফল")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"{attempt + 1}-তম চেষ্টা ব্যর্থ, আবার চেষ্টা করছি...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("সব চেষ্টা ব্যর্থ হয়েছে")

    await sugar.disconnect()
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Too short timeout**
```python
# ERROR: ধীর connection-এর জন্য timeout খুব কম
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # connection ঠিক থাকলেও ব্যর্থ হতে পারে
    pass
```

**সমাধান:** Use reasonable timeout (5-10 seconds)
```python
# network ও terminal-এর জন্য যথেষ্ট সময় দিন
price = await sugar.wait_for_price(timeout=10.0)
```

**সাধারণ ভুল ২: Using during market close**
```python
# market বন্ধ থাকলে timeout হবেই
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # weekend বা ছুটির দিনে এটি প্রত্যাশিত
    pass
```

**সমাধান:** আগে market hours যাচাই করুন অথবা timeout ঠিকভাবে সামলান
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("market বন্ধ থাকতে পারে অথবা symbol অনুপলভ্য")
```

**সাধারণ ভুল ৩: Not handling TimeoutError**
```python
# ERROR: সামলানো না হলে exception-এ program বন্ধ হয়ে যাবে
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**সমাধান:** Always wrap in try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # timeout ঠিকভাবে সামলান
    logger.error(f"Price timeout: {e}")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Validate connection after connect**
```python
await sugar.quick_connect("YourBroker-Demo")

# connection পুরোপুরি সচল কি না নিশ্চিত করুন
try:
    await sugar.wait_for_price(timeout=10.0)
    print("connection প্রস্তুত")
except TimeoutError:
    print("connection হয়েছে, তবে market data পাওয়া যায়নি")
```

**পরামর্শ ২: Use for market hours detection**
```python
# market চালু আছে কি না দ্রুত যাচাই করুন
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Market {'খোলা' if market_open else 'বন্ধ'}")
```

**পরামর্শ ৩: Combine with symbol selection**
```python
# symbol select করা আছে এবং quote আসছে কি না নিশ্চিত করুন
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# selection সফল হয়েছে কি না নিশ্চিত করতে price-এর জন্য অপেক্ষা করুন
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} select করা হয়েছে এবং quote আসছে")
except TimeoutError:
    print(f"{symbol} select করা যায়নি অথবা quote আসছে না")
```

---

## 📚 আরও দেখুন

- [get_price_info](get_price_info.md) - timeout ছাড়া price নিন
- [get_bid](get_bid.md) - শুধু BID price নিন
- [get_ask](get_ask.md) - শুধু ASK price নিন
- [get_spread](get_spread.md) - শুধু spread নিন
