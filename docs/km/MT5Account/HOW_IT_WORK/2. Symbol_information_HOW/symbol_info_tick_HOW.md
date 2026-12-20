## symbol_info_tick — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបប្រើវិធី async កម្រិតទាប `symbol_info_tick()` ដើម្បីយក tick បច្ចុប្បន្នរបស់ symbol ហើយធ្វើ **ការផ្ទៀងទិន្នន័យទីផ្សារផ្ទាល់ខ្លួន មុនជួញដូរ**។

tick គឺជាព័ត៌មានទីផ្សារចុងក្រោយដែលមាន (Bid, Ask, ម៉ោង ។ល។)។ ដោយខ្លួនឯង វាមិនធានាថាទិន្នន័យសមស្របសម្រាប់ជួញដូរទេ ដូច្នេះឧទាហរណ៍បង្ហាញភ្លាមៗពីរបៀបផ្ទៀងទិន្នន័យនេះនៅខាងអ្នកប្រើ។

---

## ហត្ថលេខាវិធី

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយហៅជាមួយ `await`
* `symbol` — ឈ្មោះ symbol ជួញដូរ
* វិធីនេះត្រឡប់ object ដែលមាន tick ចុងក្រោយដែលស្គាល់
* វិធីនេះមិនពិនិត្យថាទិន្នន័យត្រឹមត្រូវឬអត់ទេ

---

## 🧩 ឧទាហរណ៍កូដ — ផ្ទៀង Tick មុនជួញដូរ

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Invalid prices: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Invalid spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} seconds")
                return False

        print("Tick validation passed")
        return True

    except Exception as e:
        print(f"Validation error: {e}")
        return False
```

ឧទាហរណ៍នេះបង្ហាញការពិនិត្យសុវត្ថិភាពធម្មតា ដែលធ្វើ **មុនដាក់ប្រតិបត្តិការជួញដូរ**។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យក Tick ចុងក្រោយ

```python
tick = await account.symbol_info_tick(symbol)
```

នៅជំហាននេះ៖

* មានការហៅ async មួយ
* terminal ត្រឡប់ tick ចុងក្រោយដែលស្គាល់សម្រាប់ symbol
* object `tick` មានតម្លៃ និងម៉ោង

វិធីនេះត្រឡប់ទិន្នន័យដូចដែលមាន ដោយមិនអាន។

---

### 2️⃣ ពិនិត្យតម្លៃ Bid និង Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

ពិនិត្យថាមានតម្លៃប្រើបាន៖

* តម្លៃ `<= 0` បង្ហាញថាគ្មានតម្លៃដែលប្រើបាន
* ទិន្នន័យបែបនេះប្រើសម្រាប់ជួញដូរមិនបាន

---

### 3️⃣ ពិនិត្យ Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

នៅទីនេះពិនិត្យថាតម្លៃត្រឹមត្រូវតាមកូដ៖

* Ask ត្រូវធំជាង Bid
* spread ត្រូវជាវិជ្ជមាន

---

### 4️⃣ ពិនិត្យថា Tick នៅថ្មី

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

ម៉ោង tick ត្រូវបានប្រៀបធៀបជាមួយម៉ោងបច្ចុប្បន្ន៖

* `tick.time_utc` — ត្រាពេល Unix
* រយៈពេលរបស់ tick គិតជាវិនាទី

---

```python
if age > 10:
```

ឧទាហរណ៍ប្រើច្បាប់ផ្ទាល់ខ្លួន៖

* tick ដែលមានរយៈពេលលើស 10 វិនាទី ចាត់ទុកថាមិនសមស្របសម្រាប់ជួញដូរ

នេះមិនមែនច្បាប់ API ទេ ជាការសម្រេចរបស់កូដកម្មវិធី។

---

### 5️⃣ ផ្ទៀងបានជោគជ័យ

```python
print("Tick validation passed")
return True
```

បើការពិនិត្យទាំងអស់ជាប់ នោះ tick ចាត់ទុកថាប្រើបាន។

---

### 6️⃣ ដោះស្រាយកំហុស

```python
except Exception:
    return False
```

កំហុសណាមួយពេលយក ឬពិនិត្យ tick នាំឱ្យមិនអនុញ្ញាតឱ្យជួញដូរ។

---

## តួនាទីវិធីកម្រិតទាប

ព្រំដែនទំនួលខុសត្រូវច្បាស់៖

**`symbol_info_tick()`**៖

* ត្រឡប់ tick ចុងក្រោយ
* មិនពិនិត្យថាវាត្រឹមត្រូវឬអត់
* មិនវាយតម្លៃថាទិន្នន័យនៅថ្មីឬអត់

**`validate_tick()`**៖

* ពិនិត្យតម្លៃ
* ពិនិត្យ spread
* ពិនិត្យរយៈពេលរបស់ tick
* សម្រេចថាអនុញ្ញាតឱ្យជួញដូរឬអត់

---

## សង្ខេប

ឧទាហរណ៍នេះបង្ហាញលំនាំមូលដ្ឋាននៃការធ្វើការជាមួយ API កម្រិតទាប៖

> **ទិន្នន័យកម្រិតទាប → ផ្ទៀងផ្ទាល់ខ្លួន → សម្រេចជួញដូរ**

វិធី `symbol_info_tick()` ផ្តល់ទិន្នន័យទីផ្សារឆៅ ឯការអាន និងផ្ទៀងទាំងអស់នៅខាងអ្នកប្រើ។
