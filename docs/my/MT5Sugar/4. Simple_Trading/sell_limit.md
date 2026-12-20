# SELL LIMIT order တင် (`sell_limit`)

> **Sugar မက်သဒ်:** လက်ရှိ ဈေး အပေါ် မှာ ရောင်းဖို့ စောင့်နေတဲ့ SELL LIMIT order တင်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** order ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def sell_limit(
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
| `price` | `float` | ဟုတ် | `0.0` | limit ဈေး (လက်ရှိ BID အပေါ် ဖြစ်ရမယ်) |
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

- စောင့်နေတဲ့ SELL LIMIT order ဆောက်တယ်
- BID ဈေး က သတ်မှတ် အဆင့် အထိ တက်မှ order အလုပ်လုပ်တယ်
- အလုပ်လုပ်ရင် SELL position အဖြစ် အလိုအလျောက် ပြောင်းတယ်
- အလုပ်လုပ်တဲ့အထိ ဒါမှမဟုတ် ပယ်တဲ့အထိ order က စောင့်နေတယ်

**အဓိက လုပ်ပုံ:**

- SELL LIMIT ဈေး က လက်ရှိ BID အပေါ် ဖြစ်ရမယ်
- သတ်မှတ် ဈေး ဒါမှမဟုတ် ပိုကောင်းတဲ့ ဈေး မှာပဲ အကောင်အထည် ဖော်တယ်
- ပိုမြင့်တဲ့ ဈေး မှာ ရောင်းဖို့ သုံးတယ် (တက်တဲ့ နေရာမှာ ရောင်း)
- slippage မသုံး (limit order က တိကျတဲ့ ဈေး မှာ ပြည့်တယ်)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က `TMT5_ORDER_TYPE_SELL_LIMIT` နဲ့ OrderSendRequest ဆောက်တယ်
2. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
3. Service က `Account.order_send()` ဆီ ပို့တယ်
4. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
5. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
6. `result.order` ကနေ order ticket ပြန်ပေးတယ်
7. ဈေး ရောက်တဲ့အထိ order က terminal မှာ စောင့်နေတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`sell_limit()` သုံးသင့်ချိန်:**

- ပိုမြင့်တဲ့ ဈေး မှာ ရောင်းချင် (တက်တာ ကို စောင့်)
- ဈေး အဆင့် မရောက်ခင် ဝင်ကြို တင်ချင်
- ဈေး တက်ပြီးမှ ကျမယ် လို့ မျှော် (ထိပ် မှာ ရောင်း)
- တက်တဲ့ နေရာမှာ ရောင်းတဲ့ နည်း

**မသုံးသင့်တဲ့ အချိန်:**

- position ချက်ချင်း လို (`sell_market()` သုံး)
- လက်ရှိ ဈေး အောက် မှာ ရောင်းချင် (`sell_stop()` သုံး)
- limit အဆင့် ကို ဈေး မရောက်နိုင် (market order စဉ်းစား)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ SELL LIMIT order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # လက်ရှိ BID: 1.0850
    # SELL LIMIT ကို 1.0860 မှာ တင် (လက်ရှိ ဈေး အပေါ်)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT order တင်ပြီး: #{ticket}")

# Output:
# SELL LIMIT order တင်ပြီး: #123456792
```

### ဥပမာ 2: TP ပစ်မှတ်

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # အရင် BUY position ဖွင့်
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY position: #{buy_ticket}")

    # အမြတ် ပစ်မှတ် အဖြစ် SELL LIMIT order တွေ တင်
    # လက်ရှိ ဈေး: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # TP pip 30: lot 0.1
        (0.1, bid + 0.0050),  # TP pip 50: lot 0.1
        (0.1, bid + 0.0100)   # TP pip 100: lot 0.1
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"အမြတ် ပစ်မှတ် #{ticket}၊ ဈေး {price}")
```

### ဥပမာ 3: resistance အဆင့် မှာ ရောင်း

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

    # သိပြီးသား resistance အဆင့်
    resistance = 1.0900

    # လက်ရှိ ဈေး
    bid = await sugar.get_bid()

    # resistance အောက် ရောက်မှ order တင်
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"resistance {resistance} မှာ SELL LIMIT: #{ticket}")

        # resistance ထိ အကွာ
        pips_away = (resistance - bid) / 0.0001
        print(f"resistance က pip {pips_away:.1f} ဝေးတယ်")
    else:
        print("resistance အဆင့် အပေါ် ရောက်ပြီးသား")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ဈေး က လက်ရှိ BID အောက်**
```python
# အမှား: SELL LIMIT က လက်ရှိ ဈေး အပေါ် ဖြစ်ရမယ်
# လက်ရှိ BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # လက်ရှိ ဈေး အောက်
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: SELL LIMIT အတွက် ဈေး မမှန်"
```

**ဖြေရှင်းနည်း:** limit ဈေး က လက်ရှိ BID အပေါ် ဖြစ်အောင် ထားပါ
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (လက်ရှိ အပေါ်)
ticket = await sugar.sell_limit(price=limit_price)
```

**အမှား 2: BUY ပိတ်တာ နဲ့ ရောထွေး**
```python
# မှား: SELL LIMIT က BUY position ပိတ်မယ် လို့ ထင်မိ
buy_ticket = await sugar.buy_market()

# ဒါက BUY position ကို မပိတ်ဘူး
# စောင့်နေတဲ့ SELL LIMIT order အသစ် တင်တာ
sell_ticket = await sugar.sell_limit(price=1.0870)

# BUY position ပိတ်ချင်ရင် ဒါ သုံး:
await sugar.close_position(buy_ticket)
```

**အမှား 3: လက်ရှိ ဈေး နဲ့ အရမ်း ဝေး**
```python
# ဈေး အရမ်း ဝေးရင် order ပြည့်ချင်မှ ပြည့်မယ်
bid = await sugar.get_bid()  # 1.0850

# အပေါ် pip 500 မှာ တင် (ရောက်ချင်မှ ရောက်မယ်)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# order က အမြဲတမ်း စောင့်နေမယ်
```

**ဖြေရှင်းနည်း:** လက်တွေ့ ကျတဲ့ ဈေး ပစ်မှတ် သုံးပါ
```python
bid = await sugar.get_bid()

# သင့်တော်တဲ့ ပစ်မှတ်: အပေါ် pip 20-50
realistic_target = bid + 0.0030  # pip 30
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## အကြံပြုချက်

**အကြံ 1: grid ရောင်း နည်း**
```python
# လက်ရှိ ဈေး အပေါ် မှာ SELL LIMIT order အများ တင်
bid = await sugar.get_bid()

# pip 10 တစ်ဆင့် grid လုပ်
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pip
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"grid အဆင့် {i}: {price}")
```

**အကြံ 2: support / resistance နဲ့ တွဲ**
```python
# နည်းပညာ နဲ့ ကြည့်ပြီး resistance မှာ order တင်
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# အပေါ်က အနီးဆုံး resistance မှာ SELL LIMIT တင်
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"resistance {level} မှာ order တင်ပြီး")
        break
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [buy_limit](buy_limit.md) - စောင့်နေတဲ့ BUY LIMIT order တင်
- [sell_stop](sell_stop.md) - စောင့်နေတဲ့ SELL STOP order တင်
- [sell_market](sell_market.md) - SELL position ကို ချက်ချင်း ဖွင့်
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SL/TP နဲ့ SELL LIMIT
