## symbol_is_synchronized — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbol_is_synchronized()` ដើម្បីកំណត់ **ថា symbol រួចរាល់សម្រាប់ប្រើឬនៅ** និងរបៀបរង់ចាំឱ្យ symbol សមកាលកម្មជាមួយ server ផ្អែកលើវា។

សមកាលកម្ម symbol មានន័យថា៖

* terminal បានផ្ទុកទិន្នន័យសម្រាប់ឧបករណ៍
* symbol ប្រើបានសម្រាប់យកតម្លៃ, session និង tick

មុនសមកាលកម្មចប់ វិធីទីផ្សារជាច្រើនអាចត្រឡប់ទិន្នន័យទទេ ឬមិនត្រឹមត្រូវ។

---

## ហត្ថលេខាវិធី

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ
* វិធីនេះត្រឡប់ object ដែលមានទង់សមកាលកម្ម
* វិធីនេះមិនចាប់ផ្តើមសមកាលកម្មទេ វារាយការណ៍តែស្ថានភាពបច្ចុប្បន្ន

---

## 🧩 ឧទាហរណ៍កូដ — រង់ចាំ Symbol សមកាលកម្ម

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False
```

ឧទាហរណ៍នេះបង្ហាញលំនាំធម្មតា៖ **ពិនិត្យ → ចាប់ផ្តើម → រង់ចាំ → ពិនិត្យម្ដងទៀត**។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ ពិនិត្យស្ថានភាពសមកាលកម្មបច្ចុប្បន្ន

```python
result = await account.symbol_is_synchronized(symbol)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* server រាយការណ៍ថា symbol សមកាលកម្មឬអត់
* លទ្ធផលមានក្នុងវាល `result.synchronized`

បើតម្លៃជា `True` មិនត្រូវការការងារបន្ថែមទេ។

---

### 2️⃣ ជ្រើស Symbol ក្នុង Terminal

```python
await account.symbol_select(symbol, True)
```

បើ symbol មិនទាន់សមកាលកម្ម៖

* វាត្រូវបានជ្រើស (បន្ថែម) ទៅ Market Watch ដោយបង្ខំ
* នេះចាប់ផ្តើមដំណើរការផ្ទុកទិន្នន័យសម្រាប់ symbol

សំខាន់៖ សមកាលកម្មមិនកើតឡើងភ្លាមៗទេ។

---

### 3️⃣ ពិនិត្យឡើងវិញ ដោយមានការរង់ចាំ

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

មានការរង់ចាំដែលពន្យាពេលកើនឡើង៖

* ការព្យាយាមទីមួយ — ក្រោយ 0.5 វិនាទី
* បន្ទាប់មកការពន្យាកើនបន្តិចម្តងៗ

នេះឱ្យ server មានពេលផ្ទុកទិន្នន័យឱ្យចប់។

---

### 4️⃣ ពិនិត្យលទ្ធផលក្រោយរង់ចាំ

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

ក្រោយការផ្អាកម្ដងៗ៖

* មានការពិនិត្យម្ដងទៀត
* បើសមកាលកម្មចប់ អនុគមន៍ត្រឡប់ `True`

---

### 5️⃣ ដោះស្រាយពេលសមកាលកម្មបរាជ័យ

```python
print(f"Failed to synchronize {symbol} after {max_retries} attempts")
return False
```

បើក្រោយការព្យាយាមទាំងអស់ symbol នៅមិនសមកាលកម្ម៖

* វាចាត់ទុកថាមិនអាចប្រើបាន
* មិនធ្វើការបន្តជាមួយវាទេ

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbol_is_synchronized()`**៖

* រាយការណ៍ស្ថានភាពសមកាលកម្មបច្ចុប្បន្នរបស់ symbol
* មិនចាប់ផ្តើមផ្ទុកទិន្នន័យ
* មិនរង់ចាំឱ្យសមកាលកម្មចប់

**`ensure_symbol_synchronized()`**៖

* សម្រេចថាត្រូវធ្វើអ្វីពេលគ្មានសមកាលកម្ម
* ចាប់ផ្តើមការជ្រើស symbol
* រៀបការរង់ចាំ និងការព្យាយាមម្ដងទៀត
* ធ្វើការសម្រេចចុងក្រោយ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំធម្មតានៃការធ្វើការជាមួយស្ថានភាពក្នុង API កម្រិតទាប៖

> **ពិនិត្យស្ថានភាព → ចាប់ផ្តើមសកម្មភាព → ពិនិត្យម្ដងទៀត → សម្រេចចិត្ត**

វិធី `symbol_is_synchronized()` ផ្តល់តែព័ត៌មានអំពីស្ថានភាពបច្ចុប្បន្ន ឯការរង់ចាំ និងគ្រប់គ្រងសមកាលកម្មទាំងអស់ស្ថិតនៅខាងកូដអ្នកប្រើ។
