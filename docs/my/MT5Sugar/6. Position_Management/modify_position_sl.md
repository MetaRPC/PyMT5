# position ရဲ့ SL ပဲ ပြင် (`modify_position_sl`)

> **Sugar မက်သဒ်:** position ရဲ့ SL ပဲ ပြင်ဖို့ အဆင်ပြေ မက်သဒ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.modify_position_sl(ticket, sl)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပြင် အောင်ရင် `True`၊ မအောင်ရင် `False`
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | position ticket နံပါတ် |
| `sl` | `float` | ဟုတ် | - | SL ဈေး အသစ် |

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

- SL ဈေး ပဲ ပြင်တယ်
- TP ကို မထိဘူး
- `modify_position_sltp()` ကို အဆင်ပြေအောင် ပတ်ထားတာ
- SL ပဲ ပြင်ရင် ရေးပုံ ပိုရှင်း

**အဓိက လုပ်ပုံ:**

- TP က အတိုင်း ကျန်တယ်
- broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို လိုက်နာရမယ်
- SL က position လမ်းကြောင်း အတွက် မှန်ရမယ်
- အတွင်းက `modify_position_sltp(ticket, sl=sl, tp=None)` ခေါ်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `sl` ပါရာမီတာ နဲ့ `tp=None` နဲ့ `modify_position_sltp()` ခေါ်တယ်
2. ကွင်းဆက် အပြည့် အတွက် [modify_position_sltp](modify_position_sltp.md) ကို ကြည့်
3. လက်ရှိ position က TP တန်ဖိုး ကို ထိန်းထားတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- အတွင်း ခေါ်ဆို: `src/pymt5/mt5_sugar.py:1196`

---

## ဘယ်အချိန် သုံးမလဲ

**`modify_position_sl()` သုံးသင့်ချိန်:**

- SL ပဲ ပြောင်းချင်
- လိုက်ရွှေ့တဲ့ SL လုပ်ချင်
- SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ချင်
- TP က အတိုင်း နေရမယ်

**မသုံးသင့်တဲ့ အချိန်:**

- SL နဲ့ TP နှစ်ခုလုံး ပြင်ချင် (`modify_position_sltp()` သုံး)
- TP ပဲ ပြင်ချင် (`modify_position_tp()` သုံး)

---

## 🔗 ဥပမာ

### ဥပမာ 1: SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850 မှာ position ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # pip 30 အမြတ် စောင့်
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ (TP က မူရင်း ပစ်မှတ် အတိုင်း)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ပြီး: {entry_price}")
                break

        await asyncio.sleep(5)

```

### ဥပမာ 2: SL ကျပ်

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL pip 50 နဲ့ ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # pip 50

    print(f"မူလ SL: {initial_sl}")

    # ခဏကြာမှ pip 30 ထိ ကျပ်
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # pip 30
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL ကျပ်လိုက်ပြီ: {new_sl}")

```

### ဥပမာ 3: ရိုးရှင်းတဲ့ လိုက်ရွှေ့ SL

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # pip 30

    current_sl = entry - 0.0050  # အစ SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # SL လိုက်ရွှေ့
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL ကို အပေါ်ပဲ ရွှေ့
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL လိုက်ရွှေ့ပြီး: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: TP က အတိုင်း ကျန်တာ ကို မေ့**
```python
# position မှာ TP က 1.0950 ရှိရင် 1.0950 အတိုင်း ကျန်
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP က 1.0950 အတိုင်း ရှိနေသေး၊ မဖြုတ်
```

**ဖြေရှင်းနည်း:** TP ပါ ပြင်ချင်ရင် `modify_position_sltp()` သုံးပါ
```python
# နှစ်ခုလုံး ပြင်
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**အမှား 2: SL လမ်းကြောင်း မှား**
```python
# BUY position က 1.0850
ticket = await sugar.buy_market()

# အမှား: SL က အဝင် ဈေး အပေါ်
await sugar.modify_position_sl(ticket, sl=1.0900)  # လမ်းကြောင်း မှား
```

**ဖြေရှင်းနည်း:** BUY ဆိုရင် SL က အဝင် အောက်
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # မှန်
```

**အမှား 3: ပြန်လာတဲ့ တန်ဖိုး မစစ်**
```python
# ပြင်တာ မအောင်မြင်နိုင် (broker ကန့်သတ်၊ စသဖြင့်)
await sugar.modify_position_sl(ticket, sl=1.0800)
# မအောင်ရင် SL က မပြောင်းသေးနိုင်
```

**ဖြေရှင်းနည်း:** ပြန်လာတဲ့ တန်ဖိုး ကို စစ်ပါ
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL ပြင်တာ မအောင်မြင်နိုင်")
```

---

## အကြံပြုချက်

**အကြံ 1: 0 ထားပြီး SL ဖြုတ်**
```python
# SL ဖြုတ် (TP ချန်)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**အကြံ 2: position အားလုံး ရဲ့ SL ကို တစ်ခါတည်း ပြင်**
```python
# position အားလုံး ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # SL ကို အဝင် ဈေး ဆီ ရွှေ့
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"position #{pos.ticket} ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ပြီး")
```

**အကြံ 3: SL ကို တဖြည်းဖြည်း ကျပ်**
```python
# ဈေး ရွေ့လာရင် SL ကို တဖြည်းဖြည်း ကျပ်
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # တဖြည်းဖြည်း ပိုကျပ်

for new_sl in stops:
    # SL ပိုကျပ်လို့ ရအောင် ဈေး ရွေ့တာ စောင့်
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL ကို {new_sl} အထိ ကျပ်လိုက်ပြီ")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [modify_position_tp](modify_position_tp.md) - TP ပဲ ပြင်
- [modify_position_sltp](modify_position_sltp.md) - SL နဲ့ TP နှစ်ခုလုံး ပြင်
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP နဲ့ ဖွင့်
- [close_position](close_position.md) - position ပိတ်
