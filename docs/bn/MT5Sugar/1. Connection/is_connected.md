# সংযোগের অবস্থা পরীক্ষা (`is_connected`)

> **Sugar method:** MT5 server-এর সঙ্গে gRPC connection সক্রিয় কি না পরীক্ষা করে।

**API-এর তথ্য:**

* **Method:** `sugar.is_connected()`
* **ফেরত দেয়:** সংযুক্ত থাকলে `True`, অন্যথায় `False`
* **স্তর:** উচ্চ (MT5Sugar)
* **Type:** synchronous method (`async/await` লাগে না)

---

## Method signature

```python
def is_connected(self) -> bool
```

---

## 🔽 Input parameter

কোনো input parameter নেই

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `bool` | gRPC channel READY বা IDLE হলে `True`, অন্যথায় `False` |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- gRPC channel-এর connection state পরীক্ষা করে
- READY বা IDLE state হলে True ফেরত দেয়
- channel অনুপলভ্য বা error state-এ থাকলে False ফেরত দেয়
- connection স্থাপনের চেষ্টা করে না (non-blocking check)

**মূল আচরণ:**

- synchronous method (await দরকার নেই)
- যেকোনো সময় call করা যায় (exception নিজেই সামলায়)
- connection state বদলায় না
- যেকোনো exception হলে False ফেরত দেয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.is_connected()
    ↓ account সংগ্রহ করে
MT5Service.get_account()
    ↓ channel-এর state পরীক্ষা করে
grpc.Channel.get_state(try_to_connect=False)
    ↓ state ফেরত দেয়
ChannelConnectivity enum (READY/IDLE/...)
```

**ধাপে ধাপে কাজ:**

1. Sugar service থেকে ভেতরের MT5Account নেয়
2. account-এ channel attribute আছে কি না দেখে
3. `try_to_connect=False` দিয়ে `channel.get_state()` call করে
4. state READY বা IDLE কি না তুলনা করে
5. সংযুক্ত থাকলে True, অন্যথায় False ফেরত দেয়
6. সব exception ধরে False ফেরত দেয়

**সংশ্লিষ্ট ফাইল:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## কখন ব্যবহার করবেন

**`is_connected()` ব্যবহার করুন যখন:**

- operation চালানোর আগে connection পরীক্ষা করা
- connection সচল আছে কি না পর্যবেক্ষণ করা
- গুরুত্বপূর্ণ operation-এর আগে connection state যাচাই করা
- connection পুনরায় চেষ্টার ব্যবস্থা তৈরি করা

**ব্যবহার করবেন না যখন:**

- server-এ ping করতে চাইলে (`ping()` ব্যবহার করুন)
- server বাস্তবে সাড়া দিচ্ছে কি না যাচাই করা করতে চাইলে
- connection তৈরি করতে চাইলে (`quick_connect()` ব্যবহার করুন)

---

## 🔗 উদাহরণ

### উদাহরণ ১: সংযোগ পরীক্ষা

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar instance তৈরি করুন
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# connection পরীক্ষা করুন (await লাগবে না—method-টি synchronous)
if sugar.is_connected():
    print("MT5 server-এ সংযুক্ত")
else:
    print("সংযুক্ত নয়")

# Output:
# Connected to MT5 server
```

### উদাহরণ ২: শর্তসাপেক্ষ operation

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # আগে সংযোগ করুন
    await sugar.quick_connect("FxPro-MT5 Demo")

    # operation-এর আগে পরীক্ষা করুন
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
    else:
        print("সংযোগ নেই, তাই balance নেওয়া যাচ্ছে না")
```

### উদাহরণ ৩: সংযোগ পর্যবেক্ষণের loop

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # প্রতি 10 সেকেন্ডে connection পর্যবেক্ষণ
    while True:
        if sugar.is_connected():
            print("connection সচল আছে")
        else:
            print("connection বিচ্ছিন্ন—আবার সংযোগের চেষ্টা চলছে...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## সাধারণ ভুল

**ভুল ১: ping-এর সঙ্গে গুলিয়ে ফেলা**
```python
# is_connected() শুধু channel state পরীক্ষা করে, server-এর health নয়
if sugar.is_connected():
    # channel খোলা থাকলেও server সাড়া নাও দিতে পারে
    pass
```

**সমাধান:** server সত্যিই সাড়া দিচ্ছে কি না জানতে `ping()` ব্যবহার করুন
```python
# channel state পরীক্ষা করুন
channel_ok = sugar.is_connected()

# server সাড়া দিচ্ছে কি না পরীক্ষা করুন
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("সম্পূর্ণ সংযুক্ত; server সাড়া দিচ্ছে")
```

**ভুল ২: await ব্যবহার করা (method-টি synchronous)**
```python
# ERROR: is_connected() async নয়
connected = await sugar.is_connected()  # SyntaxError
```

**সমাধান:** `await` ছাড়া call করুন
```python
# সঠিক: synchronous call
connected = sugar.is_connected()
```

**ভুল ৩: False মানেই স্থায়ী ব্যর্থতা ধরে নেওয়া**
```python
if not sugar.is_connected():
    print("connection স্থায়ীভাবে বিচ্ছিন্ন হয়েছে")
    # এটি নিশ্চিত নয়—হয়তো শুধু initialize হচ্ছে
```

**সমাধান:** retry logic-এর সঙ্গে ব্যবহার করুন
```python
if not sugar.is_connected():
    print("সংযুক্ত নয়—সংযোগের চেষ্টা চলছে")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: operation-এর আগে দ্রুত পরীক্ষা**
```python
# গুরুত্বপূর্ণ operation-এর আগে পরীক্ষা করুন
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# operation চালিয়ে যান
balance = await sugar.get_balance()
```

**পরামর্শ ২: debugging-এর জন্য assertion-এ ব্যবহার**
```python
# test-এ connection নিশ্চিত করুন
assert sugar.is_connected(), "Must be connected before test"

# test operation চালান
await sugar.buy_market(volume=0.01)
```

**পরামর্শ ৩: connection state বদলালে log করুন**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("connection পুনঃস্থাপিত হয়েছে")
        else:
            print("connection বিচ্ছিন্ন হয়েছে")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 আরও দেখুন

- [ping](ping.md) - server সাড়া দিচ্ছে কি না পরীক্ষা
- [quick_connect](quick_connect.md) - MT5 cluster-এ সংযোগ
