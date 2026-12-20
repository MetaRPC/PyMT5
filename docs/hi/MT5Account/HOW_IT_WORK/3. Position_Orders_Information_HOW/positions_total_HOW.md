## positions_total — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `positions_total()` से account की **खुली positions की मौजूदा संख्या** लेकर तय target value से तुलना कैसे करें।

Risk management और trading state control में ऐसा करना आम है:

* Positions की अधिकतम संख्या सीमित करना
* Trades की तय संख्या बनाए रखना
* Account पर ज़रूरत से ज़्यादा बोझ न पड़ने देना

इस method का उपयोग केवल मौजूदा स्थिति का data पाने के लिए होता है।

---

## Method का signature

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* Filters या parameters नहीं लेता
* **सिर्फ खुली positions की संख्या** लौटाता है
* कोई जाँच या तुलना नहीं करता

---

## 🧩 Code Example — Positions की संख्या को target value से मिलाना

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Target के बराबर: {current} positions")
    elif difference > 0:
        print(f"[INFO] Target से {abs(difference)} अधिक ({current}/{target_positions})")
    else:
        print(f"[INFO] Target से {abs(difference)} कम ({current}/{target_positions})")

    return result
```

यह उदाहरण trading state को तय limit से मिलाकर जाँचने का व्यावहारिक तरीका दिखाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Positions की मौजूदा संख्या लेना

```python
data = await account.positions_total()
current = data.total_positions
```

इस चरण में:

* एक asynchronous request किया जाता है
* Server **खुली** positions की संख्या लौटाता है
* कोई अतिरिक्त जानकारी नहीं भेजी जाती

Method मौजूदा स्थिति लौटाता है, history नहीं।

---

### 2️⃣ Target value से तुलना

```python
difference = current - target_positions
```

User logic यहाँ से शुरू होता है:

* Target value से अंतर निकाला जाता है
* Positive value का अर्थ है कि limit पार हो गई
* Negative value का अर्थ है कि positions कम हैं

---

### 3️⃣ Status तय करना

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status पूरी तरह user तय करता है:

* `exact` — मौजूदा संख्या target के बराबर है
* `above` — ज़रूरत से ज़्यादा positions हैं
* `below` — ज़रूरत से कम positions हैं

API result का अर्थ नहीं निकालती।

---

### 4️⃣ Result के अनुसार कार्रवाई

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

इस चरण में:

* फैसला लिया जाता है
* Logging की जाती है
* ज़रूरत पड़ने पर यहाँ trading logic (positions बंद/खोलना) भी जोड़ा जा सकता है

---

### 5️⃣ Aggregated result लौटाना

```python
return result
```

Function पहले से अर्थ निकाली हुई state वाली structure लौटाता है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`positions_total()`**:

* केवल खुली positions की संख्या लौटाता है
* इसे नहीं पता कि "target" या "limit" का क्या अर्थ है
* फैसले नहीं लेता

**आपका code**:

* Target value तय करता है
* मौजूदा state की target से तुलना करता है
* Result का अर्थ निकालता है
* आगे की कार्रवाई करता है

---

## Summary

यह उदाहरण state control का सरल लेकिन अहम तरीका दिखाता है:

> **मौजूदा value लें → target से तुलना करें → फैसला लें**

`positions_total()` method account की वास्तविक state देता है; उसे नियंत्रित और manage करने का पूरा logic user code में लागू होता है।
