## opened_orders_tickets — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `opened_orders_tickets()` ដើម្បីតាមដាន **ការផ្លាស់ប្តូរស្ថានភាពគណនីជួញដូរ តាមលេខសម្គាល់ (ticket)**។

ខុសពី `opened_orders()` ដែលត្រឡប់ព័ត៌មានលម្អិត វិធីនេះសម្រាប់ **តាមដានការផ្លាស់ប្តូរបែបស្រាល**៖

* order ឬទីតាំងថ្មីលេចឡើង
* ការបិទរបស់ដែលមានស្រាប់

មានប្រយោជន៍ជាពិសេសសម្រាប់តាមដាននៅផ្ទៃខាងក្រោយ និងការប្រតិកម្ម។

---

## ហត្ថលេខាវិធី

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* មិនទទួលប៉ារ៉ាម៉ែត្រច្រោះ
* ត្រឡប់តែលេខសម្គាល់ (ticket)
* មិនមានព័ត៌មានលម្អិតអំពី order ឬទីតាំង

---

## 🧩 ឧទាហរណ៍កូដ — តាមដានការផ្លាស់ប្តូរតាម ticket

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
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

ឧទាហរណ៍នេះធ្វើរង្វិលជុំសង្កេតសាមញ្ញ ដើម្បីតាមដានការផ្លាស់ប្តូរស្ថានភាពជួញដូរ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ទុកស្ថានភាពមុន

```python
previous_tickets = set()
```

* `set` ប្រើសម្រាប់ប្រៀបធៀបលឿន
* វាទុក ticket ពីជុំមុន

---

### 2️⃣ យកបញ្ជី ticket បច្ចុប្បន្ន

```python
data = await account.opened_orders_tickets()
```

នៅជំហាននេះ៖

* ធ្វើការហៅ async តែមួយ
* ម៉ាស៊ីនមេត្រឡប់៖

  * `opened_orders_tickets`
  * `opened_position_tickets`

នេះជាបញ្ជីលេខសម្គាល់ឯករាជ្យពីរ។

---

### 3️⃣ បញ្ចូល order និងទីតាំង

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

នៅទីនេះ៖

* បញ្ជីត្រូវបានបញ្ចូលគ្នា
* បំប្លែងទៅ `set`
* បង្កើតស្ថានភាព ticket គណនីបច្ចុប្បន្ន

---

### 4️⃣ ប្រៀបធៀបស្ថានភាព

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

ប្រើប្រតិបត្តិការ `set` ធម្មតា៖

* `new` — ticket ដែលលេចឡើងចាប់តាំងពីការសួរលើកមុន
* `closed` — ticket ដែលបានបាត់

---

### 5️⃣ ប្រតិកម្មនឹងការផ្លាស់ប្តូរ

```python
for ticket in new:
    print(f"[+] New ticket: #{ticket}")
```

កូដអ្នកប្រើ៖

* សម្រេចដោយខ្លួនឯងថាប្រតិកម្មយ៉ាងណា
* អាចកត់ត្រា ធ្វើបច្ចុប្បន្នភាព UI ឬបន្តការងារ

វិធី API មិនបកស្រាយការផ្លាស់ប្តូរ។

---

### 6️⃣ ធ្វើបច្ចុប្បន្នភាពស្ថានភាព

```python
previous_tickets = current_tickets
```

ស្ថានភាពបច្ចុប្បន្នត្រូវបានរក្សាសម្រាប់ជុំបន្ទាប់។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`opened_orders_tickets()`**៖

* ត្រឡប់តែលេខសម្គាល់ order និងទីតាំង
* មិនមានតម្លៃ បរិមាណ ឬចំណេញ
* មិនតាមដានការផ្លាស់ប្តូរតាមពេល

**`monitor_tickets()`**៖

* ធ្វើរង្វិលជុំសួរម្ដងម្ដង
* ប្រៀបធៀបស្ថានភាព
* កំណត់ថាអ្វីលេចឡើង និងអ្វីបាត់
* សម្រេច

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំ **តាមដានស្ថានភាពបែបស្រាល**៖

> **យកលេខសម្គាល់ → ប្រៀបធៀបស្ថានភាព → ប្រតិកម្មនឹងការផ្លាស់ប្តូរ**

វិធី `opened_orders_tickets()` ផ្តល់សំណុំទិន្នន័យអប្បបរមាសម្រាប់តាមដានការផ្លាស់ប្តូរ ចំណែកការតាមដាន និងការអាននៅខាងកូដអ្នកប្រើ។
