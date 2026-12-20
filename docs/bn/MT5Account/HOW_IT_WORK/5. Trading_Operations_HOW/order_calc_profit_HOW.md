## order_calc_profit — এটি কীভাবে কাজ করে

---

## 📌 সংক্ষিপ্ত পরিচিতি

এই উদাহরণে low-level method `order_calc_profit()` দিয়ে **trade execute করার আগে সম্ভাব্য profit বা loss হিসাব** দেখানো হয়েছে।

মনে রাখুন: এই উদাহরণে **কোনো trading operation করা হয় না**। method-টি শুধু হিসাবের জন্য, action হিসেবে নয়।

উদাহরণটির মূল লক্ষ্য:

> position খোলার আগে trade গ্রহণযোগ্য কি না বুঝতে risk/reward ratio হিসাব করা।

---

## Method signature

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

মূল বিষয়গুলো:

* method-টি asynchronous;
* trade খোলে না;
* fund reserve করে না;
* account state বদলায় না;
* শুধু হিসাব করা profit/loss value ফেরত দেয়।

---

## 🧩 কোডের উদাহরণ — risk/reward হিসাব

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
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # SL hit হলে সম্ভাব্য loss হিসাব করুন
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # TP hit হলে সম্ভাব্য profit হিসাব করুন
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
        print(f"  entry: {entry}")
        print(f"  SL: {stop_loss} (risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (reward: ${reward:.2f})")
        print(f"  R:R ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 বিস্তারিত ব্যাখ্যা

---

### 1️⃣ Connection তৈরি ও setup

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

এই ধাপে:

* connection credential দিয়ে `MT5Account` instance তৈরি হয়;
* gRPC-এর মাধ্যমে MetaTrader 5 terminal-এর সঙ্গে connection স্থাপন হয়;
* initialization-এর জন্য base chart symbol নির্দিষ্ট করা হয়।

যেকোনো operation-এর আগে এই standard connection procedure দরকার।

---

### 2️⃣ Trade parameter নির্ধারণ

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

এখানে:

* entry price (পরিকল্পিত opening price) নির্ধারণ করা হয়;
* entry-র 50 pip নিচে Stop Loss level রাখা হয়;
* entry-র 100 pip ওপরে Take Profit level রাখা হয়।

এগুলো পরিকল্পনার জন্য **কাল্পনিক value**; এখনো কোনো trade খোলা হয়নি।

---

### 3️⃣ সম্ভাব্য loss (risk) হিসাব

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

মনে রাখুন:

* trade-টি **খোলা হয় না**;
* Stop Loss hit হলে কী হবে তা হিসাব করা হয়;
* `open_price=entry` ও `close_price=stop_loss` worst-case scenario অনুকরণ করে;
* loss negative value হওয়ায় `abs()` ব্যবহার করা হয়।

request-টি *পরিকল্পিত* operation বর্ণনা করে, বাস্তব নয়।

---

### 4️⃣ সম্ভাব্য profit (reward) হিসাব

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

এই ধাপে:

* Take Profit hit হলে server profit হিসাব করে;
* trade parameter একই থাকে (symbol, volume, order type);
* শুধু `close_price` আলাদা—এবার তা Take Profit level;
* সম্ভাব্য লাভ বোঝাতে result positive value হয়।

এই প্রক্রিয়ায় account state বদলায় না।

---

### 5️⃣ Risk/reward ratio হিসাব

```python
rr_ratio = reward / risk
```

এখানে user code:

* সম্ভাব্য reward-কে risk দিয়ে ভাগ করে;
* Risk/Reward ratio পাওয়া যায়;
* উদাহরণ: reward=$100 ও risk=$50 হলে R:R = 2.0 (অর্থাৎ 1:2)।

এই ধাপে API অংশ নেয় না—এটি সম্পূর্ণ business logic।

---

### 6️⃣ ফলাফল দেখানো

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  entry: {entry}")
print(f"  SL: {stop_loss} (risk: ${risk:.2f})")
print(f"  TP: {take_profit} (reward: ${reward:.2f})")
print(f"  R:R ratio: 1:{rr_ratio:.2f}")
```

output-এর উদাহরণ:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R ratio: 1:2.00
```

এতে trader বুঝতে পারেন, $1 risk নিলে $2 লাভ হতে পারে—অনুকূল 1:2 risk/reward ratio।

---

## Low-level method-এর ভূমিকা

কোনটির দায়িত্ব কোথায় শেষ, তা স্পষ্ট:

**`order_calc_profit()`-এর কাজ:**

* server side-এ profit হিসাব করা;
* symbol property, lot size ও price movement বিবেচনা করা;
* কোনো position না খোলা;
* account-এ প্রভাব না ফেলা।

**user code-এর কাজ:**

* entry, Stop Loss ও Take Profit level নির্ধারণ করা;
* risk ও reward-এর হিসাব করা;
* result-এর অর্থ বোঝা;
* R:R ratio অনুযায়ী trading-এর সিদ্ধান্ত নেওয়া।

---

## সারসংক্ষেপ

এই উদাহরণে পেশাদার trading-এর ধাপ দেখানো হয়েছে:

> **trade পরিকল্পনা → risk হিসাব → reward হিসাব → ratio মূল্যায়ন → সিদ্ধান্ত**

`order_calc_profit()` পরিকল্পনার ধাপের জন্য; trade খোলার **আগে** এটি ব্যবহার করুন।

এতে account state ঝুঁকিতে না ফেলেই তথ্যভিত্তিক সিদ্ধান্ত নেওয়া যায়।

**সাধারণ ব্যবহার:**

* trade নেওয়ার আগে risk/reward ratio হিসাব করা;
* trade setup আপনার trading rule মেনে চলে কি না দেখা (যেমন সর্বনিম্ন 1:2 R:R);
* বিভিন্ন lot size-এর pip value হিসাব করা;
* বিভিন্ন symbol-এর profitability তুলনা করা;
* প্রত্যাশিত profit/loss অনুযায়ী exit strategy পরিকল্পনা করা।
