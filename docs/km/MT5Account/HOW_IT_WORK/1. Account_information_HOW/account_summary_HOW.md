## account_summary — របៀបដំណើរការ

---

## 📌 ទិដ្ឋភាពទូទៅ

ឧទាហរណ៍នេះបង្ហាញរបៀបយក **សង្ខេបគណនីជួញដូរ** ដោយប្រើវិធី async កម្រិតទាប `account_summary()`។

ខុសពីវិធី `account_info_*` ដែលត្រឡប់តម្លៃជាក់លាក់តែមួយ `account_summary()` ប្រើពេលអ្នកត្រូវការ **ប៉ារ៉ាម៉ែត្រគណនីពាក់ព័ន្ធច្រើនក្នុងពេលតែមួយ**។

វិធីនេះដំណើរការ **សំណើតែមួយ** ហើយត្រឡប់ object ដែលមានទិន្នន័យស្ថានភាពគណនីប្រមូលរួច។

---

## ហត្ថលេខាវិធី

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ចំណុចសំខាន់៖

* វិធីនេះជា async ហើយត្រូវហៅជាមួយ `await`
* ប៉ារ៉ាម៉ែត្រ `deadline` និង `cancellation_event` គ្រប់គ្រងរយៈពេលដំណើរការ
* វិធីនេះមិនទទួល `property_id` ទេ ព្រោះវាត្រឡប់ **សំណុំតម្លៃ** មិនមែនវាលតែមួយ

---

## 🧩 ឧទាហរណ៍ — វាយតម្លៃហានិភ័យជួញដូរ

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calculate risk factors
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risk score
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Check current losses
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

ក្នុងឧទាហរណ៍នេះ `account_summary()` ប្រើដើម្បីយកស្ថានភាពគណនីបច្ចុប្បន្ន រួចវាយតម្លៃកម្រិតហានិភ័យជួញដូរ។

---

## 🟢 ការពន្យល់លម្អិត

---

### 1️⃣ យកទិន្នន័យសង្ខេបគណនី

```python
summary = await account.account_summary()
```

នៅជំហាននេះ មានការហៅ async តែមួយ។

* វិធីស្នើស្ថានភាពគណនីទាំងមូល
* លទ្ធផលជា object `summary`
* មិនចាំបាច់ហៅ API ម្ដងទៀត ដើម្បីអានវាលនីមួយៗ

បន្ទាប់ពីបន្ទាត់នេះ ទិន្នន័យដែលត្រូវការមានរួចក្នុងមូលដ្ឋាន។

---

### 2️⃣ ដកតម្លៃពីសង្ខេប

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

នៅទីនេះមិនមានការទាក់ទង server ទេ។

* `summary` ជា object Python ធម្មតា
* តម្លៃចូលបានជា attribute
* ការអានវាលជាប្រតិបត្តិការក្នុងមូលដ្ឋាន

បន្ទាត់នីមួយៗគ្រាន់តែដកប៉ារ៉ាម៉ែត្រដែលត្រូវការ ពីស្ថានភាពគណនីដែលបានយករួច។

---

### 3️⃣ វាយតម្លៃហានិភ័យដំបូងតាម leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

កូដសម្រាប់វាយតម្លៃហានិភ័យចាប់ផ្តើម។

* ប្រើតែតម្លៃ leverage
* មានកម្រិតកំណត់
* ជ្រើសកម្រិតហានិភ័យមូលដ្ឋាន

កម្រិតកំណត់ទាំងនេះជាការសម្រេចរបស់អ្នក ហើយមិនពាក់ព័ន្ធនឹងដំណើរការ API ទេ។

---

### 4️⃣ ការពិនិត្យបន្ថែមសម្រាប់ការខាតបច្ចុប្បន្ន

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

ការពិនិត្យទីពីរបន្ថែមលើការវាយតម្លៃដំបូង។

* ប្រៀប equity បច្ចុប្បន្នជាមួយ balance
* បើការខាតលើសកម្រិតកំណត់ ដំឡើងហានិភ័យ

នៅទីនេះប្រើការប្រៀបធៀបលេខធម្មតា ដោយគ្មានច្បាប់ពិសេស។

---

### 5️⃣ បង្ហាញ និងត្រឡប់លទ្ធផល

```python
print(f"Risk Assessment: {risk}")
...
return risk
```

នៅចុងអនុគមន៍៖

* បង្ហាញការវាយតម្លៃហានិភ័យចុងក្រោយ
* ត្រឡប់តម្លៃ string នៃកម្រិតហានិភ័យ

អ្វីដែលត្រូវធ្វើបន្ទាប់ជាមួយលទ្ធផលនេះ អាស្រ័យលើកូដដែលហៅ។

---

## សង្ខេប

ក្នុងឧទាហរណ៍នេះ `account_summary()` ប្រើជាប្រភពនៃ **ស្ថានភាពគណនីដែលបានយករួច**។

ការហៅ API តែមួយត្រឡប់សំណុំប៉ារ៉ាម៉ែត្រពាក់ព័ន្ធ។ បន្ទាប់មក ការវិភាគ និងការសម្រេចចិត្តដំណើរការក្នុងមូលដ្ឋាន ដោយគ្មានសំណើបន្ថែមទៅ server។
