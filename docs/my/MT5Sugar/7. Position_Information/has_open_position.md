# position ရှိသလား စစ်ခြင်း (`has_open_position`)

> **Sugar မက်သဒ်:** position ဖွင့်ထားသလား မြန်မြန် စစ်တယ် (symbol နဲ့ စစ်ထုတ်လို့ ရတယ်)။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position ရှိရင် `True`၊ မရှိရင် `False`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | symbol နဲ့ စစ်ထုတ် (`None` = symbol တစ်ခုခု ရှိမရှိ စစ်) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | စစ်ထုတ်ချက် နဲ့ ကိုက်တဲ့ position ရှိရင် `True`၊ မဟုတ်ရင် `False` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဖွင့်ထားတဲ့ position ရှိမရှိ စစ်တယ်
- symbol နဲ့ စစ်ထုတ်လို့ ရတယ်
- boolean ပြန်တယ် (`True`/`False`)
- အသေးစိတ် အပြည့် မယူဘဲ မြန်မြန် စစ်တယ်

**အဓိက လုပ်ပုံ:**

- symbol မပေးရင် ဖွင့်ထားတဲ့ position တစ်ခုခု ရှိမရှိ စစ်တယ်
- symbol ပေးရင် အဲဒီ symbol ရဲ့ position ပဲ စစ်တယ်
- symbol စာလုံး အကြီးအသေး ခွဲပြီး ကိုက်ညီမှု စစ်တယ်
- position မရှိရင် False ပြန်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. symbol မရှိရင် position_infos အရှည် > 0 ဖြစ်မဖြစ် စစ်တယ်
3. symbol ပေးရင် position တစ်ခုခု က symbol နဲ့ ကိုက်မကိုက် စစ်တယ်
4. တွေ့ရင် True၊ မတွေ့ရင် False ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`has_open_position()` ကို ဒီအချိန် သုံးပါ:**

- လုပ်ငန်း မလုပ်ခင် ရှိမရှိ မြန်မြန် စစ်
- မလုပ်ခင် position မရှိတာ စစ်
- position ရှိမရှိ အပေါ် မူတည်တဲ့ ဆုံးဖြတ်ချက်
- မစခင် စစ်ချက်

**မသုံးပါနဲ့:**

- position အရေအတွက် လို (`count_open_positions()` သုံးပါ)
- position အသေးစိတ် လို (`get_open_positions()` သုံးပါ)
- position တစ်ခုတည်း လို (`get_position_by_ticket()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: မဖွင့်ခင် စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position မရှိမှ ဖွင့်
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"position #{ticket} ဖွင့်ပြီး")
    else:
        print("ဖွင့်ထားတဲ့ position ရှိပြီးသား၊ ကျော်မယ်")
```

### ဥပမာ 2: symbol တစ်ခု စစ်

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # symbol တစ်ခု စစ်
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD position: {'ရှိ' if has_eurusd else 'မရှိ'}")
    print(f"GBPUSD position: {'ရှိ' if has_gbpusd else 'မရှိ'}")

    # EURUSD မရှိမှ ဖွင့်
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### ဥပမာ 3: အားလုံး ပိတ်တဲ့အထိ စောင့်

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position အားလုံး ပိတ်
    await sugar.close_all_positions()

    print("position အားလုံး ပိတ်တဲ့အထိ စောင့်နေ...")

    # position မကျန်တော့ခင် စောင့်
    while await sugar.has_open_position():
        print("ဖွင့်ထားတဲ့ position ရှိသေး...")
        await asyncio.sleep(2)

    print("position အားလုံး ပိတ်ပြီး")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: symbol စာလုံး အကြီးအသေး**
```python
# အမှား: symbol အက္ခရာ အကြီးအသေး ကွဲတယ်
has_pos = await sugar.has_open_position("eurusd")
# position က "EURUSD" ဖြစ်နေရင် False ပြန် (အသေးနဲ့ ခေါ်လို့)
```

**ဖြေရှင်းနည်း:** symbol စာလုံး အကြီး သုံးပါ
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**အမှား 2: အရေအတွက် နဲ့ ရောခြင်း**
```python
# has_open_position က bool ပြန်၊ အရေအတွက် မဟုတ်
if await sugar.has_open_position():
    # position ဘယ်နှစ်ခု လဲ မသိ
    pass
```

**ဖြေရှင်းနည်း:** အရေအတွက် လိုရင် count သုံးပါ
```python
count = await sugar.count_open_positions()
print(f"position {count} ရှိ")
```

**အမှား 3: await မသုံးခြင်း (async မက်သဒ်)**
```python
# အမှား: await မေ့
if sugar.has_open_position():  # await မပါ
    pass
```

**ဖြေရှင်းနည်း:** async မက်သဒ် ကို အမြဲ await လုပ်ပါ
```python
if await sugar.has_open_position():
    pass
```

---

## အကြံပြုချက်

**အကြံ 1: မလုပ်ခင် မြန်မြန် စစ်တဲ့ ပုံစံ**
```python
# အရင် စစ်ပြီးမှ လုပ်
if await sugar.has_open_position("EURUSD"):
    print("EURUSD အရောင်းအဝယ် လုပ်ထားပြီး")
else:
    # position အသစ် ဖွင့်လို့ ရ
    await sugar.buy_market("EURUSD", volume=0.1)
```

**အကြံ 2: symbol အများ စစ်**
```python
# symbol အများ ကို တစ်ခါတည်း စစ်
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: အရောင်းအဝယ် လုပ်နေ")
    else:
        print(f"{symbol}: ပြား")
```

**အကြံ 3: စစ်ချက် အဖြစ် သုံး**
```python
# စမ်းခင် position မရှိအောင်
assert not await sugar.has_open_position(), "အစ မှာ position မရှိရ"

# စမ်းသပ် ကုဒ် လည်
ticket = await sugar.buy_market(volume=0.01)

# position ပွင့်သွားပြီလား စစ်
assert await sugar.has_open_position(), "position ဖွင့်ထားရမယ်"
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [count_open_positions](count_open_positions.md) - position အရေအတွက် ယူ
- [get_open_positions](get_open_positions.md) - position အားလုံး ယူ
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol ရဲ့ position ယူ
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - အားလုံး ပိတ်
