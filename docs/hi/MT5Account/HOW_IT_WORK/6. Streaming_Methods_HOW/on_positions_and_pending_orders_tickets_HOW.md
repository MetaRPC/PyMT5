## on_positions_and_pending_orders_tickets — यह कैसे काम करता है

---

## 📌 परिचय

यह उदाहरण streaming low-level method `on_positions_and_pending_orders_tickets()` का **पूरा उपयोग** दिखाता है: account की trading state में बदलाव track करना और उन्हें user-defined events में बदलना।

उदाहरण का मुख्य विचार:

> Server **यह नहीं बताता कि ठीक-ठीक क्या हुआ** — वह केवल मौजूदा state लौटाता है।
> इसका अर्थ निकालने का पूरा काम client side पर होता है।

---

## Method का signature

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Code Example — Ticket बदलावों को file में log करना

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 चरण-दर-चरण विस्तृत व्याख्या

---

### 1️⃣ User state शुरू करना

```python
prev_positions = set()
prev_orders = set()
```

आपका code तुलना के लिए पहले से **local state** तैयार करता है।

API method **history store नहीं करता** और उसे पिछली calls की जानकारी नहीं होती।

---

### 2️⃣ Log file खोलना

```python
with open('ticket_changes.log', 'w') as logfile:
```

यह पूरी तरह user की ज़िम्मेदारी है:

* File का format
* Store करने का तरीका
* लिखने का नियम

API इसमें शामिल नहीं होती।

---

### 3️⃣ Streaming updates के लिए subscribe करना

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

इस चरण में:

* लंबे समय तक चलने वाला stream शुरू होता है
* Server नियमित रूप से **पूरा snapshot** भेजता है
* Cancellation होने तक loop चलता रहता है

---

### 4️⃣ मौजूदा snapshot लेना

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

हर update में होता है:

* Position ticket IDs की पूरी list
* Pending order ticket IDs की पूरी list

यह **state** है, event नहीं।

---

### 5️⃣ User code में diff logic

```python
current_positions - prev_positions
prev_positions - current_positions
```

यहीं user code का मुख्य काम शुरू होता है:

* पता लगाना कि क्या नया आया
* पता लगाना कि क्या हट गया

API **जानबूझकर** user की ओर से यह काम नहीं करती।

---

### 6️⃣ Diff को events के रूप में समझना

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

इस चरण में user:

* बदलावों का अर्थ तय करता है
* अपने event types तय करता है
* तय करता है कि कौन-सी बात अहम है

---

### 7️⃣ Result दर्ज करना

```python
logfile.write(...)
logfile.flush()
```

Processing का result:

* Save किया जाता है
* आगे भेजा जा सकता है
* Audit के लिए इस्तेमाल हो सकता है

---

### 8️⃣ Base state अपडेट करना

```python
prev_positions = current_positions
prev_orders = current_orders
```

इससे processing loop पूरा होता है और code अगले snapshot के लिए तैयार हो जाता है।

---

## Low-level method क्या करता है

**`on_positions_and_pending_orders_tickets()`**:

* Ticket IDs की मौजूदा state लौटाता है
* बदलावों का analysis नहीं करता
* Events का वर्गीकरण नहीं करता

**आपका logic**:

* State store करता है
* Diff निकालता है
* Events का अर्थ निकालता है
* तय करता है कि उनके साथ क्या करना है

---

## सारांश

यह method **state-आधारित logic** बनाने की नींव है:

* Loggers
* Audit
* Alerts
* External systems के साथ synchronization

यह जानबूझकर low-level रहता है और बदलावों का अर्थ user code पर छोड़ता है।
