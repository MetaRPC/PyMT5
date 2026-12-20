## opened_orders — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `opened_orders()` से **trading account की मौजूदा स्थिति का snapshot** कैसे लें:

* Pending orders की सूची
* खुली positions की सूची

इस method का उपयोग account की निगरानी, trading state दिखाने और आगे के फैसले लेने के लिए होता है।

---

## Method का signature

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* `sort_mode` का असर **केवल pending orders के क्रम** पर होता है
* Positions बिना sorting के लौटाई जाती हैं
* Method एक aggregated state object लौटाता है

---

## 🧩 Code Example — खुली orders और positions लेना

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"लंबित orders: {len(data.opened_orders)}")
print(f"खुली positions: {len(data.position_infos)}")

# Positions दिखाएँ
for pos in data.position_infos:
    print(
        f"खुली position #{pos.ticket} {pos.symbol}: "
        f"मात्रा {pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Orders दिखाएँ
for order in data.opened_orders:
    print(
        f"Pending order #{order.ticket} {order.symbol}: "
        f"मात्रा {order.volume_initial} lots @ {order.price_open}"
    )
```

इस उदाहरण में result को बिना अतिरिक्त filtering या transformation के इस्तेमाल किया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ opened_orders method call करना

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

इस चरण में:

* एक asynchronous request किया जाता है
* Server account की मौजूदा trading state तैयार करता है
* Data एक object के रूप में लौटता है

यह object **किसी खास समय की state का snapshot** होता है।

---

### 2️⃣ Result की structure

Response में दो अलग-अलग lists होती हैं:

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

ये दोनों मूल रूप से अलग चीज़ें हैं:

* Positions — पहले से खुली trades
* Orders — execute होने का इंतज़ार कर रहे निर्देश

दोनों एक साथ लौटते हैं क्योंकि ये उसी account की state दिखाते हैं।

---

### 3️⃣ Orders और positions गिनना

```python
len(data.opened_orders)
len(data.position_infos)
```

यहाँ:

* Lists server पहले ही तैयार कर चुका होता है
* Client केवल elements गिनता है

Method data को filter या छिपाता नहीं है।

---

### 4️⃣ खुली positions पर क्रम से जाना

```python
for pos in data.position_infos:
```

Positions list के हर element में कई fields होते हैं, जैसे:

* `ticket` — position की पहचान
* `symbol` — trading instrument
* `volume` — position का volume
* `price_open` — खोलने की price
* `profit` — मौजूदा profit या loss

आपका code:

* ज़रूरी fields चुनता है
* Output को format करता है
* तय करता है कि कौन-सी जानकारी अहम है

---

### 5️⃣ Pending orders पर क्रम से जाना

```python
for order in data.opened_orders:
```

लंबित orders:

* इनका मौजूदा profit नहीं होता
* `volume` के बजाय `volume_initial` इस्तेमाल करते हैं
* Positions से अलग रहते हैं

इसीलिए method दो अलग lists लौटाता है।

---

### 6️⃣ sort_mode parameter की भूमिका

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

ध्यान दें:

* Sorting **केवल pending orders** पर लागू होती है
* Positions को sort नहीं किया जाता
* Sorting server side पर होती है

Client को orders की पहले से क्रमबद्ध list मिलती है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`opened_orders()`**:

* Orders और positions की मौजूदा state लौटाता है
* Server side पर data aggregate करता है
* उन्हें filter या analyze नहीं करता
* Trading के फैसले नहीं लेता

**आपका code**:

* तय करता है कि कौन-से fields इस्तेमाल करने हैं
* Data कैसे दिखाना है
* आगे कौन-सी कार्रवाई करनी है

---

## Summary

यह उदाहरण aggregation करने वाले low-level methods के साथ काम करने का बुनियादी तरीका दिखाता है:

> **state का snapshot लें → data parse करें → फैसला लें**

`opened_orders()` method मौजूदा trading state देता है; analysis और आगे की कार्रवाइयों का पूरा logic user code में रहता है।
