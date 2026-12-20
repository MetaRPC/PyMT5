# SL/TP နဲ့ market ဈေးမှာ BUY position ဖွင့် (`buy_market_with_sltp`)

> **Sugar မက်သဒ်:** ခေါ်ဆို တစ်ခုတည်း နဲ့ လက်ရှိ market ဈေး မှာ SL/TP ပါတဲ့ BUY position ဖွင့်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def buy_market_with_sltp(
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

- လက်ရှိ ASK ဈေး မှာ BUY position ဖွင့်တယ်
- SL နဲ့ TP ကို အလိုအလျောက် သတ်တယ်
- ဈေး အမှန် နဲ့ pip ရေးပုံ နှစ်မျိုးလုံး သုံးလို့ ရတယ်
- symbol ရဲ့ point တန်ဖိုး နဲ့ pip ကနေ SL/TP တွက်တယ်

**အဓိက လုပ်ပုံ:**

- BUY: SL က အဝင် အောက်၊ TP က အဝင် အပေါ်
- ဈေး အမှန် (`sl`, `tp`) သို့မဟုတ် pip (`sl_pips`, `tp_pips`) သုံးလို့ ရတယ်
- pip တွက်ပုံ: `price ± (pips × point × 10)`
- pip သုံးရင် symbol အချက်အလက် ယူတယ်
- မူလ slippage: point 10

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar က လက်ရှိ tick (ASK ဈေး) ယူတယ်
2. `sl_pips` သို့မဟုတ် `tp_pips` ပေးရင် point တန်ဖိုး အတွက် symbol အချက်အလက် ယူတယ်
3. SL/TP ဈေး တွက်တယ်: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. `stop_loss` နဲ့ `take_profit` အကွက် ပါတဲ့ OrderSendRequest ဆောက်တယ်
5. order ကို Service → Account → gRPC ကနေ ပို့တယ်
6. အောင်ရင် ticket နံပါတ် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`buy_market_with_sltp()` သုံးသင့်ချိန်:**

- အဝင် ကတည်းက အန္တရာယ် ထိန်းချင် (SL/TP လို)
- SL/TP ကို pip နဲ့ သတ်ချင် (ဈေး တွက်တာထက် လွယ်)
- အန္တရာယ်/အမြတ် ပုံသေ ထားတဲ့ အလိုအလျောက် နည်း
- ကာကွယ်မှု နဲ့ position ချက်ချင်း ဖွင့်ချင်

**မသုံးသင့်တဲ့ အချိန်:**

- SL/TP ကို နောက်မှ ထည့်ချင် (`buy_market()` ပြီး `modify_position_sltp()`)
- order ပြင်ပုံ ရှုပ်ထွေးရင်
- အစက SL/TP မလိုရင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: pip သုံး (အကြံပြု)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # SL pip 50၊ TP pip 100 နဲ့ BUY ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # အဝင် အောက် SL pip 50
        tp_pips=100,  # အဝင် အပေါ် TP pip 100
        comment="1:2 risk/reward"
    )

    print(f"BUY position ဖွင့်ပြီး: #{ticket}")
    print(f"SL: pip 50, TP: pip 100 (1:2 R/R)")

# Output:
# BUY position ဖွင့်ပြီး: #123456795
# SL: pip 50, TP: pip 100 (1:2 R/R)
```

### ဥပမာ 2: ဈေး အမှန် သုံး

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး ယူ
    ask = await sugar.get_ask()  # 1.0850

    # SL/TP ဈေး အတိအကျ နဲ့ BUY ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # SL ကို 1.0800 မှာ
        tp=1.0950,  # TP ကို 1.0950 မှာ
        comment="Support/Resistance levels"
    )

    print(f"{ask} မှာ BUY")
    print(f"SL: 1.0800, TP: 1.0950")
```

### ဥပမာ 3: အန္တရာယ် ထိန်း နည်း

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # အန္တရာယ် ပုံသေ: အကောင့် balance ရဲ့ 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # အန္တရာယ် 1%

    # SL pip 50 အလိုက် ပမာဏ တွက်
    # EURUSD: pip 1 = lot 0.1 မှာ $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # ရိုးရှင်း ထားတယ်

    # အန္တရာယ် 1၊ အမြတ် 2 နဲ့ ဖွင့်
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # အမြတ် နှစ်ဆ
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"position: #{ticket}")
    print(f"အန္တရာယ်: ${risk_amount:.2f} (${balance} ရဲ့ 1%)")
    print(f"ပမာဏ: lot {volume:.2f}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: pip နဲ့ ဈေး ရော**
```python
# အမှား: sl/tp နဲ့ sl_pips/tp_pips မရောနဲ့
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # ဈေး အမှန်
    tp_pips=100     # pip
)
# နှစ်ခုလုံး သုံးမယ်၊ tp_pips က tp ကို အစားထိုးတယ်
```

**ဖြေရှင်းနည်း:** ဈေး အမှန် ပဲ၊ ဒါမှမဟုတ် pip ပဲ၊ နှစ်ခု မရောပါ
```python
# နည်း 1: pip အကုန်
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# နည်း 2: ဈေး အမှန် အကုန်
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**အမှား 2: BUY အတွက် SL/TP လမ်းကြောင်း မှား**
```python
# အမှား: SL က အဝင် အပေါ်၊ TP က အဝင် အောက် (ပြောင်းပြန်)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # မှား: SL က အဝင် အပေါ်
    tp=1.0800   # မှား: TP က အဝင် အောက်
)
# order က မအောင်မြင်နိုင်တယ်၊ ဒါမှမဟုတ် ချက်ချင်း အလုပ်လုပ်နိုင်တယ်
```

**ဖြေရှင်းနည်း:** BUY ဆိုရင် SL က အောက်၊ TP က အပေါ်
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # မှန်: SL က အဝင် အောက် (pip 50)
    tp=1.0950   # မှန်: TP က အဝင် အပေါ် (pip 100)
)
```

**အမှား 3: SL/TP က အဝင် နဲ့ အရမ်း နီး**
```python
# အမှား: broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို မလိုက်နာ
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # အရမ်း နီးတယ် (broker အနည်းဆုံး pip 10)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: stop မမှန်"
```

**ဖြေရှင်းနည်း:** broker ရဲ့ အနည်းဆုံး stop အဆင့် ကို စစ်ပါ
```python
# SL/TP အကွာ ကို သင့်တော်အောင် ထား
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # broker အနည်းဆုံး ထက် ပို
    tp_pips=40
)
```

---

## အကြံပြုချက်

**အကြံ 1: အန္တရာယ် 1၊ အမြတ် 2 အမြန် သတ်**
```python
# အန္တရာယ် 1၊ အမြတ် 2 အတွက် TP ကို SL ရဲ့ နှစ်ဆ ထား
sl_pips = 50
tp_pips = sl_pips * 2  # pip 100

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**အကြံ 2: symbol မတူလည်း အန္တရာယ် တူအောင် pip သုံး**
```python
# symbol မတူလည်း pip တန်ဖိုး အတူတူ သုံးလို့ ရ
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} position: #{ticket}")
```

**အကြံ 3: တကယ့် အန္တရာယ် ပမာဏ တွက်**
```python
# အရောင်းအဝယ် မလုပ်ခင် ဒေါ်လာ အန္တရာယ် အမှန် စစ်
sl_pips = 50
volume = 0.1

# EURUSD: pip 1 ≈ lot 0.1 မှာ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"အန္တရာယ်: lot {volume}၊ SL pip {sl_pips} အတွက် ${risk_dollars}")

if risk_dollars <= 100:  # အန္တရာယ် အများဆုံး စစ်
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [sell_market_with_sltp](sell_market_with_sltp.md) - SL/TP နဲ့ SELL ဖွင့်
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP နဲ့ BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - SL/TP မပါတဲ့ BUY ဖွင့်
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - ဖွင့်ပြီးမှ SL/TP ပြင်
