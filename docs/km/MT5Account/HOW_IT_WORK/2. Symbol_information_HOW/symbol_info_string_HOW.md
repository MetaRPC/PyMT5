## symbol_info_string — របៀបដំណើរការ (SYMBOL_PATH)

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbol_info_string()` ដើម្បីយកលក្ខណៈ string របស់ symbol ហើយញែកវានៅកម្រិតកូដកម្មវិធី។

ឧទាហរណ៍ប្រើលក្ខណៈ `SYMBOL_PATH` ដែលពិពណ៌នាទីតាំង symbol ក្នុងឋានានុក្រម Market Watch របស់ terminal MetaTrader។

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ
* `property` បញ្ជាក់លក្ខណៈ string ណាមួយរបស់ symbol ដែលត្រូវយក
* វិធីនេះត្រឡប់ object ដែលមានតម្លៃលក្ខណៈ string

---

## 🧩 ឧទាហរណ៍កូដ — យក និងញែកផ្លូវ Symbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
```

ក្នុងឧទាហរណ៍នេះ វិធី `symbol_info_string()` ប្រើដើម្បីយកផ្លូវ symbol រួច string ត្រូវបានញែកជាកម្រិតដាច់ពីគ្នា។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ស្នើលក្ខណៈ String របស់ Symbol

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* ឈ្មោះ symbol និងប្រភេទលក្ខណៈ string ដាក់ទៅ terminal
* object ឆ្លើយត្រូវបានត្រឡប់

វិធីខ្លួនឯងមិនអានតម្លៃទេ — វាត្រឡប់តែ string ដែលភ្ជាប់ជាមួយ symbol។

---

### 2️⃣ យកតម្លៃ

```python
path = result.value
```

នៅទីនេះ៖

* `result.value` — string Python ធម្មតា
* ឧទាហរណ៍តម្លៃ៖

```
Forex\\Majors\\EURUSD
```

បន្ទាប់ពីបន្ទាត់នេះ ការងារ API ចប់ហើយ។ បន្តប្រើតែតម្លៃក្នុងមូលដ្ឋាន។

---

### 3️⃣ ញែក String ជាកម្រិត

```python
folders = path.split("\\")
```

សញ្ញាបំបែកកម្រិតគឺតួអក្សរ `\\`។

លទ្ធផលជាបញ្ជី string៖

```python
["Forex", "Majors", "EURUSD"]
```

ការញែក string ធ្វើទាំងស្រុងនៅខាងកូដអ្នកប្រើ។

---

### 4️⃣ ទម្រង់ងាយអាន

```python
print(f"Hierarchy: {' > '.join(folders)}")
```

ជំហាននេះមិនពាក់ព័ន្ធនឹង API ទេ។

វាត្រូវការតែសម្រាប់៖

* បង្ហាញឋានានុក្រមឱ្យឃើញ
* ស្វែងកំហុស
* បង្ហាញលើចំណុចប្រទាក់

---

## SYMBOL_PATH មានន័យអ្វី

`SYMBOL_PATH` គឺជាការពិពណ៌នា string នៃ **ទីតាំង symbol ក្នុងមែកធាង Market Watch** របស់ terminal MetaTrader។

ធាតុចុងក្រោយនៃផ្លូវតែងតែត្រូវនឹង symbol ខ្លួនឯង ឯធាតុមុនៗជាក្រុមដែលវាត្រូវបានបង្ហាញ។

ឧទាហរណ៍៖

```
Forex\\Majors\\EURUSD
```

មានន័យថា៖

> symbol `EURUSD` ស្ថិតក្នុងក្រុម `Majors` ដែលស្ថិតក្នុងក្រុម `Forex`

---

## កំណត់សម្គាល់សំខាន់

រចនាសម្ព័ន្ធ `SYMBOL_PATH`៖

* មិនមានស្តង់ដារ
* អាចខុសគ្នាតាម broker
* អាចមានជម្រៅខុសគ្នា

ដូច្នេះផ្លូវគួរចាត់ទុកជា **metadata ពិពណ៌នា** មិនមែនជាទម្រង់តឹងរ៉ឹងទេ។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_string()` ប្រើដើម្បីយកលក្ខណៈ string របស់ symbol ហើយញែកវាក្នុងកូដកម្មវិធី។

វិធីនេះត្រឡប់ string ដោយមិនអាន ឯការវិភាគ និងប្រើតម្លៃទាំងអស់នៅខាងអ្នកប្រើទាំងស្រុង។
