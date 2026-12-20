## symbol_info_integer — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_info_integer()` से **trading symbol की integer properties** प्राप्त करने का तरीका बताता है।

यह method MetaTrader में integers के रूप में रखे गए symbol parameters पढ़ता है: decimal places की संख्या, spread, trading modes और अन्य numeric विशेषताएँ।

हर method call में एक symbol की **एक खास integer property** माँगी जाती है।

---

## Method का signature

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना होता है
* `symbol` — trading symbol का नाम (जैसे `"EURUSD"`)
* `property` बताता है कि symbol की **कौन-सी integer property** लेनी है
* `deadline` और `cancellation_event` execution का समय नियंत्रित करते हैं
* Method integer property value वाला object लौटाता है

---

## 🧩 Code Example — Digits और spread प्राप्त करना

```python
# दशमलव स्थानों की संख्या प्राप्त करें
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"दशमलव स्थानों की संख्या: {result.value}")

# Points में spread प्राप्त करें
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"spread: {spread_result.value} points")
```

इस उदाहरण में `symbol_info_integer()` से ऐसे parameters लिए जाते हैं जो price calculation और symbol की trading conditions पर सीधे असर डालते हैं।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Decimal places की संख्या माँगना

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

इस चरण में एक asynchronous call किया जाता है।

* Method को symbol का नाम दिया जाता है
* दूसरा argument integer property का type (`SYMBOL_DIGITS`) बताता है
* Terminal नतीजे वाला response object लौटाता है

Numeric value `result.value` field में होती है।

---

### 2️⃣ मिली हुई value का उपयोग

```python
print(f"दशमलव स्थानों की संख्या: {result.value}")
```

* `result.value` — दशमलव स्थानों की संख्या
* Value type — `int`
* इस value का सीधे price calculations में उपयोग किया जा सकता है

इस चरण में कोई अतिरिक्त API call नहीं होता।

---

### 3️⃣ Spread माँगना

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

उसी symbol के लिए method दोबारा call होता है, लेकिन property अलग होती है।

ध्यान दें:

* हर call में **ठीक एक property** मिलती है
* Values cache नहीं की जातीं automatically
* हर property के लिए अलग call किया जाता है

---

### 4️⃣ Spread value के साथ काम करना

```python
print(f"spread: {spread_result.value} points")
```

* `spread_result.value` — points में spread
* Value integer होती है
* बिना conversion के सीधे इस्तेमाल होती है

---

## सारांश

इस उदाहरण में `symbol_info_integer()` के माध्यम से trading symbol के integer parameters प्राप्त किए जाते हैं।

हर ज़रूरी property के लिए method अलग call होता है। मिली values के उपयोग का पूरा logic call करने वाले code में रहता है।
