# MT5 server ကို ping လုပ်ခြင်း (`ping`)

> **Sugar မက်သဒ်:** ပေါ့ပါးတဲ့ တောင်းဆိုမှု နဲ့ server တုံ့ပြန်သလား စစ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.ping(timeout: float = 5.0)`
* **ပြန်လာတဲ့ တန်ဖိုး:** server တုံ့ပြန်ရင် `True`၊ မတုံ့ပြန်ရင် `False`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | မဟုတ် | `5.0` | ping ကြိုးစားမှု အတွက် timeout စက္ကန့် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | timeout အတွင်း server တုံ့ပြန်ရင် `True`၊ မဟုတ်ရင် `False` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- MT5 server ဆီ ပေါ့ပါးတဲ့ တောင်းဆိုမှု ပို့တယ်
- timeout အတွင်း အဖြေ ကို စောင့်တယ်
- server တကယ် အလုပ်လုပ်နေသလား စစ်တယ် (channel အခြေအနေ ပဲ မဟုတ်)
- timeout ဒါမှမဟုတ် အမှား တစ်ခုခု မှာ False ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- ping တောင်းဆိုမှု အဖြစ် get_symbols_total() ကို သုံးတယ်
- မူလ timeout က စက္ကန့် 5
- TimeoutError နဲ့ ခြွင်းချက် အားလုံး ကို ဖမ်းတယ်
- အခြေအနေ ဘာမှ မပြင်ဘူး

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က တောင်းဆိုမှု ကို asyncio.timeout နဲ့ အုပ်တယ်
2. Service.get_symbols_total() ကို selected_only=True နဲ့ ခေါ်တယ်
3. Service က Account.symbols_total() ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. timeout အတွင်း အဖြေ ရရင် True ပြန်တယ်
6. timeout ဒါမှမဟုတ် ခြွင်းချက် ဖြစ်ရင် False ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## ဘယ်အချိန် သုံးမလဲ

**`ping()` ကို ဒီအချိန် သုံးပါ:**

- server တကယ် တုံ့ပြန်သလား စစ်တဲ့အခါ
- timeout ပြီးနောက် ချိတ်ဆက်မှု ကို စစ်တဲ့အခါ
- စောင့်ကြည့် စနစ်ထဲ health check လုပ်တဲ့အခါ
- အရေးကြီးတဲ့ လုပ်ငန်း မလုပ်ခင်

**မသုံးပါနဲ့:**

- channel အခြေအနေ ပဲ လိုရင် (`is_connected()` သုံးပါ)
- တကယ့် လုပ်ငန်း လုပ်နေချိန် (အရင် ping လုပ်စရာ မလို)
- ခဏခဏ စစ်တာ (overhead များတယ်)

---

## 🔗 ဥပမာ

### ဥပမာ 1: server ကို အခြေခံ ping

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

    # server ကို ping လုပ်
    responsive = await sugar.ping()

    if responsive:
        print("Server တုံ့ပြန်တယ်")
    else:
        print("Server မတုံ့ပြန်ဘူး")

# Output:
# Server တုံ့ပြန်တယ်
```

### ဥပမာ 2: ကိုယ်ပိုင် timeout နဲ့ ping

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

    # timeout စက္ကန့် 2 နဲ့ အမြန် ping
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server က စက္ကန့် 2 အတွင်း တုံ့ပြန်တယ်")
    else:
        print("Server နှေးတယ်၊ ဒါမှမဟုတ် မတုံ့ပြန်ဘူး")
```

### ဥပမာ 3: ချိတ်ဆက်မှု ကောင်းမကောင်း စောင့်ကြည့်ခြင်း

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
        # channel ရော server ရော စစ်
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("အခြေအနေ: အဆင်ပြေ")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"အခြေအနေ: မအောင်မြင် ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("ပြန်ချိတ်နေတယ်...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: လုပ်ငန်း တိုင်းမှာ သုံးခြင်း**
```python
# အမှား: လုပ်ငန်း တိုင်း မတိုင်ခင် ping လုပ်
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # overhead များလွန်းတယ်
```

**ဖြေရှင်းနည်း:** အခါအားလျော်စွာ ping လုပ်ပါ။ လုပ်ငန်း တစ်ခုချင်း မတိုင်ခင် မလုပ်ပါနဲ့
```python
# အစမှာ တစ်ခါပဲ ping လုပ်
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ပြီးရင် ping မလုပ်ဘဲ လုပ်ငန်း ဆက်လုပ်
for _ in range(100):
    balance = await sugar.get_balance()
```

**အမှား 2: timeout တိုလွန်းခြင်း**
```python
# အမှား: timeout စက္ကန့် 0.1 က တိုလွန်းတယ်
responsive = await sugar.ping(timeout=0.1)
# ချိတ်ဆက်မှု ကောင်းရင်တောင် မအောင်မြင်နိုင်တယ်
```

**ဖြေရှင်းနည်း:** timeout ကို 2-5 စက္ကန့် လောက် ထားပါ
```python
# ကွန်ရက် အသွားအပြန် အတွက် အချိန် လုံလောက်အောင် ထား
responsive = await sugar.ping(timeout=3.0)
```

**အမှား 3: `False` ရလဒ် ကို မကိုင်တွယ်ခြင်း**
```python
# ping မအောင်ရင် ဘာမှ မလုပ်
if not await sugar.ping():
    pass  # ပြီးရင် ဘာလုပ်မလဲ
```

**ဖြေရှင်းနည်း:** ပြန်ကောင်းအောင် လုပ်တဲ့ ကုဒ် ရေးပါ
```python
if not await sugar.ping():
    print("Ping မအောင်မြင်နိုင် - ပြန်ချိတ်ကြည့်မယ်")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"ပြန်ချိတ်တာ မအောင်မြင်နိုင်: {e}")
```

---

## အကြံပြုချက်

**အကြံပြုချက် 1: အပြည့် စစ်ဖို့ `is_connected` နဲ့ တွဲပါ**

```python
# ချိတ်ဆက်မှု အပြည့် စစ်
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # channel ကို အမြန် စစ်
    server_ok = await sugar.ping()     # server ကို တကယ် စစ်

    return channel_ok and server_ok

# အရေးကြီးတဲ့ လုပ်ငန်း မတိုင်ခင် သုံး
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**အကြံပြုချက် 2: timeout ကို တဆင့်ချင်း တိုးပါ**
```python
# အရင် အမြန် ping၊ မရမှ ပိုကြာအောင်
async def smart_ping(sugar):
    # အမြန် ကြိုးစား (စက္ကန့် 1)
    if await sugar.ping(timeout=1.0):
        return True

    # ပိုကြာအောင် ကြိုးစား (စက္ကန့် 5)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**အကြံပြုချက် 3: ping ကြာချိန် ကို မှတ်ပါ**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: အချိန်ကုန်")

    return responsive
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [is_connected](is_connected.md) - channel အခြေအနေ စစ်ခြင်း
- [quick_connect](quick_connect.md) - MT5 cluster ကို ချိတ်ဆက်ခြင်း
