## on_positions_and_pending_orders_tickets — செயல்முறை விளக்கம்

---

## 📌 அறிமுகம்

`on_positions_and_pending_orders_tickets()` மூலம் கணக்கின் மாற்றங்களைக் கண்காணிக்கலாம். கிடைக்கும் ticket பட்டியல்களை ஒப்பிட்டு, உங்கள் நிரலுக்குத் தேவையான நிகழ்வுகளை உருவாக்குவதை இந்த எடுத்துக்காட்டு காட்டுகிறது.

எடுத்துக்காட்டின் முக்கிய கருத்து:

> என்ன நடந்தது என்பதை server **தெரிவிப்பதில்லை** — தற்போதைய நிலையை மட்டும் திருப்புகிறது.
> அதற்கு விளக்கம் அளிக்கும் பணி முழுவதும் client பக்கத்தில் நடக்கிறது.

---

## செயல்முறையின் கையொப்பம்

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 குறியீட்டு எடுத்துக்காட்டு — Ticket மாற்றங்களை கோப்பில் பதிவு செய்தல்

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

## 🟢 படிப்படியான விரிவான விளக்கம்

---

### 1️⃣ User நிலையைத் தொடங்குதல்

```python
prev_positions = set()
prev_orders = set()
```

ஒப்பிடுவதற்காகப் பயன்படுத்தப்படும் **உள்ளூர் நிலையை** user code முன்கூட்டியே உருவாக்குகிறது.

API method வரலாற்றைச் சேமிப்பதில்லை; முந்தைய அழைப்புகளைப் பற்றிய தகவலும் அதற்கு இல்லை.

---

### 2️⃣ Log கோப்பைத் திறத்தல்

```python
with open('ticket_changes.log', 'w') as logfile:
```

இது முழுவதும் user-இன் பொறுப்பு:

* கோப்பு வடிவம்
* சேமிக்கும் முறை
* எழுதும் விதம்

இதில் API பங்கேற்காது.

---

### 3️⃣ Streaming Updates-இல் Subscribe செய்தல்

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

இந்தக் கட்டத்தில்:

* நீண்ட நேரம் செயலில் இருக்கும் stream உருவாக்கப்படுகிறது
* server அவ்வப்போது **முழுமையான snapshot-ஐ** அனுப்புகிறது
* cancellation செய்யும் வரை loop தொடர்கிறது

---

### 4️⃣ தற்போதைய Snapshot-ஐப் பெறுதல்

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

ஒவ்வொரு update-லும் பின்வருவன இருக்கும்:

* position ticket ID-களின் முழுப் பட்டியல்
* pending order ticket ID-களின் முழுப் பட்டியல்

இது event அல்ல; **நிலையை** விவரிக்கிறது.

---

### 5️⃣ மாற்றங்களைக் கண்டறியும் பயனர் logic

```python
current_positions - prev_positions
prev_positions - current_positions
```

இங்குதான் user-இன் முக்கியப் பணி நடக்கிறது:

* புதிதாக எது தோன்றியது எனக் கண்டறிதல்
* எது மறைந்தது எனக் கண்டறிதல்

இந்த வேலையை API **வேண்டுமென்றே** user-க்காகச் செய்வதில்லை.

---

### 6️⃣ Diff-ஐ Events-ஆகப் புரிந்துகொள்ளுதல்

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

இந்த நிலையில் user:

* மாற்றங்களுக்கு அர்த்தம் கொடுக்கிறார்
* தனிப்பயன் event வகைகளை அறிமுகப்படுத்துகிறார்
* எது முக்கியம் என முடிவுசெய்கிறார்

---

### 7️⃣ முடிவைப் பதிவு செய்தல்

```python
logfile.write(...)
logfile.flush()
```

செயலாக்கத்தின் முடிவு:

* சேமிக்கப்படுகிறது
* அடுத்த கட்டத்திற்கு அனுப்பப்படலாம்
* audit-க்குப் பயன்படுத்தப்படலாம்

---

### 8️⃣ அடிப்படை நிலையைப் புதுப்பித்தல்

```python
prev_positions = current_positions
prev_orders = current_orders
```

இது செயலாக்க loop-ஐ முடித்து, அடுத்த snapshot-க்கான code-ஐத் தயாராக்குகிறது.

---

## கீழ்நிலைச் செயல்முறையின் பங்கு

**`on_positions_and_pending_orders_tickets()`**:

* ticket ID-களின் தற்போதைய நிலையைத் திருப்புகிறது
* மாற்றங்களைப் பகுப்பாய்வு செய்வதில்லை
* events-ஐ வகைப்படுத்துவதில்லை

**பயனர் logic**:

* நிலையைச் சேமிக்கிறது
* வேறுபாட்டைக் கணக்கிடுகிறது
* events-க்கு விளக்கம் அளிக்கிறது
* அவற்றுக்கு என்ன செய்ய வேண்டும் என முடிவுசெய்கிறது

---

## சுருக்கம்

இந்த method, **நிலை அடிப்படையிலான logic-ஐ** உருவாக்குவதற்கான அடித்தளம்:

* loggers
* audit
* alerts
* வெளிப்புற system-களுடன் synchronization

இது குறைந்தநிலை method-ஆகவே இருக்கும்; அர்த்தம் மற்றும் விளக்கத்தை user code-க்கு ஒப்படைக்கிறது.
