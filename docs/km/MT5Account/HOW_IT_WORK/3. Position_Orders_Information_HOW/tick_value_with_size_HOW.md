## tick_value_with_size — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `tick_value_with_size()` ដើម្បីយក **តម្លៃ tick និងទំហំ tick របស់ឧបករណ៍** ហើយប្រើទិន្នន័យនេះដើម្បី **គណនាចម្ងាយ SL ដែលទទួលបាន** សម្រាប់ខាតអតិបរមាដែលបានកំណត់។

វិធីនេះជាប្រភពប៉ារ៉ាម៉ែត្រទីផ្សាររបស់ឧបករណ៍ ចំណែកការគណនាហានិភ័យទាំងអស់ធ្វើនៅខាងកូដអ្នកប្រើ។

---

## ហត្ថលេខាវិធី

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**ចំណុចសំខាន់៖**

* វិធីនេះជា async ហើយហៅដោយ `await`
* ទទួលបញ្ជី symbol (ទោះត្រូវការតែមួយ)
* ត្រឡប់ប៉ារ៉ាម៉ែត្រតម្លៃ tick និងទំហំ tick
* មិនគណនាហានិភ័យ ឬ SL

---

## 🧩 ឧទាហរណ៍កូដ — គណនាចម្ងាយ SL

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips
```

ឧទាហរណ៍នេះបង្ហាញការគណនាប៉ារ៉ាម៉ែត្រ SL ពេញខាងអ្នកប្រើ ផ្អែកលើទិន្នន័យទីផ្សារ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកប៉ារ៉ាម៉ែត្រ tick របស់ឧបករណ៍

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

នៅជំហាននេះ៖

* ធ្វើសំណើ async តែមួយ
* ម៉ាស៊ីនមេត្រឡប់ប៉ារ៉ាម៉ែត្រឧបករណ៍
* ទិន្នន័យមកជាបញ្ជី `symbol_tick_size_infos`

វិធីនេះមិនដឹងថាតម្លៃទាំងនេះនឹងប្រើយ៉ាងណា។

---

### 2️⃣ ពិនិត្យថាមានទិន្នន័យ symbol

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

នេះជាការការពារខាងអ្នកប្រើ៖

* ពិនិត្យថាម៉ាស៊ីនមេបានត្រឡប់ទិន្នន័យ
* ឈប់គណនា បើខ្វះទិន្នន័យ

---

### 3️⃣ ទាញទិន្នន័យ symbol

```python
info = data.symbol_tick_size_infos[0]
```

ធាតុនីមួយៗមាន៖

* `TradeTickValue` — តម្លៃនៃ tick មួយ
* ទំហំ tick និងប៉ារ៉ាម៉ែត្រកិច្ចសន្យា

អ្នកប្រើរើសវាលណាដែលប្រើ។

---

### 4️⃣ គណនាតម្លៃ pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

ការសម្រេចចាប់ផ្តើមនៅទីនេះ៖

* តម្លៃ tick ត្រូវបានគុណខ្នាត
* គិតបរិមាណទីតាំងជា lot
* ប្រើសម្មតិកម្មអំពីទំហំ pip

API មិនធ្វើការគណនានេះ។

---

### 5️⃣ គណនាចម្ងាយ SL ដែលទទួលបាន

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

នៅជំហាននេះ៖

* ខាតអតិបរមាដែលទទួលបាន បំប្លែងជា pip
* មានការពារកុំឲ្យចែកនឹងសូន្យ

នេះជាការសម្រេចខាងអ្នកប្រើសុទ្ធ។

---

### 6️⃣ បង្ហាញ និងត្រឡប់លទ្ធផល

```python
return max_pips
```

អនុគមន៍ត្រឡប់តម្លៃដែលបានបកស្រាយរួច រួចប្រើក្នុងការសម្រេចជួញដូរ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`tick_value_with_size()`**៖

* ត្រឡប់ប៉ារ៉ាម៉ែត្រតម្លៃ និងទំហំ tick
* មិនដឹងបរិមាណទីតាំង
* មិនដឹងហានិភ័យដែលទទួលបាន
* មិនគណនា SL

**កូដអ្នកប្រើ**៖

* កំណត់បរិមាណ និងហានិភ័យ
* ធ្វើការគណនាទាំងអស់
* សម្រេចការជួញដូរ

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំហានិភ័យមូលដ្ឋាន៖

> **យកប៉ារ៉ាម៉ែត្រទីផ្សារ → គណនាហានិភ័យ → កំណត់កម្រិតជួញដូរ**

វិធី `tick_value_with_size()` ផ្តល់ទិន្នន័យដើម ចំណែកការគ្រប់គ្រងហានិភ័យនៅខាងអ្នកប្រើ។
