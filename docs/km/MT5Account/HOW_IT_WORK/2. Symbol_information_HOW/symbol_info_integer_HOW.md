## symbol_info_integer — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **លក្ខណៈ integer របស់ symbol ជួញដូរ** ដោយប្រើវិធី async កម្រិតទាប `symbol_info_integer()`។

វិធីនេះប្រើដើម្បីអានប៉ារ៉ាម៉ែត្រ symbol ដែល MetaTrader រក្សាជាចំនួនគត់៖ ចំនួនខ្ទង់ទសភាគ, spread, របៀបជួញដូរ និងលក្ខណៈលេខផ្សេងទៀត។

ការហៅម្ដងៗស្នើ **លក្ខណៈ integer ជាក់លាក់មួយ នៃ symbol មួយ**។

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ (ឧ. `"EURUSD"`)
* `property` បញ្ជាក់ **លក្ខណៈ integer ណាមួយរបស់ symbol** ដែលត្រូវយក
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* វិធីនេះត្រឡប់ object ដែលមានតម្លៃលក្ខណៈ integer

---

## 🧩 ឧទាហរណ៍កូដ — យកខ្ទង់ទសភាគ និង Spread

```python
# Get digits (decimal places)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Get spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

ក្នុងឧទាហរណ៍នេះ `symbol_info_integer()` ប្រើដើម្បីយកប៉ារ៉ាម៉ែត្រដែលប៉ះពាល់ផ្ទាល់ដល់ការគណនាតម្លៃ និងលក្ខខណ្ឌជួញដូររបស់ symbol។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ស្នើចំនួនខ្ទង់ទសភាគ

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

នៅជំហាននេះ មានការហៅ async មួយ។

* ឈ្មោះ symbol ដាក់ទៅវិធី
* អាគុយម៉ង់ទីពីរបញ្ជាក់ប្រភេទលក្ខណៈ integer (`SYMBOL_DIGITS`)
* terminal ត្រឡប់ object ឆ្លើយដែលមានលទ្ធផល

តម្លៃលេខខ្លួនឯងស្ថិតក្នុងវាល `result.value`។

---

### 2️⃣ ប្រើតម្លៃដែលបានយក

```python
print(f"Digits: {result.value}")
```

* `result.value` — ចំនួនខ្ទង់ទសភាគ
* ប្រភេទតម្លៃ — `int`
* តម្លៃនេះប្រើផ្ទាល់ក្នុងការគណនាតម្លៃបាន

នៅដំណាក់កាលនេះ គ្មានការហៅ API បន្ថែមទេ។

---

### 3️⃣ ស្នើ Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

វិធីនេះត្រូវបានហៅម្ដងទៀតសម្រាប់ symbol ដដែល ប៉ុន្តែជាមួយលក្ខណៈផ្សេង។

សំខាន់៖

* ការហៅម្ដងៗយក **លក្ខណៈតែមួយ**
* តម្លៃមិនត្រូវបាន cache ដោយស្វ័យប្រវត្តិ
* លក្ខណៈនីមួយៗត្រូវបានស្នើដោយការហៅដាច់ពីគ្នា

---

### 4️⃣ ធ្វើការជាមួយតម្លៃ Spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread គិតជា point
* តម្លៃជាចំនួនគត់
* ប្រើផ្ទាល់ ដោយមិនបំប្លែង

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_info_integer()` ប្រើជាប្រភពប៉ារ៉ាម៉ែត្រ integer របស់ symbol ជួញដូរ។

វិធីនេះត្រូវបានហៅដាច់ពីគ្នាសម្រាប់លក្ខណៈដែលត្រូវការ ហើយការប្រើតម្លៃដែលបានយកទាំងអស់នៅខាងកូដអ្នកហៅ។
