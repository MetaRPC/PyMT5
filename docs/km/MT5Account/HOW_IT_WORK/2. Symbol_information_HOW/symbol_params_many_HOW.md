## symbol_params_many — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbol_params_many()` ដើម្បីយក **ប៉ារ៉ាម៉ែត្រសម្រាប់ symbol ទាំងអស់** ដោយទាញតាមទំព័រ។

វិធី `symbol_params_many()` រៀបសម្រាប់ទាញព័ត៌មានជាបាច់ សម្រាប់ symbol ច្រើនក្នុងពេលតែមួយ។ ដោយចំនួន symbol អាចធំ API ប្រើ **ការទាញតាមទំព័រ**។

---

## ហត្ថលេខាវិធី

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* ប៉ារ៉ាម៉ែត្រសំណើដាក់តាម object `SymbolParamsManyRequest`
* ការកំណត់ទាញតាមទំព័រស្ថិតក្នុងសំណើ
* វិធីនេះត្រឡប់ទិន្នន័យមួយទំព័រក្នុងមួយការហៅ

---

## 🧩 ឧទាហរណ៍កូដ — ដើរតាមទំព័រទាំងអស់

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total symbols retrieved: {len(all_symbols)}")
    return all_symbols
```

ក្នុងឧទាហរណ៍នេះ វិធី `symbol_params_many()` ប្រើក្នុងរង្វិល ដើម្បីយកទំព័រទាំងអស់ម្តងមួយតាមលំដាប់។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ កំណត់ប៉ារ៉ាម៉ែត្រទាញតាមទំព័រ

```python
page_number = 0
items_per_page = 100
```

* `page_number` បញ្ជាក់លេខទំព័រ (រាប់ចាប់ពី `0`)
* `items_per_page` កំណត់ចំនួន symbol អតិបរមាក្នុងមួយទំព័រ

ទំហំទំព័រជ្រើសដោយអ្នកប្រើ តាមតុល្យភាពរវាងល្បឿន និងទំហំទិន្នន័យ។

---

### 2️⃣ បង្កើតសំណើ

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

នៅជំហាននីមួយៗនៃរង្វិល៖

* object សំណើថ្មីត្រូវបានបង្កើត
* ប៉ារ៉ាម៉ែត្រទំព័របច្ចុប្បន្នត្រូវបានដាក់ក្នុងវា

វិធីនេះមិនរក្សាស្ថានភាពការទាញតាមទំព័រទេ — ការគ្រប់គ្រងទំព័រទាំងអស់នៅខាងកូដអ្នកប្រើ។

---

### 3️⃣ យកទិន្នន័យមួយទំព័រ

```python
data = await account.symbol_params_many(request)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* server ត្រឡប់ symbol មួយទំព័រ
* សារឆ្លើយមាន៖

  * បញ្ជីប៉ារ៉ាម៉ែត្រ symbol សម្រាប់ទំព័របច្ចុប្បន្ន
  * ចំនួន symbol សរុប (`symbols_total`)

---

### 4️⃣ ប្រមូលលទ្ធផល

```python
all_symbols.extend(data.symbol_infos)
```

ទិន្នន័យដែលបានយកត្រូវបានបន្ថែមទៅបញ្ជីសរុប។

API មិនប្រមូលទំព័រដោយស្វ័យប្រវត្តិទេ — ធ្វើដោយដៃក្នុងកូដអ្នកប្រើ។

---

### 5️⃣ លក្ខខណ្ឌចេញពីរង្វិល

```python
if len(all_symbols) >= data.symbols_total:
    break
```

រង្វិលឈប់ពេល៖

* ចំនួន symbol ដែលបានប្រមូលដល់ចំនួនសរុប

---

```python
if len(data.symbol_infos) == 0:
    break
```

ការពិនិត្យសុវត្ថិភាពបន្ថែម៖

* បើ server ត្រឡប់ទំព័រទទេ
* សំណើបន្ទាប់ទៀតគ្មានន័យ

---

### 6️⃣ ទៅទំព័របន្ទាប់

```python
page_number += 1
```

ក្រោយដំណើរការទំព័របច្ចុប្បន្ន លេខត្រូវបានបន្ថែម ហើយរង្វិលបន្ត។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbol_params_many()`**៖

* ត្រឡប់ប៉ារ៉ាម៉ែត្រ symbol មួយទំព័រ
* រាយការណ៍ចំនួន symbol សរុប
* មិនគ្រប់គ្រងការទាញតាមទំព័រ
* មិនប្រមូលទិន្នន័យ

**`get_all_symbols()`**៖

* គ្រប់គ្រងលេខទំព័រ
* ប្រមូលលទ្ធផល
* កំណត់លក្ខខណ្ឌឈប់
* ប្រមូលបញ្ជីចុងក្រោយ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំស្តង់ដារនៃការធ្វើការជាមួយវិធីកម្រិតទាបដែលទាញតាមទំព័រ៖

> **ស្នើទំព័រ → ដំណើរការទិន្នន័យ → ពិនិត្យលក្ខខណ្ឌ → ស្នើទំព័របន្ទាប់**

វិធី `symbol_params_many()` ផ្តល់ទិន្នន័យតាមទំព័រ ឯការដើរតាម និងប្រមូលទាំងអស់ស្ថិតនៅខាងកូដអ្នកប្រើ។
