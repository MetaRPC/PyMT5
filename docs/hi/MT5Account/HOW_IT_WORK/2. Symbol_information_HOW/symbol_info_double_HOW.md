## symbol_info_double — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण low-level asynchronous method `symbol_info_double()` का उपयोग करके **trading symbol की numeric property** प्राप्त करने का तरीका बताता है।

यह method MetaTrader में floating-point numbers के रूप में रखे गए symbol parameters पढ़ता है: swaps, spreads, price step, minimum distances और trading की अन्य विशेषताएँ।

हर method call में एक symbol की **एक खास numeric property** माँगी जाती है।

---

## Method का signature

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call करना होता है
* `symbol` — trading symbol का नाम (जैसे `"GBPUSD"`)
* `property` बताता है कि symbol की **कौन-सी numeric property** लेनी है
* `deadline` और `cancellation_event` execution का समय नियंत्रित करते हैं
* Method numeric property value वाला object लौटाता है

---

## 🧩 Code Example — Symbol के swap rates प्राप्त करना

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Long swap प्राप्त करें
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Short swap प्राप्त करें
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} का swap:")
    print(f"  Long position का swap: {long_swap_data.value:.2f}")
    print(f"  Short position का swap: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

इस उदाहरण में `symbol_info_double()` से एक symbol की long और short positions के swap values लिए जाते हैं।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Symbol की numeric property माँगना

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

इस चरण में एक asynchronous call किया जाता है।

* Method को symbol का नाम दिया जाता है
* दूसरा argument बताता है कि किस numeric property की ज़रूरत है
* Terminal को request भेजी जाती है

नतीजे में property value वाला response object मिलता है।

---

### 2️⃣ दूसरी property के लिए दोबारा call करना

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Method को फिर call किया जाता है, इस बार `property` की दूसरी value के साथ।

ध्यान दें:

* हर call में **ठीक एक property** माँगी जाती है
* Values cache नहीं की जातीं
* हर parameter के लिए अलग request की जाती है

---

### 3️⃣ Numeric value निकालना

```python
long_swap_data.value
short_swap_data.value
```

लौटाए गए object में `value` field होता है।

* इस field में numeric property value होती है
* Value का type `float` होता है

`.value` निकालने के बाद number को सामान्य Python value की तरह इस्तेमाल कर सकते हैं।

---

### 4️⃣ मिली हुई जानकारी का उपयोग

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

मिली हुई values को dictionary में रखा जाता है।

यह केवल calling code की सुविधा के लिए किया जाता है — `symbol_info_double()` method:

* Properties को आपस में नहीं जोड़ता
* Values का अर्थ नहीं निकालता
* यह नहीं जानता कि values का उपयोग कैसे होगा

---

## सारांश

इस उदाहरण में `symbol_info_double()` के माध्यम से trading symbol के numeric parameters प्राप्त किए जाते हैं।

जितनी properties चाहिए, method उतनी बार call किया जाता है। Data को process और combine करने का पूरा logic user code में रहता है।
