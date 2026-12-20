## market_book_release — यह कैसे काम करता है

---

## 📌 परिचय

`market_book_release()` method किसी symbol के Depth of Market (DOM) के साथ काम **स्पष्ट रूप से समाप्त करने** के लिए है।

इसका उपयोग data पाने या market analysis के लिए नहीं, बल्कि DOM resource का lifecycle **सही ढंग से manage करने** के लिए होता है।

Order book का काम पूरा होने पर यह method **हमेशा** call करना चाहिए।

---

## market_book_release क्यों ज़रूरी है

DOM **एक बार की request नहीं**, बल्कि सक्रिय resource है:

* इसे `market_book_add()` call करके खोला जाता है
* Server और terminal इसे सक्रिय रखते हैं
* यह resources इस्तेमाल करता है
* कुछ समय तक सक्रिय रहता है

`market_book_release()` से system को **स्पष्ट रूप से बताना** होता है कि:

> "अब इस order book की ज़रूरत नहीं है; इसके resources मुक्त किए जा सकते हैं।"

यह call न हो तो DOM सक्रिय माना जाता है।

---

## Method का signature

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* Method asynchronous है
* पहले से स्थापित connection पर काम करता है
* Market data नहीं लौटाता
* Server से connection बंद नहीं करता

---

## 🧩 Code Example — Context manager से unsubscribe की guarantee

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

यह उदाहरण `market_book_release()` को सही तरीके से इस्तेमाल करने का तरीका दिखाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ DOM खोलना

```python
await account.market_book_add(symbol)
```

DOM सक्रिय state में चला जाता है:

* Terminal order book को सक्रिय रखना शुरू करता है
* `market_book_get()` के ज़रिए data उपलब्ध हो जाता है

---

### 2️⃣ Context के अंदर order book के साथ काम करना

```python
yield
```

इस block में:

* DOM खुला रहता है, इसकी guarantee होती है
* इसकी state सुरक्षित रूप से माँगी जा सकती है
* User code किसी भी कारण से समाप्त हो सकता है

---

### 3️⃣ अपने-आप unsubscribe होना

```python
await account.market_book_release(symbol)
```

यह code **हर स्थिति में** execute होता है:

* सामान्य रूप से बाहर निकलने पर
* `return` होने पर
* Exception आने पर

Resources को सही ढंग से मुक्त करने की यह अहम guarantee है।

---

## market_book_release क्या करता है और क्या नहीं करता

**यह करता है:**

* दिए गए symbol का DOM बंद करता है
* Terminal और server के resources मुक्त करता है
* Order book subscription समाप्त करता है

**यह नहीं करता:**

* Connection बंद नहीं करता
* Trading session समाप्त नहीं करता
* दूसरे symbols पर असर नहीं डालता
* Data नहीं लौटाता

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`market_book_release()`**:

* DOM lifecycle manage करता है
* Resource का काम समाप्त करता है

**आपका code**:

* तय करता है कि DOM की ज़रूरत कब नहीं रहेगी
* Release call की guarantee देता है
* Architecture तय करता है (`try/finally`, context manager आदि)

---

## सारांश

`market_book_release()` method एक खास काम के लिए बनाया गया है:

> **Order book के साथ काम को स्पष्ट और सुरक्षित रूप से समाप्त करना**

यह optional नहीं है; DOM के साथ काम करते समय इसे **ज़रूरी चरण** मानना चाहिए।

सही उपयोग का तरीका:

> **DOM खोलें → काम करें → resource को हमेशा release करें**
