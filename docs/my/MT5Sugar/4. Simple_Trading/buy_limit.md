# BUY LIMIT order တင် (`buy_limit`)

> **Sugar မက်သဒ်:** လက်ရှိ ဈေး အောက်မှာ ဝယ်ဖို့ စောင့်နေတဲ့ BUY LIMIT order တင်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def buy_limit(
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
| `price` | `float` | ဟုတ် | `0.0` | limit ဈေး (လက်ရှိ ASK အောက် ဖြစ်ရမယ်) |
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

- စောင့်နေတဲ့ BUY LIMIT order ဆောက်တယ်
- ASK ဈေး က သတ်မှတ် အဆင့် အထိ ကျမှ order အလုပ်လုပ်တယ်
- အလုပ်လုပ်ရင် BUY position အဖြစ် အလိုအလျောက် ပြောင်းတယ်
- အလုပ်လုပ်တဲ့အထိ ဒါမှမဟုတ် ပယ်တဲ့အထိ order က စောင့်နေတယ်

**အဓိက လုပ်ပုံ:**

- BUY LIMIT ဈေး က လက်ရှိ ASK အောက် ဖြစ်ရမယ်
- သတ်မှတ် ဈေး ဒါမှမဟုတ် ပိုကောင်းတဲ့ ဈေး မှာပဲ အကောင်အထည် ဖော်တယ်
- ပိုနိမ့်တဲ့ ဈေး မှာ ဝယ်ဖို့ သုံးတယ် (ကျတဲ့ နေရာမှာ ဝယ်)
- slippage မသုံး (limit order က တိကျတဲ့ ဈေး မှာ ပြည့်တယ်)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `TMT5_ORDER_TYPE_BUY_LIMIT` နဲ့ OrderSendRequest ဆောက်တယ်
2. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
3. Service က `Account.order_send()` ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
6. `result.order` ကနေ order ticket ပြန်ပေးတယ်
7. ဈေး ရောက်တဲ့အထိ order က terminal မှာ စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`buy_limit()` သုံးသင့်ချိန်:**

- ပိုနိမ့်တဲ့ ဈေး မှာ ဝယ်ချင် (ပြန်ဆုတ် ကို စောင့်)
- ဈေး အဆင့် မရောက်ခင် ဝင်ကြို တင်ချင်
- ချက်ချင်း အကောင်အထည် မှာ spread ပေးရတာ ရှောင်ချင်
- ကျတဲ့ နေရာမှာ ဝယ်တဲ့ နည်း

**မသုံးသင့်တဲ့ အချိန်:**

- position ချက်ချင်း လို (`buy_market()` သုံး)
- လက်ရှိ ဈေး အပေါ် မှာ ဝယ်ချင် (`buy_stop()` သုံး)
- limit အဆင့် ကို ဈေး မရောက်နိုင် (market order စဉ်းစား)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ BUY LIMIT order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ASK: 1.0850
    # BUY LIMIT ကို 1.0840 မှာ တင် (လက်ရှိ ဈေး အောက်)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT order တင်ပြီး: #{ticket}")

# Output:
# BUY LIMIT order တင်ပြီး: #123456791
```

### ဥပမာ 2: limit order အများ (grid အရောင်းအဝယ်)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး: 1.0850
    # BUY LIMIT order တွေ ကို အဆင့် အမျိုးမျိုး မှာ တင်
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"order #{ticket}၊ ဈေး {price}")

    print(f"တင်ထားတဲ့ order စုစုပေါင်း: {len(tickets)}")
```

### ဥပမာ 3: အခြေအနေ ကြည့်တဲ့ limit order

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး ယူ
    ask = await sugar.get_ask()

    # လက်ရှိ ဈေး အောက် pip 20 မှာ limit တင်
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # လက်ရှိ ဈေး အောက် pip 20

    # ဈေး သင့်တော်မှ ဖြစ်မဖြစ် စစ်
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"{limit_price} မှာ BUY LIMIT တင်ပြီး")
    else:
        print("limit ဈေး တွက်တာ မမှန်")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ဈေး က လက်ရှိ ASK အပေါ်**
```python
# အမှား: BUY LIMIT က လက်ရှိ ဈေး အောက် ဖြစ်ရမယ်
# လက်ရှိ ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # လက်ရှိ ဈေး အပေါ်
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: BUY LIMIT အတွက် ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** limit ဈေး က လက်ရှိ ASK အောက် ဖြစ်အောင် ထားပါ
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (လက်ရှိ အောက်)
ticket = await sugar.buy_limit(price=limit_price)
```

**အမှား 2: ဈေး ပုံစံ မှား**
```python
# အမှား: ဈေး နေရာမှာ pip ထည့်
ticket = await sugar.buy_limit(price=20)  # မှား: 20 က ဈေး မဟုတ်
```

**ဖြေရှင်းနည်း:** pip မဟုတ်၊ ဈေး အမှန် သုံးပါ
```python
# အရင် လက်ရှိ ဈေး ယူ
ask = await sugar.get_ask()  # 1.0850

# ရည်မှန်း ဈေး တွက်
target = ask - 0.0020  # EURUSD အတွက် အောက် pip 20

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## အကြံပြုချက်

**အကြံ 1: ဈေး တိကျမှု အတွက် symbol digits သုံး**
```python
# ဈေး မှာ ဒသမ နေရာ မှန်အောင်
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# limit ဈေး ကို symbol digits အတိုင်း ညှိ
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**အကြံ 2: စောင့်နေတဲ့ order တွေ ကို စောင့်ကြည့်**
```python
# limit order တင်
ticket = await sugar.buy_limit(price=1.0840)

# order က စောင့်နေသေးလား၊ ပြည့်သွားပြီလား စစ်
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"order {ticket} စောင့်နေသေးတယ်")
        break
else:
    print(f"order {ticket} ပြည့်ပြီ (position ဖြစ်သွားပြီ)")
```

**အကြံ 3: SL နဲ့ တွဲ**
```python
# limit order တင်၊ ပြည့်မှ SL ထည့်
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# order ပြည့်တာ စောင့် (position ဖြစ်သွားမယ်)
# ပြီးမှ SL ထည့်
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL pip 20
    )
except ValueError:
    print("order မပြည့်သေး")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [sell_limit](sell_limit.md) - စောင့်နေတဲ့ SELL LIMIT order တင်
- [buy_stop](buy_stop.md) - စောင့်နေတဲ့ BUY STOP order တင်
- [buy_market](buy_market.md) - BUY position ကို ချက်ချင်း ဖွင့်
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - SL/TP နဲ့ BUY LIMIT
