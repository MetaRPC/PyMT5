## opened_orders_tickets — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण बताता है कि low-level asynchronous method `opened_orders_tickets()` से **identifiers (ticket IDs) के आधार पर trading account की state में बदलाव** कैसे track करें।

विस्तृत जानकारी लौटाने वाले `opened_orders()` के उलट, यह method **हल्के ढंग से बदलाव track करने** के लिए है:

* नए orders या positions आना
* मौजूदा positions/orders बंद होना

यह background monitoring और स्थिति के अनुसार तुरंत कार्रवाई करने वाले logic में खास उपयोगी है।

---

## Method का signature

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

मुख्य बातें:

* यह method asynchronous है और इसे `await` के साथ call किया जाता है
* Filtering parameters नहीं लेता
* केवल identifiers (tickets) लौटाता है
* Orders या positions का विस्तृत data इसमें नहीं होता

---

## 🧩 Code Example — Tickets से बदलावों पर नज़र रखना

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] नया ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] बंद ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

इस उदाहरण में trading state में बदलाव track करने के लिए एक सरल observation loop बनाया गया है।

---

## 🟢 विस्तृत व्याख्या

---

### 1️⃣ पिछली state सहेजना

```python
previous_tickets = set()
```

* जल्दी तुलना करने के लिए `set` इस्तेमाल होता है
* इसमें पिछले iteration के tickets रखे जाते हैं

---

### 2️⃣ मौजूदा ticket list लेना

```python
data = await account.opened_orders_tickets()
```

इस चरण में:

* एक asynchronous call किया जाता है
* Server ये लौटाता है:

  * `opened_orders_tickets`
  * `opened_position_tickets`

ये numeric identifiers की दो अलग-अलग lists हैं।

---

### 3️⃣ Orders और positions को मिलाना

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

यहाँ:

* Lists को मिलाया जाता है
* `set` में बदला जाता है
* Account tickets की मौजूदा state तैयार होती है

---

### 4️⃣ States की तुलना

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Set पर सामान्य operations का उपयोग होता है:

* `new` — पिछले poll के बाद दिखे tickets
* `closed` — गायब हो चुके tickets

---

### 5️⃣ बदलावों के अनुसार कार्रवाई

```python
for ticket in new:
    print(f"[+] नया ticket: #{ticket}")
```

आपका code:

* खुद तय करता है कि क्या करना है
* Log कर सकता है, UI update कर सकता है या logic trigger कर सकता है

API method बदलावों का अर्थ नहीं निकालता।

---

### 6️⃣ State अपडेट करना

```python
previous_tickets = current_tickets
```

अगले loop iteration के लिए मौजूदा state सहेजी जाती है।

---

## Low-level method की भूमिका

ज़िम्मेदारियों की सीमा स्पष्ट है:

**`opened_orders_tickets()`**:

* केवल order और position identifiers लौटाता है
* Prices, volumes या profit इसमें नहीं होते
* समय के साथ होने वाले बदलाव track नहीं करता

**`monitor_tickets()`**:

* Polling loop लागू करता है
* States की तुलना करता है
* पता लगाता है कि क्या आया और क्या हट गया
* फैसले लेता है

---

## Summary

यह उदाहरण **हल्के state monitoring** का तरीका दिखाता है:

> **identifiers लें → states की तुलना करें → बदलाव पर कार्रवाई करें**

`opened_orders_tickets()` method बदलाव track करने के लिए ज़रूरी न्यूनतम data देता है; निगरानी और उसका अर्थ निकालने का पूरा logic user code में लागू होता है।
