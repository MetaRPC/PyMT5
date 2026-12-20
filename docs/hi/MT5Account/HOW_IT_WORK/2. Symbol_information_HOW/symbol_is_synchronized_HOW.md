## symbol_is_synchronized — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_is_synchronized()` से **कैसे पता करें कि कोई symbol इस्तेमाल के लिए तैयार है**, और इसके आधार पर server के साथ synchronization पूरा होने तक इंतज़ार कैसे करें।

Symbol synchronization का मतलब है कि:

* Terminal ने instrument का data load कर लिया है
* Symbol से quotes, sessions और ticks लिए जा सकते हैं

Synchronization पूरी होने से पहले कई market methods खाली या गलत data लौटा सकते हैं।

---

## Method का signature

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `symbol` — trading symbol name
* Method synchronization flag वाला object लौटाता है
* Method synchronization शुरू नहीं करता; केवल मौजूदा state बताता है

---

## 🧩 Code Example — Symbol synchronization का इंतज़ार

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} पहले से synchronized है")
        return True

    print(f"{symbol} को select किया जा रहा है...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} कोशिशों के बाद {symbol} synchronized हुआ")
            return True

        print(f"कोशिश {attempt + 1}/{max_retries}: अभी इंतज़ार है...")

    print(f"{max_retries} कोशिशों के बाद {symbol} synchronize नहीं हुआ")
    return False
```

यह उदाहरण आम तरीका दिखाता है: **जाँचें → शुरू करें → इंतज़ार करें → फिर जाँचें**।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ मौजूदा synchronization state जाँचना

```python
result = await account.symbol_is_synchronized(symbol)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Server बताता है कि symbol synchronized है या नहीं
* नतीजा `result.synchronized` field में मिलता है

Value `True` हो तो और कुछ करने की ज़रूरत नहीं।

---

### 2️⃣ Terminal में symbol select करना

```python
await account.symbol_select(symbol, True)
```

अगर symbol अभी synchronized नहीं है:

* उसे force करके Market Watch में select (add) किया जाता है
* इससे symbol का data load होना शुरू होता है

ध्यान दें: synchronization तुरंत पूरा नहीं होता।

---

### 3️⃣ इंतज़ार के साथ बार-बार जाँच करना

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

हर बार इंतज़ार का समय बढ़ाते हुए retry किया जाता है:

* पहली कोशिश — 0.5 seconds बाद
* इसके बाद delay धीरे-धीरे बढ़ता है

इससे server को data load करने का समय मिलता है।

---

### 4️⃣ इंतज़ार के बाद नतीजा जाँचना

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

हर pause के बाद:

* दोबारा जाँच की जाती है
* Synchronization पूरी हो तो function `True` लौटाता है

---

### 5️⃣ Synchronization विफल होने पर संभालना

```python
print(f"{max_retries} कोशिशों के बाद {symbol} synchronize नहीं हुआ")
return False
```

सभी कोशिशों के बाद भी symbol synchronized न हो:

* तो उसे अनुपलब्ध माना जाता है
* उस पर आगे काम नहीं किया जाता

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbol_is_synchronized()`**:

* Symbol की मौजूदा synchronization state बताता है
* Data loading शुरू नहीं करता
* Synchronization पूरी होने का इंतज़ार नहीं करता

**`ensure_symbol_synchronized()`**:

* तय करता है कि synchronization न होने पर क्या करना है
* Symbol select करने की प्रक्रिया शुरू करता है
* इंतज़ार और retries लागू करता है
* अंतिम फैसला लेता है

---

## सारांश

यह उदाहरण low-level API में states के साथ काम करने का सामान्य तरीका दिखाता है:

> **state जाँचें → कार्रवाई शुरू करें → दोबारा जाँचें → फैसला लें**

`symbol_is_synchronized()` method केवल मौजूदा state की जानकारी देता है; इंतज़ार और synchronization process manage करने का पूरा logic user code में होता है।
