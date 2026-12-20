## order_check — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि server को भेजने से पहले low-level method `order_check()` से **trade request execute हो सकती है या नहीं** कैसे जाँचें।

यह method *trade से पहले validation* के चरण में इस्तेमाल होता है और एक अहम सवाल का जवाब देता है:

> "क्या मौजूदा स्थितियों में server इस trade को अभी स्वीकार करेगा?"

ध्यान दें: `order_check()` **trade नहीं खोलता** और **account state नहीं बदलता**। इसका उपयोग केवल जाँच के लिए होता है।

---

## Method का signature

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

मुख्य बातें:

* Method asynchronous है
* लगभग पूरा trade request लेता है
* Server side पर validation करता है
* Order नहीं बनाता और funds reserve नहीं करता

---

## 🧩 Code Example — कई volumes की जाँच

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD के BUY volumes जाँचे जा रहे हैं:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ संभावित volumes पर क्रम से जाना

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

यहाँ आपका code:

* संभावित position sizes तय करता है
* पहले से नहीं जानता कि कौन-से स्वीकार्य होंगे
* जाँच के लिए `order_check()` का उपयोग करता है

---

### 2️⃣ Trade request तैयार करना

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

ध्यान दें:

* Request की structure वास्तविक order जैसी होती है
* सभी अहम parameters दिए जाते हैं
* यह *नियोजित* है, वास्तविक trade नहीं

---

### 3️⃣ Server side पर order की जाँच

```python
result = await account.order_check(request)
```

इस चरण में server जाँचता है:

* Parameters सही हैं या नहीं
* पर्याप्त funds हैं या नहीं
* Broker की trading restrictions
* मौजूदा market conditions
* Execution संभव है या नहीं (filling, deviation)

Account state में कोई बदलाव नहीं होता।

---

### 4️⃣ Validation result का विश्लेषण

```python
result.mql_trade_check_result.returned_code
```

अर्थ:

* `0` — order execute किया जा सकता है
* non-zero value — order reject होगा

इसके अलावा ये भी लौटते हैं:

* Calculated margin
* Trade के बाद free margin
* Rejection का कारण बताने वाला text comment

---

### 5️⃣ स्वीकार्य volume range पहचानना

Volumes पर क्रम से जाँच करके आपका code:

* अधिकतम स्वीकार्य volume ढूँढ़ता है
* पता लगाता है कि किस volume से rejection शुरू होता है
* Limit का सही कारण पता करता है

वास्तविक trading से पहले यह आखिरी चरण है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_check()`**:

* Server पर trade request validate करता है
* Technical validation result लौटाता है
* Trading के फैसले नहीं लेता

**आपका code**:

* Trade parameters तैयार करता है
* अलग-अलग volumes जाँचता है
* Result का अर्थ निकालता है
* तय करता है कि order भेजना है या नहीं

---

## Summary

यह उदाहरण trading से पहले के आखिरी सुरक्षित चरण को दिखाता है:

> **जाँचें कि execute हो सकता है या नहीं → result analyze करें → फैसला लें**

`order_check()` method trade से पहले पूरी जाँच के लिए है। इसे **`order_send()` से पहले** इस्तेमाल करें, खासकर volume अपने-आप चुनते समय और automated trading में।
