## order_calc_profit — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level method `order_calc_profit()` से trade execute करने से पहले **संभावित profit या loss की गणना** कैसे करें।

ध्यान दें: इस उदाहरण में **कोई trading operation नहीं किया जाता**। Method केवल calculation के लिए है — calculator की तरह, कोई कार्रवाई करने के लिए नहीं।

इस उदाहरण का मुख्य उद्देश्य:

> Position खोलने से पहले trade की उपयुक्तता जाँचने के लिए risk/reward ratio निकालें।

---

## Method का signature

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

मुख्य बातें:

* Method asynchronous है
* Trades नहीं खोलता
* Funds reserve नहीं करता
* Account state नहीं बदलता
* केवल calculated profit/loss value लौटाता है

---

## 🧩 Code Example — Risk/Reward की गणना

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

        # संभावित loss निकालें (SL hit होने पर)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # संभावित profit निकालें (TP hit होने पर)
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

        print(f"[जोखिम/लाभ विश्लेषण]")
        print(f"  एंट्री प्राइस: {entry}")
        print(f"  SL: {stop_loss} (जोखिम: ${risk:.2f})")
        print(f"  TP: {take_profit} (लाभ: ${reward:.2f})")
        print(f"  जोखिम/लाभ अनुपात: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Connection और setup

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

इस चरण में:

* Connection credentials के साथ MT5Account instance बनाया जाता है
* gRPC के ज़रिए MetaTrader 5 terminal से connection स्थापित होता है
* Initialization के लिए base chart symbol दिया जाता है

किसी भी operation से पहले यह सामान्य connection प्रक्रिया है।

---

### 2️⃣ Trade parameters तय करना

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

यहाँ:

* Entry price (योजनाबद्ध opening price) तय की जाती है
* Stop Loss को entry से 50 pips नीचे रखा जाता है
* Take Profit को entry से 100 pips ऊपर रखा जाता है

ये योजना बनाने के लिए **काल्पनिक values** हैं। अभी कोई trade नहीं खोला जाता।

---

### 3️⃣ संभावित loss (risk) की गणना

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

ध्यान दें:

* Trade **खोला नहीं जाता**
* यह calculate किया जाता है कि Stop Loss hit होने पर क्या होगा
* `open_price=entry` और `close_price=stop_loss` सबसे खराब स्थिति का simulation करते हैं
* `abs()` इस्तेमाल होता है क्योंकि loss negative value होता है

यह request *नियोजित* operation का विवरण है, वास्तविक operation का नहीं।

---

### 4️⃣ संभावित profit (reward) की गणना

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

इस चरण में:

* Take Profit hit होने पर server profit calculate करता है
* Trade के वही parameters (symbol, volume, order type)
* केवल `close_price` अलग है — अब यह Take Profit level है
* Result positive value है, जो संभावित gain दर्शाता है

इस दौरान account state नहीं बदलती।

---

### 5️⃣ Risk/Reward ratio निकालना

```python
rr_ratio = reward / risk
```

यहाँ आपका code:

* संभावित reward को संभावित risk से divide करता है
* Risk/Reward ratio निकालता है
* उदाहरण: reward=$100 और risk=$50 हो तो R:R = 2.0 (या 1:2)

API इस चरण में शामिल नहीं होती — यह पूरी तरह business logic है।

---

### 6️⃣ Results दिखाना

```python
print(f"[जोखिम/लाभ विश्लेषण]")
print(f"  एंट्री प्राइस: {entry}")
print(f"  SL: {stop_loss} (जोखिम: ${risk:.2f})")
print(f"  TP: {take_profit} (लाभ: ${reward:.2f})")
print(f"  जोखिम/लाभ अनुपात: 1:{rr_ratio:.2f}")
```

Output का उदाहरण:

```
[जोखिम/लाभ विश्लेषण]
  Entry: 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  जोखिम/लाभ अनुपात: 1:2.00
```

इससे trader देख सकता है कि हर $1 risk पर $2 का gain हो सकता है — यानी अनुकूल 1:2 risk/reward ratio।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_calc_profit()`**:

* Server side पर profit calculate करता है
* Symbol properties, lot size और price movement को ध्यान में रखता है
* कुछ भी नहीं खोलता
* Account पर असर नहीं डालता

**आपका code**:

* Entry, Stop Loss और Take Profit levels तय करता है
* दो calculations करता है (risk और reward)
* Result का अर्थ निकालता है
* Trading के फैसले लेता है based on R:R ratio

---

## Summary

यह उदाहरण professional trading का तरीका दिखाता है:

> **trade की योजना बनाएँ → risk निकालें → reward निकालें → ratio का आकलन करें → फैसला लें**

`order_calc_profit()` method योजना बनाने के चरण के लिए है; इसे trade खोलने **से पहले** इस्तेमाल करें, बाद में नहीं।

इससे account state को जोखिम में डाले बिना सोच-समझकर फैसले लिए जा सकते हैं।

**आम उपयोग:**

* Trade में जाने से पहले risk/reward ratio निकालना
* जाँचना कि trade setup आपके trading rules (जैसे कम से कम 1:2 R:R) पर खरा उतरता है या नहीं
* अलग-अलग lot sizes के लिए pip value निकालना
* अलग-अलग symbols की profitability की तुलना करना
* संभावित profit/loss के आधार पर exit strategy बनाना
