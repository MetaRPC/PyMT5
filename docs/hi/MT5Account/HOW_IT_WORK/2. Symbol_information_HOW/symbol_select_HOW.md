## symbol_select — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_select()` से **Market Watch में symbols कैसे जोड़ें और हटाएँ**।

इस उदाहरण में एक व्यावहारिक काम किया गया है: पहले से तय list के अलावा Market Watch के बाकी सभी symbols हटाना।

---

## Method का signature

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `symbol` — trading symbol name
* `select=True` symbol को Market Watch में जोड़ता है
* `select=False` symbol को Market Watch से हटाता है
* Method operation का result लौटाता है

---

## 🧩 Code Example — Market Watch की सफाई

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"हटाया गया: {symbol}")

    print(f"Market Watch से {len(removed)} symbols हटा दिए गए")
    return removed
```

यह उदाहरण दिखाई जाने वाली symbols list manage करने के लिए `symbol_select()` का व्यावहारिक उपयोग दिखाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ चुने गए symbols की संख्या प्राप्त करना

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

इस चरण में:

* Market Watch में symbols की संख्या माँगी जाती है
* इस value से loop की सीमा तय होती है

---

### 2️⃣ Index के अनुसार symbols पर क्रम से जाना

```python
for i in range(total):
```

Code Market Watch में इस समय जोड़े गए सभी symbols पर क्रम से चलता है।

---

### 3️⃣ Symbol name प्राप्त करना

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

इस चरण में:

* Index से symbol name प्राप्त किया जाता है
* नाम के आधार पर तय किया जाता है कि उसे हटाना है या नहीं

---

### 4️⃣ Market Watch से symbol हटाना

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

अगर symbol `keep_symbols` list में नहीं है:

* `symbol_select()` को `select=False` के साथ call किया जाता है
* Terminal को symbol Market Watch से हटाने का command भेजा जाता है

---

### 5️⃣ Operation का नतीजा जाँचना

```python
if data.success:
```

Method `success` flag वाला object लौटाता है:

* `True` — operation सफलतापूर्वक पूरा हुआ
* `False` — operation पूरा नहीं हुआ

Result का क्या अर्थ निकालना है, यह user code तय करता है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbol_select()`**:

* Symbol को Market Watch में जोड़ता या हटाता है
* एक खास operation करता है
* Operation का result लौटाता है

**`cleanup_market_watch()`**:

* तय करता है कि कौन-से symbols रखने हैं
* List पर loop चलाता है
* तय करता है कि क्या हटाना है
* Results को एक जगह जोड़ता है

---

## सारांश

यह उदाहरण low-level API से state management का तरीका दिखाता है:

> **मौजूदा state लें → फैसला करें → state बदलें → नतीजा जाँचें**

`symbol_select()` method symbol को Market Watch में जोड़ने या हटाने का एक atomic operation करता है; Market Watch manage करने का पूरा logic user code में रहता है।
