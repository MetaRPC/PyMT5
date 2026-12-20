## order_close — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level method `order_close()` से **पहले से खुली trading position को वास्तव में कैसे बंद करें**।

Calculation और validation methods से अलग, `order_close()` एक **वास्तविक trading operation** शुरू करता है, जो:

* Account state बदलता है
* Position बंद करता है
* Financial result को तय कर देता है

इस method का उपयोग तब होता है जब position पहले से खुली हो और उसका `ticket` पता हो।

---

## Method का signature

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

मुख्य बातें:

* Method asynchronous है
* Trading operation execute करता है
* दिए गए ticket पर काम करता है
* Execution का result लौटाता है

---

## 🧩 Code Example — पूरी position बंद करना

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = close position completely
    slippage=20      # maximum acceptable slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position बंद कर दी गई")
else:
    print(f"[FAILED] कोड: {result.returned_code}")
    print(f"विवरण: {result.returned_code_description}")
```

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Position ticket बताना

```python
ticket=123456
```

Ticket से position की विशिष्ट पहचान होती है:

* Method अपने-आप position नहीं ढूँढ़ता
* पहले से यह नहीं जाँचता कि position मौजूद है या नहीं
* सही ticket देने की ज़िम्मेदारी user की है

Ticket गलत हो तो server error लौटाता है।

---

### 2️⃣ `volume = 0` से पूरी position बंद करना

```python
volume=0
```

इस parameter का व्यवहार:

* `0` का मतलब है **पूरी position बंद करना**
* Server मौजूदा position volume खुद पता करता है
* वास्तविक size जानना ज़रूरी नहीं

`volume > 0` देने पर position **आंशिक रूप से बंद** होगी।

---

### 3️⃣ Slippage control

```python
slippage=20
```

यह parameter तय करता है:

* अधिकतम स्वीकार्य price deviation
* खराब execution से सुरक्षा
* Trading की सीमा, API logic नहीं

Price स्वीकार्य सीमा से बाहर चली जाए तो close request reject हो सकती है।

---

### 4️⃣ Trading operation execute करना

```python
result = await account.order_close(request)
```

इस चरण में:

* Server को trading command भेजा जाता है
* Position को market price पर बंद करने की कोशिश होती है
* Account state बदल सकती है

यह **वास्तविक जोखिम वाली कार्रवाई** है, क्योंकि इससे trading result पर असर पड़ता है।

---

### 5️⃣ Execution result जाँचना

```python
result.returned_code
```

Return code operation का नतीजा बताता है:

* `10009` — सफलतापूर्वक execute हुआ
* कोई दूसरी value — request reject हुई

इसके साथ rejection के कारण का text description भी लौटता है।

Method का सही उपयोग करने के लिए result जाँचना ज़रूरी है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`order_close()`**:

* Position बंद करने का command भेजता है
* Server पर उसे execute करने की कोशिश करता है
* Technical result लौटाता है

**आपका code**:

* बंद करने के लिए position चुनता है
* बंद करने का volume तय करता है
* स्वीकार्य slippage सेट करता है
* Result analyze करता है
* आगे के फैसले लेता है

---

## Summary

`order_close()` method का उपयोग position को **स्पष्ट और नियंत्रित तरीके से बंद करने** के लिए होता है।

सही उपयोग का तरीका:

> **request तैयार करें → भेजें → result जाँचें → आगे कार्रवाई करें**

यह automated trading systems, risk management और market से बाहर निकलने की strategies का बुनियादी हिस्सा है।
