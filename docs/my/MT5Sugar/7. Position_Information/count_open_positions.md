# ဖွင့်ထားတဲ့ position အရေအတွက် (`count_open_positions`)

> **Sugar မက်သဒ်:** ဖွင့်ထားတဲ့ position အရေအတွက် ကို ပြန်ပေးတယ် (symbol နဲ့ စစ်ထုတ်လို့ ရတယ်)။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position အရေအတွက် (`int`)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | symbol နဲ့ စစ်ထုတ် (`None` = အားလုံး ရေတွက်) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `int` | ဖွင့်ထားတဲ့ position အရေအတွက် (မရှိရင် 0) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဖွင့်ထားတဲ့ position ကို ရေတွက်တယ်
- symbol နဲ့ စစ်ထုတ်လို့ ရတယ်
- အရေအတွက် ကို int နဲ့ ပြန်တယ်
- position မရှိရင် 0 ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- symbol မပေးရင် position အားလုံး ရေတွက်တယ်
- symbol ပေးရင် အဲဒီ symbol ပဲ ရေတွက်တယ်
- symbol စာလုံး အကြီးအသေး ခွဲပြီး ကိုက်ညီမှု စစ်တယ်
- အမြဲ int ပြန်တယ် (`None` မဟုတ်)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. symbol မရှိရင် len(position_infos) ပြန်တယ်
3. symbol ပေးရင် ကိုက်တဲ့ position ကို ရေတွက်တယ်
4. အရေအတွက် ကို int နဲ့ ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`count_open_positions()` ကို ဒီအချိန် သုံးပါ:**

- position အရေအတွက် လို
- position အများဆုံး အရေအတွက် ကန့်သတ်
- position အရေအတွက် စောင့်ကြည့်
- စာရင်း နဲ့ အစီရင်ခံချက်

**မသုံးပါနဲ့:**

- ရှိမရှိ ပဲ စစ်ချင် (`has_open_position()` သုံးပါ)
- position အသေးစိတ် လို (`get_open_positions()` သုံးပါ)
- position တစ်ခုတည်း လို (`get_position_by_ticket()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ position အရေအတွက်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position အားလုံး ရေ
    total = await sugar.count_open_positions()
    print(f"ဖွင့်ထားတဲ့ position စုစုပေါင်း: {total}")

    # symbol အလိုက် ရေ
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### ဥပမာ 2: position အများဆုံး ကန့်သတ်

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # မဖွင့်ခင် စစ်
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"position #{ticket} ဖွင့်ပြီး ({current_count + 1}/{max_positions})")
    else:
        print(f"position အများဆုံး ရောက်ပြီ ({max_positions})")
```

### ဥပမာ 3: symbol တစ်ခု အလိုက် ကန့်သတ်

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # EURUSD position အရေအတွက် ရေ
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"{symbol} position ဖွင့်ပြီး ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"{symbol} position အများဆုံး ရောက်ပြီ")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: symbol စာလုံး အကြီးအသေး**
```python
# အမှား: symbol အက္ခရာ အကြီးအသေး ကွဲတယ်
count = await sugar.count_open_positions("eurusd")
# position က "EURUSD" ဖြစ်နေရင် 0 ပြန် (အသေးနဲ့ ခေါ်လို့)
```

**ဖြေရှင်းနည်း:** symbol စာလုံး အကြီး သုံးပါ
```python
count = await sugar.count_open_positions("EURUSD")
```

**အမှား 2: 0 အစား `None` မျှော်ခြင်း**
```python
# count_open_positions က 0 ပြန်၊ None မဟုတ်
count = await sugar.count_open_positions()

if count:  # 0 ဆို မရှိလို့ အလုပ်လုပ်တယ်
    print("position ရှိတယ်")
```

**ဖြေရှင်းနည်း:** တိတိကျကျ နှိုင်းပါ၊ ဒါမှမဟုတ် ရှိ/မရှိ အတိုင်း သုံးပါ
```python
# နှစ်ခုလုံး ရ
if count > 0:
    print("position ရှိတယ်")

if count:
    print("position ရှိတယ်")
```

**အမှား 3: အရေအတွက် ကို မသိမ်းထားခြင်း**
```python
# နှေးတယ်: loop ထဲမှာ ထပ်ခါထပ်ခါ ရေ
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # ပတ်တိုင်း position အားလုံး ပြန်ယူ
        pass
```

**ဖြေရှင်းနည်း:** အကြိမ်ကြိမ် စစ်ရင် အရေအတွက် ကို ခဏ သိမ်းထားပါ
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # သိမ်းထားတဲ့ တန်ဖိုး သုံး
        pass
```

---

## အကြံပြုချက်

**အကြံ 1: ထပ်ဖွင့်နိုင်သေးတဲ့ အရေအတွက် စစ်**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """နောက်ထပ် position ဘယ်နှစ်ခု ဖွင့်လို့ ရသေးလဲ။"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# သုံးပုံ
remaining = await get_remaining_capacity(sugar)
print(f"နောက်ထပ် position {remaining} ဖွင့်လို့ ရသေး")
```

**အကြံ 2: symbol အလိုက် ဖြန့်ထားပုံ လေ့လာ**
```python
# symbol အလိုက် position ဖြန့်ကျက်မှု ကြည့်
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**အကြံ 3: အရေအတွက် ပစ်မှတ် ရတဲ့အထိ စောင့်**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """position အရေအတွက် မျှော်မှန်းတာ ရောက်တဲ့အထိ စောင့်။"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"position {current} ရောက်ပြီ")
            break

        print(f"စောင့်နေ... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [has_open_position](has_open_position.md) - position ရှိသလား စစ်
- [get_open_positions](get_open_positions.md) - position အားလုံး ယူ
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol ရဲ့ position ယူ
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - အားလုံး ပိတ်
