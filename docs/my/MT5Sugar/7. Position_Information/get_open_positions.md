# ဖွင့်ထားတဲ့ position အားလုံး ယူခြင်း (`get_open_positions`)

> **Sugar မက်သဒ်:** လက်ရှိ ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ စာရင်း ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_open_positions()`
* **ပြန်လာတဲ့ တန်ဖိုး:** position object စာရင်း
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_open_positions(self)
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

မရှိ

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `list[PositionInfo]` | ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ စာရင်း (မရှိရင် ဗလာ စာရင်း) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- terminal ကနေ လက်ရှိ ဖွင့်ထားတဲ့ position အားလုံး ယူတယ်
- Python စာရင်း အဖြစ် ပြန်တယ်
- position တစ်ခုချင်း မှာ အချက်အလက် အပြည့် ပါတယ် (ticket, symbol, volume, အမြတ် စသည်)
- position မဖွင့်ထားရင် ဗလာ စာရင်း ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- position object အစစ် ပြန်တယ် (အကျဉ်းချုပ် မဟုတ်)
- စာရင်း ဗလာ ဖြစ်နိုင် (position မရှိ)
- position တစ်ခုချင်း မှာ ticket, symbol, type, volume, price_open, profit, sl, tp စသည် ပါတယ်
- မူလ sort mode (0) အတိုင်း စီထားတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ကို sort_mode=0 နဲ့ ခေါ်တယ်
2. Service က Account.opened_orders() ဆီ ပို့တယ်
3. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
4. Terminal က ဖွင့်ထားတဲ့ position အားလုံး ပြန်တယ်
5. Sugar က position_infos ကနေ Python စာရင်း ပြောင်းတယ်
6. စာရင်း ပြန်တယ် (ဗလာ ဖြစ်နိုင်)

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_open_positions()` ကို ဒီအချိန် သုံးပါ:**

- position အားလုံး ကို လှည့်ကြည့်ချင်
- position အသေးစိတ် စစ်ချင်
- position စစ်ထုတ် ပုံ ကိုယ်တိုင် ဆောက်ချင်
- ဖွင့်ထားတဲ့ အရောင်းအဝယ် အားလုံး ကို စောင့်ကြည့်ချင်

**မသုံးပါနဲ့:**

- အရေအတွက် ပဲ လို (`count_open_positions()` သုံးပါ)
- position ရှိမရှိ ပဲ စစ်ချင် (`has_open_position()` သုံးပါ)
- position တစ်ခုတည်း ပဲ လို (`get_position_by_ticket()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: position အားလုံး စာရင်း

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position အားလုံး ယူ
    positions = await sugar.get_open_positions()

    if not positions:
        print("ဖွင့်ထားတဲ့ position မရှိ")
    else:
        print(f"ဖွင့်ထားတဲ့ position: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"အမြတ်: ${pos.profit:.2f}")

# Output:
# ဖွင့်ထားတဲ့ position: 3
# #123456: EURUSD 0.1 lots, အမြတ်: $12.50
# #123457: GBPUSD 0.05 lots, အမြတ်: -$5.30
# #123458: USDJPY 0.2 lots, အမြတ်: $25.80
```

### ဥပမာ 2: စာရင်း တွက်

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # စာရင်း တွက်
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"position စုစုပေါင်း: {len(positions)}")
        print(f"volume စုစုပေါင်း: {total_volume} lots")
        print(f"အမြတ် စုစုပေါင်း: ${total_profit:.2f}")
        print(f"အမြတ်ရ: {profitable}, အရှုံး: {losing}")
```

### ဥပမာ 3: အမြတ် ရနေတဲ့ position အားလုံး ပိတ်

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"#{pos.ticket} ပိတ်ပြီး၊ အမြတ် ${pos.profit:.2f}")

    print(f"အမြတ်ရတဲ့ position {closed_count} ပိတ်ပြီး")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: position စာရင်း ဗလာ မဖြစ်ဘူး လို့ ယူဆ**
```python
# အမှား: position မရှိရင် ပျက်
positions = await sugar.get_open_positions()
first_position = positions[0]  # ဗလာ ဆိုရင် IndexError
```

**ဖြေရှင်းနည်း:** စာရင်း ဗလာ ဖြစ်မဖြစ် အမြဲ စစ်ပါ
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("ဖွင့်ထားတဲ့ position မရှိ")
```

**အမှား 2: လှည့်နေတုန်း ပြင်ခြင်း**
```python
# အမှား: လှည့်နေတုန်း စာရင်း ပြင်
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # လှည့်နေတုန်း စာရင်း ပြောင်းနိုင်
```

**ဖြေရှင်းနည်း:** မိတ္တူ ပေါ် လှည့်ပါ၊ ဒါမှမဟုတ် ticket တွေ အရင် စုပါ
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**အမှား 3: position အမျိုးအစား မခွဲခြင်း**
```python
# position အားလုံး ကို BUY လို့ ယူထား
for pos in positions:
    # pos.type က SELL ဖြစ်နိုင်!
    pass
```

**ဖြေရှင်းနည်း:** position အမျိုးအစား ကို စစ်ပါ
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## အကြံပြုချက်

**အကြံ 1: စည်းမျဉ်း အများ နဲ့ စစ်ထုတ်**
```python
positions = await sugar.get_open_positions()

# အမြတ်များတဲ့ EUR position ကြီး တွေ ယူ
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"အမြတ်များတဲ့ EUR position ကြီး {len(eur_profitable)} တွေ့")
```

**အကြံ 2: symbol အလိုက် အုပ်စုဖွဲ့**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# position တွေ ကို symbol အလိုက် စု
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} ခု, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**အကြံ 3: အမြတ် အလိုက် စီ**

```python
positions = await sugar.get_open_positions()

# အမြတ် များရာ ကနေ စီ
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("အကောင်းဆုံး:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_position_by_ticket](get_position_by_ticket.md) - position တစ်ခုတည်း ယူ
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol နဲ့ စစ်ထုတ်
- [count_open_positions](count_open_positions.md) - position အရေအတွက် ယူ
- [has_open_position](has_open_position.md) - position ရှိသလား စစ်
