# លក្ខណៈ Balance (`balance`)

> **លក្ខណៈ async៖** របៀបសរសេរមួយទៀតសម្រាប់ `get_balance()`។

**ព័ត៌មាន API៖**

* **លក្ខណៈ៖** `await sugar.balance`
* **ត្រឡប់៖** balance បច្ចុប្បន្នជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាលក្ខណៈ

```python
@property
async def balance(self) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| — | — | ទេ | — | មិនត្រូវការប៉ារ៉ាម៉ែត្រ |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | balance គណនីបច្ចុប្បន្ន |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- របៀប property របស់ Python សម្រាប់យក balance
- សរសេរខ្លី និងអានងាយជាង `get_balance()`
- `await sugar.balance` និង `await sugar.get_balance()` ដូចគ្នាទាំងស្រុង

**ឥរិយាបថសំខាន់៖**

- នៅខាងក្នុងបញ្ជូនទៅ `get_balance()`
- ត្រូវ `await` ដូចវិធី async
- អានបានតែប៉ុណ្ណោះ កំណត់តម្លៃមិនបាន

---

## ⚡ នៅខាងក្នុង

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**ខ្សែហៅ៖**

1. Property បញ្ជូនទៅវិធី `get_balance()`
2. ខ្សែដដែលនឹងហៅ `get_balance()` ផ្ទាល់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:451`

---

## ពេលណាគួរប្រើ

**ប្រើ `balance` ពេល៖**

- ចង់សរសេរបែប property ដែលខ្លីជាង
- ពិនិត្យ balance រហ័ស ដោយកូដតិច
- ចង់ឱ្យកូដអានដូច Python ធម្មតា

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ Property ធៀបនឹងវិធី

```python
# Using property (cleaner)
balance = await sugar.balance
print(f"Balance: ${balance:.2f}")

# Using method (traditional)
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")

# Both are IDENTICAL
```

---

### ឧទាហរណ៍ 2៖ ប្រើក្នុងកន្សោម

```python
# Property syntax looks cleaner
if await sugar.balance < 1000:
    print("Low balance")

# vs method syntax
if await sugar.get_balance() < 1000:
    print("Low balance")
```

---

### ឧទាហរណ៍ 3៖ លក្ខណៈច្រើនជាមួយគ្នា

```python
# Very clean with properties
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Balance: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Profit:  ${profit:+.2f}")
```

---

## លក្ខណៈពាក់ព័ន្ធ

**លក្ខណៈ async ផ្សេងទៀត៖**

* `equity` — equity បច្ចុប្បន្ន
* `margin` — margin កំពុងប្រើ
* `free_margin` — margin ទំនេរ
* `margin_level` — កម្រិត margin ជា %
* `profit` — ចំណេញ/ខាតអណ្តែត

**វិធីដែលឲ្យលទ្ធផលដូចគ្នា៖**

* `get_balance()` — លទ្ធផលដូចគ្នា របៀបសរសេរផ្សេង
* `get_account_info()` — យកទិន្នន័យគណនីទាំងអស់ម្ដង

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ភ្លេច await**

```python
# WRONG - missing await
balance = sugar.balance  # Returns coroutine!

# CORRECT - always await properties
balance = await sugar.balance
```

**ដំណោះស្រាយ៖** ត្រូវ `await` property ជានិច្ច។ បើភ្លេច បាន coroutine មិនមែន `float`។

**កំហុស 2៖ ព្យាយាមកំណត់តម្លៃ**

```python
# WRONG - properties are read-only
sugar.balance = 10000  # Not allowed!

# Properties are for READING only
balance = await sugar.balance  # Correct
```

**ដំណោះស្រាយ៖** property អានបានតែប៉ុណ្ណោះ។ យកតម្លៃដោយ `await` កុំសរសេរចូល។

---

## គន្លឹះ

**គន្លឹះ 1៖ ជ្រើសរបៀបសរសេរ**

property និងវិធី ធ្វើការដូចគ្នា។ ជ្រើសរបៀបដែលអានងាយ។

**គន្លឹះ 2៖ នៅតែជា async**

ត្រូវ `await` property ដូចវិធី។

**គន្លឹះ 3៖ អានបានតែប៉ុណ្ណោះ**

កំណត់តម្លៃតាម property មិនបាន។

**គន្លឹះ 4៖ IDE ស្គាល់**

property លេចក្នុងការបំពេញស្វ័យប្រវត្តិ។

**គន្លឹះ 5៖ តម្លៃច្រើន ប្រើ `get_account_info()`**

បើត្រូវការ balance, equity និងវាលផ្សេងទៀត ការហៅម្ដងសន្សំជាង។

---

## 📚 មើលផងដែរ

- [get_balance](get_balance.md) — យក balance តាមរបៀបវិធី
- [get_equity](get_equity.md) — យក equity (balance + ចំណេញ/ខាតអណ្តែត)
