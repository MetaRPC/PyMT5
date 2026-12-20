## on_position_profit — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level streaming method `on_position_profit()` से **खुली positions के profit में बदलाव पर real time में प्रतिक्रिया** देने और शर्त पूरी होने पर अपने-आप trading action करने का तरीका दिखाता है।

यहाँ take-profit का logic लागू किया गया है:

> अगर position का profit तय value तक पहुँच जाए, तो position अपने-आप बंद हो जाती है।

ध्यान दें: यह **server-side TP नहीं** है, बल्कि updates के stream पर बनाया गया user logic है।

---

## Method का signature

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

मुख्य बातें:

* यह method asynchronous streaming करता है (`async for`)
* यह एक बार की call नहीं, लगातार चलने वाला stream है
* पूरी state snapshot के बजाय **updates** लौटाता है
* Trading के फैसले नहीं लेता

---

## 🧩 Code Example — Profit target पर automatic take-profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} बंद कर दी गई")
            else:
                print(f"[FAILED] कोड: {result.returned_code}")
                print(f"विवरण: {result.returned_code_description}")
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Profit updates के stream के लिए subscribe करना

```python
async for update in account.on_position_profit(...):
```

इस चरण में:

* Profit updates के लिए subscription शुरू होता है
* Server नियमित रूप से data भेजता है
* Loop को स्पष्ट रूप से रोकने तक चलता रहता है

यह **stream** है, सामान्य request नहीं।

---

### 2️⃣ Update interval

```python
interval_ms=500
```

यह parameter तय करता है:

* Server कितनी बार data जाँचेगा
* Data की ताज़गी और system load के बीच संतुलन

Method हर market event पर काम नहीं करता; यह तय interval पर update देता है।

---

### 3️⃣ खाली updates को filter करना

```python
ignore_empty=True
```

इसे चालू करने पर:

* बिना बदलाव वाले frames छोड़ दिए जाते हैं
* User code को केवल काम के updates मिलते हैं

इससे processing आसान होती है और अनावश्यक updates कम मिलते हैं।

---

### 4️⃣ केवल बदली हुई positions के साथ काम करना

```python
for pos in update.updated_positions:
```

ध्यान दें:

* हर update में सभी positions नहीं आतीं
* केवल वे positions आती हैं जिनका profit बदला है
* यह event-driven तरीका है

---

### 5️⃣ User की condition जाँचना

```python
if pos.profit >= target_profit:
```

यहाँ **user business logic** चलता है:

* API को target profit की जानकारी नहीं होती
* API values की तुलना नहीं करती
* API केवल जानकारी देती है

---

### 6️⃣ Trading action शुरू करना

```python
result = await account.order_close(close_req)
```

Condition पूरी होने पर:

* Position बंद करने का command भेजा जाता है
* Account state बदल सकती है
* वास्तविक trading operation execute होता है

---

### 7️⃣ Close result जाँचना

```python
if result.returned_code == 10009:
```

Automatic close होने पर भी:

* इसे अपने-आप सफल नहीं मानना चाहिए
* Result जाँचना ज़रूरी है (code 10009 = सफल execution)
* Server इसे reject कर सकता है

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`on_position_profit()`**:

* Profit updates का stream देता है
* फैसले नहीं लेता
* Positions बंद नहीं करता

**`order_close()`**:

* Trading action execute करता है
* Position बंद करने की कोशिश करता है
* Result लौटाता है

**आपका code**:

* Target profit तय करता है
* तय करता है कि position बंद करनी है या नहीं
* Event को action से जोड़ता है

---

## Architecture का pattern

यह उदाहरण एक बुनियादी pattern दिखाता है:

> **stream → condition → action**

Trading strategy की भाषा में:

> **निगरानी → trigger → execution**

---

## सारांश

`on_position_profit()` method **position state में बदलाव के अनुसार कार्रवाई** करने के लिए है।

इससे अपनी management strategies बनाई जा सकती हैं:

* Take-profit
* Trailing logic
* Risk के आधार पर exit

फिर भी यह केवल low-level data source है, फैसले लेने का mechanism नहीं।
