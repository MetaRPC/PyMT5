## on_positions_and_pending_orders_tickets — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញ **ឧទាហរណ៍ប្រើពេញ** នៃវិធី streaming កម្រិតទាប `on_positions_and_pending_orders_tickets()` សម្រាប់តាមដានការប្រែប្រួលស្ថានភាពជួញដូររបស់គណនី ហើយបំប្លែងការប្រែប្រួលទាំងនោះជាព្រឹត្តិការណ៍ដែលអ្នកប្រើកំណត់។

គំនិតសំខាន់នៃឧទាហរណ៍៖

> server **មិនរាយការណ៍ថាមានអ្វីកើតឡើងពិតប្រាកដ** — វាត្រឡប់តែស្ថានភាពបច្ចុប្បន្ន។
> ការអានទាំងអស់ធ្វើនៅខាង client។

---

## ហត្ថលេខាវិធី

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 ឧទាហរណ៍កូដ — កម្មវិធីកត់ការប្រែ ticket ទៅឯកសារ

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

## 🟢 ការពន្យល់លម្អិតជាជំហាន

---

### 1️⃣ ចាប់ផ្តើមស្ថានភាពអ្នកប្រើ

```python
prev_positions = set()
prev_orders = set()
```

កូដអ្នកប្រើបង្កើត **ស្ថានភាពក្នុងមូលដ្ឋាន** ជាមុន សម្រាប់ប្រៀបធៀប។

វិធី API **មិនរក្សាប្រវត្តិ** និងមិនដឹងពីការហៅមុន។

---

### 2️⃣ បើកឯកសារកំណត់ហេតុ

```python
with open('ticket_changes.log', 'w') as logfile:
```

នេះជាទំនួលខុសត្រូវរបស់អ្នកប្រើសុទ្ធ៖

* ទម្រង់ឯកសារ
* វិធីផ្ទុក
* គោលការណ៍សរសេរ

API មិនចូលរួមក្នុងរឿងនេះ។

---

### 3️⃣ ជាវបច្ចុប្បន្នភាព streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

នៅដំណាក់កាលនេះ៖

* បង្កើត stream អាយុវែង
* server ផ្ញើ **ស្ថានភាពពេញ** តាមពេល
* រង្វិលជុំបន្តរហូតដល់មានការបោះបង់

---

### 4️⃣ ទទួលស្ថានភាពពេញបច្ចុប្បន្ន

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

បច្ចុប្បន្នភាពនីមួយៗមាន៖

* បញ្ជីពេញនៃ ticket ID ទីតាំង
* បញ្ជីពេញនៃ ticket ID order រង់ចាំ

នេះជា **ស្ថានភាព** មិនមែនព្រឹត្តិការណ៍។

---

### 5️⃣ កូដ diff របស់អ្នក

```python
current_positions - prev_positions
prev_positions - current_positions
```

ទីនេះជាការងារសំខាន់របស់អ្នកប្រើ៖

* កំណត់អ្វីដែលលេចឡើង
* កំណត់អ្វីដែលបាត់

API **ចេតនា** មិនធ្វើវាសម្រាប់អ្នកប្រើ។

---

### 6️⃣ អាន diff ជាព្រឹត្តិការណ៍

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

នៅដំណាក់កាលនេះអ្នកប្រើ៖

* ផ្តល់ន័យដល់ការប្រែប្រួល
* ដាក់ប្រភេទព្រឹត្តិការណ៍ផ្ទាល់ខ្លួន
* សម្រេចថាអ្វីសំខាន់

---

### 7️⃣ កត់ត្រាលទ្ធផល

```python
logfile.write(...)
logfile.flush()
```

លទ្ធផលដំណើរការ៖

* ត្រូវបានរក្សាទុក
* បញ្ជូនបន្តបាន
* ប្រើសម្រាប់ត្រួតពិនិត្យបាន

---

### 8️⃣ ធ្វើបច្ចុប្បន្នភាពស្ថានភាពមូលដ្ឋាន

```python
prev_positions = current_positions
prev_orders = current_orders
```

វាបិទរង្វិលជុំដំណើរការ ហើយរៀបកូដសម្រាប់ស្ថានភាពពេញបន្ទាប់។

---

## តួនាទីវិធីកម្រិតទាប

**`on_positions_and_pending_orders_tickets()`**៖

* ត្រឡប់ស្ថានភាពបច្ចុប្បន្ននៃ ticket ID
* មិនវិភាគការប្រែប្រួល
* មិនចាត់ថ្នាក់ព្រឹត្តិការណ៍

**កូដអ្នក**៖

* រក្សាស្ថានភាព
* គណនា diff
* អានព្រឹត្តិការណ៍
* សម្រេចថាធ្វើអ្វីជាមួយពួកវា

---

## សេចក្តីសង្ខេប

វិធីនេះជាមូលដ្ឋានសម្រាប់សរសេរ **ការសម្រេចតាមស្ថានភាព**៖

* កម្មវិធីកត់កំណត់ហេតុ
* ត្រួតពិនិត្យ
* ការដាស់តឿន
* សមកាលកម្មប្រព័ន្ធខាងក្រៅ

វានៅកម្រិតទាបដោយចេតនា ហើយប្រគល់ន័យទាំងអស់ឱ្យអ្នកប្រើ។
