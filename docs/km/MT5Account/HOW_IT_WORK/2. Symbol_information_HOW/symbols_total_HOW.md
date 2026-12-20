## symbols_total — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbols_total()` ដើម្បីយក **ចំនួន symbol ជួញដូរ** ហើយគណនាការប្រើ Market Watch ផ្អែកលើវា។

វិធី `symbols_total()` ត្រឡប់តែតម្លៃលេខ — ចំនួន symbol សរុប។ ការវិភាគ និងការអានទាំងអស់ធ្វើនៅខាងកូដអ្នកប្រើ។

---

## ហត្ថលេខាវិធី

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `selected_only=True` — រាប់តែ symbol ពី Market Watch
* `selected_only=False` — រាប់ symbol ទាំងអស់ដែលមានលើ server
* វិធីនេះត្រឡប់ object ដែលមានតម្លៃលេខ `total`

---

## 🧩 ឧទាហរណ៍កូដ — គណនាការប្រើ Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch Usage:")
    print(f"  Using {used} of {total} symbols ({usage_pct:.1f}%)")

    return result
```

ក្នុងឧទាហរណ៍នេះ វិធីនេះត្រូវបានហៅពីរដងជាមួយប៉ារ៉ាម៉ែត្រផ្សេងគ្នា ដើម្បីប្រៀបធៀបចំនួន symbol សរុប និងចំនួន symbol ដែលបានបន្ថែមទៅ Market Watch។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកចំនួន Symbol សរុប

```python
all_data = await account.symbols_total(selected_only=False)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* server ត្រឡប់ចំនួន symbol ទាំងអស់ដែលមានលើវេទិកា
* តម្លៃមានក្នុងវាល `all_data.total`

---

### 2️⃣ យកចំនួន Symbol ក្នុង Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

នៅទីនេះវិធីនេះត្រូវបានប្រើម្ដងទៀត ប៉ុន្តែសម្រាប់ផ្នែកទិន្នន័យផ្សេង៖

* រាប់តែ symbol ដែលបានបន្ថែមទៅ Market Watch
* លទ្ធផលក៏ត្រឡប់ក្នុងវាល `mw_data.total` ដែរ

---

### 3️⃣ យកតម្លៃលេខ

```python
total = all_data.total
used = mw_data.total
```

នៅដំណាក់កាលនេះ៖

* លែងប្រើ API
* បន្ទាប់មកជាការធ្វើការជាមួយលេខក្នុង Python ធម្មតា

---

### 4️⃣ គណនាភាគរយការប្រើ

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

កូដអ្នកប្រើ៖

* ការពារការចែកនឹងសូន្យ
* គណនាភាគរយនៃ symbol ដែលបានបន្ថែមទៅ Market Watch

---

### 5️⃣ ប្រមូលលទ្ធផល

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

វិធី `symbols_total()` ត្រឡប់តែលេខ ឯរចនាសម្ព័ន្ធលទ្ធផលត្រូវបានប្រមូលទាំងស្រុងនៅខាងអ្នកប្រើ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbols_total()`**៖

* ត្រឡប់ចំនួន symbol
* មិនប្រៀបធៀបតម្លៃ
* មិនគណនាភាគរយ
* មិនសន្និដ្ឋាន

**`calculate_mw_usage()`**៖

* ហៅវិធីជាមួយប៉ារ៉ាម៉ែត្រផ្សេងគ្នា
* ប្រៀបធៀបលទ្ធផល
* ធ្វើការគណនា
* ប្រមូលស្ថិតិ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំសាមញ្ញ ប៉ុន្តែសំខាន់ នៃការធ្វើការជាមួយ API កម្រិតទាប៖

> **យកតម្លៃលេខ → គណនា → អានលទ្ធផល**

វិធី `symbols_total()` ផ្តល់ទិន្នន័យមូលដ្ឋាន ឯការវិភាគ និងសន្និដ្ឋានទាំងអស់នៅខាងកូដអ្នកប្រើ។
