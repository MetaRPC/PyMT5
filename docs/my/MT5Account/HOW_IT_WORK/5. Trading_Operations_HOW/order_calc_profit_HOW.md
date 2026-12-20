## order_calc_profit — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `order_calc_profit()` နဲ့ **အရောင်းအဝယ် မလုပ်ခင် ဖြစ်နိုင်တဲ့ အမြတ် သို့မဟုတ် အရှုံး တွက်ပုံ** ကို ပြတယ်။

အရေးကြီးတယ်။ ဒီ ဥပမာ မှာ **အရောင်းအဝယ် လုပ်ဆောင်ချက် မလုပ်ဘူး**။ မက်သဒ် ကို တွက်ချက်မှု အတွက် ပဲ သုံးတယ် — လုပ်ဆောင်ချက် အဖြစ် မဟုတ်၊ တွက်ချက် ကိရိယာ အဖြစ်။

ဥပမာ ရဲ့ အဓိက အလုပ်:

> position မဖွင့်ခင် အရောင်းအဝယ် တန်ဖိုး ရှိမရှိ သုံးသပ်ဖို့ အန္တရာယ်/အကျိုး အချိုး တွက်။

---

## မက်သဒ် လက်မှတ်

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်တယ်
* အရောင်းအဝယ် မဖွင့်ဘူး
* ငွေ မချန်ထားဘူး
* အကောင့် အခြေအနေ မပြောင်းဘူး
* တွက်ထားတဲ့ အမြတ်/အရှုံး တန်ဖိုး ပဲ ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — အန္တရာယ်/အကျိုး တွက်ချက်

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL pip 50
        take_profit = 1.10100  # TP pip 100

        # ဖြစ်နိုင်တဲ့ အရှုံး တွက် (SL ထိရင်)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # ဖြစ်နိုင်တဲ့ အမြတ် တွက် (TP ထိရင်)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  ဝင်ဈေး: {entry}")
        print(f"  SL: {stop_loss} (risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (အမြတ်: ${reward:.2f})")
        print(f"  R:R အချိုး: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ချိတ်ဆက်မှု နဲ့ အစပျိုး

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

ဒီ အဆင့် မှာ:

* ချိတ်ဆက် အချက်အလက် နဲ့ MT5Account ဖန်တီးတယ်
* gRPC နဲ့ MetaTrader 5 terminal ဆီ ချိတ်ဆက်တယ်
* အစပျိုးဖို့ အခြေခံ ဇယား symbol သတ်မှတ်တယ်

ဒါ က လုပ်ဆောင်ချက် မလုပ်ခင် လိုတဲ့ ပုံမှန် ချိတ်ဆက် လုပ်ငန်းစဉ်။

---

### 2️⃣ အရောင်းအဝယ် ပါရာမီတာ သတ်မှတ်ခြင်း

```python
entry = 1.10000
stop_loss = 1.09950  # SL pip 50
take_profit = 1.10100  # TP pip 100
```

ဒီမှာ:

* ဝင်ဈေး သတ်မှတ်တယ် (စီစဉ်ထားတဲ့ ဖွင့်ဈေး)
* stop loss အဆင့် ကို ဝင်ဈေး အောက် pip 50 မှာ ထားတယ်
* take profit အဆင့် ကို ဝင်ဈေး အပေါ် pip 100 မှာ ထားတယ်

ဒါ တွေ က စီစဉ်ဖို့ **ယူဆ တန်ဖိုး**။ အရောင်းအဝယ် မဖွင့်ရသေး။

---

### 3️⃣ ဖြစ်နိုင်တဲ့ အရှုံး (အန္တရာယ်) တွက်ခြင်း

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

နားလည်ထားရမယ်:

* အရောင်းအဝယ် **မဖွင့်ဘူး**
* stop loss ထိရင် ဘာဖြစ်မလဲ တွက်တယ်
* `open_price=entry` နဲ့ `close_price=stop_loss` က အဆိုးဆုံး အခြေအနေ ကို တုပတယ်
* အရှုံး က အနုတ် တန်ဖိုး ပြန်လို့ `abs()` သုံးတယ်

တောင်းဆိုမှု က *စီစဉ်ထားတဲ့* လုပ်ဆောင်ချက် ကို ဖော်ပြတယ်။ တကယ် လုပ်တဲ့ လုပ်ဆောင်ချက် မဟုတ်။

---

### 4️⃣ ဖြစ်နိုင်တဲ့ အမြတ် (အကျိုး) တွက်ခြင်း

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

ဒီ အဆင့် မှာ:

* take profit ထိရင် server က အမြတ် တွက်တယ်
* အရောင်းအဝယ် ပါရာမီတာ အတူတူ (symbol, volume, order အမျိုးအစား)
* `close_price` ပဲ မတူ — အခု take profit အဆင့်
* ရလဒ် က ဖြစ်နိုင်တဲ့ အမြတ် ကို ပြတဲ့ အပေါင်း တန်ဖိုး

လုပ်ငန်းစဉ် ထဲ အကောင့် အခြေအနေ မပြောင်းဘူး။

---

### 5️⃣ အန္တရာယ်/အကျိုး အချိုး တွက်ခြင်း

```python
rr_ratio = reward / risk
```

ဒီမှာ အသုံးပြုသူ ကုဒ်:

* ဖြစ်နိုင်တဲ့ အကျိုး ကို ဖြစ်နိုင်တဲ့ အန္တရာယ် နဲ့ စားတယ်
* အန္တရာယ်/အကျိုး အချိုး ထွက်တယ်
* ဥပမာ: အကျိုး = $100၊ အန္တရာယ် = $50 ဆိုရင် R:R = 2.0 (သို့မဟုတ် 1:2)

ဒီ အဆင့် မှာ API မပါဝင်ဘူး — အသုံးပြုသူ ရဲ့ လုပ်ငန်း ဆုံးဖြတ်ချက် သက်သက်။

---

### 6️⃣ ရလဒ် ပြခြင်း

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  ဝင်ဈေး: {entry}")
print(f"  SL: {stop_loss} (risk: ${risk:.2f})")
print(f"  TP: {take_profit} (အမြတ်: ${reward:.2f})")
print(f"  R:R အချိုး: 1:{rr_ratio:.2f}")
```

ထုတ်ပြ ဥပမာ:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

ဒါ က အရောင်းအဝယ်သမား ကို ပြတယ်။ အန္တရာယ် ထားတဲ့ $1 တိုင်း အတွက် $2 ရနိုင်တယ် — အဆင်ပြေတဲ့ 1:2 အန္တရာယ်/အကျိုး အချိုး။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`order_calc_profit()`**:

* server ဘက် အမြတ် တွက်ချက်မှု လုပ်တယ်
* symbol ဂုဏ်သတ္တိ၊ lot အရွယ်၊ ဈေး ရွေ့လျားမှု ကို ထည့်တွက်တယ်
* ဘာမှ မဖွင့်ဘူး
* အကောင့် ကို မထိခိုက်ဘူး

**အသုံးပြုသူ ကုဒ်**:

* ဝင်ဈေး၊ stop loss၊ take profit အဆင့် သတ်မှတ်တယ်
* တွက်ချက်မှု နှစ်ခု လုပ်တယ် (အန္တရာယ် နဲ့ အကျိုး)
* ရလဒ် ကို အဓိပ္ပာယ် ဖော်တယ်
* R:R အချိုး အပေါ် မူတည်ပြီး အရောင်းအဝယ် ဆုံးဖြတ်ချက် ချတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က ပရော်ဖက်ရှင်နယ် အရောင်းအဝယ် ပုံစံ ကို ပြတယ်။

> **အရောင်းအဝယ် စီစဉ် → အန္တရာယ် တွက် → အကျိုး တွက် → အချိုး သုံးသပ် → ဆုံးဖြတ်ချက် ချ**

`order_calc_profit()` မက်သဒ် က စီစဉ် အဆင့် အတွက် အတိအကျ ရည်ရွယ်ထားတယ်။ **အရောင်းအဝယ် မဖွင့်ခင်** သုံးရမယ်။ ဖွင့်ပြီးမှ မဟုတ်။

အကောင့် အခြေအနေ ကို အန္တရာယ် မပေးဘဲ သိရှိ ဆုံးဖြတ်ချက် ချခွင့် ပေးတယ်။

**ပုံမှန် သုံးပုံ:**

* အရောင်းအဝယ် မဝင်ခင် အန္တရာယ်/အကျိုး အချိုး တွက်
* အရောင်းအဝယ် စီစဉ် က ကိုယ့် စည်းမျဉ်း နဲ့ ကိုက်မကိုက် ဆုံးဖြတ် (ဥပမာ အနည်းဆုံး 1:2 R:R)
* lot အရွယ် အမျိုးမျိုး အတွက် pip တန်ဖိုး တွက်
* symbol မတူတာ တွေ ရဲ့ အမြတ် နှိုင်း
* မျှော်မှန်း အမြတ်/အရှုံး အပေါ် မူတည်ပြီး ထွက် နည်း စီစဉ်
