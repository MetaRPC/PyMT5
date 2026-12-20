## order_modify — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធីកម្រិតទាប `order_modify()` ដើម្បី **កែប៉ារ៉ាម៉ែត្ររបស់ order ដែលមានស្រាប់** ជាក់លាក់ — **ប្តូរតម្លៃចូលរបស់ order រង់ចាំ**។

សំខាន់ត្រូវយល់៖

* order **មានស្រាប់ហើយ**
* វាមាន `ticket`
* វិធីនេះ **មិនបង្កើត order ថ្មី**
* វិធីនេះ **មិនបើកទីតាំង**

ប្រើវាពេលត្រូវកែ order ដែលបានដាក់រួច ឱ្យសមនឹងស្ថានភាពទីផ្សារពេលនេះ។

---

## ហត្ថលេខាវិធី

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async
* ធ្វើសកម្មភាពជួញដូរពិត
* ធ្វើការជាមួយ order ដែលមាន តាម `ticket`
* កែ **តែប៉ារ៉ាម៉ែត្រដែលបញ្ជាក់ច្បាស់**

---

## 🧩 ឧទាហរណ៍កូដ — កែតម្លៃ order រង់ចាំ

```python
# Get current instrument price
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calculate new price (15 pips below market)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Form order modification request
request = OrderModifyRequest(
    ticket=789012,      # ticket of existing pending order
    stop_loss=0,        # SL is not changed
    take_profit=0,      # TP is not changed
    price=new_price     # new entry price
)

result = await account.order_modify(request)
```

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកតម្លៃទីផ្សារពេលនេះ

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

នៅជំហាននេះ៖

* ស្នើ tick ចុងក្រោយរបស់ symbol
* ប្រើតម្លៃ bid ពេលនេះ
* API ត្រឡប់តែទិន្នន័យទីផ្សារ គ្មានការសម្រេចជួញដូរ

តម្លៃនេះប្រើជាមូលដ្ឋានគណនាតម្លៃ order ថ្មី។

---

### 2️⃣ គណនាតម្លៃថ្មីសម្រាប់ order រង់ចាំ

```python
new_price = current_bid - (15 * pip_size)
```

នេះជាការសម្រេចជួញដូររបស់អ្នក៖

* order ត្រូវរុញទៅក្រោមតម្លៃពេលនេះ
* ករណីធម្មតាសម្រាប់ BUY LIMIT
* ចំនួនរុញ (15 pip) កំណត់ដោយយុទ្ធសាស្ត្រ

API មិនចូលរួមជំហាននេះ។

---

### 3️⃣ បង្កើត OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

**ចំណុចសំខាន់៖**

* `ticket` — អត្តសញ្ញាណរបស់ order ដែលកំពុងកែ
* **មានតែប៉ារ៉ាម៉ែត្រ `price` ដែលកំពុងប្តូរ**
* ប៉ារ៉ាម៉ែត្រ SL និង TP បញ្ជាក់ច្បាស់ថាមិនប្តូរ

វិធី `order_modify()` មិនសន្មត និងមិនប្តូរប៉ារ៉ាម៉ែត្រដែលមិនបានដាក់ក្នុងសំណើ។

---

### 4️⃣ ដាក់សំណើកែ

```python
result = await account.order_modify(request)
```

នៅដំណាក់កាលនេះ៖

* សំណើជួញដូរត្រូវបានដាក់ទៅម៉ាស៊ីនមេ
* ម៉ាស៊ីនមេពិនិត្យថាតម្លៃថ្មីត្រឹមត្រូវ
* គិតការកំណត់របស់ broker និងច្បាប់ជួញដូរ

order ត្រូវបានកែ ឬប្រតិបត្តិការត្រូវបដិសេធ។

---

### 5️⃣ លទ្ធផលប្រតិបត្តិការ

ចម្លើយមាន៖

* កូដប្រតិបត្តិ
* ការពិពណ៌នាលទ្ធផល
* ព័ត៌មាន order ដែលបានធ្វើបច្ចុប្បន្នភាព

លទ្ធផល **ត្រូវពិនិត្យ** ដោយកូដអ្នកប្រើ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`order_modify()`**៖

* ទទួលសំណើកែ order
* ព្យាយាមអនុវត្តការប្តូរលើម៉ាស៊ីនមេ
* ត្រឡប់លទ្ធផលបច្ចេកទេស
* មិនសម្រេចជួញដូរជំនួសអ្នក

**កូដអ្នកប្រើ**៖

* សម្រេចថាពេលណា និងហេតុអ្វីត្រូវកែ order
* គណនាតម្លៃថ្មី
* ជ្រើសប៉ារ៉ាម៉ែត្រដែលត្រូវកែ
* វិភាគលទ្ធផលប្រតិបត្តិការ

---

## សង្ខេប

វិធី `order_modify()` ប្រើសម្រាប់ **កែប៉ារ៉ាម៉ែត្រ order ដែលមាន ឱ្យចំ**។

លំនាំប្រើឱ្យត្រឹមត្រូវ៖

> **យកទិន្នន័យទីផ្សារ → គណនាប៉ារ៉ាម៉ែត្រថ្មី → ដាក់ការកែ → ពិនិត្យលទ្ធផល**

វាជាឧបករណ៍ស្នូលសម្រាប់គ្រប់គ្រង order រង់ចាំថាមវន្ត ក្នុងយុទ្ធសាស្ត្រជួញដូរស្វ័យប្រវត្តិ។
