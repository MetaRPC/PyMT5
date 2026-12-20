# market ဈေးမှာ BUY position ဖွင့် (`buy_market`)

> **Sugar မက်သဒ်:** လက်ရှိ market ဈေး မှာ BUY position ကို ခေါ်ဆို တစ်ခုတည်း နဲ့ ဖွင့်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.buy_market(symbol, volume, comment, magic)`
* **ပြန်လာတဲ့ တန်ဖိုး:** position ticket နံပါတ် (`int`)
* **အလွှာ: အမြင့်** (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def buy_market(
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

- terminal ကနေ လက်ရှိ ASK ဈေး ယူတယ်
- BUY market order တောင်းဆိုမှု ဆောက်တယ်
- slippage လက်ခံ အတိုင်းအတာ point 10 နဲ့ order အကောင်အထည် ဖော်တယ်
- အောင်ရင် ticket နံပါတ် ပြန်ပေးတယ်

**အဓိက လုပ်ပုံ:**

- BUY = ဈေး တက်မှ အမြတ်
- ASK ဈေး သုံးတယ် (ပိုမြင့်တဲ့ ဈေး)
- မူလ slippage: point 10
- order မအောင်ရင် ခြွင်းချက် ပစ်တယ်
- position က market မှာ ချက်ချင်း ဖွင့်တယ်

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.buy_market()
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
2. Sugar က `TMT5_ORDER_TYPE_BUY` နဲ့ OrderSendRequest ဆောက်တယ်
3. Sugar က တောင်းဆိုမှု နဲ့ `Service.place_order()` ခေါ်တယ်
4. Service က `Account.order_send()` ဆီ ပို့တယ်
5. Account က terminal ဆီ gRPC တောင်းဆိုမှု ပို့တယ်
6. Sugar က `returned_code == 10009` (`TRADE_RETCODE_DONE`) ကို စစ်တယ်
7. `result.order` ကနေ ticket နံပါတ် ပြန်ပေးတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ဘယ်အချိန် သုံးမလဲ

**`buy_market()` သုံးသင့်ချိန်:**

- ဈေး တက်မယ် လို့ မျှော်
- position ကို ချက်ချင်း အကောင်အထည် ဖော်ချင်
- ဝင်ချိန် SL/TP မလို (ရိုးရှင်းတဲ့ ဝင်)
- အခြေခံ အရောင်းအဝယ် နည်း ဆောက်ချိန်

**မသုံးသင့်တဲ့ အချိန်:**

- ဝင်ချိန် SL/TP လို (`buy_market_with_sltp()` သုံး)
- သတ်မှတ် ဈေး မှာ ဝင်ချင် (`buy_limit()` ဒါမှမဟုတ် `buy_stop()` သုံး)
- ဈေးကွက် ပိတ်၊ ဒါမှမဟုတ် အရောင်းအဝယ် ပါး
- ဈေး အရမ်း မြန် (စောင့်နေတဲ့ order စဉ်းစား)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ BUY position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # default volume (lot 0.01) နဲ့ BUY position ဖွင့်
    ticket = await sugar.buy_market()
    print(f"position ဖွင့်ပြီး: #{ticket}")

# Output:
# position ဖွင့်ပြီး: #123456789
```

### ဥပမာ 2: စိတ်ကြိုက် ပါရာမီတာ နဲ့ BUY

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # GBPUSD မှာ lot 0.1 BUY position ဖွင့်
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### ဥပမာ 3: အမှား ကိုင်တွယ်

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"အောင်ပြီ! ticket: {ticket}")

        # အရောင်းအဝယ် ပြီးမှ လက်ရှိ balance ယူ
        balance = await sugar.get_balance()
        print(f"လက်ကျန် အသစ်: ${balance}")

    except RuntimeError as e:
        print(f"order မအောင်မြင်နိုင်: {e}")
        # မအောင်မြင်ရင် ကိုင်တွယ် (ဥပမာ margin မလောက်၊ ဈေးကွက် ပိတ်)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: symbol မပေး**
```python
# အမှား: default symbol မသတ်မှတ်ရသေး
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # ValueError တက်
```

**ဖြေရှင်းနည်း:** default ထားပါ၊ ဒါမှမဟုတ် symbol ကို တိုက်ရိုက် ပေးပါ
```python
# နည်းလမ်း 1: default သတ်မှတ်
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# နည်းလမ်း 2: တိုက်ရိုက် ပေး
ticket = await sugar.buy_market(symbol="EURUSD")
```

**အမှား 2: margin မလုံလောက်**
```python
# အမှား: account margin ခံနိုင်တာထက် position ကြီးအောင် ဖွင့်မိ
try:
    ticket = await sugar.buy_market(volume=10.0)  # ကြီးလွန်း
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: code=10019, comment=Insufficient margin"
```

**ဖြေရှင်းနည်း:** အရောင်းအဝယ် မလုပ်ခင် လွတ်နေတဲ့ margin ကို စစ်ပါ
```python
free_margin = await sugar.get_free_margin()
# လွတ်နေတဲ့ margin အလိုက် လုံခြုံတဲ့ volume တွက်
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**အမှား 3: ဈေးကွက် ပိတ်**
```python
# အမှား: စနေ တနင်္ဂနွေ ဒါမှမဟုတ် ပိတ်ရက် မှာ အရောင်းအဝယ် လုပ်မိ
try:
    ticket = await sugar.buy_market()  # ဈေးကွက် ပိတ်
except RuntimeError as e:
    print(e)  # "order မအောင်မြင်နိုင်: code=10018, comment=Market is closed"
```

**ဖြေရှင်းနည်း:** ဈေးကွက် ဖွင့်ချိန် စစ်ပါ၊ ဒါမှမဟုတ် သေသပ်စွာ ကိုင်ပါ
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("ဈေးကွက် ပိတ်နေတယ်၊ နောက်မှ ပြန်ကြိုးစားမယ်")
    else:
        raise
```

---

## အကြံပြုချက်

**အကြံ 1: နောက်မှ သုံးဖို့ ticket သိမ်း**
```python
# position ဖွင့်ပြီး ticket သိမ်း
ticket = await sugar.buy_market(volume=0.1)

# နောက်မှ: ဒီ position ပဲ ပိတ်
await sugar.close_position(ticket)
```

**အကြံ 2: အရောင်းအဝယ် အုပ်စု ခွဲဖို့ magic နံပါတ် သုံး**
```python
# နည်းဗျူဟာ 1 အရောင်းအဝယ် က magic 1000 သုံး
ticket1 = await sugar.buy_market(magic=1000)

# နည်းဗျူဟာ 2 အရောင်းအဝယ် က magic 2000 သုံး
ticket2 = await sugar.buy_market(magic=2000)

# magic နံပါတ် စစ်ပြီး နည်းဗျူဟာ 1 အရောင်းအဝယ် ပဲ ပိတ်
```

**အကြံ 3: မဖွင့်ခင် ဈေး စစ်**
```python
# ဝင်ဈေး သင့်တော်မှ ဖြစ်မဖြစ် စစ်
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# spread သင့်တော်မှ အရောင်းအဝယ် လုပ်
if spread < 0.0005:  # EURUSD အတွက် pip 5
    ticket = await sugar.buy_market()
else:
    print(f"spread ကျယ်လွန်းတယ်: {spread}")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [sell_market](sell_market.md) - market မှာ SELL position ဖွင့်
- [buy_limit](buy_limit.md) - စောင့်နေတဲ့ BUY LIMIT order တင်
- [buy_stop](buy_stop.md) - စောင့်နေတဲ့ BUY STOP order တင်
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - SL/TP နဲ့ BUY ဖွင့်
- [close_position](../6.%20Position_Management/close_position.md) - ticket နဲ့ position ပိတ်
