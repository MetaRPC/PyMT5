# position အားလုံး ပိတ် (`close_all_positions`)

> **Sugar မက်သဒ်:** ဖွင့်ထားတဲ့ position အားလုံး ပိတ်တယ်။ symbol ပေးရင် အဲဒီ symbol ပဲ။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပိတ်အောင်တဲ့ position အရေအတွက် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | ပေးရင် ဒီ symbol ရဲ့ position ပဲ ပိတ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `int` | ပိတ်အောင်တဲ့ position အရေအတွက် |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- terminal ကနေ ဖွင့်ထားတဲ့ position အားလုံး ယူတယ်
- position တစ်ခုချင်း ပိတ်တယ်
- symbol နဲ့ စစ်ထုတ်လို့ ရတယ်
- တချို့ မအောင်လည်း ဆက် ပိတ်တယ်

**အဓိက လုပ်ပုံ:**

- ပိတ်အောင်တဲ့ အရေအတွက် ပြန်ပေးတယ်
- symbol ပေးရင် အဲဒီအတိုင်း စစ်ထုတ်တယ်
- တစ်ခုချင်း မအောင်ရင် ဆက်လုပ်တယ် (အမှား မှတ်တယ်)
- position မရှိရင် 0 ပြန်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က position အားလုံး ယူဖို့ `Service.get_opened_orders()` ခေါ်တယ်
2. Sugar က `position_infos` စာရင်း ကို လျှောက်တယ်
3. symbol စစ်ထုတ် ပေးရင် မကိုက်တဲ့ position ကို ကျော်တယ်
4. position တစ်ခုချင်း အတွက် အတွင်းက `close_position()` ခေါ်တယ်
5. `close_position` က `True` ပြန်တဲ့ အောင်မြင်မှု ကို ရေတွက်တယ်
6. တစ်ခုချင်း မအောင်လည်း ဆက်လုပ်တယ် (အမှား မှတ်တယ်)
7. ပိတ်အောင်တဲ့ စုစုပေါင်း အရေအတွက် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- အတွင်း ပိတ်: `src/pymt5/mt5_sugar.py:1141`

---

## ဘယ်အချိန် သုံးမလဲ

**`close_all_positions()` သုံးသင့်ချိန်:**

- အရောင်းအဝယ် တစ်ရက်/အချိန် ကုန်ရင် ရှင်း
- အရေးပေါ် position အားလုံး ထွက်
- နည်း ကို ပြန်စ၊ ဒါမှမဟုတ် ပြန်စတင်
- အကောင့် တစ်ခုလုံး အန္တရာယ် ထိန်း

**မသုံးသင့်တဲ့ အချိန်:**

- position တစ်ခုတည်း ပိတ်ချင် (`close_position()` သုံး)
- တစ်စိတ်တစ်ပိုင်း ပိတ်ချင် (`close_position_partial()` သုံး)
- တချို့ position ဖွင့်ထားချင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: position အားလုံး ပိတ် (စစ်ထုတ် မရှိ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position တချို့ ဖွင့်
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"ဖွင့်ထားတဲ့ position: #{ticket1}, #{ticket2}, #{ticket3}")

    # position အားလုံး ပိတ်
    closed_count = await sugar.close_all_positions()

    print(f"position {closed_count} ခု ပိတ်ပြီး")

# Output:
# ဖွင့်ထားတဲ့ position: #123456, #123457, #123458
# position 3 ခု ပိတ်ပြီး
```

### ဥပမာ 2: symbol တစ်ခု ရဲ့ position ပိတ်

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # symbol အမျိုးမျိုး မှာ position ဖွင့်
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # EURUSD position ပဲ ပိတ်
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"EURUSD position {eurusd_closed} ခု ပိတ်ပြီး")
    print("GBPUSD position ပွင့်နေသေးတယ်")

# Output:
# EURUSD position 2 ခု ပိတ်ပြီး
# GBPUSD position ပွင့်နေသေးတယ်
```

### ဥပမာ 3: တစ်ရက် ကုန် ရှင်း

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # နေ့ခင်း အရောင်းအဝယ် လုပ်ပုံ...
    # (position ဖွင့်၊ စောင့်ကြည့်၊ စသဖြင့်)

    # ညနေ 5 နာရီ မှာ position အားလုံး ပိတ်
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # ညနေ 5:00

        if now >= close_time:
            print("နေ့အဆုံး - position အားလုံး ပိတ်မယ်")

            closed_count = await sugar.close_all_positions()
            print(f"position {closed_count} ခု ပိတ်ပြီး")

            # နောက်ဆုံး လက်ကျန် ပြ
            balance = await sugar.get_balance()
            print(f"နောက်ဆုံး လက်ကျန်: ${balance}")

            break

        await asyncio.sleep(60)  # တစ်မိနစ် တစ်ခါ စစ်
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: position အားလုံး ပိတ်မယ် လို့ မျှော်**
```python
# တချို့ position က ပိတ်လို့ မအောင်မြင်နိုင်
closed = await sugar.close_all_positions()

# position 5 ခု ရှိရင် ပိတ်သွားတာ 4 ဒါမှမဟုတ် 3 ဖြစ်နိုင်
# (ဈေးကွက် အခြေအနေ ကြောင့် တချို့ မအောင်မြင်နိုင်၊ စသဖြင့်)
```

**ဖြေရှင်းနည်း:** ပြန်လာတဲ့ တန်ဖိုး ကို စစ်ပြီး အတည်ပြုပါ
```python
# ပိတ်ခင် အရေအတွက် ယူ
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# အားလုံး ပိတ်
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"သတိ: {closed_count}/{initial_count} ပဲ ပိတ်ပြီး")
    # ပြန်ကြိုးစား၊ ဒါမှမဟုတ် ပြန်စစ်
```

**အမှား 2: စောင့်နေတဲ့ order ရှိရင် position ပိတ်**
```python
# close_all_positions() က position ပဲ ပိတ်၊ စောင့်နေတဲ့ order မပိတ်
await sugar.buy_limit(price=1.0840)  # စောင့်နေတဲ့ order
await sugar.buy_market()              # ဖွင့်ထားတဲ့ position

closed = await sugar.close_all_positions()  # position ပဲ ပိတ်
# စောင့်နေတဲ့ order က ရှိနေသေး!
```

**ဖြေရှင်းနည်း:** စောင့်နေတဲ့ order ကို သီးသန့် ပယ်ပါ
```python
# position တွေ ပိတ်
await sugar.close_all_positions()

# မှတ်ချက်: close_all_positions() က ဖွင့်ထားတဲ့ position ပဲ ပိတ်။ စောင့်နေတဲ့ order မထိဘူး
# service/account အလွှာ ကနေ ပယ်ရမယ်
```

**အမှား 3: တစ်စိတ်တစ်ပိုင်း မအောင်တာ ကို မကိုင်**
```python
# 5 ခု မှာ 1 ခု မအောင်ရင် သတိ မထားမိနိုင်
closed = await sugar.close_all_positions()
# တိတ်တိတ် ဆက်သွား၊ 5 မဟုတ်ဘဲ 4 ပြန်
```

**ဖြေရှင်းနည်း:** မှတ်ပြီး စစ်ပါ
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"position {initial - closed} ခု ပိတ်တာ မအောင်မြင်နိုင်")

    # ဘယ် position ကျန်သေးလဲ စစ်
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"position #{pos.ticket} ပွင့်နေသေးတယ်")
```

---

## အကြံပြုချက်

**အကြံ 1: မပိတ်ခင် အမြတ် စုစုပေါင်း ကြည့်**
```python
# အားလုံး မပိတ်ခင် အမြတ်အရှုံး စုစုပေါင်း စစ်
total_profit = await sugar.get_floating_profit()

print(f"အမြတ်အရှုံး စုစုပေါင်း: ${total_profit:.2f}")

# position အားလုံး ပိတ်
closed = await sugar.close_all_positions()

print(f"position {closed} ခု ပိတ်ပြီး၊ အမြတ်အရှုံး ${total_profit:.2f}")
```

**အကြံ 2: symbol အလိုက် အစဉ်လိုက် ပိတ်**
```python
# ထိန်းရ လွယ်အောင် symbol တစ်ခုချင်း ပိတ်
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: position {count} ခု ပိတ်ပြီး")
    total_closed += count

print(f"ပိတ်ပြီး စုစုပေါင်း: {total_closed}")
```

**အကြံ 3: တစ်စိတ်တစ်ပိုင်း မအောင်ရင် ထပ်ကြိုး**
```python
# ကျန်တဲ့ position တွေ ပြန် ပိတ်
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("position အားလုံး ပိတ်ပြီး")
        break

    print(f"အကြိမ် {attempt + 1}: position {remaining} ခု ပိတ်နေတယ်")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("position အားလုံး ပိတ်ပြီး")
        break

    await asyncio.sleep(2)  # ပြန်မကြိုးခင် စောင့်
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [close_position](close_position.md) - ticket နဲ့ position တစ်ခု ပိတ်
- [close_position_partial](close_position_partial.md) - position ကို တစ်စိတ်တစ်ပိုင်း ပိတ်
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - floating အမြတ် စုစုပေါင်း ယူ
