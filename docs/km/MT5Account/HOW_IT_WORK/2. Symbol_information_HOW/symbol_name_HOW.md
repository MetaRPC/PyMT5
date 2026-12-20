## symbol_name — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **ឈ្មោះ symbol ជួញដូរតាម index** ដោយប្រើវិធី async កម្រិតទាប `symbol_name()` និងរបៀបប្រមូលបញ្ជី symbol ដោយសុវត្ថិភាព ព្រមទាំងដោះស្រាយកំហុសផ្អែកលើវា។

វិធី `symbol_name()` ខ្លួនឯងសាមញ្ញណាស់ — វាត្រឡប់ឈ្មោះ symbol តាម index ដែលបានផ្តល់។ តែក្នុងការប្រើពិត វាស្ទើរតែតែងតែប្រើ **ជាគូជាមួយ `symbols_total()`** និងក្នុងរង្វិល។

---

## ហត្ថលេខាវិធី

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `index` — index របស់ symbol (រាប់ចាប់ពី `0`)
* `selected` កំណត់ថាបញ្ជី symbol យកពីណា៖

  * `True` — តែ symbol ពី Market Watch
  * `False` — symbol ទាំងអស់ដែលមាន
* វិធីនេះត្រឡប់ object ដែលមានឈ្មោះ symbol

---

## 🧩 ឧទាហរណ៍កូដ — យកបញ្ជី Symbol ដោយសុវត្ថិភាព

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error getting symbol at index {i}: {e}")
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbols")

    except Exception as e:
        print(f"Error getting symbol count: {e}")

    return symbols
```

ឧទាហរណ៍នេះបង្ហាញវិធីដើរតាមបញ្ជី symbol ដែលធន់នឹងកំហុស។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកចំនួន Symbol

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

នៅជំហាននេះ៖

* មានការហៅកម្រិតទាបដាច់ពីគ្នា
* server ត្រឡប់ចំនួន symbol សរុប
* តម្លៃនេះប្រើជាព្រំរង្វិល

គ្មានជំហាននេះ ប្រើ `symbol_name()` ឱ្យត្រឹមត្រូវមិនបានទេ។

---

### 2️⃣ ដើរតាម Index

```python
for i in range(total):
```

កូដដើរតាម index ដែលអាចមានទាំងអស់៖

* index នីមួយៗត្រូវនឹង symbol មួយ
* លំដាប់កំណត់ដោយ server

index មិនមែនជាអត្តសញ្ញាណថេររបស់ symbol ទេ។

---

### 3️⃣ យកឈ្មោះ Symbol តាម Index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* server ត្រឡប់ឈ្មោះ symbol សម្រាប់ index នោះ
* ឈ្មោះមានក្នុងវាល `symbol_data.name`

វិធីនេះមិនត្រឡប់ព័ត៌មានបន្ថែមអំពី symbol ទេ។

---

### 4️⃣ ដោះស្រាយកំហុសក្នុងមូលដ្ឋាន

```python
except Exception as e:
    print(f"Error getting symbol at index {i}: {e}")
    continue
```

នៅទីនេះមានការពារសំខាន់៖

* កំហុសពេលយក symbol មួយមិនបញ្ឈប់ដំណើរការទាំងមូលទេ
* index ដែលមានបញ្ហាត្រូវបានរំលង
* រង្វិលបន្តទៅមុខ

នេះសំខាន់ជាពិសេសពេលធ្វើការជាមួយបញ្ជី symbol ធំ។

---

### 5️⃣ ដោះស្រាយកំហុសចំនួន Symbol

```python
except Exception as e:
    print(f"Error getting symbol count: {e}")
```

បើយកចំនួន symbol សរុបមិនបាន៖

* ដើរតាមបន្តទៅមុខមិនបាន
* អនុគមន៍ត្រឡប់បញ្ជីទទេ

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbol_name()`**៖

* ត្រឡប់ឈ្មោះ symbol តាម index
* មិនដឹងចំនួន symbol សរុប
* មិនគ្រប់គ្រងការដើរតាមបញ្ជី
* មិនដោះស្រាយកំហុសពេលដើរតាម

**`get_symbols_safe()`**៖

* យកចំនួន symbol
* គ្រប់គ្រងរង្វិល
* ដោះស្រាយកំហុស
* ប្រមូលបញ្ជីចុងក្រោយ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំស្តង់ដារនៃការធ្វើការជាមួយវិធីកម្រិតទាបដែលផ្អែកលើ index៖

> **យកទំហំ → ដើរតាម → ដោះស្រាយកំហុស → ប្រមូលលទ្ធផល**

វិធី `symbol_name()` ផ្តល់ទិន្នន័យតិចបំផុត ឯការដើរតាម និងភាពធន់ទាំងអស់ស្ថិតនៅខាងកូដអ្នកប្រើ។
