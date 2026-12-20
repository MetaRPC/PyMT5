# market ဈေးမှာ SELL position ဖွင့် (`sell_market`)

> **Sugar မက်သဒ်:** လက်ရှိ market ဈေး မှာ SELL position ကို ခေါ်ဆို တစ်ခုတည်း နဲ့ ဖွင့်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.sell_market(symbol, volume, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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

- terminal ကနေ လက်ရှိ BID ဈေး ယူတယ်
- SELL market order တောင်းဆိုမှု ဆောက်တယ်
- slippage လက်ခံ အတိုင်းအတာ point 10 နဲ့ order အကောင်အထည် ဖော်တယ်
- အောင်ရင် ticket နံပါတ် ပြန်ပေးတယ်

**အဓိက လုပ်ပုံ:**

- SELL = ဈေး ကျမှ အမြတ်
- BID ဈေး သုံးတယ် (ပိုနိမ့်တဲ့ ဈေး)
- မူလ slippage: point 10
- order မအောင်ရင် ခြွင်းချက် ပစ်တယ်
- position က market မှာ ချက်ချင်း ဖွင့်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service အလွှာ ကနေ လက်ရှိ tick ယူတယ်
2. Sugar က `TMT5_ORDER_TYPE_SELL` နဲ့ OrderSendRequest ဆောက်တယ်
3. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
4. Service က `Account.order_send()` ဆီ ပို့တယ်
5. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
6. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
7. `result.order` ကနေ ticket နံပါတ် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`sell_market()` သုံးသင့်ချိန်:**

- ဈေး ကျမယ် လို့ မျှော်
- position ကို ချက်ချင်း အကောင်အထည် ဖော်ချင်
- ဝင်ချိန် SL/TP မလို (ရိုးရှင်းတဲ့ ဝင်)
- အခြေခံ အရောင်းအဝယ် နည်း ဆောက်ချိန်

**မသုံးသင့်တဲ့ အချိန်:**

- ဝင်ချိန် SL/TP လို (`sell_market_with_sltp()` သုံး)
- သတ်မှတ် ဈေး မှာ ဝင်ချင် (`sell_limit()` ဒါမှမဟုတ် `sell_stop()` သုံး)
- ဈေးကွက် ပိတ်၊ ဒါမှမဟုတ် အရောင်းအဝယ် ပါး
- ဈေး အရမ်း မြန် (စောင့်နေတဲ့ order စဉ်းစား)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ SELL position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # default volume (lot 0.01) နဲ့ SELL position ဖွင့်
    ticket = await sugar.sell_market()
    print(f"position ဖွင့်ပြီး: #{ticket}")

# Output:
# position ဖွင့်ပြီး: #123456790
```

### ဥပမာ 2: စိတ်ကြိုက် ပါရာမီတာ နဲ့ SELL

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD မှာ lot 0.1 SELL position ဖွင့်
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### ဥပမာ 3: hedge နည်း (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # hedge လုပ်ဖို့ ဆန့်ကျင် position ဖွင့်
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"hedge ဖွင့်ပြီး: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # နောက်မှ အမြတ် ရတဲ့ ဘက် ကို စောင့်ကြည့်ပြီး ပိတ်
        balance = await sugar.get_balance()
        print(f"လက်ကျန်: ${balance}")

    except RuntimeError as e:
        print(f"hedge လုပ်တာ မအောင်မြင်နိုင်: {e}")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: BUY နဲ့ SELL ရောထွေး**
```python
# မှား: SELL ဆိုတာ position ပိတ်ဖို့ ရောင်းတာ လို့ ထင်မိ
# SELL က ဈေး ကျမှ အမြတ်ရတဲ့ position အသစ် ဖွင့်တာ
ticket = await sugar.sell_market()  # SELL position အသစ် ဖွင့်

# position ပိတ်ချင်ရင် close_position() သုံး
await sugar.close_position(ticket)
```

**ဖြေရှင်းနည်း:** SELL = short position ဖွင့်တာ လို့ မှတ်ထား
```python
# short (SELL) position ဖွင့်
sell_ticket = await sugar.sell_market()  # ဈေး ကျမှ အမြတ်

# အဲဒီ position ကို ပိတ်
await sugar.close_position(sell_ticket)
```

**အမှား 2: စိတ်ထဲ BID နေရာ ASK ထည့်မိ**
```python
# SELL က BID ဈေး သုံး (ပိုနိမ့်)
# လက်ရှိ ဈေး ဆိုရင်: BID=1.08430, ASK=1.08445
# SELL က 1.08430 (BID) မှာ ဖွင့်
# ဈေး 1.08430 အောက် ကျမှ အမြတ်
```

**ဖြေရှင်းနည်း:** SELL က BID သုံး၊ BUY က ASK သုံး လို့ မှတ်ထား
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL က BID မှာ ဖွင့်
sell_ticket = await sugar.sell_market()  # 1.08430 မှာ ဖွင့်
```

**အမှား 3: အမြတ် ဦးတည်ရာ ကို မှားမျှော်**
```python
# မှား: ဈေး တက်မှ အမြတ် ရမယ် လို့ မျှော်မိ
ticket = await sugar.sell_market()
# ဈေး က 1.0843 → 1.0850
# ရလဒ်: အရှုံး (အမြတ် မဟုတ်)

# မှန်: ဈေး ကျမှ အမြတ်
ticket = await sugar.sell_market()
# ဈေး က 1.0843 → 1.0835
# ရလဒ်: အမြတ်
```

---

## အကြံပြုချက်

**အကြံ 1: SELL မလုပ်ခင် လမ်းကြောင်း စစ်**
```python
# လမ်းကြောင်း အတွက် ရိုးရိုး moving average ဖြတ်
current_price = await sugar.get_bid()

# ဈေး က moving average အောက် ဆိုရင် SELL (အောက်လမ်းကြောင်း)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**အကြံ 2: position စောင့်ကြည့် နဲ့ တွဲ**
```python
import asyncio

# SELL ဖွင့်ပြီး အမြတ် စောင့်ကြည့်
ticket = await sugar.sell_market(volume=0.1)

# ပစ်မှတ် မရောက်မချင်း position အမြတ် ကို ပြန်စစ်
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position ပွင့်မနေတော့
    print(f"လက်ရှိ အမြတ်: ${pos.profit:.2f}")

    # အမြတ် ပစ်မှတ် ရောက်မှ ပိတ်
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**အကြံ 3: SELL မလုပ်ခင် spread စစ်**
```python
# မရောင်းခင် spread ကျဉ်းမှ ဖြစ်မဖြစ် စစ်
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD အတွက် pip 2
    ticket = await sugar.sell_market()
else:
    print(f"SELL အတွက် spread ကျယ်လွန်းတယ်: {spread}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [buy_market](buy_market.md) - market မှာ BUY position ဖွင့်
- [sell_limit](sell_limit.md) - စောင့်နေတဲ့ SELL LIMIT order တင်
- [sell_stop](sell_stop.md) - စောင့်နေတဲ့ SELL STOP order တင်
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - SL/TP နဲ့ SELL ဖွင့်
- [close_position](../6.%20Position_Management/close_position.md) - ticket နဲ့ position ပိတ်
