# ချိတ်ဆက်မှု အခြေအနေ စစ်ခြင်း (`is_connected`)

> **Sugar မက်သဒ်:** MT5 server ဆီ gRPC ချိတ်ဆက်မှု အလုပ်လုပ်နေသလား စစ်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.is_connected()`
* **ပြန်လာတဲ့ တန်ဖိုး:** ချိတ်ထားရင် `True`၊ မဟုတ်ရင် `False`
* **အလွှာ:** အမြင့် (MT5Sugar)
* **အမျိုးအစား:** sync မက်သဒ် (async/await မလို)

---

## မက်သဒ် လက်မှတ်

```python
def is_connected(self) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

မရှိ

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | gRPC channel က READY ဒါမှမဟုတ် IDLE ဖြစ်ရင် `True`၊ မဟုတ်ရင် `False` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- gRPC channel ချိတ်ဆက်မှု အခြေအနေ ကို စစ်တယ်
- READY ဒါမှမဟုတ် IDLE အခြေအနေ မှာ True ပြန်တယ်
- channel မရရင် ဒါမှမဟုတ် အမှား အခြေအနေ မှာ False ပြန်တယ်
- ချိတ်ဆက်ဖို့ မကြိုးစားဘူး (blocking မလုပ်တဲ့ စစ်ဆေးမှု)

**အဓိက လုပ်ပုံ:**

- sync မက်သဒ် (await မလို)
- ဘယ်အချိန် ခေါ်လည်း အဆင်ပြေတယ် (ခြွင်းချက် ကို ဖမ်းထားတယ်)
- ချိတ်ဆက်မှု အခြေအနေ ကို မပြင်ဘူး
- ခြွင်းချက် တစ်ခုခု မှာ False ပြန်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က service ထဲက MT5Account ကို ယူတယ်
2. account မှာ channel attribute ရှိသလား စစ်တယ်
3. channel.get_state() ကို try_to_connect=False နဲ့ ခေါ်တယ်
4. အခြေအနေ ကို READY ဒါမှမဟုတ် IDLE နဲ့ ယှဉ်တယ်
5. ချိတ်ထားရင် True၊ မဟုတ်ရင် False ပြန်တယ်
6. ခြွင်းချက် အားလုံး ကို ဖမ်းပြီး False ပြန်တယ်

**ဆက်စပ် ဖိုင်:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## ဘယ်အချိန် သုံးမလဲ

**`is_connected()` ကို ဒီအချိန် သုံးပါ:**

- လုပ်ငန်း မလုပ်ခင် ချိတ်ဆက်မှု စစ်တဲ့အခါ
- ချိတ်ဆက်မှု ကောင်းမကောင်း စောင့်ကြည့်တဲ့အခါ
- အရေးကြီးတဲ့ လုပ်ငန်း မလုပ်ခင် အခြေအနေ စစ်တဲ့အခါ
- ပြန်ချိတ် ကုဒ် ရေးတဲ့အခါ

**မသုံးပါနဲ့:**

- server ကို ping လုပ်ချင်ရင် (`ping()` သုံးပါ)
- server တကယ် တုံ့ပြန်သလား စစ်ချင်ရင်
- ချိတ်ဆက်မှု စချင်ရင် (quick_connect() သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ချိတ်ဆက်မှု အခြေခံ စစ်ခြင်း

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar ဆောက်
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# ချိတ်ဆက်မှု စစ် (await မလို၊ sync မက်သဒ်)
if sugar.is_connected():
    print("MT5 server ဆီ ချိတ်ပြီး")
else:
    print("မချိတ်ရသေး")

# Output:
# MT5 server ဆီ ချိတ်ပြီး
```

### ဥပမာ 2: အခြေအနေ ကြည့်ပြီး လုပ်ခြင်း

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # အရင် ချိတ်
    await sugar.quick_connect("FxPro-MT5 Demo")

    # လုပ်ငန်း မတိုင်ခင် စစ်
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"လက်ကျန်: ${balance}")
    else:
        print("လက်ကျန် မရနိုင် - မချိတ်ရသေး")
```

### ဥပမာ 3: ချိတ်ဆက်မှု စောင့်ကြည့် ကွင်း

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

    # စက္ကန့် 10 တိုင်း ချိတ်ဆက်မှု စောင့်ကြည့်
    while True:
        if sugar.is_connected():
            print("ချိတ်ဆက်မှု အဆင်ပြေ")
        else:
            print("ချိတ်ဆက်မှု ပြတ်သွားတယ် - ပြန်ချိတ်နေတယ်...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: `ping` နဲ့ ရောခြင်း**
```python
# is_connected() က channel အခြေအနေ ပဲ စစ်တယ်၊ server တုံ့ပြန်မှု မစစ်ဘူး
if sugar.is_connected():
    # channel ပွင့်နေတယ်၊ server က မတုံ့ပြန်နိုင်
    pass
```

**ဖြေရှင်းနည်း:** server တကယ် အလုပ်လုပ်သလား စစ်ဖို့ `ping()` သုံးပါ
```python
# channel အခြေအနေ စစ်
channel_ok = sugar.is_connected()

# server တုံ့ပြန်မှု စစ်
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("ချိတ်ဆက်မှု အပြည့် ပြီး၊ server တုံ့ပြန်တယ်")
```

**အမှား 2: `await` သုံးခြင်း (ဒါက sync မက်သဒ်)**
```python
# အမှား: is_connected() က async မဟုတ်
connected = await sugar.is_connected()  # SyntaxError
```

**ဖြေရှင်းနည်း:** `await` မပါဘဲ ခေါ်ပါ
```python
# မှန်: sync ခေါ်ဆိုမှု
connected = sugar.is_connected()
```

**အမှား 3: `False` ဆိုတာ အပြီး ပြတ်ပြီ လို့ ယူဆခြင်း**
```python
if not sugar.is_connected():
    print("ချိတ်ဆက်မှု အပြီး ပြတ်သွားပြီ")
    # အမြဲတမ်း မဟုတ်ဘူး၊ စတင်နေဆဲ ဖြစ်နိုင်တယ်
```

**ဖြေရှင်းနည်း:** ပြန်ကြိုးစားတဲ့ ကုဒ် နဲ့ တွဲပါ
```python
if not sugar.is_connected():
    print("မချိတ်ရသေး - ချိတ်ကြည့်မယ်")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## အကြံပြုချက်

**အကြံပြုချက် 1: မစခင် အမြန် စစ်ပါ**
```python
# အရေးကြီးတဲ့ လုပ်ငန်း မတိုင်ခင် စစ်
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ပြီးရင် လုပ်ငန်း ဆက်လုပ်
balance = await sugar.get_balance()
```

**အကြံပြုချက် 2: debug လုပ်ဖို့ assertion ထဲ သုံးပါ**
```python
# စမ်းသပ်မှု မှာ ချိတ်ဆက်မှု ရှိအောင်
assert sugar.is_connected(), "Must be connected before test"

# စမ်းသပ် လုပ်ငန်း လုပ်
await sugar.buy_market(volume=0.01)
```

**အကြံပြုချက် 3: ချိတ်ဆက်မှု အခြေအနေ ပြောင်းတာ ကို မှတ်ပါ**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("ချိတ်ဆက်မှု ပြန်ရပြီ")
        else:
            print("ချိတ်ဆက်မှု ပြတ်သွားတယ်")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [ping](ping.md) - server တုံ့ပြန်မှု စစ်ခြင်း
- [quick_connect](quick_connect.md) - MT5 cluster ကို ချိတ်ဆက်ခြင်း
