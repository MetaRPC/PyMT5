## order_send — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level method `order_send()` से result संभालते हुए और retry logic के साथ server को **वास्तविक trading order कैसे भेजें**।

`order_send()` method पूरी trading chain का मुख्य चरण है:

* इससे पहले calculations और checks किए जाते हैं
* इसके बाद account state बदल सकती है

यहीं trading का फैसला कार्रवाई में बदलता है।

---

## Method का signature

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

मुख्य बातें:

* Method asynchronous है
* वास्तविक trading operation execute करता है
* Server को order भेजता है
* Execution का result लौटाता है

---

## 🧩 Code Example — Retry logic के साथ order भेजना

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] कोशिश {attempt} में order execute हुआ")
        print(f"Deal ID: #{result.deal}, कीमत: {result.price}")
        break
    else:
        print(f"[FAILED] कोड: {result.returned_code}")
        print(f"कारण: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Trading request तैयार करना

```python
request = OrderSendRequest(...)
```

इस चरण में:

* पूरा trading order तैयार किया जाता है
* सभी ज़रूरी parameters दिए जाते हैं
* Request में होने वाली trade का पूरा विवरण होता है

वास्तविक trading में भी यही object इस्तेमाल होता है।

---

### 2️⃣ Server को order भेजना

```python
result = await account.order_send(request)
```

हर call में:

* Trading server को request भेजी जाती है
* Server order execute करने की कोशिश करता है
* Execution का result लौटता है

ध्यान दें: Exception न आना **सफलता की गारंटी नहीं है**।

---

### 3️⃣ Execution result जाँचना

```python
result.returned_code
```

Return code operation का नतीजा बताता है:

* `10009` — Order सफलतापूर्वक execute हुआ
* कोई दूसरी value — request reject हुई

इसके अलावा server लौटाता है:

* Deal number (`deal`)
* Execution price (`price`)
* Rejection के कारण का text description

---

### 4️⃣ Retry logic

```python
for attempt in range(...)
```

Retry logic **पूरी तरह आपके code** में लागू होता है:

* API अपने-आप दोबारा कोशिश नहीं करती
* कितनी बार कोशिश करनी है, यह user तय करता है
* हर कोशिश के बीच pause रखा जाता है

इससे बदलती market conditions के अनुसार ढलना संभव होता है।

---

### 5️⃣ Loop पूरा होना

Loop इन स्थितियों में रुकता है:

* Order सफलतापूर्वक execute होने पर
* या सभी कोशिशें पूरी होने पर

दोनों स्थितियों में आपको operation का नतीजा पता होता है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_send()`**:

* Trading order भेजता है
* Server पर उसे execute करने की कोशिश करता है
* Technical result लौटाता है
* सफलता की guarantee नहीं देता
* दोबारा कोशिश नहीं करता

**आपका code**:

* Trading का फैसला तैयार करता है
* Retry strategy तय करता है
* Result analyze करता है
* बार-बार order भेजने के risk को manage करता है

---

## Summary

`order_send()` method trading chain का आखिरी चरण है:

> **calculation → validation → भेजना → result**

सही उपयोग में हमेशा शामिल है:

* `returned_code` जाँचना
* Rejections को संभालना
* Retry attempts को सोच-समझकर manage करना

इस तरीके से वास्तविक market conditions में trading systems अधिक मज़बूत और अनुमानित रहते हैं।
