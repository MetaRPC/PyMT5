# យកព័ត៌មានគណនី (`get_account_info`)

> **វិធី Sugar៖** ត្រឡប់ព័ត៌មានគណនីពេញជា dataclass `AccountInfo`។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_account_info()`
* **ត្រឡប់៖** dataclass `AccountInfo` មាន 10 វាល
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_account_info(self) -> AccountInfo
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
| `AccountInfo` | ព័ត៌មានគណនីពេញ |

**វាល `AccountInfo`៖**

- `login` (int) — លេខគណនី
- `balance` (float) — balance គណនី
- `equity` (float) — equity បច្ចុប្បន្ន
- `profit` (float) — ចំណេញ/ខាតអណ្តែត
- `margin` (float) — margin កំពុងប្រើ
- `free_margin` (float) — margin ទំនេរ
- `margin_level` (float) — កម្រិត margin ជា %
- `leverage` (int) — leverage គណនី
- `currency` (str) — រូបិយប័ណ្ណគណនី
- `company` (str) — ឈ្មោះ broker

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- វិធីតែមួយយកទិន្នន័យគណនីទាំងអស់
- សន្សំជាងការហៅវិធីដាច់ៗជាងដប់ដង
- ការហៅ API ម្ដង ជំនួសសំណើច្រើន

**ឥរិយាបថសំខាន់៖**

- រុំលទ្ធផលក្នុង dataclass `AccountInfo`
- នៅខាងក្នុងមានការហៅ gRPC 5 ដង
- អានវាលតាម `info.balance`, `info.equity` ជាដើម

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar ហៅ service រួចរុំលទ្ធផលក្នុង dataclass `AccountInfo`
2. ស្រទាប់ Service ហៅ gRPC 5 ដងនៅខាងក្នុង រួចត្រឡប់ `AccountSummary`
3. ស្រទាប់ Account ផ្សំ `account_summary()` ជាមួយ `account_info_double()` 4 ដង
4. លទ្ធផល៖ ស្ថានភាពគណនីពេញក្នុង dataclass មួយ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:2031`
- Service៖ `src/pymt5/mt5_service.py:254`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_account_info()` ពេល៖**

- បង្ហាញទិន្នន័យគណនីទាំងអស់លើផ្ទាំង
- ពិនិត្យហានិភ័យពីប៉ារ៉ាម៉ែត្រច្រើនក្នុងពេលតែមួយ
- កត់ស្ថានភាពគណនីពេញទុកជាកំណត់ហេតុ
- ត្រូវការទិន្នន័យគ្រប់វាលសម្រាប់សម្រេចចិត្តជួញដូរ
- ចង់ជំនួសការហៅវិធីដាច់ៗច្រើនដង

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកទិន្នន័យគណនីទាំងអស់ម្ដង

```python
info = await sugar.get_account_info()

print(f"Account:      {info.login}")
print(f"Balance:      ${info.balance:.2f}")
print(f"Equity:       ${info.equity:.2f}")
print(f"Profit:       ${info.profit:+.2f}")
print(f"Free Margin:  ${info.free_margin:.2f}")
print(f"Margin Level: {info.margin_level:.2f}%")
print(f"Leverage:     1:{info.leverage}")
print(f"Currency:     {info.currency}")
```

---

### ឧទាហរណ៍ 2៖ វិធីសន្សំ ធៀបនឹងវិធីខ្ជះខ្ជាយ

```python
# INEFFICIENT - 6 separate calls
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# EFFICIENT - 1 call gets everything
info = await sugar.get_account_info()
# Access: info.balance, info.equity, info.margin, etc.
```

---

### ឧទាហរណ៍ 3៖ របាយការណ៍សុខភាពគណនី

```python
info = await sugar.get_account_info()

print("=" * 50)
print("ACCOUNT HEALTH REPORT")
print("=" * 50)
print(f"Broker:        {info.company}")
print(f"Account:       {info.login}")
print(f"Currency:      {info.currency}")
print(f"Leverage:      1:{info.leverage}")
print("-" * 50)
print(f"Balance:       ${info.balance:>12,.2f}")
print(f"Equity:        ${info.equity:>12,.2f}")
print(f"Profit/Loss:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Used Margin:   ${info.margin:>12,.2f}")
print(f"Free Margin:   ${info.free_margin:>12,.2f}")
print(f"Margin Level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Health assessment
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីយកតម្លៃដាច់ៗ (សន្សំតិចជាង)៖**

* `get_balance()` — តែ balance
* `get_equity()` — តែ equity
* `get_margin()` — តែ margin
* `get_free_margin()` — តែ margin ទំនេរ
* `get_margin_level()` — តែកម្រិត margin
* `get_floating_profit()` — តែចំណេញ/ខាតអណ្តែត

**របៀបគួរប្រើ៖**

```python
# If you need 1-2 values:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# If you need 3+ values:
info = await sugar.get_account_info()
# Use info.balance, info.equity, info.margin, etc.
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ហៅច្រើនដង ទាំងការហៅម្ដងគ្រប់គ្រាន់**

```python
# WRONG - wasteful
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 separate gRPC roundtrips!

# CORRECT - efficient
info = await sugar.get_account_info()
# 1 call, access all fields
```

**ដំណោះស្រាយ៖** បើត្រូវការវាលច្រើន ហៅ `get_account_info()` ម្ដង រួចអានពី `info`។

**កំហុស 2៖ ចម្លងវាលចេញដោយមិនចាំបាច់**

```python
# WRONG - recreating what's already there
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Just use info directly!

# CORRECT - use dataclass as-is
info = await sugar.get_account_info()
print(f"Balance: ${info.balance:.2f}")
print(f"Equity: ${info.equity:.2f}")
```

**ដំណោះស្រាយ៖** ទុក dataclass ដដែល ហើយអាន `info.balance` ពេលត្រូវការ។

---

## គន្លឹះ

**គន្លឹះ 1៖ សម្រាប់ផ្ទាំងគណនី**

វិធីនេះសមនឹងបង្ហាញស្ថានភាពគណនីពេញ។

**គន្លឹះ 2៖ ហៅម្ដង រួចប្រើឡើងវិញ**

បើត្រូវការវាលច្រើន កុំហៅម្ដងទៀតសម្រាប់វាលនីមួយៗ។

**គន្លឹះ 3៖ IDE ស្គាល់វាល**

IDE បំពេញឈ្មោះវាលឲ្យ។

**គន្លឹះ 4៖ មើលសុខភាព margin**

ប្រើ `margin_level` និង `free_margin` ដើម្បីតាមដានហានិភ័យ។

**គន្លឹះ 5៖ ការហៅម្ដងសន្សំជាង**

លឿនជាងហៅវិធីដាច់ៗម្តងមួយៗ។

---

## 📚 មើលផងដែរ

- [get_balance](get_balance.md) — យក balance គណនីបច្ចុប្បន្ន
- [get_equity](get_equity.md) — យក equity (balance + ចំណេញ/ខាតអណ្តែត)
- [get_margin](get_margin.md) — យក margin កំពុងប្រើ
