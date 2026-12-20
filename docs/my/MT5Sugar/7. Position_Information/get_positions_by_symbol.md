# symbol အလိုက် position ယူခြင်း (`get_positions_by_symbol`)

> **Sugar မက်သဒ်:** သတ်မှတ် symbol ရဲ့ position အားလုံး ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_positions_by_symbol(symbol)`
* **ပြန်လာတဲ့ တန်ဖိုး:** symbol အတွက် position စာရင်း (ဗလာ ဖြစ်နိုင်)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ဟုတ် | - | အရောင်းအဝယ် symbol (ဥပမာ "EURUSD") |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `list[PositionInfo]` | symbol အတွက် position စာရင်း (မရှိရင် ဗလာ စာရင်း) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဖွင့်ထားတဲ့ position အားလုံး ကို symbol နဲ့ စစ်ထုတ်တယ်
- ကိုက်တဲ့ position စာရင်း ပြန်တယ်
- မကိုက်ရင် ဗလာ စာရင်း ပြန်တယ်
- symbol စာလုံး အကြီးအသေး ခွဲပြီး ကိုက်ညီမှု စစ်တယ်

**အဓိက လုပ်ပုံ:**

- စာရင်း ပြန်တယ် (ဗလာ ဖြစ်နိုင်)
- symbol အတိအကျ ကိုက်ရမယ်
- BUY ရော SELL position ရော ပါ
- symbol တစ်ခုတည်း မှာ position အများ ရှိလို့ရတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. Sugar က position_infos ကို symbol နဲ့ စစ်ထုတ်တယ်
3. ကိုက်တဲ့ position စာရင်း ပြန်တယ်
4. မကိုက်ရင် ဗလာ စာရင်း ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_positions_by_symbol()` ကို ဒီအချိန် သုံးပါ:**

- symbol တစ်ခု ရဲ့ position ကို စီမံချင်
- symbol တစ်ခု ရဲ့ ဖွင့်ထားတဲ့ ပမာဏ တွက်ချင်
- symbol တစ်ခု ရဲ့ position အားလုံး ပိတ်ချင်
- symbol ကို ဦးတည်တဲ့ နည်း

**မသုံးပါနဲ့:**

- position အားလုံး လို (`get_open_positions()` သုံးပါ)
- အရေအတွက် ပဲ လို (`count_open_positions(symbol)` သုံးပါ)
- ရှိမရှိ ပဲ စစ်ချင် (`has_open_position(symbol)` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: EURUSD position ယူ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD position အားလုံး ယူ
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("EURUSD position မရှိ")
    else:
        print(f"EURUSD position: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD position: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### ဥပမာ 2: symbol ရဲ့ position အားလုံး ပိတ်

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # GBPUSD position အားလုံး ယူ
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"{symbol} position {len(positions)} ပိတ်နေ...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"#{pos.ticket} ပိတ်ပြီး")

    print(f"position {closed}/{len(positions)} ပိတ်ပြီး")
```

### ဥပမာ 3: symbol ဖွင့်ထားတဲ့ ပမာဏ လေ့လာ

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # အသားတင် ပမာဏ တွက်
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # အမြတ်/အရှုံး တွက်
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} အသားတင်:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  အမြတ်/အရှုံး: ${total_profit:.2f}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: စာလုံး အကြီးအသေး**
```python
# အမှား: symbol အက္ခရာ အကြီးအသေး ကွဲတယ်
positions = await sugar.get_positions_by_symbol("eurusd")
# position က "EURUSD" ဖြစ်နေရင် [] ပြန် (အသေးနဲ့ ခေါ်လို့)
```

**ဖြေရှင်းနည်း:** symbol အမည် စာလုံး အကြီး သုံးပါ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**အမှား 2: စာရင်း ဗလာ မဖြစ်ဘူး လို့ ယူဆ**
```python
# အမှား: position မရှိရင် ပျက်
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # ဗလာ ဆိုရင် IndexError
```

**ဖြေရှင်းနည်း:** စာရင်း ဗလာ ဖြစ်မဖြစ် စစ်ပါ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("EURUSD position မရှိ")
```

**အမှား 3: လှည့်နေတုန်း ပြင်ခြင်း**
```python
# အမှား: လှည့်နေတုန်း position ပိတ်
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # လှည့်နေတုန်း စာရင်း မပြောင်း
```

**ဖြေရှင်းနည်း:** ticket တွေ အရင် စုပါ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## အကြံပြုချက်

**အကြံ 1: အသားတင် position တွက်**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# အသားတင် ပမာဏ တွက် (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"အသားတင် LONG: {net} lots")
elif net < 0:
    print(f"အသားတင် SHORT: {abs(net)} lots")
else:
    print("ပြား (hedge ပြီး)")
```

**အကြံ 2: အကြီးဆုံး position ရှာ**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"အကြီးဆုံး position: #{largest.ticket} ({largest.volume} lots)")
```

**အကြံ 3: symbol အားလုံး တစ်ခါတည်း စစ်**
```python
async def analyze_all_symbols(sugar):
    """အရောင်းအဝယ် လုပ်ထားတဲ့ symbol အားလုံး ရဲ့ အသားတင် ကို ကြည့်။"""
    all_positions = await sugar.get_open_positions()

    # symbol အလိုက် စု
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} ခု, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_open_positions](get_open_positions.md) - position အားလုံး ယူ
- [get_position_by_ticket](get_position_by_ticket.md) - position တစ်ခုတည်း ယူ
- [count_open_positions](count_open_positions.md) - symbol အလိုက် အရေအတွက်
- [get_profit_by_symbol](get_profit_by_symbol.md) - symbol အမြတ်
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - symbol အတွက် အားလုံး ပိတ်
