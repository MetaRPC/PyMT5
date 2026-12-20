# ticket နဲ့ position ယူခြင်း (`get_position_by_ticket`)

> **Sugar မက်သဒ်:** ticket နံပါတ် နဲ့ position တစ်ခု ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_position_by_ticket(ticket)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position object၊ မတွေ့ရင် `None`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | ရှာမယ့် position ticket နံပါတ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `PositionInfo \| None` | တွေ့ရင် position object၊ မတွေ့ရင် `None` |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- သတ်မှတ် ticket နံပါတ် ရှိတဲ့ position ကို ရှာတယ်
- တွေ့ရင် position အချက်အလက် အပြည့် ပြန်တယ်
- position မတွေ့ရင် `None` ပြန်တယ်
- ဖွင့်ထားတဲ့ position အားလုံး ထဲ ရှာတယ်

**အဓိက လုပ်ပုံ:**

- မတွေ့ရင် `None` ပြန်တယ် (ခြွင်းချက် မပစ်)
- ဖွင့်ထားတဲ့ position ပဲ ရှာတယ် (ပိတ်ပြီးသား မပါ)
- ပထမဆုံး ကိုက်တာ ပြန်တယ် (ticket က ထူးခြားတယ်)
- အကွက် အားလုံး ပါတဲ့ position object အပြည့်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. Sugar က position_infos စာရင်း ကို လှည့်တယ်
3. pos.ticket တစ်ခုချင်း ကို ရှာမယ့် ticket နဲ့ နှိုင်းတယ်
4. ကိုက်ရင် position object ပြန်တယ်
5. မကိုက်ရင် None ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_position_by_ticket()` ကို ဒီအချိန် သုံးပါ:**

- position တစ်ခု ရဲ့ အသေးစိတ် လို
- အရင် လုပ်ငန်း က ticket နံပါတ် ရှိ
- position တစ်ခု ဖွင့်နေသေးသလား စစ်
- အရောင်းအဝယ် တစ်ခု ကို စောင့်ကြည့်

**မသုံးပါနဲ့:**

- position အားလုံး လို (`get_open_positions()` သုံးပါ)
- ရှိမရှိ ပဲ စစ်ချင် (`has_open_position()` သုံးပါ)
- symbol အလိုက် position လို (`get_positions_by_symbol()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: position အခြေအနေ စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)
    print(f"position #{ticket} ဖွင့်ပြီး")

    # နောက်မှ: position အသေးစိတ် ယူ
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"position တွေ့:")
        print(f"  symbol: {position.symbol}")
        print(f"  volume: {position.volume}")
        print(f"  အမြတ်: ${position.profit:.2f}")
    else:
        print(f"position #{ticket} မတွေ့ (ပိတ်ပြီးသား လား?)")
```

### ဥပမာ 2: ပစ်မှတ် ရတဲ့အထိ position စောင့်ကြည့်

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"position #{ticket} ကို အမြတ် ${target_profit} ရောက်တဲ့အထိ စောင့်ကြည့်နေ")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("position ပိတ်ပြီး (SL/TP ထိ သို့မဟုတ် လက်နဲ့ ပိတ်)")
            break

        print(f"လက်ရှိ အမြတ်: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("ပစ်မှတ် ရောက်ပြီ၊ position ပိတ်မယ်")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### ဥပမာ 3: position အများ စစ်

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position အများ ဖွင့်
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # နောက်မှ: အားလုံး ဖွင့်နေသေးလား စစ်
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"ဖွင့်ထားသေး: {len(still_open)}")
    print(f"ပိတ်ပြီး: {len(closed)}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: `None` ကို မစစ်ခြင်း**
```python
# အမှား: position ပိတ်ပြီးသား ဆိုရင် ပျက်
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # None ဆိုရင် AttributeError
```

**ဖြေရှင်းနည်း:** `None` ကို အမြဲ စစ်ပါ
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("position မတွေ့")
```

**အမှား 2: ticket မှား သုံးခြင်း**
```python
# order တင်ကတည်းက ရတဲ့ ticket (စောင့်နေတဲ့ order)
order_ticket = await sugar.buy_limit(price=1.0840)

# အမှား: စောင့်နေတဲ့ order ticket က position ticket မဟုတ်
position = await sugar.get_position_by_ticket(order_ticket)
# order မပြည့်မချင်း None ပြန်
```

**ဖြေရှင်းနည်း:** order ticket နဲ့ position ticket ကို ခွဲပါ
```python
# limit order ပြည့်ရင် ticket အတူတူ နဲ့ position ဖြစ်သွားတယ်
order_ticket = await sugar.buy_limit(price=1.0840)

# order ပြည့်တာ စောင့်...
# ပြီးမှ position ဖြစ်သွားတယ်
position = await sugar.get_position_by_ticket(order_ticket)
```

**အမှား 3: ကွင်း တင်းကျပ် ထဲ ထပ်ခါခါ ခေါ်ခြင်း**
```python
# နှေးတယ်: position အားလုံး ကို ထပ်ခါထပ်ခါ ယူ
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # ပတ်တိုင်း position အားလုံး ပြန်ယူ
    await asyncio.sleep(0.1)  # 10 times per second!
```

**ဖြေရှင်းနည်း:** စစ်တဲ့ ကြားအချိန် ကို သင့်တင့်အောင် ထားပါ
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 5 စက္ကန့် တစ်ခါ
```

---

## အကြံပြုချက်

**အကြံ 1: position ဒေတာ ခဏ သိမ်း**

```python
# ထပ်ခါထပ်ခါ မရှာနဲ့
position = await sugar.get_position_by_ticket(ticket)

if position:
    # လုပ်ဆောင်ချက် အများ အတွက် သိမ်းထားတဲ့ ဒေတာ သုံး
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = အမြတ် ${profit:.2f}")
```

**အကြံ 2: လုပ်ငန်း အဆင့်ဆင့် မှာ position ခြေရာခံ**
```python
# position ဖွင့်ပြီး ခြေရာခံ
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# ခဏကြာမှ
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"ဝင်ဈေး ကနေ {pips_moved:.1f} pips ရွေ့ပြီ")
```

**အကြံ 3: ticket အများ တစ်ခါတည်း စစ်**

```python
async def check_tickets(sugar, tickets):
    """ticket အများကြီး ကို တစ်ခါတည်း စစ်။"""
    # position အားလုံး ကို တစ်ခါတည်း ယူ
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # မှတ်ဉာဏ် ထဲမှာ စစ်ထုတ်
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# သုံးပုံ
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"position {len(tickets)} ထဲက {len(positions)} တွေ့")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_open_positions](get_open_positions.md) - position အားလုံး ယူ
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol နဲ့ စစ်ထုတ်
- [has_open_position](has_open_position.md) - position ရှိသလား စစ်
- [close_position](../6.%20Position_Management/close_position.md) - position ပိတ်
