# position ရဲ့ SL/TP ပြင် (`modify_position_sltp`)

> **Sugar မက်သဒ်:** ဖွင့်ထားတဲ့ position ရဲ့ SL နဲ့/သို့မဟုတ် TP ကို ပြင်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **ပြန်လာတဲ့ တန်ဖိုး:** ပြင် အောင်ရင် `True`၊ မအောင်ရင် `False`
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ဟုတ် | - | position ticket နံပါတ် |
| `sl` | `Optional[float]` | မဟုတ် | `None` | SL ဈေး အသစ် (`None` ဆိုရင် လက်ရှိ အတိုင်း) |
| `tp` | `Optional[float]` | မဟုတ် | `None` | TP ဈေး အသစ် (`None` ဆိုရင် လက်ရှိ အတိုင်း) |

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

- ticket နဲ့ လက်ရှိ position ယူတယ်
- SL နဲ့/သို့မဟုတ် TP ပြင်တယ်
- မပြင်တဲ့ တန်ဖိုး ကို ထိန်းထားတယ်
- ပြင်တာ ကို terminal နဲ့ စစ်တယ်

**အဓိက လုပ်ပုံ:**

- လက်ရှိ SL သို့မဟုတ် TP အတိုင်း ထားချင်ရင် `None` ပေး
- broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို လိုက်နာရမယ်
- SL/TP က position လမ်းကြောင်း အတွက် မှန်ရမယ်
- ပြင် မအောင်ရင် `False` ပြန်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `Service.get_opened_orders()` နဲ့ position အားလုံး ယူတယ်
2. Sugar က ticket ကိုက်တဲ့ position ကို ရှာတယ်
3. မတွေ့ရင် `ValueError` ပစ်တယ်
4. တန်ဖိုး အသစ် က `None` ဆိုရင် လက်ရှိ SL/TP ကို ထိန်းထားတယ်
5. Sugar က ticket နဲ့ SL/TP အသစ် ပါတဲ့ OrderModifyRequest ဆောက်တယ်
6. Sugar က `Service.modify_order()` ခေါ်တယ်
7. Service က `Account.order_modify()` ဆီ ပို့တယ်
8. `returned_code == 10009` ဆိုရင် `True`၊ မဟုတ်ရင် `False` ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## ဘယ်အချိန် သုံးမလဲ

**`modify_position_sltp()` သုံးသင့်ချိန်:**

- position အမြတ် ရပြီးမှ SL ပြင်
- position ဖွင့်ပြီးမှ TP သတ်
- လိုက်ရွှေ့ SL နည်း
- အန္တရာယ် ထိန်း ပြင်ဆင်

**မသုံးသင့်တဲ့ အချိန်:**

- SL ပဲ ပြင်ချင် (ပိုရှင်းအောင် `modify_position_sl()` သုံး)
- TP ပဲ ပြင်ချင် (ပိုရှင်းအောင် `modify_position_tp()` သုံး)
- position ပိတ်ပြီးသား

---

## 🔗 ဥပမာ

### ဥပမာ 1: ရှိပြီးသား position မှာ SL/TP ထည့်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL/TP မပါဘဲ position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)
    print(f"position ဖွင့်ပြီး: #{ticket}")

    # ဖွင့်ပြီးမှ SL/TP ထည့်
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # SL က 1.0800
        tp=1.0950   # TP က 1.0950
    )

    if success:
        print("SL/TP ထည့်တာ အောင်မြင်တယ်")
    else:
        print("SL/TP ထည့်တာ မအောင်မြင်နိုင်")

```

### ဥပမာ 2: SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 1.0850 မှာ BUY position ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # အစ SL pip 50
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # position စောင့်ကြည့်
    while True:
        current_price = await sugar.get_bid()

        # pip 30 အမြတ် ရရင် SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # SL ကို အဝင် ဈေး ဆီ ရွှေ့ (အရှုံးအမြတ် မရှိ)
                tp=None          # TP မပြင်ဘဲ ထား
            )

            if success:
                print("SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ပြီး")
                break

        await asyncio.sleep(5)

```

### ဥပမာ 3: လိုက်ရွှေ့ SL

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BUY position ဖွင့်
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # pip 30

    best_price = entry_price
    current_sl = entry_price - 0.0050  # အစ SL pip 50

    # အစ SL သတ်မှတ်
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # SL လိုက်ရွှေ့
    while True:
        current_price = await sugar.get_bid()

        # အကောင်းဆုံး ဈေး မှတ်
        if current_price > best_price:
            best_price = current_price

            # SL အသစ် တွက်
            new_sl = best_price - trailing_distance

            # SL ကို အပေါ်ပဲ ရွှေ့၊ အောက် မရွှေ့
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL ကို {new_sl:.5f} အထိ လိုက်ရွှေ့ပြီး")

        await asyncio.sleep(5)

```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: SL/TP လမ်းကြောင်း မှား**
```python
# BUY position ကို 1.0850 မှာ ဖွင့်ထား
ticket = await sugar.buy_market()

# အမှား: SL က အဝင် အပေါ်၊ TP က အဝင် အောက် (ပြောင်းပြန်!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # မှား: SL က အဝင် အပေါ်
    tp=1.0800   # မှား: TP က အဝင် အောက်
)
# ပြင်တာ မအောင်မြင်နိုင်သလောက်
```

**ဖြေရှင်းနည်း:** BUY ဆိုရင် SL က အောက်၊ TP က အပေါ်
```python
# BUY position က 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # မှန်: SL က အဝင် အောက်
    tp=1.0950   # မှန်: TP က အဝင် အပေါ်
)
```

**အမှား 2: position မတွေ့တာ ကို မကိုင်**
```python
# position ပိတ်ပြီးသား၊ ဒါမှမဟုတ် ticket မမှန်
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "position 999999 ရှာမတွေ့"
```

**ဖြေရှင်းနည်း:** position ရှိသေးသလား အရင် စစ်ပါ
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"position {ticket} ရှာမတွေ့")
```

**အမှား 3: SL/TP က လက်ရှိ ဈေး နဲ့ အရမ်း နီး**
```python
# broker က stop အဆင့် အနည်းဆုံး pip 10 လို
bid = await sugar.get_bid()  # 1.0850

# အမှား: SL က pip 2 ပဲ ဝေး (broker အနည်းဆုံး က 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # အရမ်း နီး!
)
# False ပြန်
```

**ဖြေရှင်းနည်း:** broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို လိုက်နာပါ
```python
bid = await sugar.get_bid()

# broker အနည်းဆုံး အတိုင်း ထား (ဥပမာ pip 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # pip 10 ဝေး
)
```

---

## အကြံပြုချက်

**အကြံ 1: လိုတာ ပဲ ပြင်**
```python
# SL ပဲ ပြင်၊ TP မပြင်ဘဲ ထား
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# TP ပဲ ပြင်၊ SL မပြင်ဘဲ ထား
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# နှစ်ခုလုံး ပြင်
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**အကြံ 2: 0 ထားပြီး SL/TP ဖြုတ်**
```python
# SL နဲ့ TP ဖြုတ်
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**အကြံ 3: position အများ ကို တစ်ခါတည်း ပြင်**
```python
# position အားလုံး ရဲ့ SL ပြင်
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # အမြတ် ရနေတဲ့ position အားလုံး ရဲ့ SL ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # အဝင် ဈေး
            tp=None
        )
        print(f"position #{pos.ticket} ကို အရှုံးအမြတ် မရှိတဲ့ ဈေး ဆီ ရွှေ့ပြီး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [modify_position_sl](modify_position_sl.md) - SL ပဲ ပြင်
- [modify_position_tp](modify_position_tp.md) - TP ပဲ ပြင်
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP နဲ့ ဖွင့်
- [close_position](close_position.md) - position အပြည့် ပိတ်
