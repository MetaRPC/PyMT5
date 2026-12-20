# SL/TP နဲ့ market ဈေးမှာ SELL position ဖွင့် (`sell_market_with_sltp`)

> **Sugar မက်သဒ်:** ခေါ်ဆို တစ်ခုတည်း နဲ့ လက်ရှိ market ဈေး မှာ SL/TP ပါတဲ့ SELL position ဖွင့်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | မဟုတ် | `None` | အရောင်းအဝယ် symbol (မပေးရင် default သုံးတယ်) |
| `volume` | `float` | မဟုတ် | `0.01` | position ပမာဏ၊ lot နဲ့ |
| `sl` | `Optional[float]` | မဟုတ် | `None` | SL ဈေး (ဈေး အမှန်) |
| `tp` | `Optional[float]` | မဟုတ် | `None` | TP ဈေး (ဈေး အမှန်) |
| `sl_pips` | `Optional[float]` | မဟုတ် | `None` | pip နဲ့ SL (`sl` အစား) |
| `tp_pips` | `Optional[float]` | မဟုတ် | `None` | pip နဲ့ TP (`tp` အစား) |
| `comment` | `str` | မဟုတ် | `""` | order မှတ်ချက် (terminal မှာ မြင်ရတယ်) |
| `magic` | `int` | မဟုတ် | `0` | order ခွဲခြားဖို့ magic နံပါတ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `int` | position ticket နံပါတ် (ထူးခြားတဲ့ မှတ်ပုံ) |

**ပစ်တဲ့ ခြွင်းချက်:**

- symbol မပေး၊ default လည်း မရှိရင် `ValueError`
- order အကောင်အထည် မအောင်ရင် `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- လက်ရှိ BID ဈေး မှာ SELL position ဖွင့်တယ်
- SL နဲ့ TP ကို အလိုအလျောက် သတ်တယ်
- ဈေး အမှန် နဲ့ pip ရေးပုံ နှစ်မျိုးလုံး သုံးလို့ ရတယ်
- symbol ရဲ့ point တန်ဖိုး နဲ့ pip ကနေ SL/TP တွက်တယ်

**အဓိက လုပ်ပုံ:**

- SELL: SL က အဝင် အပေါ်၊ TP က အဝင် အောက်
- ဈေး အမှန် (`sl`, `tp`) သို့မဟုတ် pip (`sl_pips`, `tp_pips`) သုံးလို့ ရတယ်
- pip တွက်ပုံ: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- pip သုံးရင် symbol အချက်အလက် ယူတယ်
- မူလ slippage: point 10

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.sell_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က လက်ရှိ tick (BID ဈေး) ယူတယ်
2. `sl_pips` သို့မဟုတ် `tp_pips` ပေးရင် point တန်ဖိုး အတွက် symbol အချက်အလက် ယူတယ်
3. SL/TP ဈေး တွက်တယ်: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. `stop_loss` နဲ့ `take_profit` အကွက် ပါတဲ့ OrderSendRequest ဆောက်တယ်
5. order ကို Service → Account → gRPC ကနေ ပို့တယ်
6. အောင်ရင် ticket နံပါတ် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`sell_market_with_sltp()` သုံးသင့်ချိန်:**

- အဝင် ကတည်းက အန္တရာယ် ထိန်းချင် (SL/TP လို)
- SL/TP ကို pip နဲ့ သတ်ချင် (ဈေး တွက်တာထက် လွယ်)
- အန္တရာယ်/အမြတ် ပုံသေ ထားတဲ့ အလိုအလျောက် နည်း
- အန္တရာယ် သတ်မှတ်ပြီး ဈေး ကျမယ် လို့ မျှော်

**မသုံးသင့်တဲ့ အချိန်:**

- SL/TP ကို နောက်မှ ထည့်ချင် (`sell_market()` ပြီး `modify_position_sltp()`)
- order ပြင်ပုံ ရှုပ်ထွေးရင်
- အစက SL/TP မလိုရင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: pip သုံး (အကြံပြု)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL pip 50၊ TP pip 100 နဲ့ SELL ဖွင့်
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # အဝင် အပေါ် SL pip 50
        tp_pips=100,  # အဝင် အောက် TP pip 100
        comment="1:2 risk/reward"
    )

    print(f"SELL position ဖွင့်ပြီး: #{ticket}")
    print(f"SL: pip 50, TP: pip 100 (1:2 R/R)")

# Output:
# SELL position ဖွင့်ပြီး: #123456796
# SL: pip 50, TP: pip 100 (1:2 R/R)
```

### ဥပမာ 2: ဈေး အမှန် သုံး

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး ယူ
    bid = await sugar.get_bid()  # 1.0850

    # SL/TP ဈေး အတိအကျ နဲ့ SELL ဖွင့်
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # SL ကို 1.0900 မှာ (အဝင် အပေါ်)
        tp=1.0750,  # TP ကို 1.0750 မှာ (အဝင် အောက်)
        comment="Resistance/Support levels"
    )

    print(f"{bid} မှာ SELL")
    print(f"SL: 1.0900, TP: 1.0750")
```

### ဥပမာ 3: ဆင်းနေတဲ့ လမ်းကြောင်း နည်း

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ဆင်းနေတဲ့ လမ်းကြောင်း ဟုတ်မဟုတ် စစ် (ရိုးရှင်း ထားတယ်)
    bid = await sugar.get_bid()

    # ဆက်ဆင်းမယ် လို့ မျှော်ပြီး SELL ဖွင့်
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # SL ကျဉ်း
        tp_pips=120,  # အမြတ် သုံးဆ
        comment="Downtrend continuation"
    )

    print(f"SELL position: #{ticket}")
    print(f"R/R: 1:3")

    # position ကို စောင့်ကြည့်
    floating_profit = await sugar.get_floating_profit()
    print(f"လက်ရှိ အမြတ်အရှုံး: ${floating_profit:.2f}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: SELL အတွက် SL/TP လမ်းကြောင်း မှား**
```python
# အမှား: SL က အဝင် အောက်၊ TP က အဝင် အပေါ် (ပြောင်းပြန်)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # မှား: SL က အဝင် အောက်
    tp=1.0900   # မှား: TP က အဝင် အပေါ်
)
# order က မအောင်မြင်နိုင်တယ်၊ ဒါမှမဟုတ် ချက်ချင်း အလုပ်လုပ်နိုင်တယ်
```

**ဖြေရှင်းနည်း:** SELL ဆိုရင် SL က အပေါ်၊ TP က အောက်
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # မှန်: SL က အဝင် အပေါ် (pip 50)
    tp=1.0750   # မှန်: TP က အဝင် အောက် (pip 100)
)
```

**အမှား 2: BUY နဲ့ SELL ရဲ့ SL/TP လမ်းကြောင်း ရောထွေး**
```python
# BUY: SL အောက်၊ TP အပေါ်
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # အဝင် အောက် pip 50
    tp_pips=100  # အဝင် အပေါ် pip 100
)

# SELL: SL အပေါ်၊ TP အောက် (ဆန့်ကျင်ဘက်)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # အဝင် အပေါ် pip 50
    tp_pips=100  # အဝင် အောက် pip 100
)
```

**အမှား 3: အရောင်းအဝယ် အများ မှာ ဈေး အမှန် အတူတူ သုံး**
```python
# အမှား: ဈေး ရွေ့သွားလို့ SL/TP ဈေး အဟောင်း က အသုံးမဝင်တော့
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 နာရီ ကြာမှ ဈေး 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # သုံးလို့ ရသေးပေမဲ့ အရမ်း ဝေး (pip 100)
    tp=1.0750   # ရောက်ပြီးသား၊ order မအောင်
)
```

**ဖြေရှင်းနည်း:** လုပ်ပုံ တူအောင် pip သုံးပါ
```python
# လက်ရှိ ဈေး ဘာပဲဖြစ်ဖြစ် အလုပ်လုပ်တယ်
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# နောက်မှ လည်း မှန်အောင် အလုပ်လုပ်တယ်
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## အကြံပြုချက်

**အကြံ 1: အဝင် ပိုကောင်းအောင် စောင့်ပြီး SELL**
```python
# ဈေး ဆင်းနေရင် အဝင် ပိုကောင်းတာ စောင့်
initial_bid = await sugar.get_bid()  # 1.0850

# စက္ကန့် 60 စောင့်
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# အဝင် ပိုကောင်း (ဈေး ကျသွားပြီ)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**အကြံ 2: ခုခံ ဈေး နဲ့ တွဲ**
```python
# ခုခံ ဈေး မှာ ရောင်း၊ SL ကို ခုခံ ဈေး အပေါ် ထား
resistance = 1.0900
bid = await sugar.get_bid()

# ခုခံ ဈေး အနီး ဆိုမှ အရောင်းအဝယ် လုပ်
if abs(bid - resistance) < 0.0010:  # pip 10 အတွင်း
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # ခုခံ ဈေး အပေါ် SL pip 10
        tp=resistance - 0.0100,  # အောက် TP pip 100
        comment="Sell at resistance"
    )
```

**အကြံ 3: position အများ နဲ့ တဖြည်းဖြည်း တိုး**
```python
# TP အဆင့် မတူတဲ့ SELL position အများ ဖွင့်
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP pip 50, 75, 100

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"position {len(tickets)} ခု အဆင့်ဆင့် ဖွင့်ပြီး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [buy_market_with_sltp](buy_market_with_sltp.md) - SL/TP နဲ့ BUY ဖွင့်
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP နဲ့ SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SL/TP မပါတဲ့ SELL ဖွင့်
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - ဖွင့်ပြီးမှ SL/TP ပြင်
