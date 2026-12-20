# position ရဲ့ TP ပဲ ပြင် (`modify_position_tp`)

> **Sugar မက်သဒ်:** position ရဲ့ TP ပဲ ပြင်ဖို့ အဆင်ပြေ မက်သဒ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.modify_position_tp(ticket, tp)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပြင် အောင်ရင် `True`၊ မအောင်ရင် `False`
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | position ticket နံပါတ် |
| `tp` | `float` | ဟုတ် | - | TP ဈေး အသစ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `bool` | ပြင် အောင်ရင် `True` (`return_code == 10009`)၊ မအောင်ရင် `False` |

**ပစ်တဲ့ ခြွင်းချက်:**
- ပေးတဲ့ ticket နဲ့ position မတွေ့ရင် `ValueError`

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- TP ဈေး ပဲ ပြင်တယ်
- SL ကို မထိဘူး
- `modify_position_sltp()` ကို အဆင်ပြေအောင် ပတ်ထားတာ
- TP ပဲ ပြင်ရင် ရေးပုံ ပိုရှင်း

**အဓိက လုပ်ပုံ:**

- SL က အတိုင်း ကျန်တယ်
- broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို လိုက်နာရမယ်
- TP က position လမ်းကြောင်း အတွက် မှန်ရမယ်
- အတွင်းက `modify_position_sltp(ticket, sl=None, tp=tp)` ခေါ်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `tp` ပါရာမီတာ နဲ့ `sl=None` နဲ့ `modify_position_sltp()` ခေါ်တယ်
2. ကွင်းဆက် အပြည့် အတွက် [modify_position_sltp](modify_position_sltp.md) ကို ကြည့်
3. လက်ရှိ position က SL တန်ဖိုး ကို ထိန်းထားတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- အတွင်း ခေါ်ဆို: `src/pymt5/mt5_sugar.py:1196`

---

## ဘယ်အချိန် သုံးမလဲ

**`modify_position_tp()` သုံးသင့်ချိန်:**

- TP ပဲ ပြောင်းချင်
- အမြတ် ပစ်မှတ် ကို ဆွဲထုတ်ချင်
- TP မရှိတဲ့ position မှာ TP ထည့်ချင်
- SL က အတိုင်း နေရမယ်

**မသုံးသင့်တဲ့ အချိန်:**

- SL နဲ့ TP နှစ်ခုလုံး ပြင်ချင် (`modify_position_sltp()` သုံး)
- SL ပဲ ပြင်ချင် (`modify_position_sl()` သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: position မှာ TP ထည့်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # TP မပါဘဲ position ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # အစ မှာ TP မရှိ
    )

    print(f"position ဖွင့်ပြီး: #{ticket}၊ SL ပဲ ပါ")

    # နောက်မှ TP ထည့်
    entry = 1.0850
    tp_price = entry + 0.0100  # TP pip 100

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP ကို {tp_price} မှာ ထည့်ပြီး")

```

### ဥပမာ 2: အမြတ် ပစ်မှတ် ဆွဲထုတ်

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # သတိထားတဲ့ TP နဲ့ ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # သတိထားတဲ့ 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"မူလ TP: {initial_tp} (pip 50)")

    # လမ်းကြောင်း ဆက်ရင် TP ဆွဲထုတ်
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # TP ကို pip 100 ထိ ဆွဲထုတ်
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP ကို {new_tp} အထိ ဆွဲထုတ်ပြီး (pip 100)")

```

### ဥပမာ 3: ဈေး လှုပ်ခတ်မှု အလိုက် TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # လတ်တလော ဈေး ရွေ့လျားမှု အလိုက် TP တွက် (ရိုးရှင်းထား)
    # တကယ် သုံးရင် ATR၊ ဒါမှမဟုတ် တခြား ဈေး လှုပ်ခတ်မှု တိုင်းတာချက် သုံး
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP ကို လက်ရှိ spread 3 ဆ သတ်မှတ်
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"လက်ရှိ အလိုက် TP ကို {tp_price} မှာ သတ်မှတ်ပြီး")
        print(f"TP အကွာ: {tp_distance:.5f}")

```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: SL က အတိုင်း ကျန်တာ ကို မေ့**
```python
# position မှာ SL က 1.0800 ရှိရင် 1.0800 အတိုင်း ကျန်
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL က 1.0800 အတိုင်း ရှိနေသေး၊ မဖြုတ်
```

**ဖြေရှင်းနည်း:** SL ပါ ပြင်ချင်ရင် `modify_position_sltp()` သုံးပါ
```python
# နှစ်ခုလုံး ပြင်
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**အမှား 2: TP လမ်းကြောင်း မှား**
```python
# BUY position က 1.0850
ticket = await sugar.buy_market()

# အမှား: TP က အဝင် ဈေး အောက်
await sugar.modify_position_tp(ticket, tp=1.0800)  # လမ်းကြောင်း မှား
```

**ဖြေရှင်းနည်း:** BUY ဆိုရင် TP က အဝင် အပေါ်
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # မှန်
```

**အမှား 3: TP ကို အရမ်း နီးထား**
```python
# broker က အနည်းဆုံး အကွာ လို
bid = await sugar.get_bid()  # 1.0850

# အမှား: TP က pip 2 ပဲ ဝေး (broker အနည်းဆုံး က 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# False ပြန်
```

**ဖြေရှင်းနည်း:** broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို လိုက်နာပါ
```python
bid = await sugar.get_bid()

# broker အနည်းဆုံး အတိုင်း ထား (ဥပမာ pip 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## အကြံပြုချက်

**အကြံ 1: 0 ထားပြီး TP ဖြုတ်**
```python
# TP ဖြုတ် (SL ချန်)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**အကြံ 2: position အရွယ်အစား အလိုက် TP**
```python
# position ကြီးရင် TP ပိုနီး (အန္တရာယ် နည်း)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # position ကြီး: သတိထားတဲ့ TP (pip 50)
        tp = pos.price_open + 0.0050
    else:
        # position သေး: ရဲရဲ TP (pip 100)
        tp = pos.price_open + 0.0100

    # BUY position အတွက်
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**အကြံ 3: TP ကို တဖြည်းဖြည်း ပြင်**
```python
# position အမြတ် တက်လာရင် TP ဆွဲထုတ်
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # အဆင့်လိုက် ပစ်မှတ်

for new_tp in tps:
    # ဈေး က လက်ရှိ TP နား ရောက်အောင် စောင့်
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP ကို {new_tp} အထိ ဆွဲထုတ်ပြီး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [modify_position_sl](modify_position_sl.md) - SL ပဲ ပြင်
- [modify_position_sltp](modify_position_sltp.md) - SL နဲ့ TP နှစ်ခုလုံး ပြင်
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP နဲ့ ဖွင့်
- [close_position](close_position.md) - position ပိတ်
