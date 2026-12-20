## account_info_double — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण दिखाता है कि low-level asynchronous method `account_info_double()` का उपयोग करके **account की कोई खास numeric property** कैसे प्राप्त करें।

यह method floating-point number के रूप में संग्रहीत **account की ठीक एक value** माँगने के लिए है (जैसे balance, equity या margin level)।

यह **एक request** करता है और **`float` type की एक value** लौटाता है।

यह method कोई aggregation, validation या trading logic नहीं करता।

सीधे शब्दों में:

> यह method बस request करता है: *"मुझे account की यह numeric property दें"*
> और नतीजे को सामान्य Python `float` के रूप में लौटाता है।

---

## Method Signature

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**मुख्य बातें:**

* यह method **asynchronous** है और इसे `await` के साथ call करना होता है।
* `property_id` बताता है कि account की **कौन-सी property** माँगनी है।
* `deadline` और `cancellation_event` तय करते हैं कि call कितनी देर तक चलेगी।
* लौटाई गई value सामान्य Python `float` होती है।

---

## 🧩 Trading से पहले Margin Level जाँचने का उदाहरण

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"margin level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

इस उदाहरण में `account_info_double()` का उपयोग trade खोलने से पहले एक आसान safety check बनाने के **आधार** के रूप में किया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ Method call करना

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

यह पंक्ति account की एक numeric property के लिए **एक request** करती है।

* `ACCOUNT_MARGIN_LEVEL` बताता है कि **कौन-सी value प्राप्त करनी है**
* method terminal के response का asynchronous रूप से इंतज़ार करता है
* call सफल होने पर `float` लौटाया जाता है

इस चरण में:

* कोई validation नहीं होती
* value का अर्थ नहीं निकाला जाता
* terminal ने जो number दिया है, वही ज्यों का त्यों लौटाया जाता है

---

### 2️⃣ लौटाई गई value का उपयोग

```python
print(f"margin level: {margin_level:.2f}%")
```

लौटाई गई value **सामान्य Python number** होती है।

* कोई protobuf objects नहीं होते
* कोई nested structures नहीं होते
* data को अलग से parse करने की ज़रूरत नहीं होती

इस value का तुरंत calculations, logs या conditions में उपयोग किया जा सकता है।

---

### 3️⃣ Business logic लागू करना

```python
if margin_level < min_level:
    raise ValueError(...)
```

Numeric value मिलने के बाद **application का सामान्य logic** शुरू होता है।

इस उदाहरण में:

* `margin_level`, `account_info_double()` से मिली value है
* `min_level`, strategy logic या risk management में तय की गई threshold है

Code केवल दो numbers की तुलना करके फैसला करता है:

* margin level स्वीकार्य सीमा से नीचे हो तो execution रोक दिया जाता है
* condition पूरी हो तो function सफलतापूर्वक पूरा होता है

किसकी क्या ज़िम्मेदारी है, यह समझना ज़रूरी है:

* `account_info_double()` **सिर्फ number लौटाता है**
* value की तुलना करना, उसका अर्थ निकालना और उसके आधार पर कार्रवाई करना **API का हिस्सा नहीं है**

Low-level methods का उपयोग इसी तरह करना चाहिए — data source के रूप में, जिसके आधार पर आप अपना strategy logic बनाते हैं।

---

## यह method क्या करता है

* Account की **एक numeric property** के लिए request करता है
* **एक asynchronous call** करता है
* **`float` type की एक value** लौटाता है

आम उपयोग:

* Balance जाँचना
* Equity पर नज़र रखना
* Margin और free margin पर नज़र रखना
* Risk management की conditions


---

## सारांश

* `account_info_double()` numeric account properties पाने के लिए **low-level getter** है।
* हर call में यह **ठीक एक property** प्राप्त करता है।
* यह उपयोग के लिए तैयार, सामान्य Python `float` लौटाता है।
* फैसले लेने का पूरा logic call करने वाले code में रहता है।
