## symbol_params_many — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_params_many()` से pagination के ज़रिए **सभी symbols के parameters** कैसे प्राप्त करें।

`symbol_params_many()` method एक साथ कई symbols की जानकारी batch में लेने के लिए है। Symbols की संख्या बड़ी हो सकती है, इसलिए API **pagination** का उपयोग करती है।

---

## Method का signature

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* Request parameters `SymbolParamsManyRequest` object के ज़रिए दिए जाते हैं
* Pagination settings request में दी जाती हैं
* हर call में method data का एक page लौटाता है

---

## 🧩 Code Example — सभी pages पर क्रम से जाना

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"पृष्ठ {page_number}: {len(data.symbol_infos)} symbols मिले")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"कुल {len(all_symbols)} symbols मिले")
    return all_symbols
```

इस उदाहरण में loop के अंदर `symbol_params_many()` method को call करके सभी pages क्रम से लिए जाते हैं।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Pagination parameters की शुरुआत करना

```python
page_number = 0
items_per_page = 100
```

* `page_number` बताता है कि कौन-सा page लेना है (गिनती `0` से शुरू होती है)
* `items_per_page` हर page में symbols की अधिकतम संख्या तय करता है

Page का आकार speed और data की मात्रा के बीच संतुलन देखकर user चुनता है।

---

### 2️⃣ Request तैयार करना

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Loop के हर चरण में:

* नया request object बनाया जाता है
* उसमें मौजूदा page के parameters सेट किए जाते हैं

Method pagination state store नहीं करता; pages को manage करने का पूरा काम user code में होता है।

---

### 3️⃣ Data का एक page प्राप्त करना

```python
data = await account.symbol_params_many(request)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Server symbols का एक page लौटाता है
* Response में शामिल होते हैं:

  * मौजूदा page के symbol parameters की list
  * symbols की कुल संख्या (`symbols_total`)

---

### 4️⃣ Results जोड़ते जाना

```python
all_symbols.extend(data.symbol_infos)
```

मिला हुआ data पूरी list में जोड़ा जाता है।

API pages को अपने-आप aggregate नहीं करती; यह काम user code में करना पड़ता है।

---

### 5️⃣ Loop रोकने की शर्तें

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Loop तब रुकता है जब:

* इकट्ठे किए गए symbols की संख्या कुल संख्या तक पहुँच जाती है

---

```python
if len(data.symbol_infos) == 0:
    break
```

एक अतिरिक्त safety check:

* Server खाली page लौटाए तो
* आगे request करने का कोई लाभ नहीं

---

### 6️⃣ अगले page पर जाना

```python
page_number += 1
```

मौजूदा page process होने के बाद page number बढ़ाया जाता है और loop चलता रहता है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbol_params_many()`**:

* Symbol parameters का एक page लौटाता है
* Symbols की कुल संख्या बताता है
* Pagination manage नहीं करता
* Data aggregate नहीं करता

**`get_all_symbols()`**:

* Page numbers manage करता है
* Results जोड़ता जाता है
* रुकने की conditions तय करता है
* अंतिम list तैयार करता है

---

## सारांश

यह उदाहरण pagination वाले low-level methods के साथ काम करने का सामान्य तरीका दिखाता है:

> **page माँगें → data process करें → conditions जाँचें → अगला page माँगें**

`symbol_params_many()` method page के अनुसार data देता है; iteration और aggregation का पूरा logic user code में होता है।
