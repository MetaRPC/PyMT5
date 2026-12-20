# MT5 server-এ ping পাঠান (`ping`)

> **Sugar method:** হালকা request দিয়ে server সাড়া দিচ্ছে কি না পরীক্ষা করে।

**API-এর তথ্য:**

* **Method:** `sugar.ping(timeout: float = 5.0)`
* **ফেরত দেয়:** server সাড়া দিলে `True`, অন্যথায় `False`
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Input parameter

| Parameter | Type | আবশ্যক | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | না | `5.0` | ping করার জন্য timeout (সেকেন্ডে) |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | `True` timeout-এর মধ্যে server সাড়া দিলে `True`, নইলে `False` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- MT5 server-এ হালকা request পাঠায়
- timeout-এর মধ্যে response-এর জন্য অপেক্ষা করে
- শুধু channel state নয়, server-এর health-ও পরীক্ষা করে
- timeout বা error হলে False ফেরত দেয়

**মূল আচরণ:**

- ping request হিসেবে `get_symbols_total()` ব্যবহার করে
- default timeout 5 সেকেন্ড
- `TimeoutError` ও সব exception ধরে
- কোনো state পরিবর্তন করে না

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.ping()
    ↓ asyncio.timeout দিয়ে নির্দিষ্ট সময়ে সীমাবদ্ধ করে
MT5Service.get_symbols_total(selected_only=True)
    ↓ call করে
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**ধাপে ধাপে কাজ:**

1. Sugar `asyncio.timeout` context দিয়ে request wrap করে
2. `selected_only=True` দিয়ে `Service.get_symbols_total()` call করে
3. Service request-টি `Account.symbols_total()`-এ পাঠায়
4. Account terminal-এ gRPC request পাঠায়
5. timeout-এর মধ্যে response এলে True ফেরত দেয়
6. timeout বা exception হলে False ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## কখন ব্যবহার করবেন

**`ping()` ব্যবহার করুন যখন:**

- server বাস্তবে সাড়া দিচ্ছে কি না যাচাই করা
- timeout হওয়ার পর connection পরীক্ষা করা
- monitoring system-এ health check চালানো
- গুরুত্বপূর্ণ operation-এর আগে

**ব্যবহার করবেন না যখন:**

- শুধু channel state দরকার হলে (`is_connected()` ব্যবহার করুন)
- সরাসরি operation করলে (আগে ping করার দরকার নেই)
- খুব ঘন ঘন পরীক্ষা করলে (অপ্রয়োজনীয় overhead তৈরি হয়)

---

## 🔗 উদাহরণ

### উদাহরণ ১: server-এ সাধারণ ping

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # server-এ ping পাঠান
    responsive = await sugar.ping()

    if responsive:
        print("server সাড়া দিচ্ছে")
    else:
        print("server থেকে সাড়া পাওয়া যায়নি")

# Output:
# server সাড়া দিচ্ছে
```

### উদাহরণ ২: নিজের timeout দিয়ে ping

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 2 সেকেন্ড timeout দিয়ে দ্রুত ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("server 2 সেকেন্ডের মধ্যে সাড়া দিয়েছে")
    else:
        print("server ধীর বা সাড়া দিচ্ছে না")
```

### উদাহরণ ৩: সংযোগের health পর্যবেক্ষণ

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # channel ও server—দুটিই পরীক্ষা করুন
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("health check: ঠিক আছে")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"health check ব্যর্থ ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("আবার সংযোগ করা হচ্ছে...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## সাধারণ ভুল

**ভুল ১: প্রতিটি operation-এর আগে ping করা**
```python
# ভুল: প্রতিটি operation-এর আগে ping করা
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # এতে অতিরিক্ত overhead হয়!
```

**সমাধান:** প্রতিটি operation-এর আগে নয়, নির্দিষ্ট বিরতিতে ping করুন
```python
# শুরুতে একবার ping করুন
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# এরপর ping না করেই operation করুন
for _ in range(100):
    balance = await sugar.get_balance()
```

**ভুল ২: timeout খুব কম রাখা**
```python
# ERROR: 0.1 সেকেন্ড timeout খুব কম
responsive = await sugar.ping(timeout=0.1)
# connection ভালো হলেও ব্যর্থ হতে পারে
```

**সমাধান:** যুক্তিসংগত timeout (2–5 সেকেন্ড) দিন
```python
# network round-trip-এর জন্য যথেষ্ট সময় দিন
responsive = await sugar.ping(timeout=3.0)
```

**ভুল ৩: False result সামলানো না**
```python
# ping ব্যর্থ হলে কোনো ব্যবস্থা নেই
if not await sugar.ping():
    pass  # What now?
```

**সমাধান:** recovery logic যোগ করুন
```python
if not await sugar.ping():
    print("ping ব্যর্থ—আবার সংযোগের চেষ্টা হচ্ছে")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"reconnect ব্যর্থ: {e}")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: সম্পূর্ণ পরীক্ষায় `is_connected()`-এর সঙ্গে ব্যবহার**

```python
# সম্পূর্ণ connection পরীক্ষা
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Fast channel check
    server_ok = await sugar.ping()     # Actual server test

    return channel_ok and server_ok

# গুরুত্বপূর্ণ operation-এর আগে ব্যবহার করুন
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**পরামর্শ ২: ধাপে ধাপে timeout বাড়ান**
```python
# আগে কম timeout-এ, পরে বেশি timeout-এ চেষ্টা করুন
async def smart_ping(sugar):
    # দ্রুত চেষ্টা (1 সেকেন্ড)
    if await sugar.ping(timeout=1.0):
        return True

    # ধীর চেষ্টা (5 সেকেন্ড)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**পরামর্শ ৩: ping latency log করুন**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("ping: timeout")

    return responsive
```

---

## 📚 আরও দেখুন

- [is_connected](is_connected.md) - channel state পরীক্ষা
- [quick_connect](quick_connect.md) - MT5 cluster-এ সংযোগ
