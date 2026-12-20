# MT5 cluster-এ দ্রুত সংযোগ (`quick_connect`)

> **Sugar method:** cluster name দিয়ে MT5 server-এ সংযোগের সবচেয়ে সহজ উপায়।

**API-এর তথ্য:**

* **Method:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **ফেরত দেয়:** `None` (ব্যর্থ হলে exception তোলে)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Input parameter

| Parameter | Type | আবশ্যক | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | হ্যাঁ | - | MT5 cluster identifier (যেমন "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | না | `30` | terminal প্রস্তুত হওয়া পর্যন্ত অপেক্ষার সময় (সেকেন্ডে) |
| `**kwargs` | - | না | - | ভবিষ্যতে connection option যোগ করার জন্য সংরক্ষিত |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `None` | সফল হলে কিছু ফেরত দেয় না, ব্যর্থ হলে exception তোলে |

**যে exception হতে পারে:**

- MT5Account-এ credential পাওয়া না গেলে `RuntimeError`
- cluster-এ connection ব্যর্থ হলে `Exception`

---

## 🏛️ মূল কথা

**এটি যা করে:**

- cluster name দিয়ে MT5 server-এ সংযোগ করে
- MT5Account-এর credential ব্যবহার করে
- terminal-এর সঙ্গে connection যাচাই করে
- terminal প্রস্তুত হওয়ার জন্য সর্বোচ্চ 30 সেকেন্ড অপেক্ষা করে
- server থেকে session GUID update করে

**মূল আচরণ:**

- সবচেয়ে সহজ connection method (শুধু cluster name লাগে)
- ভেতরে `connect_by_server_name` ব্যবহার করে
- terminal প্রস্তুত হওয়া বা timeout হওয়া পর্যন্ত অপেক্ষা করে
- reconnect বা account পাল্টানোর জন্য উপযোগী

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.quick_connect()
    ↓ credential যাচাই করে
    ↓ call করে
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ terminal প্রস্তুত হওয়া পর্যন্ত অপেক্ষা করে (timeout 30 সেকেন্ড)
    ↓ updates session GUID
```

**ধাপে ধাপে কাজ:**

1. Sugar ভেতরের MT5Account নেয়
2. user ও password attribute আছে কি না যাচাই করে
3. cluster name দিয়ে `Account.connect_by_server_name()` call করে
4. Account terminal-এ ConnectEx gRPC request পাঠায়
5. terminal credential যাচাই করে সংযোগ স্থাপন করে
6. 30 সেকেন্ড timeout-সহ `terminal_is_alive`-এর জন্য অপেক্ষা করে
7. server response থেকে session GUID update করে
8. সফল হলে ফেরত আসে, ব্যর্থ হলে exception তোলে

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## কখন ব্যবহার করবেন

**`quick_connect()` ব্যবহার করুন যখন:**

- MT5 server-এ প্রথমবার সংযোগ
- সংযোগ বিচ্ছিন্ন হলে আবার সংযোগ
- demo/live cluster-এর মধ্যে পাল্টানো
- জটিল setup ছাড়া সহজ সংযোগ

**ব্যবহার করবেন না যখন:**

- নিজস্ব connection parameter দরকার হলে
- cluster name জানা না থাকলে
- non-blocking connection চাইলে

---

## 🔗 উদাহরণ

### উদাহরণ ১: সাধারণ সংযোগ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # credential-সহ account তৈরি করুন
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro demo cluster-এ সংযোগ করুন
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("সফলভাবে সংযুক্ত")

    # connection পরীক্ষা করুন
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
```

### উদাহরণ ২: নিজের timeout দিয়ে সংযোগ

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # terminal প্রস্তুত হতে সর্বোচ্চ 60 সেকেন্ড দিন
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("সংযুক্ত")
```

### উদাহরণ ৩: ব্যর্থ হলে স্বয়ংক্রিয় reconnect

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"সংযোগের চেষ্টা {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("সফলভাবে সংযুক্ত")
            break

        except Exception as e:
            print(f"{attempt}-তম চেষ্টা ব্যর্থ: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 seconds
                print(f"{wait_time} সেকেন্ড পর আবার চেষ্টা হবে...")
                await asyncio.sleep(wait_time)
            else:
                print("সব সংযোগের চেষ্টা ব্যর্থ হয়েছে")
                raise

    # connection যাচাই করুন
    if await sugar.ping():
        print("server সাড়া দিচ্ছে")
```

---

## সাধারণ ভুল

**ভুল ১: cluster name ভুল দেওয়া**
```python
# ERROR: cluster name নেই বা বানান ভুল
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Wrong hyphen
except Exception as e:
    print(e)  # সংযোগ ব্যর্থ
```

**সমাধান:** broker যে cluster name দিয়েছে, সেটিই হুবহু ব্যবহার করুন
```python
# broker-এর documentation থেকে cluster name নিন
await sugar.quick_connect("FxPro-MT5 Demo")  # Correct
```

**ভুল ২: credential সেট না করা**
```python
# ERROR: credential ছাড়া MT5Account তৈরি হয়েছে
account = MT5Account(id_=uuid4())  # No user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**সমাধান:** credential-সহ `create()` ব্যবহার করুন
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**ভুল ৩: connection ব্যর্থতা সামলানো না**

```python
# error-handling নেই
await sugar.quick_connect("FxPro-MT5 Demo")
# ব্যর্থ হলে program crash করবে
```

**সমাধান:** `try-except` দিয়ে সামলান
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("সংযুক্ত")
except Exception as e:
    print(f"সংযোগ ব্যর্থ: {e}")
    # নিয়মমতো error সামলান
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: config-এ cluster name রাখুন**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**পরামর্শ ২: সংযোগের পর connection যাচাই করুন**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# channel ও server—দুটিই যাচাই করুন
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("সম্পূর্ণ সংযুক্ত ও যাচাইকৃত")
```

**পরামর্শ ৩: demo ও live account-এ পাল্টান**
```python
# demo-তে সংযোগ করুন
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO-তে trading চলছে")

# পরে live account-এ যান (ভিন্ন account হলে)
# নোট: live credential-সহ নতুন MT5Account তৈরি করতে হবে
# quick_connect() আগে থেকে থাকা credential ব্যবহার করে
```

**পরামর্শ ৪: স্বয়ংক্রিয় cleanup-এর জন্য context ব্যবহার**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # trading operation চালান
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    finally:
        # দরকার হলে cleanup করুন
        print("session শেষ হয়েছে")
```

---

## 📚 আরও দেখুন

- [is_connected](is_connected.md) - connection-এর অবস্থা পরীক্ষা
- [ping](ping.md) - server সাড়া দিচ্ছে কি না পরীক্ষা
