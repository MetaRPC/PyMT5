# BUY STOP order တင် (`buy_stop`)

> **Sugar မက်သဒ်:** လက်ရှိ ဈေး အပေါ် မှာ ဝယ်ဖို့ စောင့်နေတဲ့ BUY STOP order တင်တယ် (breakout ဝင်)။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def buy_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `price` | `float` | ဟုတ် | `0.0` | stop ဈေး (လက်ရှိ ASK အပေါ် ဖြစ်ရမယ်) |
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

- စောင့်နေတဲ့ BUY STOP order ဆောက်တယ်
- ASK ဈေး က သတ်မှတ် အဆင့် အထိ တက်မှ order အလုပ်လုပ်တယ်
- အလုပ်လုပ်ရင် BUY position အဖြစ် အလိုအလျောက် ပြောင်းတယ်
- အလုပ်လုပ်တဲ့အထိ ဒါမှမဟုတ် ပယ်တဲ့အထိ order က စောင့်နေတယ်

**အဓိက လုပ်ပုံ:**

- BUY STOP ဈေး က လက်ရှိ ASK အပေါ် ဖြစ်ရမယ်
- breakout အရောင်းအဝယ် အတွက် သုံးတယ် (ဈေး က resistance ကျော်မှ ဝယ်)
- stop ဈေး ရောက်ရင် market မှာ အကောင်အထည် ဖော်တယ် (တိကျတဲ့ ဈေး မဟုတ်)
- လမ်းကြောင်း လိုက် နည်း တွေ အတွက် အသုံးဝင်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `TMT5_ORDER_TYPE_BUY_STOP` နဲ့ OrderSendRequest ဆောက်တယ်
2. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
3. Service က `Account.order_send()` ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
6. `result.order` ကနေ order ticket ပြန်ပေးတယ်
7. ဈေး က stop အဆင့် ရောက်တဲ့အထိ order က စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`buy_stop()` သုံးသင့်ချိန်:**

- resistance အပေါ် breakout အရောင်းအဝယ်
- အပေါ် လမ်းကြောင်း လိုက် (တက် အရှိန် မှာ ဝယ်)
- ဈေး က ဦးတည်ရာ အတည်ပြုမှ ဝင်ချင်
- breakout နည်း အကောင်အထည်

**မသုံးသင့်တဲ့ အချိန်:**

- position ချက်ချင်း လို (`buy_market()` သုံး)
- ပိုနိမ့်တဲ့ ဈေး မှာ ဝယ်ချင် (`buy_limit()` သုံး)
- stop မရောက်ခင် ဈေး ပြန်ကွေ့နိုင်
- ဘေးတိုက် ဈေးကွက် (မှားတဲ့ breakout)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ breakout ဝင်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ASK: 1.0850
    # resistance က 1.0870
    # resistance အပေါ် မှာ BUY STOP တင်
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP order တင်ပြီး: #{ticket}")

# Output:
# BUY STOP order တင်ပြီး: #123456793
```

### ဥပမာ 2: breakout အဆင့် အများ

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး: 1.0850
    # အဓိက resistance အဆင့် တွေ
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # resistance တစ်ခုစီ အပေါ် နည်းနည်း မှာ BUY STOP တင်
        stop_price = resistance + 0.0005  # အပေါ် pip 5

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"{stop_price} မှာ BUY STOP: #{ticket}")

    print(f"breakout order စုစုပေါင်း: {len(tickets)}")
```

### ဥပမာ 3: BUY STOP နဲ့ လမ်းကြောင်း လိုက်

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ အမြင့် ယူ
    ask = await sugar.get_ask()

    # လက်ရှိ ဈေး အပေါ် pip 20 မှာ BUY STOP တင်
    # (အပေါ်လမ်းကြောင်း ဆက်မှ ဝင်မယ်)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # အပေါ် pip 20

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"{stop_price} မှာ BUY STOP (တက်နေတဲ့ လမ်းကြောင်း အတည်ပြုတယ်)")
    print(f"order: #{ticket}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ဈေး က လက်ရှိ ASK အောက်**
```python
# အမှား: BUY STOP က လက်ရှိ ဈေး အပေါ် ဖြစ်ရမယ်
# လက်ရှိ ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # လက်ရှိ ဈေး အောက်
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: BUY STOP အတွက် ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** stop ဈေး က လက်ရှိ ASK အပေါ် ဖြစ်အောင် ထားပါ
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (လက်ရှိ အပေါ်)
ticket = await sugar.buy_stop(price=stop_price)
```

**အမှား 2: BUY STOP နဲ့ BUY LIMIT ရောထွေး**
```python
# BUY LIMIT: လက်ရှိ ဈေး အောက် မှာ ဝယ် (ဈေး ပိုကောင်း)
# BUY STOP: လက်ရှိ ဈေး အပေါ် မှာ ဝယ် (breakout)

# လက်ရှိ ဈေး: 1.0850

# LIMIT: ဈေး 1.0840 ထိ ကျမှ ဝယ်
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: ဈေး 1.0870 ထိ တက်မှ ဝယ်
buy_stop = await sugar.buy_stop(price=1.0870)
```

**အမှား 3: မှားတဲ့ breakout**
```python
# ဈေး က stop အဆင့် ထိပြီး ပြန်ကွေ့
# order က 1.0870 မှာ ပြည့်ပြီး ဈေး က 1.0850 ထိ ကျ
# ရလဒ်: ချက်ချင်း အရှုံး

# stop order ကို 1.0870 မှာ တင်ထား
ticket = await sugar.buy_stop(price=1.0870)
# ဈေး က 1.0871 ထိ ခုန်တက် (order ပြည့်)
# ဈေး က 1.0850 ထိ ပြန်ကျ (အရှုံး)
```

**ဖြေရှင်းနည်း:** အရေးကြီး အဆင့် ကို ကျော်ပြီး buffer နဲ့ stop ထားပါ
```python
# resistance ကို ကျော်ပြီး buffer ထည့်
resistance = 1.0870
buffer = 0.0005  # buffer pip 5

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## အကြံပြုချက်

**အကြံ 1: SL နဲ့ တွဲ**
```python
# BUY STOP တင်၊ SL ကို ချက်ချင်း သတ်မှတ်ထား
stop_price = 1.0870
stop_loss = 1.0850  # ဝင်ဈေး အောက် pip 20

# order တင်
ticket = await sugar.buy_stop(price=stop_price)

# order ပြည့်မှ (position ဖြစ်သွားမယ်) SL ထည့်
# position ပွင့်မှ စောင့်ကြည့်ပြီး ပြင်
```

**အကြံ 2: နေ့စဉ် အမြင့် နဲ့ သုံး**
```python
# breakout နည်း: မနေ့ အမြင့် အပေါ် မှာ ဝယ်
yesterday_high = 1.0865

# အပေါ် pip 5 မှာ BUY STOP တင်
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [sell_stop](sell_stop.md) - စောင့်နေတဲ့ SELL STOP order တင်
- [buy_limit](buy_limit.md) - စောင့်နေတဲ့ BUY LIMIT order တင်
- [buy_market](buy_market.md) - BUY position ကို ချက်ချင်း ဖွင့်
