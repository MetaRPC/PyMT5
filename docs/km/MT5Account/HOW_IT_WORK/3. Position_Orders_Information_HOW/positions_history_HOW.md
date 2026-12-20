## positions_history — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `positions_history()` ដើម្បីទាញ **ប្រវត្តិទីតាំងបិទក្នុងចន្លោះពេលដែលកំណត់** ហើយប្រើវាសម្រាប់ **នាំចេញទិន្នន័យទៅទ្រង់ទ្រាយខាងក្រៅ (CSV)**។

ក្នុងឧទាហរណ៍នេះ វិធីនេះជាប្រភពទិន្នន័យកន្លងមក ចំណែកការរៀបទ្រង់ទ្រាយ ការគណនា និងការរក្សាទុកលទ្ធផលនៅខាងកូដអ្នកប្រើ។

---

## ហត្ថលេខាវិធី

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* `open_from` / `open_to` កំណត់ចន្លោះម៉ោងបើកទីតាំង
* `size=0` មានន័យថាកំណត់ត្រាទាំងអស់ត្រឡប់ក្នុងការឆ្លើយតែមួយ
* វិធីនេះត្រឡប់តែទិន្នន័យកន្លងមក ដោយគ្មានការបូកសរុប

---

## 🧩 ឧទាហរណ៍កូដ — នាំចេញប្រវត្តិទីតាំងទៅ CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Exported {len(data.history_positions)} positions to {filename}")
```

ឧទាហរណ៍នេះបង្ហាញសេណារីយ៉ូនាំចេញទិន្នន័យពេញខាងអ្នកប្រើ ផ្អែកលើវិធីកម្រិតទាប។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ហៅវិធី positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

នៅជំហាននេះ៖

* សំណើ async តែមួយទៅម៉ាស៊ីនមេ
* ម៉ាស៊ីនមេច្រោះទីតាំងកន្លងមកតាមម៉ោងបើក
* ទិន្នន័យត្រឡប់មកជាបញ្ជី `history_positions`

វិធីនេះមិនគណនា ឬកែទិន្នន័យទេ។

---

### 2️⃣ រៀបឯកសារ CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

នេះជាកូដអ្នកសុទ្ធ៖

* ការជ្រើសទ្រង់ទ្រាយ (CSV)
* អ៊ិនកូដ
* របៀបសរសេរទិន្នន័យ

API មិនចូលរួមក្នុងដំណើរការនេះ។

---

### 3️⃣ សរសេរក្បាលតារាង

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    'Volume', 'Open Price', 'Close Price',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

ក្បាលជួរឈរ៖

* កំណត់ដោយអ្នកប្រើ
* ឆ្លុះសំណុំវាលដែលបានរើស

---

### 4️⃣ ដើរតាមទីតាំងកន្លងមក

```python
for pos in data.history_positions:
```

ធាតុ `pos` នីមួយៗតំណាងទីតាំងបិទមួយ ហើយមាន៖

* លេខសម្គាល់
* តម្លៃបើក និងតម្លៃបិទ
* រង្វាស់ហិរញ្ញវត្ថុ

---

### 5️⃣ បំប្លែងពេល

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

តម្លៃពេល៖

* មកជាទ្រង់ទ្រាយ protobuf
* បំប្លែងទៅ `datetime` ដើម្បីរៀបទ្រង់ទ្រាយងាយ

---

### 6️⃣ ការគណនាខាងអ្នកប្រើ

```python
total = pos.profit - pos.commission + pos.swap
```

ការគណនាលទ្ធផលចុងក្រោយនៃទីតាំង៖

* ធ្វើនៅខាង client
* API មិនគណនាតម្លៃសរុប

---

### 7️⃣ សរសេរជួរមួយទៅ CSV

```python
writer.writerow([...])
```

នៅជំហាននេះ៖

* រើសវាលទីតាំងដែលត្រូវការ
* ទិន្នន័យបំប្លែងទៅទ្រង់ទ្រាយអក្សរ
* បង្កើតជួរមួយក្នុងឯកសារ CSV

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`positions_history()`**៖

* ត្រឡប់ប្រវត្តិទីតាំងតាមតម្រងដែលកំណត់
* ធ្វើការតម្រៀប និងច្រោះតាមពេល
* មិនវិភាគ ឬរៀបទ្រង់ទ្រាយទិន្នន័យ

**កូដអ្នកប្រើ**៖

* កំណត់ទ្រង់ទ្រាយនាំចេញ
* ធ្វើការគណនា
* គ្រប់គ្រងការបង្ហាញទិន្នន័យ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំស្តង់ដារសម្រាប់ធ្វើការជាមួយទិន្នន័យកន្លងមក៖

> **ទាញប្រវត្តិ → បំប្លែងទិន្នន័យ → រក្សាទុកជាទ្រង់ទ្រាយខាងក្រៅ**

វិធី `positions_history()` ផ្តល់ទីតាំងកន្លងមក ចំណែកការនាំចេញ និងដំណើរការទិន្នន័យនៅខាងអ្នកប្រើ។
