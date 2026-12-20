## symbol_info_tick — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `symbol_info_tick()` से किसी symbol का मौजूदा tick कैसे लें और trading से पहले **market data की अपनी validation** कैसे करें।

Tick बाज़ार की सबसे नई उपलब्ध जानकारी है (Bid, Ask, time आदि)। इससे यह सुनिश्चित नहीं होता कि data trading के लिए उपयुक्त है, इसलिए उदाहरण में दिखाया गया है कि इस data को कैसे validate करें।

---

## Method का signature

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `symbol` — trading symbol name
* Method आखिरी ज्ञात tick वाला object लौटाता है
* Method data की सही होने की जाँच नहीं करता

---

## 🧩 Code Example — Trading से पहले tick की validation

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"कीमतें अमान्य हैं: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread अमान्य है: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick बहुत पुराना है: {age} सेकंड")
                return False

        print("Tick की जाँच सफल रही")
        return True

    except Exception as e:
        print(f"जाँच के दौरान error: {e}")
        return False
```

इस उदाहरण में **trading operations भेजने से पहले** की जाने वाली सामान्य safety check दिखाई गई है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ आखिरी tick प्राप्त करना

```python
tick = await account.symbol_info_tick(symbol)
```

इस चरण में:

* एक asynchronous call किया जाता है
* Terminal symbol का आखिरी ज्ञात tick लौटाता है
* `tick` object में prices और time होते हैं

Method data को बिना अर्थ निकाले, "जैसा मिला" वैसा लौटाता है।

---

### 2️⃣ Bid और Ask prices जाँचना

```python
if tick.bid <= 0 or tick.ask <= 0:
```

यह जाँचा जाता है कि prices मान्य हैं या नहीं:

* `<= 0` value का मतलब है कि valid quotes उपलब्ध नहीं हैं
* ऐसे data का trading में उपयोग नहीं किया जा सकता

---

### 3️⃣ Spread जाँचना

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

यहाँ prices की तार्किक वैधता जाँची जाती है:

* Ask, Bid से बड़ा होना चाहिए
* Spread positive होना चाहिए

---

### 4️⃣ Tick कितना नया है, जाँचना

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tick time की तुलना मौजूदा समय से की जाती है:

* `tick.time_utc` — Unix timestamp
* Tick कितना पुराना है, यह seconds में निकाला जाता है

---

```python
if age > 10:
```

उदाहरण में अपनी एक rule तय की गई है:

* 10 seconds से पुराना tick trading के लिए अनुपयुक्त माना जाता है

यह API की rule नहीं, बल्कि application code का फैसला है।

---

### 5️⃣ जाँच सफल होना

```python
print("Tick की जाँच सफल रही")
return True
```

सभी checks पास होने पर tick को मान्य माना जाता है।

---

### 6️⃣ Error-handling

```python
except Exception:
    return False
```

Tick प्राप्त करने या जाँचने में कोई error आए तो trading रोक दी जाती है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`symbol_info_tick()`**:

* आखिरी tick लौटाता है
* यह नहीं जाँचता कि tick सही है या नहीं
* यह नहीं जाँचता कि data कितना नया है

**`validate_tick()`**:

* Prices जाँचता है
* Spread जाँचता है
* Tick की उम्र जाँचता है
* तय करता है कि trading की अनुमति देनी है या नहीं

---

## सारांश

यह उदाहरण low-level API के साथ काम करने का बुनियादी तरीका दिखाता है:

> **low-level data → अपनी validation → trading का फैसला**

`symbol_info_tick()` method raw market data देता है; उसकी जाँच और अर्थ निकालने का पूरा logic user code में रहता है।
