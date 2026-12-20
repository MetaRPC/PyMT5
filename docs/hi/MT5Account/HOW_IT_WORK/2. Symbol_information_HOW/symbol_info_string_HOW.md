## symbol_info_string — यह कैसे काम करता है (SYMBOL_PATH)

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_info_string()` से symbol की string property कैसे लें और उसे application code में parse कैसे करें।

इस उदाहरण में `SYMBOL_PATH` property ली गई है, जो MetaTrader terminal की Market Watch hierarchy में symbol की जगह बताती है।

---

## Method का signature

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `symbol` — trading symbol name
* `property` बताता है कि symbol की कौन-सी string property लेनी है
Method string property value वाला object लौटाता है

---

## 🧩 Code Example — Symbol path लेना और parse करना

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol का path: {path}")
print(f"श्रेणीक्रम: {' > '.join(folders)}")
```

इस उदाहरण में `symbol_info_string()` से symbol path लिया जाता है, फिर string को अलग-अलग levels में बाँटा जाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Symbol की string property माँगना

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Symbol name और string property का type terminal को भेजा जाता है
* Response object लौटता है

Method खुद value का अर्थ नहीं निकालता; symbol से जुड़ी string लौटाता है।

---

### 2️⃣ Value निकालना

```python
path = result.value
```

यहाँ:

* `result.value` — सामान्य Python string
* उदाहरण value:

```
Forex\\Majors\\EURUSD
```

इस पंक्ति के बाद API का काम पूरा हो जाता है; आगे केवल local value इस्तेमाल होती है।

---

### 3️⃣ String को स्तरों में बाँटना

```python
folders = path.split("\\")
```

The level separator is the `\\` character.

नतीजे में strings की list मिलती है:

```python
["Forex", "Majors", "EURUSD"]
```

String को parse करने का काम पूरी तरह user code में होता है।

---

### 4️⃣ आसानी से पढ़े जाने वाला रूप

```python
print(f"श्रेणीक्रम: {' > '.join(folders)}")
```

इस चरण का API से संबंध नहीं है।

इसकी ज़रूरत केवल इन कामों के लिए है:

* hierarchy को दिखाने के लिए
* debugging के लिए
* interface में दिखाने के लिए

---

## SYMBOL_PATH का अर्थ

`SYMBOL_PATH` एक string है जो बताती है कि MetaTrader terminal के Market Watch tree में symbol **कहाँ मौजूद है**।

Path का आखिरी element हमेशा symbol को दर्शाता है; उससे पहले के elements उन groups को बताते हैं जिनमें यह दिखता है।

उदाहरण के लिए:

```
Forex\\Majors\\EURUSD
```

means:

> Symbol `EURUSD`, `Forex` group के अंदर मौजूद `Majors` group में है

---

## ज़रूरी बात

`SYMBOL_PATH` की structure:

* इसका कोई एक standard नहीं है
* broker के अनुसार अलग हो सकता है
* इसकी depth अलग-अलग हो सकती है

इसलिए path को तय format के बजाय **वर्णनात्मक metadata** मानें।

---

## सारांश

इस उदाहरण में `symbol_info_string()` का उपयोग a string property of a symbol and parse it in application code.

Method string को बिना उसका अर्थ निकाले लौटाता है; value का analysis और उपयोग करने का पूरा logic user code में रहता है।
