## symbol_exist — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_exist()` का उपयोग करके **terminal में trading symbol मौजूद है या नहीं** कैसे जाँचें।

इस method का उपयोग input data की बुनियादी जाँच के लिए किया जाता है: subscribe करने, trade करने या symbol parameters load करने से पहले।

यह केवल एक सवाल का जवाब देता है:

> *क्या terminal इस नाम के symbol को पहचानता है?*

---

## Method का signature

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना होता है
* `symbol` — string के रूप में symbol का नाम (जैसे `"EURUSD"`)
* `deadline` और `cancellation_event` execution का समय नियंत्रित करते हैं
* Method symbol के मौजूद होने की जानकारी वाला object लौटाता है

---

## 🧩 Code Example — कई symbols की जाँच

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'मौजूद है' if exists else 'नहीं मिला'}")

    return results
```

इस उदाहरण में `symbol_exist()` को symbols की list क्रम से जाँचने के लिए इस्तेमाल किया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Symbol list पर क्रम से जाना

```python
for symbol in symbols:
```

Function strings की list पर क्रम से चलता है; हर string एक trading symbol का नाम है।

हर symbol की जाँच अलग-अलग और **क्रम से** की जाती है।

---

### 2️⃣ Symbol मौजूद है या नहीं, जाँचना

```python
data = await account.symbol_exist(symbol=symbol)
```

इस चरण में एक asynchronous call किया जाता है।

* Method को symbol का नाम दिया जाता है
* Terminal जाँचता है कि ऐसा symbol मौजूद है या नहीं
* नतीजा response object के रूप में लौटता है

Symbol न मिलने पर method error नहीं देता; इसकी जानकारी response data में लौटाता है।

---

### 3️⃣ जाँच का नतीजा निकालना

```python
results[symbol] = data.exists
```

Response object में `exists` field होता है।

* `True` — symbol मौजूद है
* `False` — symbol नहीं मिला

Dictionary में केवल यह जानकारी रखी जाती है; symbol का अतिरिक्त data नहीं।

---

### 4️⃣ Results को process करना

```python
for symbol, exists in results.items():
```

सभी जाँच पूरी होने के बाद results को अलग से process किया जाता है।

इससे:

* पहले data इकट्ठा करना
* फिर फैसला लेना या जानकारी दिखाना

---

### 5️⃣ जानकारी दिखाना

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'मौजूद है' if exists else 'नहीं मिला'}")
```

यहाँ सामान्य application logic इस्तेमाल होता है:

* आसानी से समझ आने वाला status तैयार किया जाता है
* Symbol name और जाँच का नतीजा दिखाया जाता है

यह code जाँच पर असर नहीं डालता; केवल सुविधा के लिए है।

---

## सारांश

इस उदाहरण में `symbol_exist()` से symbol names सही हैं या नहीं, यह आसानी से जाँचा जाता है।

Method हर symbol के लिए अलग call होता है और उसके मौजूद होने की जानकारी लौटाता है। Results को process करने का पूरा logic call करने वाले code में रहता है।
