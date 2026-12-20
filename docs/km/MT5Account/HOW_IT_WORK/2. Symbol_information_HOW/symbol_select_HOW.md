## symbol_select — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbol_select()` ដើម្បី **គ្រប់គ្រងខ្លឹមសារ Market Watch** — បន្ថែម និងដក symbol។

ឧទាហរណ៍ធ្វើការងារជាក់ស្តែង៖ សម្អាត Market Watch ឱ្យនៅសល់តែបញ្ជី symbol ដែលកំណត់ទុកជាមុន។

---

## ហត្ថលេខាវិធី

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ
* `select=True` បន្ថែម symbol ទៅ Market Watch
* `select=False` ដក symbol ពី Market Watch
* វិធីនេះត្រឡប់លទ្ធផលប្រតិបត្តិការ

---

## 🧩 ឧទាហរណ៍កូដ — សម្អាត Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removed: {symbol}")

    print(f"Removed {len(removed)} symbols from Market Watch")
    return removed
```

ឧទាហរណ៍នេះបង្ហាញការប្រើ `symbol_select()` ជាក់ស្តែង ដើម្បីគ្រប់គ្រងបញ្ជី symbol ដែលបង្ហាញ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកចំនួន Symbol ដែលបានជ្រើស

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

នៅជំហាននេះ៖

* ចំនួន symbol ក្នុង Market Watch ត្រូវបានស្នើ
* តម្លៃនេះប្រើជាព្រំនៃការដើរតាម

---

### 2️⃣ ដើរតាម Symbol តាម Index

```python
for i in range(total):
```

កូដដើរតាម symbol ទាំងអស់ដែលកំពុងបន្ថែមក្នុង Market Watch ម្តងមួយតាមលំដាប់។

---

### 3️⃣ យកឈ្មោះ Symbol

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

នៅជំហាននេះ៖

* ឈ្មោះ symbol ត្រូវបានយកតាម index
* ឈ្មោះនោះប្រើដើម្បីសម្រេចថាត្រូវដកឬអត់

---

### 4️⃣ ដក Symbol ពី Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

បើ symbol មិននៅក្នុងបញ្ជី `keep_symbols`៖

* `symbol_select()` ត្រូវបានហៅជាមួយ `select=False`
* មានសំណើទៅ terminal ឱ្យដក symbol ពី Market Watch

---

### 5️⃣ ពិនិត្យលទ្ធផលប្រតិបត្តិការ

```python
if data.success:
```

វិធីនេះត្រឡប់ object ដែលមានទង់ `success`៖

* `True` — ប្រតិបត្តិការបានជោគជ័យ
* `False` — ប្រតិបត្តិការមិនបានបញ្ចប់

កូដអ្នកប្រើសម្រេចថាត្រូវអានលទ្ធផលយ៉ាងណា។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbol_select()`**៖

* បន្ថែម ឬដក symbol ពី Market Watch
* ធ្វើប្រតិបត្តិការជាក់លាក់មួយ
* ត្រឡប់លទ្ធផលប្រតិបត្តិការ

**`cleanup_market_watch()`**៖

* កំណត់ថា symbol ណាត្រូវទុក
* គ្រប់គ្រងការដើរតាមបញ្ជី
* សម្រេចថាត្រូវដក
* ប្រមូលលទ្ធផល

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំគ្រប់គ្រងស្ថានភាពតាម API កម្រិតទាប៖

> **យកស្ថានភាពបច្ចុប្បន្ន → សម្រេចចិត្ត → ប្តូរស្ថានភាព → ពិនិត្យលទ្ធផល**

វិធី `symbol_select()` ធ្វើប្រតិបត្តិការតែមួយដាច់ នៃការបន្ថែម ឬដក symbol ឯការគ្រប់គ្រង Market Watch ទាំងអស់ស្ថិតនៅខាងកូដអ្នកប្រើ។
