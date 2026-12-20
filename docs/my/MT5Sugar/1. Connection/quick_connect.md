# MT5 cluster ကို အမြန် ချိတ်ဆက်ခြင်း (`quick_connect`)

> **Sugar မက်သဒ်:** cluster အမည် နဲ့ MT5 server ကို ချိတ်တဲ့ အလွယ်ဆုံး နည်း။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **ပြန်လာတဲ့ တန်ဖိုး:** None (မအောင်ရင် ခြွင်းချက် ပစ်တယ်)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | ဟုတ် | - | MT5 cluster အမှတ်အသား (ဥပမာ "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | မဟုတ် | `30` | terminal အဆင်သင့် ဖြစ်ဖို့ စောင့်မယ့် စက္ကန့် |
| `**kwargs` | - | မဟုတ် | - | နောင် တွဲသုံးနိုင်တဲ့ ချိတ်ဆက်မှု ရွေးချယ်ချက် အတွက် ချန်ထားတာ |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `None` | အောင်ရင် ဘာမှ မပြန်ဘူး၊ မအောင်ရင် ခြွင်းချက် ပစ်တယ် |

**ပစ်တဲ့ ခြွင်းချက်:**

- MT5Account ထဲက အထောက်အထား ကို မရရင် `RuntimeError`
- cluster ချိတ်ဆက်မှု မအောင်ရင် `Exception`

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- cluster အမည် နဲ့ MT5 server ကို ချိတ်တယ်
- MT5Account ထဲက အထောက်အထား ကို သုံးတယ်
- terminal နဲ့ ချိတ်ဆက်မှု ကို စစ်တယ်
- terminal အဆင်သင့် ဖြစ်ဖို့ စက္ကန့် 30 အထိ စောင့်တယ်
- server က ပေးတဲ့ session GUID ကို အပ်ဒိတ် လုပ်တယ်

**အဓိက လုပ်ပုံ:**

- အရိုးရှင်းဆုံး ချိတ်ဆက် မက်သဒ် (cluster အမည် ပဲ)
- အတွင်းပိုင်း မှာ connect_by_server_name ကို သုံးတယ်
- terminal အဆင်သင့် ဖြစ်သည်အထိ ဒါမှမဟုတ် timeout အထိ စောင့်တယ်
- ပြန်ချိတ်ဖို့ ဒါမှမဟုတ် အကောင့် ပြောင်းဖို့ ကိုက်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က အောက်ခံ MT5Account ကို ယူတယ်
2. user နဲ့ password attribute ရှိသလား စစ်တယ်
3. Account.connect_by_server_name() ကို cluster အမည် နဲ့ ခေါ်တယ်
4. Account က terminal ဆီ ConnectEx gRPC တောင်းဆိုမှု ပို့တယ်
5. terminal က အထောက်အထား ကို စစ်ပြီး ချိတ်တယ်
6. terminal_is_alive ကို စက္ကန့် 30 timeout နဲ့ စောင့်တယ်
7. server အဖြေ ထဲက session GUID ကို အပ်ဒိတ် လုပ်တယ်
8. အောင်ရင် ပြန်တယ်၊ မအောင်ရင် ခြွင်းချက် ပစ်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## ဘယ်အချိန် သုံးမလဲ

**`quick_connect()` ကို ဒီအချိန် သုံးပါ:**

- MT5 server ကို ပထမဆုံး ချိတ်တဲ့အခါ
- ပြတ်ပြီးနောက် ပြန်ချိတ်တဲ့အခါ
- demo / live cluster အကြား ပြောင်းတဲ့အခါ
- ရှုပ်ထွေးတဲ့ ပြင်ဆင်မှု မလိုတဲ့ ရိုးရှင်း ချိတ်ဆက်မှု

**မသုံးပါနဲ့:**

- ကိုယ်ပိုင် ချိတ်ဆက် ပါရာမီတာ လိုရင်
- cluster အမည် မသိရင်
- blocking မလုပ်တဲ့ ချိတ်ဆက်မှု လိုရင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ ချိတ်ဆက်မှု

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # အထောက်အထား နဲ့ အကောင့် ဆောက်
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro demo cluster ကို ချိတ်
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("ချိတ်ဆက်မှု အောင်မြင်တယ်")

    # ချိတ်ဆက်မှု စစ်
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"လက်ကျန်: ${balance}")
```

### ဥပမာ 2: ကိုယ်ပိုင် timeout နဲ့ ချိတ်ဆက်ခြင်း

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # terminal အဆင်သင့် ဖြစ်ဖို့ စက္ကန့် 60 အထိ စောင့်
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("ချိတ်ပြီး")
```

### ဥပမာ 3: မအောင်ရင် အလိုအလျောက် ပြန်ချိတ်ခြင်း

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
            print(f"ချိတ်ဆက်မှု အကြိမ် {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("ချိတ်ဆက်မှု အောင်မြင်တယ်")
            break

        except Exception as e:
            print(f"အကြိမ် {attempt} မအောင်မြင်နိုင်: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # စက္ကန့် 2၊ 4၊ 6
                print(f"စက္ကန့် {wait_time} ကြာမှ ပြန်ကြိုးစားမယ်...")
                await asyncio.sleep(wait_time)
            else:
                print("ချိတ်ဆက်မှု အကြိမ်အားလုံး မအောင်မြင်နိုင်")
                raise

    # ချိတ်ဆက်မှု ပြန်စစ်
    if await sugar.ping():
        print("Server တုံ့ပြန်တယ်")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: cluster အမည် မှားခြင်း**
```python
# အမှား: cluster အမည် မရှိ၊ ဒါမှမဟုတ် စာလုံးပေါင်း မှား
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # မျဉ်းတို မှား
except Exception as e:
    print(e)  # ချိတ်ဆက်မှု မအောင်
```

**ဖြေရှင်းနည်း:** broker က ပေးတဲ့ cluster အမည် အတိအကျ သုံးပါ
```python
# broker စာရွက်စာတမ်း ထဲက cluster အမည် ယူ
await sugar.quick_connect("FxPro-MT5 Demo")  # မှန်
```

**အမှား 2: အထောက်အထား မထည့်ရသေးခြင်း**
```python
# အမှား: အထောက်အထား မပါဘဲ MT5Account ဆောက်
account = MT5Account(id_=uuid4())  # user/password မရှိ
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "ချိတ်လို့ မရ: အထောက်အထား မရနိုင်"
```

**ဖြေရှင်းနည်း:** အထောက်အထား နဲ့ `create()` ကို အမြဲ သုံးပါ
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**အမှား 3: ချိတ်ဆက်မှု မအောင်တာ ကို မကိုင်တွယ်ခြင်း**

```python
# အမှား ကိုင်တွယ်မှု မရှိ
await sugar.quick_connect("FxPro-MT5 Demo")
# မအောင်ရင် ပရိုဂရမ် ပျက်ကျ
```

**ဖြေရှင်းနည်း:** `try-except` နဲ့ အုပ်ပါ
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("ချိတ်ပြီး")
except Exception as e:
    print(f"ချိတ်ဆက်မှု မအောင်မြင်နိုင်: {e}")
    # သေသပ်စွာ ကိုင်တွယ်
```

---

## အကြံပြုချက်

**အကြံပြုချက် 1: cluster အမည် ကို config ထဲ ထားပါ**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**အကြံပြုချက် 2: ချိတ်ပြီးရင် ချိတ်ဆက်မှု ကို ပြန်စစ်ပါ**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# channel ရော server ရော ပြန်စစ်
assert sugar.is_connected(), "channel မချိတ်ရသေး"
assert await sugar.ping(), "server မတုံ့ပြန်ဘူး"

print("ချိတ်ဆက်မှု အပြည့် ပြီး၊ စစ်ပြီးပြီ")
```

**အကြံပြုချက် 3: demo နဲ့ live အကြား ပြောင်းခြင်း**
```python
# demo ကို ချိတ်
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO မှာ အရောင်းအဝယ် လုပ်မယ်")

# နောက်မှ live ပြောင်း (အကောင့် မတူရင်)
# မှတ်ချက်: live အထောက်အထား နဲ့ MT5Account အသစ် ဆောက်ရမယ်
# quick_connect() က ရှိပြီးသား အထောက်အထား ကို သုံးတယ်
```

**အကြံပြုချက် 4: အလိုအလျောက် ရှင်းဖို့ context သုံးပါ**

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

        # အရောင်းအဝယ် လုပ်ငန်း လုပ်
        balance = await sugar.get_balance()
        print(f"လက်ကျန်: ${balance}")

    finally:
        # လိုရင် ရှင်း
        print("session ပြီးသွားပြီ")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [is_connected](is_connected.md) - ချိတ်ဆက်မှု အခြေအနေ စစ်ခြင်း
- [ping](ping.md) - server တုံ့ပြန်မှု စစ်ခြင်း
