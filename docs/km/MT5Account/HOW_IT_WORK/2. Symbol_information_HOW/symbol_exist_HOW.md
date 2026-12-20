## symbol_exist — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបពិនិត្យ **ថា symbol ជួញដូរមានក្នុង terminal ឬអត់** ដោយប្រើវិធី async កម្រិតទាប `symbol_exist()`។

វិធីនេះប្រើសម្រាប់ផ្ទៀងទិន្នន័យបញ្ចូលមូលដ្ឋាន៖ មុនជាវ មុនជួញដូរ ឬមុនទាញប៉ារ៉ាម៉ែត្រ symbol។

វាឆ្លើយសំណួរតែមួយ៖

> *តើ symbol ដែលមានឈ្មោះនេះ terminal ស្គាល់ទេ?*

---

## ហត្ថលេខាវិធី

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជា string (ឧ. `"EURUSD"`)
* `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* វិធីនេះត្រឡប់ object ដែលមានព័ត៌មានថា symbol មានឬអត់

---

## 🧩 ឧទាហរណ៍កូដ — ពិនិត្យ Symbol ច្រើន

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results
```

ក្នុងឧទាហរណ៍នេះ `symbol_exist()` ប្រើដើម្បីពិនិត្យបញ្ជី symbol ម្តងមួយតាមលំដាប់។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ដើរតាមបញ្ជី Symbol

```python
for symbol in symbols:
```

អនុគមន៍ដើរតាមបញ្ជី string ដែល string នីមួយៗជាឈ្មោះ symbol ជួញដូរ។

ការពិនិត្យធ្វើ **ម្តងមួយតាមលំដាប់** សម្រាប់ symbol នីមួយៗដាច់ពីគ្នា។

---

### 2️⃣ ពិនិត្យថា Symbol មាន

```python
data = await account.symbol_exist(symbol=symbol)
```

នៅជំហាននេះ មានការហៅ async មួយ។

* ឈ្មោះ symbol ដាក់ទៅវិធី
* terminal ពិនិត្យថា symbol នោះស្គាល់ឬអត់
* លទ្ធផលត្រឡប់មកជា object ឆ្លើយ

វិធីនេះមិនបោះកំហុសបើ symbol រកមិនឃើញទេ — ព័ត៌មាននោះត្រឡប់ក្នុងទិន្នន័យឆ្លើយ។

---

### 3️⃣ យកលទ្ធផលពិនិត្យ

```python
results[symbol] = data.exists
```

object ឆ្លើយមានវាល `exists`។

* `True` — symbol មាន
* `False` — symbol រកមិនឃើញ

មានតែការពិតនេះដែលរក្សាទុកក្នុង dictionary ដោយគ្មានព័ត៌មាន symbol បន្ថែម។

---

### 4️⃣ ដំណើរការលទ្ធផល

```python
for symbol, exists in results.items():
```

បន្ទាប់ពីពិនិត្យរួច លទ្ធផលត្រូវបានដំណើរការដាច់ដោយឡែក។

នេះអនុញ្ញាតឱ្យ៖

* ប្រមូលទិន្នន័យសិន
* រួចសម្រេចចិត្ត ឬបង្ហាញព័ត៌មាន

---

### 5️⃣ បង្ហាញព័ត៌មាន

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'exists' if exists else 'not found'}")
```

នៅទីនេះប្រើកូដធម្មតារបស់អ្នក៖

* រៀបស្ថានភាពដែលអានបាន
* បង្ហាញឈ្មោះ symbol និងលទ្ធផលពិនិត្យ

កូដនេះមិនប៉ះពាល់ការពិនិត្យខ្លួនឯងទេ — មានតែដើម្បីងាយមើល។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `symbol_exist()` ប្រើជាវិធីសាមញ្ញដើម្បីផ្ទៀងថាឈ្មោះ symbol ត្រឹមត្រូវ។

វិធីនេះត្រូវបានហៅសម្រាប់ symbol នីមួយៗដាច់ពីគ្នា ត្រឡប់ព័ត៌មានថាវាមានឬអត់ ហើយការដំណើរការលទ្ធផលទាំងអស់នៅខាងកូដអ្នកហៅ។
