## symbol_name — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_name()` से **index के आधार पर trading symbol names** पाने और error-handling के साथ उनकी list सुरक्षित रूप से बनाने का तरीका दिखाता है।

`symbol_name()` method बहुत सरल है — यह दिए गए index से symbol name लौटाता है। लेकिन आम तौर पर इसे loop में **`symbols_total()` के साथ** इस्तेमाल किया जाता है।

---

## Method का signature

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `index` — symbol का index (गिनती `0` से शुरू होती है)
* `selected` तय करता है कि symbols की list कहाँ से ली जाएगी:

  * `True` — केवल Market Watch में मौजूद symbols
  * `False` — सभी उपलब्ध symbols
* Method symbol name वाला object लौटाता है

---

## 🧩 Code Example — Symbol list सुरक्षित रूप से प्राप्त करना

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Index {i} पर symbol का नाम पाने में error: {e}")
                continue

        print(f"कुल {total} में से {len(symbols)} symbols सफलतापूर्वक मिले")

    except Exception as e:
        print(f"symbols की संख्या पाने में error: {e}")

    return symbols
```

यह उदाहरण symbol list पर errors से सुरक्षित रहते हुए क्रम से जाने का तरीका दिखाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Symbols की संख्या प्राप्त करना

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

इस चरण में:

* अलग low-level call किया जाता है
* Server symbols की कुल संख्या लौटाता है
* इस value से loop की सीमा तय होती है

इस चरण के बिना `symbol_name()` का सही उपयोग संभव नहीं है।

---

### 2️⃣ Indices पर क्रम से जाना

```python
for i in range(total):
```

Code सभी संभावित indices पर क्रम से चलता है:

* हर index एक symbol से जुड़ा होता है
* क्रम server तय करता है

Indices, symbols की स्थायी पहचान नहीं होते।

---

### 3️⃣ Index से symbol name प्राप्त करना

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Server दिए गए index का symbol name लौटाता है
* Name `symbol_data.name` field में मिलता है

Method symbol के बारे में कोई अतिरिक्त जानकारी नहीं लौटाता।

---

### 4️⃣ Local error-handling

```python
except Exception as e:
    print(f"Index {i} पर symbol का नाम पाने में error: {e}")
    continue
```

यहाँ ज़रूरी सुरक्षा logic लागू किया गया है:

* एक symbol लेते समय error आने पर पूरा process नहीं रुकता
* उस index को छोड़ दिया जाता है
* Loop आगे चलता रहता है

बड़ी symbol lists के साथ काम करते समय यह खास तौर पर ज़रूरी है।

---

### 5️⃣ Symbols की संख्या प्राप्त करने में error संभालना

```python
except Exception as e:
    print(f"symbols की संख्या पाने में error: {e}")
```

अगर symbols की कुल संख्या न मिल पाए:

* तो loop आगे नहीं चल सकता
* Function खाली list लौटाता है

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbol_name()`**:

* Index के आधार पर symbol name लौटाता है
* Symbols की कुल संख्या नहीं जानता
* List पर loop नहीं चलाता
* Loop के दौरान आए errors नहीं संभालता

**`get_symbols_safe()`**:

* Symbols की संख्या प्राप्त करता है
* Loop संभालता है
* Errors संभालता है
* अंतिम list तैयार करता है

---

## सारांश

यह उदाहरण index-आधारित low-level methods के साथ काम करने का सामान्य तरीका दिखाता है:

> **कुल संख्या लें → क्रम से देखें → errors संभालें → नतीजे इकट्ठा करें**

`symbol_name()` method से केवल ज़रूरी data मिलता है; iteration और errors से उबरने का पूरा logic user code में होता है।
