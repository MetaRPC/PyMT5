## opened_orders — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `opened_orders()` ដើម្បីយក **ស្ថានភាពពេលនោះនៃគណនីជួញដូរ**៖

* បញ្ជី order រង់ចាំ
* បញ្ជីទីតាំងបើក

វិធីនេះប្រើសម្រាប់តាមដានគណនី បង្ហាញស្ថានភាពជួញដូរ និងសម្រេចបន្ទាប់។

---

## ហត្ថលេខាវិធី

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* `sort_mode` ប៉ះពាល់ **តែលំដាប់នៃ order រង់ចាំ**
* ទីតាំងត្រូវបានត្រឡប់ដោយគ្មានការតម្រៀប
* វិធីនេះត្រឡប់ object ស្ថានភាពសរុបតែមួយ

---

## 🧩 ឧទាហរណ៍កូដ — យក order និងទីតាំងដែលកំពុងបើក

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Pending orders: {len(data.opened_orders)}")
print(f"Open positions: {len(data.position_infos)}")

# Show positions
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Show orders
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

ឧទាហរណ៍នេះបង្ហាញការធ្វើការជាមួយលទ្ធផល ដោយគ្មានការច្រោះ ឬបំប្លែងបន្ថែម។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ហៅវិធី opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

នៅជំហាននេះ៖

* ធ្វើសំណើ async តែមួយ
* ម៉ាស៊ីនមេរៀបស្ថានភាពជួញដូរបច្ចុប្បន្នរបស់គណនី
* ទិន្នន័យត្រឡប់មកជា object តែមួយ

object នេះជា **ស្ថានភាពពេលមួយជាក់លាក់**។

---

### 2️⃣ រចនាសម្ព័ន្ធលទ្ធផល

ការឆ្លើយមានបញ្ជីឯករាជ្យពីរ៖

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

នេះជាអ្វីខុសគ្នាស្រឡះ៖

* ទីតាំង — ការជួញដូរដែលបើករួច
* order — រង់ចាំការប្រតិបត្តិ

ពួកវាត្រឡប់មកជាមួយគ្នា ព្រោះឆ្លុះស្ថានភាពគណនីតែមួយ។

---

### 3️⃣ រាប់ order និងទីតាំង

```python
len(data.opened_orders)
len(data.position_infos)
```

នៅទីនេះ៖

* បញ្ជីត្រូវបានរៀបដោយម៉ាស៊ីនមេរួច
* client គ្រាន់តែរាប់ធាតុ

វិធីនេះមិនច្រោះ ឬលាក់ទិន្នន័យទេ។

---

### 4️⃣ ដើរតាមទីតាំងបើក

```python
for pos in data.position_infos:
```

ធាតុនីមួយៗក្នុងបញ្ជីទីតាំងមានវាលមួយចំនួន ដូចជា៖

* `ticket` — លេខសម្គាល់ទីតាំង
* `symbol` — ឧបករណ៍ជួញដូរ
* `volume` — បរិមាណទីតាំង
* `price_open` — តម្លៃបើក
* `profit` — ចំណេញ ឬខាតបច្ចុប្បន្ន

កូដអ្នកប្រើ៖

* រើសវាលដែលត្រូវការ
* រៀបទ្រង់ទ្រាយលទ្ធផល
* សម្រេចថាអ្វីសំខាន់

---

### 5️⃣ ដើរតាម order រង់ចាំ

```python
for order in data.opened_orders:
```

order រង់ចាំ៖

* មិនមានចំណេញបច្ចុប្បន្ន
* ប្រើ `volume_initial` ជំនួស `volume`
* មានដាច់ពីទីតាំង

នេះបញ្ជាក់ហេតុផលដែលវិធីនេះត្រឡប់បញ្ជីពីរផ្សេងគ្នា។

---

### 6️⃣ តួនាទីប៉ារ៉ាម៉ែត្រ `sort_mode`

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

**សំខាន់៖**

* ការតម្រៀបអនុវត្ត **តែលើ order រង់ចាំ**
* ទីតាំងមិនត្រូវបានតម្រៀប
* ការតម្រៀបធ្វើនៅខាងម៉ាស៊ីនមេ

client ទទួលបញ្ជី order ដែលតម្រៀបរួច។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`opened_orders()`**៖

* ត្រឡប់ស្ថានភាពបច្ចុប្បន្ននៃ order និងទីតាំង
* ប្រមូលទិន្នន័យនៅខាងម៉ាស៊ីនមេ
* មិនច្រោះ ឬវិភាគ
* មិនសម្រេចការជួញដូរ

**កូដអ្នកប្រើ**៖

* សម្រេចថាប្រើវាលណា
* របៀបបង្ហាញទិន្នន័យ
* សកម្មភាពបន្ទាប់

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំមូលដ្ឋាននៃការធ្វើការជាមួយវិធីកម្រិតទាបដែលប្រមូលទិន្នន័យ៖

> **យកស្ថានភាពពេលនោះ → ញែកទិន្នន័យ → សម្រេច**

វិធី `opened_orders()` ផ្តល់ស្ថានភាពជួញដូរបច្ចុប្បន្ន ចំណែកការវិភាគ និងសកម្មភាពបន្ទាប់នៅខាងកូដអ្នកប្រើ។
