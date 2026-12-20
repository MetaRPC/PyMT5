# SL/TP နဲ့ BUY LIMIT order တင် (`buy_limit_with_sltp`)

> **Sugar မက်သဒ်:** SL/TP ပါတဲ့ စောင့်နေတဲ့ BUY LIMIT order တင်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | မဟုတ် | `0.01` | order ပမာဏ၊ lot နဲ့ |
| `price` | `float` | ဟုတ် | `0.0` | limit ဈေး (လက်ရှိ ASK အောက် ဖြစ်ရမယ်) |
| `sl` | `Optional[float]` | မဟုတ် | `None` | SL ဈေး (ဈေး အမှန်) |
| `tp` | `Optional[float]` | မဟုတ် | `None` | TP ဈေး (ဈေး အမှန်) |
| `sl_pips` | `Optional[float]` | မဟုတ် | `None` | အဝင် ဈေး ကနေ pip နဲ့ SL (`sl` အစား) |
| `tp_pips` | `Optional[float]` | မဟုတ် | `None` | အဝင် ဈေး ကနေ pip နဲ့ TP (`tp` အစား) |
| `comment` | `str` | မဟုတ် | `""` | order မှတ်ချက် (terminal မှာ မြင်ရတယ်) |
| `magic` | `int` | မဟုတ် | `0` | order ခွဲခြားဖို့ magic နံပါတ် |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `int` | order ticket နံပါတ် (ထူးခြားတဲ့ မှတ်ပုံ) |

**ပစ်တဲ့ ခြွင်းချက်:**

- symbol မပေး၊ default လည်း မရှိရင် `ValueError`
- order တင်တာ မအောင်ရင် `RuntimeError` (`returned_code != 10009`)

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- လက်ရှိ ဈေး အောက်မှာ BUY LIMIT order တင်တယ်
- စောင့်နေတဲ့ order မှာ SL/TP သတ်တယ်
- order ပြည့်ရင် SL/TP က အလိုအလျောက် အလုပ်လုပ်တယ်
- ဈေး အမှန် နဲ့၊ အဝင် ဈေး ကနေ pip နဲ့၊ နှစ်မျိုးလုံး သုံးလို့ ရတယ်

**အဓိက လုပ်ပုံ:**

- BUY LIMIT ဈေး က လက်ရှိ ASK အောက် ဖြစ်ရမယ်
- SL/TP ကို အဝင် ဈေး ကနေ တွက်တယ် (လက်ရှိ ဈေး မဟုတ်)
- BUY: SL က အဝင် အောက်၊ TP က အဝင် အပေါ်
- pip တွက်တာ အဝင် ဈေး ကို အခြေခံတယ်
- ဈေး ရောက်တဲ့အထိ order က စောင့်နေတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.buy_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က အဝင် ဈေး ပါရာမီတာ ကို စစ်တယ်
2. `sl_pips` သို့မဟုတ် `tp_pips` ပေးရင် point တန်ဖိုး အတွက် symbol အချက်အလက် ယူတယ်
3. အဝင် ဈေး ကနေ SL/TP တွက်တယ်: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. `TMT5_ORDER_TYPE_BUY_LIMIT` နဲ့ SL/TP ပါတဲ့ OrderSendRequest ဆောက်တယ်
5. order ကို Service → Account → gRPC ကနေ ပို့တယ်
6. order ticket ပြန်ပေးတယ်၊ order က စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`buy_limit_with_sltp()` သုံးသင့်ချိန်:**

- ပိုနိမ့်တဲ့ ဈေး မှာ ဝယ်ချင်၊ အန္တရာယ် ကို အလိုအလျောက် ထိန်းချင်
- အဝင် ကို SL/TP ကြို သတ်မှတ်ပြီး စီစဉ်
- ကျတဲ့ နေရာမှာ ဝယ်တဲ့ နည်း၊ ကာထားချင်
- ဈေး မရွေ့ခင် order ကြို တင်ချင်

**မသုံးသင့်တဲ့ အချိန်:**

- ချက်ချင်း ဝင်ချင် (`buy_market_with_sltp()` သုံး)
- order ပြည့်ပြီးမှ SL/TP ပြင်ချင်
- limit အဆင့် ကို ဈေး မရောက်နိုင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: ကျတဲ့ နေရာမှာ ဝယ်၊ pip နဲ့ ကာ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ASK: 1.0850
    # BUY LIMIT ကို 1.0840 မှာ SL/TP နဲ့ တင်
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # အဝင် 1.0840 အောက် pip 50
        tp_pips=100,  # အဝင် 1.0840 အပေါ် pip 100
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT order: #{ticket}၊ ဈေး 1.0840")
    print(f"ပြည့်ရင်: SL=1.0790, TP=1.0940")
```

### ဥပမာ 2: အောက်ခံ ဈေး မှာ ဝင်

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # အောက်ခံ ဈေး: 1.0820
    support = 1.0820

    # အောက်ခံ ဈေး မှာ ဈေး အမှန် SL/TP နဲ့ BUY LIMIT တင်
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # အောက်ခံ ဈေး အောက် SL pip 30
        tp=support + 0.0100,  # အပေါ် TP pip 100
        comment="Support bounce"
    )

    print(f"support {support} မှာ order: #{ticket}")
```

### ဥပမာ 3: ကာထားတဲ့ grid အရောင်းအဝယ်

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ASK: 1.0850
    # အောက်ဘက် မှာ BUY LIMIT order တွေ ကို grid အဖြစ် တင်
    base_price = 1.0840
    grid_step = 0.0010  # pip 10

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"grid order #{ticket}၊ ဈေး {entry_price}")

    print(f"grid order စုစုပေါင်း: {len(tickets)}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: SL/TP တွက်ရာမှာ လက်ရှိ ဈေး သုံး**
```python
# မှား: SL/TP ကို လက်ရှိ ဈေး ကနေ တွက်
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# အမှား: SL/TP က အဝင် (1.0840) ကို အခြေခံရမယ်၊ လက်ရှိ (1.0850) မဟုတ်
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # မှား: လက်ရှိ ဈေး အပေါ် မူတည်
    tp=ask + 0.0100   # မှား: လက်ရှိ ဈေး အပေါ် မူတည်
)
```

**ဖြေရှင်းနည်း:** အဝင် ဈေး ကနေ တွက်ပါ၊ ဒါမှမဟုတ် pip သုံးပါ
```python
entry_price = 1.0840

# နည်း 1: pip သုံး (အဝင် ကနေ အလိုအလျောက် တွက်)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# နည်း 2: အဝင် ဈေး ကနေ တွက်
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # အဝင် ကနေ
    tp=entry_price + 0.0100   # အဝင် ကနေ
)
```

**အမှား 2: အဝင် ဈေး က လက်ရှိ ASK အပေါ်**
```python
# အမှား: BUY LIMIT က လက်ရှိ ဈေး အောက် ဖြစ်ရမယ်
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # လက်ရှိ ဈေး အပေါ်
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** limit ဈေး က လက်ရှိ ASK အောက် ဖြစ်အောင် ထားပါ
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (လက်ရှိ အောက်)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**အမှား 3: SL/TP လမ်းကြောင်း မှား**
```python
# အမှား: SL က အဝင် အပေါ်၊ TP က အဝင် အောက် (ပြောင်းပြန်)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # မှား: အဝင် အပေါ်
    tp=1.0830   # မှား: အဝင် အောက်
)
```

**ဖြေရှင်းနည်း:** BUY ဆိုရင် SL က အောက်၊ TP က အပေါ်
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # အဝင် အောက်
    tp=entry + 0.0100   # အဝင် အပေါ်
)
```

---

## အကြံပြုချက်

**အကြံ 1: order သန့်ဖို့ pip သုံး**
```python
# pip က အဝင် ကနေ SL/TP မှန်အောင် အလိုအလျောက် တွက်
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 1.0790 ဖြစ်မယ်
    tp_pips=100,  # 1.0940 ဖြစ်မယ်
    comment="Clean setup"
)
```

**အကြံ 2: သိပြီးသား ဈေး အဆင့် မှာ order ကြို တင်**
```python
# စီးပွားရေး ပြက္ခဒိန်: အောက်ခံ ဈေး 1.0820
# ဈေး အဆင့် မရောက်ခင် order ကြို တင်
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# ဈေး 1.0820 ကျတဲ့အထိ order က စောင့်နေတယ်
```

**အကြံ 3: နောက်မှ order အခြေအနေ စစ်**
```python
# order တင်
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# နောက်မှ ပြည့်သွားပြီလား စစ်
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"order #{ticket} ပြည့်ပြီး၊ position ဖြစ်သွားပြီ")
        break

if not filled:
    print(f"order #{ticket} စောင့်နေသေးတယ်")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SL/TP နဲ့ SELL LIMIT order တင်
- [buy_market_with_sltp](buy_market_with_sltp.md) - market ဈေး မှာ SL/TP နဲ့ BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - SL/TP မပါတဲ့ BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - ပြည့်ပြီးမှ SL/TP ပြင်
