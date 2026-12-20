# SL/TP နဲ့ SELL LIMIT order တင် (`sell_limit_with_sltp`)

> **Sugar မက်သဒ်:** SL/TP ပါတဲ့ စောင့်နေတဲ့ SELL LIMIT order တင်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | ဟုတ် | `0.0` | limit ဈေး (လက်ရှိ BID အပေါ် ဖြစ်ရမယ်) |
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

- လက်ရှိ ဈေး အပေါ် မှာ SELL LIMIT order တင်တယ်
- စောင့်နေတဲ့ order မှာ SL/TP သတ်တယ်
- order ပြည့်ရင် SL/TP က အလိုအလျောက် အလုပ်လုပ်တယ်
- ဈေး အမှန် နဲ့၊ အဝင် ဈေး ကနေ pip နဲ့၊ နှစ်မျိုးလုံး သုံးလို့ ရတယ်

**အဓိက လုပ်ပုံ:**

- SELL LIMIT ဈေး က လက်ရှိ BID အပေါ် ဖြစ်ရမယ်
- SL/TP ကို အဝင် ဈေး ကနေ တွက်တယ် (လက်ရှိ ဈေး မဟုတ်)
- SELL: SL က အဝင် အပေါ်၊ TP က အဝင် အောက်
- pip တွက်တာ အဝင် ဈေး ကို အခြေခံတယ်
- ဈေး ရောက်တဲ့အထိ order က စောင့်နေတယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.sell_limit_with_sltp()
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
3. အဝင် ဈေး ကနေ SL/TP တွက်တယ်: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. `TMT5_ORDER_TYPE_SELL_LIMIT` နဲ့ SL/TP ပါတဲ့ OrderSendRequest ဆောက်တယ်
5. order ကို Service → Account → gRPC ကနေ ပို့တယ်
6. order ticket ပြန်ပေးတယ်၊ order က စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`sell_limit_with_sltp()` သုံးသင့်ချိန်:**

- ပိုမြင့်တဲ့ ဈေး မှာ ရောင်းချင်၊ အန္တရာယ် ကို အလိုအလျောက် ထိန်းချင်
- အဝင် ကို SL/TP ကြို သတ်မှတ်ပြီး စီစဉ်
- တက်တဲ့ နေရာမှာ ရောင်းတဲ့ နည်း၊ ကာထားချင်
- ဈေး မရွေ့ခင် order ကြို တင်ချင်

**မသုံးသင့်တဲ့ အချိန်:**

- ချက်ချင်း ဝင်ချင် (`sell_market_with_sltp()` သုံး)
- order ပြည့်ပြီးမှ SL/TP ပြင်ချင်
- limit အဆင့် ကို ဈေး မရောက်နိုင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: တက်တဲ့ နေရာမှာ ရောင်း၊ pip နဲ့ ကာ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ BID: 1.0850
    # SELL LIMIT ကို 1.0870 မှာ SL/TP နဲ့ တင်
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # အဝင် 1.0870 အပေါ် pip 50
        tp_pips=100,  # အဝင် 1.0870 အောက် pip 100
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket}၊ ဈေး 1.0870")
    print(f"ပြည့်ရင်: SL=1.0920, TP=1.0770")
```

### ဥပမာ 2: ခုခံ ဈေး မှာ ဝင်

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ခုခံ ဈေး: 1.0900
    resistance = 1.0900

    # ခုခံ ဈေး မှာ ဈေး အမှန် SL/TP နဲ့ SELL LIMIT တင်
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # ခုခံ ဈေး အပေါ် SL pip 30
        tp=resistance - 0.0100,  # အောက် TP pip 100
        comment="Resistance rejection"
    )

    print(f"resistance {resistance} မှာ order: #{ticket}")
```

### ဥပမာ 3: အမြတ် ပစ်မှတ် လှေကား

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # အရင် SELL position ဖွင့်
    sell_ticket = await sugar.sell_market(volume=0.3)

    # ပြီးမှ အမြတ် ပစ်မှတ် အဖြစ် SELL LIMIT order တွေ တင်
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # pip +30: lot 0.1 ပိတ်၊ SL 50
        (0.1, bid + 0.0050, 30),   # pip +50: lot 0.1 ပိတ်၊ SL 30
        (0.1, bid + 0.0100, 20)    # pip +100: lot 0.1 ပိတ်၊ SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"အမြတ် ပစ်မှတ် #{ticket}၊ ဈေး {entry}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: အဝင် ဈေး က လက်ရှိ BID အောက်**
```python
# အမှား: SELL LIMIT က လက်ရှိ ဈေး အပေါ် ဖြစ်ရမယ်
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # လက်ရှိ BID အောက်
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** limit ဈေး က လက်ရှိ BID အပေါ် ဖြစ်အောင် ထားပါ
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (လက်ရှိ အပေါ်)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**အမှား 2: SELL အတွက် SL/TP လမ်းကြောင်း မှား**
```python
# အမှား: SL က အဝင် အောက်၊ TP က အဝင် အပေါ် (ပြောင်းပြန်)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # မှား: အဝင် အောက်
    tp=1.0900   # မှား: အဝင် အပေါ်
)
```

**ဖြေရှင်းနည်း:** SELL ဆိုရင် SL က အပေါ်၊ TP က အောက်
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # အဝင် အပေါ် (1.0920)
    tp=entry - 0.0100   # အဝင် အောက် (1.0770)
)
```

**အမှား 3: အဝင် ဈေး မဟုတ်၊ လက်ရှိ ဈေး ကနေ တွက်**
```python
# မှား: SL/TP က လက်ရှိ ဈေး ကို အခြေခံ၊ အဝင် မဟုတ်
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # မှား: လက်ရှိ ကနေ (1.0900)
    tp=bid - 0.0100   # မှား: လက်ရှိ ကနေ (1.0750)
)
# order က 1.0870 မှာ ပြည့်ရင် SL က pip 30 ပဲ ဝေးတော့တယ်
```

**ဖြေရှင်းနည်း:** pip သုံးပါ၊ ဒါမှမဟုတ် အဝင် ဈေး ကနေ တွက်ပါ
```python
entry = 1.0870

# နည်း 1: pip သုံး (အလိုအလျောက်)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # အဝင် ကနေ pip 50
    tp_pips=100   # အဝင် ကနေ pip 100
)

# နည်း 2: အဝင် ကနေ တွက်
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # အဝင် ကနေ
    tp=entry - 0.0100   # အဝင် ကနေ
)
```

---

## အကြံပြုချက်

**အကြံ 1: အရေးကြီး ဈေး အဆင့် မှာ order ကြို တင်**
```python
# ခုခံ ဈေး မရောက်ခင် order ကြို တင်
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"resistance order {len(tickets)} ခု တင်ပြီး")
```

**အကြံ 2: အဝင် အကွာ အလိုက် SL ပြောင်း**
```python
# ပစ်မှတ် နီးရင် SL ပိုကျဉ်း
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # ပစ်မှတ် နီး = SL ကျဉ်း
    (1.0880, 40),  # ပစ်မှတ် အလယ် = SL အလယ်
    (1.0900, 50)   # ပစ်မှတ် ဝေး = SL ကျယ်
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**အကြံ 3: position တိုးတာ နဲ့ တွဲ**
```python
# position အသေး ဖွင့်၊ limit နဲ့ ထပ်တိုး
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# ဈေး ခုခံ အထိ တက်ရင် ထပ်တိုး
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # အပေါ် pip 20
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"အစ: #{initial}၊ ထပ်တိုး: #{add_on}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - SL/TP နဲ့ BUY LIMIT order တင်
- [sell_market_with_sltp](sell_market_with_sltp.md) - market ဈေး မှာ SL/TP နဲ့ SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SL/TP မပါတဲ့ SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - ပြည့်ပြီးမှ SL/TP ပြင်
