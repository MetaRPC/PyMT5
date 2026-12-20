## symbols_total — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbols_total()` का उपयोग करके **trading symbols की संख्या** कैसे प्राप्त करें और उसके आधार पर Market Watch का उपयोग कैसे निकालें।

`symbols_total()` method केवल numeric value लौटाता है — symbols की कुल संख्या। सारा analysis और अर्थ निकालने का काम user code में होता है।

---

## Method का signature

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `selected_only=True` — केवल Market Watch के symbols गिनें
* `selected_only=False` — server पर उपलब्ध सभी symbols गिनें
* Method numeric value `total` वाला object लौटाता है

---

## 🧩 Code Example — Market Watch usage की गणना

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch का उपयोग:")
    print(f"  {total} में से {used} symbols इस्तेमाल हो रहे हैं ({usage_pct:.1f}%)")

    return result
```

इस उदाहरण में कुल symbols और Market Watch में जोड़े गए symbols की संख्या की तुलना करने के लिए method को अलग-अलग parameters के साथ दो बार call किया जाता है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ कुल symbols की संख्या प्राप्त करना

```python
all_data = await account.symbols_total(selected_only=False)
```

इस चरण में:

* एक asynchronous call किया जाता है
* server platform पर उपलब्ध सभी symbols की संख्या लौटाता है
* यह value `all_data.total` field में मिलती है

---

### 2️⃣ Market Watch में symbols की संख्या प्राप्त करना

```python
mw_data = await account.symbols_total(selected_only=True)
```

यहाँ method को फिर से call किया जाता है, लेकिन data के अलग हिस्से के लिए:

* केवल Market Watch में जोड़े गए symbols गिने जाते हैं
* नतीजा `mw_data.total` field में भी लौटता है

---

### 3️⃣ Numeric values निकालना

```python
total = all_data.total
used = mw_data.total
```

इस चरण में:

* इसके बाद API का उपयोग नहीं होता
* इसके बाद Python में numbers पर सामान्य काम होता है

---

### 4️⃣ उपयोग का प्रतिशत निकालना

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

User code:

* zero से division होने से बचाता है
* Market Watch में जोड़े गए symbols का प्रतिशत निकालता है

---

### 5️⃣ नतीजा तैयार करना

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` method केवल number लौटाता है; नतीजे की पूरी structure user code में बनाई जाती है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbols_total()`**:

* Symbols की संख्या लौटाता है
* Values की तुलना नहीं करता
* प्रतिशत नहीं निकालता
* कोई निष्कर्ष नहीं निकालता

**`calculate_mw_usage()`**:

* Method को अलग-अलग parameters के साथ call करता है
* Results की तुलना करता है
* Calculations करता है
* Statistics तैयार करता है

---

## सारांश

यह उदाहरण low-level API के साथ काम करने का एक सरल लेकिन अहम तरीका दिखाता है:

> **numeric values लें → calculation करें → नतीजे का अर्थ समझें**

`symbols_total()` method बुनियादी data देता है; analysis और निष्कर्ष निकालने का काम user code में रहता है।
