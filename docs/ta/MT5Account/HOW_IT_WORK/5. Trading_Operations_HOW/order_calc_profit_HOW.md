## order_calc_profit — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

Trade-ஐச் செயல்படுத்துவதற்கு முன் **சாத்தியமான லாபம் அல்லது இழப்பைக் கணக்கிட**, கீழ்நிலைச் செயல்முறையான `order_calc_profit()`-ஐ எப்படிப் பயன்படுத்துவது என்பதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

கவனிக்க: இந்த எடுத்துக்காட்டில் **எந்த trading செயல்பாடும் செய்யப்படுவதில்லை**. இந்த method கணக்கீட்டிற்காக மட்டுமே — ஒரு calculator போல; செயல்பாட்டை மேற்கொள்ள அல்ல.

எடுத்துக்காட்டின் முக்கிய நோக்கம்:

> Position திறப்பதற்கு முன் trade சாத்தியமா என்பதை மதிப்பிட risk/reward விகிதத்தைக் கணக்கிடுதல்.

---

## செயல்முறையின் கையொப்பம்

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

முக்கிய அம்சங்கள்:

* இது asynchronous method
* trades-ஐத் திறப்பதில்லை
* funds-ஐ reserve செய்வதில்லை
* account நிலையை மாற்றுவதில்லை
* கணக்கிடப்பட்ட profit/loss மதிப்பை மட்டும் திருப்பித் தருகிறது

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Risk/Reward கணக்கீடு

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

        # சாத்தியமான இழப்பைக் கணக்கிடுதல் (SL எட்டப்பட்டால்)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # சாத்தியமான லாபத்தைக் கணக்கிடுதல் (TP எட்டப்பட்டால்)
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
        print(f"  Entry: {entry}")
        print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
        print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
        print(f"  R:R Ratio: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 விரிவான விளக்கம்

---

### 1️⃣ Connection மற்றும் அமைப்பு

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

இந்த நிலையில்:

* connection விவரங்களுடன் `MT5Account` instance உருவாக்கப்படுகிறது
* gRPC வழியாக MetaTrader 5 terminal-உடனான connection நிறுவப்படுகிறது
* initialization-க்கான base chart symbol குறிப்பிடப்படுகிறது

எந்தச் செயல்பாட்டுக்கும் முன் தேவைப்படும் வழக்கமான connection நடைமுறை இது.

---

### 2️⃣ Trade Parameters-ஐ வரையறுத்தல்

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

இங்கு:

* திட்டமிட்ட opening price குறிப்பிடப்படுகிறது
* entry-க்குக் கீழே 50 pips-இல் Stop Loss அமைக்கப்படுகிறது
* entry-க்கு மேலே 100 pips-இல் Take Profit அமைக்கப்படுகிறது

இவை திட்டமிடுவதற்கான **கற்பனையான மதிப்புகள்**. இன்னும் trade திறக்கப்படவில்லை.

---

### 3️⃣ சாத்தியமான இழப்பைக் கணக்கிடுதல் (Risk)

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

புரிந்துகொள்ள வேண்டியவை:

* trade **திறக்கப்படுவதில்லை**
* Stop Loss எட்டப்பட்டால் என்ன ஆகும் எனக் கணக்கிடுகிறோம்
* `open_price=entry` மற்றும் `close_price=stop_loss` மோசமான நிலையை உருவகப்படுத்துகின்றன
* இழப்பு எதிர்மறை மதிப்பாக வரும் என்பதால் `abs()` பயன்படுத்தப்படுகிறது

இந்த request உண்மையான செயல்பாட்டை அல்ல, திட்டமிட்ட trade-ஐ விவரிக்கிறது.

---

### 4️⃣ சாத்தியமான லாபத்தைக் கணக்கிடுதல் (Reward)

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

இந்த நிலையில்:

* Take Profit எட்டப்பட்டால் கிடைக்கும் profit-ஐ server கணக்கிடுகிறது
* வர்த்தகக் குறியீடு, அளவு, ஆர்டர் வகை ஆகியவை அதேபடி இருக்கும்
* `close_price` மட்டும் மாறுகிறது — இப்போது அது Take Profit நிலை
* சாத்தியமான ஆதாயத்தைக் குறிக்கும் நேர்மறை மதிப்பு கிடைக்கிறது

இந்தச் செயல்முறையில் account நிலை மாறாது.

---

### 5️⃣ Risk/Reward விகிதத்தைக் கணக்கிடுதல்

```python
rr_ratio = reward / risk
```

இங்கு user code:

* சாத்தியமான reward-ஐ risk-ஆல் வகுக்கிறது
* Risk/Reward விகிதத்தைப் பெறுகிறது
* எடுத்துக்காட்டு: reward=$100, risk=$50 என்றால் R:R = 2.0 (அல்லது 1:2)

இந்தப் படியில் API பங்கேற்காது — இது முழுக்க business logic.

---

### 6️⃣ முடிவுகளைக் காட்டுதல்

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Entry: {entry}")
print(f"  SL: {stop_loss} (Risk: ${risk:.2f})")
print(f"  TP: {take_profit} (Reward: ${reward:.2f})")
print(f"  R:R Ratio: 1:{rr_ratio:.2f}")
```

வெளியீட்டு எடுத்துக்காட்டு:

```
[RISK/REWARD ANALYSIS]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

ஒவ்வொரு $1 risk-க்கும் $2 கிடைக்கலாம் என்பதையும், 1:2 risk/reward விகிதம் சாதகமானது என்பதையும் இது trader-க்குக் காட்டுகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

ஒவ்வொரு பகுதியின் பொறுப்பும் தெளிவாக உள்ளது:

**`order_calc_profit()`**:

* server பக்கத்தில் profit-ஐக் கணக்கிடுகிறது
* symbol பண்புகள், lot அளவு மற்றும் விலை நகர்வைக் கணக்கில் எடுத்துக்கொள்கிறது
* எதையும் திறப்பதில்லை
* account-ஐப் பாதிப்பதில்லை

**பயனர் code**:

* entry, Stop Loss மற்றும் Take Profit நிலைகளை வரையறுக்கிறது
* risk மற்றும் reward-ஐக் கணக்கிடுகிறது
* முடிவை விளக்குகிறது
* R:R விகிதத்தின் அடிப்படையில் trading முடிவுகளை எடுக்கிறது

---

## சுருக்கம்

இந்த எடுத்துக்காட்டு, professional trading-இல் பயன்படும் முறையைக் காட்டுகிறது:

> **trade-ஐத் திட்டமிடுதல் → risk-ஐக் கணக்கிடுதல் → reward-ஐக் கணக்கிடுதல் → விகிதத்தை மதிப்பிடுதல் → முடிவெடுத்தல்**

`order_calc_profit()` திட்டமிடும் கட்டத்திற்காகவே உருவாக்கப்பட்டது; trade-ஐத் திறப்பதற்கு **முன்** பயன்படுத்த வேண்டும், பிறகு அல்ல.

Account நிலையை ஆபத்துக்குள்ளாக்காமல் தகவலறிந்த முடிவுகளை எடுக்க இது உதவுகிறது.

**வழக்கமான பயன்பாடுகள்:**

* Trade-இல் நுழைவதற்கு முன் risk/reward விகிதத்தைக் கணக்கிடுதல்
* Trade அமைப்பு உங்கள் trading விதிகளைப் பூர்த்தி செய்கிறதா எனத் தீர்மானித்தல் (எ.கா., குறைந்தபட்சம் 1:2 R:R)
* வெவ்வேறு lot அளவுகளுக்கான pip மதிப்பைக் கணக்கிடுதல்
* வெவ்வேறு symbols-இன் profitability-ஐ ஒப்பிடுதல்
* எதிர்பார்க்கப்படும் profit/loss அடிப்படையில் exit உத்திகளைத் திட்டமிடுதல்
