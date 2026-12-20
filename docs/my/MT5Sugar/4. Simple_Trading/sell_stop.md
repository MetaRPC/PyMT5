# SELL STOP order တင် (`sell_stop`)

> **Sugar မက်သဒ်:** လက်ရှိ ဈေး အောက် မှာ ရောင်းဖို့ စောင့်နေတဲ့ SELL STOP order တင်တယ် (breakdown ဝင်)။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def sell_stop(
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
| `price` | `float` | ဟုတ် | `0.0` | stop ဈေး (လက်ရှိ BID အောက် ဖြစ်ရမယ်) |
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

- စောင့်နေတဲ့ SELL STOP order ဆောက်တယ်
- BID ဈေး က သတ်မှတ် အဆင့် အထိ ကျမှ order အလုပ်လုပ်တယ်
- အလုပ်လုပ်ရင် SELL position အဖြစ် အလိုအလျောက် ပြောင်းတယ်
- အလုပ်လုပ်တဲ့အထိ ဒါမှမဟုတ် ပယ်တဲ့အထိ order က စောင့်နေတယ်

**အဓိက လုပ်ပုံ:**

- SELL STOP ဈေး က လက်ရှိ BID အောက် ဖြစ်ရမယ်
- breakdown အရောင်းအဝယ် အတွက် သုံးတယ် (ဈေး က support ကျိုးမှ ရောင်း)
- stop ဈေး ရောက်ရင် market မှာ အကောင်အထည် ဖော်တယ် (တိကျတဲ့ ဈေး မဟုတ်)
- လမ်းကြောင်း လိုက် နဲ့ support ကျိုးတဲ့ နည်း တွေ အတွက် အသုံးဝင်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `TMT5_ORDER_TYPE_SELL_STOP` နဲ့ OrderSendRequest ဆောက်တယ်
2. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
3. Service က `Account.order_send()` ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
6. `result.order` ကနေ order ticket ပြန်ပေးတယ်
7. ဈေး က stop အဆင့် ရောက်တဲ့အထိ order က စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`sell_stop()` သုံးသင့်ချိန်:**

- support အောက် breakdown အရောင်းအဝယ်
- အောက် လမ်းကြောင်း လိုက် (ကျ အရှိန် မှာ ရောင်း)
- ဈေး က ဦးတည်ရာ အတည်ပြုမှ ဝင်ချင်
- breakdown နည်း အကောင်အထည်

**မသုံးသင့်တဲ့ အချိန်:**

- position ချက်ချင်း လို (`sell_market()` သုံး)
- ပိုမြင့်တဲ့ ဈေး မှာ ရောင်းချင် (`sell_limit()` သုံး)
- stop မရောက်ခင် ဈေး ပြန်ကွေ့နိုင်
- ဘေးတိုက် ဈေးကွက် (မှားတဲ့ breakdown)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ breakdown ဝင်

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ BID: 1.0850
    # support က 1.0830
    # support အောက် မှာ SELL STOP တင်
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP order တင်ပြီး: #{ticket}")

# Output:
# SELL STOP order တင်ပြီး: #123456794
```

### ဥပမာ 2: support အဆင့် အများ

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ ဈေး: 1.0850
    # အဓိက support အဆင့် တွေ
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # support တစ်ခုစီ အောက် နည်းနည်း မှာ SELL STOP တင်
        stop_price = support - 0.0005  # အောက် pip 5

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"{stop_price} မှာ SELL STOP: #{ticket}")

    print(f"breakdown order စုစုပေါင်း: {len(tickets)}")
```

### ဥပမာ 3: SELL STOP နဲ့ အောက်လမ်းကြောင်း လိုက်

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ အနိမ့် ယူ
    bid = await sugar.get_bid()

    # လက်ရှိ ဈေး အောက် pip 20 မှာ SELL STOP တင်
    # (အောက်လမ်းကြောင်း ဆက်မှ ဝင်မယ်)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # အောက် pip 20

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"{stop_price} မှာ SELL STOP (ကျနေတဲ့ လမ်းကြောင်း အတည်ပြုတယ်)")
    print(f"order: #{ticket}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ဈေး က လက်ရှိ BID အပေါ်**
```python
# အမှား: SELL STOP က လက်ရှိ ဈေး အောက် ဖြစ်ရမယ်
# လက်ရှိ BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # လက်ရှိ ဈေး အပေါ်
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: SELL STOP အတွက် ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** stop ဈေး က လက်ရှိ BID အောက် ဖြစ်အောင် ထားပါ
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (လက်ရှိ အောက်)
ticket = await sugar.sell_stop(price=stop_price)
```

**အမှား 2: SELL STOP နဲ့ SELL LIMIT ရောထွေး**
```python
# SELL LIMIT: လက်ရှိ ဈေး အပေါ် မှာ ရောင်း (ဈေး ပိုကောင်း)
# SELL STOP: လက်ရှိ ဈေး အောက် မှာ ရောင်း (breakdown)

# လက်ရှိ ဈေး: 1.0850

# LIMIT: ဈေး 1.0870 ထိ တက်မှ ရောင်း
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: ဈေး 1.0830 ထိ ကျမှ ရောင်း
sell_stop = await sugar.sell_stop(price=1.0830)
```

**အမှား 3: မှားတဲ့ breakdown**
```python
# ဈေး က stop အဆင့် ထိပြီး ပြန်ကွေ့
# order က 1.0830 မှာ ပြည့်ပြီး ဈေး က 1.0850 ထိ တက်
# ရလဒ်: ချက်ချင်း အရှုံး

# stop order ကို 1.0830 မှာ တင်ထား
ticket = await sugar.sell_stop(price=1.0830)
# ဈေး က 1.0829 ထိ ခုန်ကျ (order ပြည့်)
# ဈေး က 1.0850 ထိ ပြန်တက် (အရှုံး)
```

**ဖြေရှင်းနည်း:** အရေးကြီး အဆင့် ကို ကျော်ပြီး buffer နဲ့ stop ထားပါ
```python
# support ကို ကျော်ပြီး buffer ထည့်
support = 1.0830
buffer = 0.0005  # buffer pip 5

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## အကြံပြုချက်

**အကြံ 1: နေ့စဉ် အနိမ့် နဲ့ သုံး**
```python
# breakdown နည်း: မနေ့ အနိမ့် အောက် မှာ ရောင်း
yesterday_low = 1.0835

# အောက် pip 5 မှာ SELL STOP တင်
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**အကြံ 2: timeframe အများ နဲ့ တွဲ**
```python
# timeframe အများ ရဲ့ support အောက် မှာ SELL STOP တင်
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# အသန်ဆုံး (အနိမ့်ဆုံး) support ကို သုံး
main_support = min(h4_support, h1_support, m15_support)

# အသန်ဆုံး support အောက် မှာ တင်
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [buy_stop](buy_stop.md) - စောင့်နေတဲ့ BUY STOP order တင်
- [sell_limit](sell_limit.md) - စောင့်နေတဲ့ SELL LIMIT order တင်
- [sell_market](sell_market.md) - SELL position ကို ချက်ချင်း ဖွင့်
