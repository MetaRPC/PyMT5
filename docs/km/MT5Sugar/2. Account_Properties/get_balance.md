# យក Balance គណនី (`get_balance`)

> **វិធី Sugar៖** ត្រឡប់ balance គណនីបច្ចុប្បន្នក្នុងបន្ទាត់តែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_balance()`
* **ត្រឡប់៖** balance បច្ចុប្បន្នជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_balance(self) -> float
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

- យក balance គណនី គឺប្រាក់ដែលមានមុនពេលគិតទីតាំងបើក
- ប្រើពិនិត្យទឹកប្រាក់ គណនាហានិភ័យ និងផ្ទៀងមុនពេលជួញដូរ
- balance មិនធំជាង equity ទេ ព្រោះ equity រួមចំណេញ/ខាតអណ្តែត

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ `float` ស្អាត រួចប្រើបានភ្លាម
- មិនរាប់បញ្ចូលទីតាំងដែលនៅបើក
- សម្រាប់តម្លៃពិតបច្ចុប្បន្ន ប្រើ equity

---

## ⚡ នៅខាងក្នុង

ពេលហៅ វាឆ្លងស្រទាប់បី៖

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ វិធី async សាមញ្ញ គ្មានប៉ារ៉ាម៉ែត្រ
2. ស្រទាប់ Service៖ ហៅ `account_summary()` រួចយកវាល `balance` ពី dataclass `AccountSummary`
3. ស្រទាប់ Account៖ ហៅ gRPC ទៅ terminal MT5 រួចត្រឡប់ object protobuf
4. លទ្ធផល៖ `float` រួចប្រើបាន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:386`
- Service៖ `src/pymt5/mt5_service.py:254`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_balance()` ពេល៖**

- មុនជួញដូរ ដើម្បីមើលថាមានទឹកប្រាក់គ្រប់
- គណនាទំហំទីតាំងពី balance
- តាមដានតម្លៃគណនី
- ធ្វើរបាយការណ៍គណនី
- ផ្ទៀងថាមានប្រាក់គ្រប់សម្រាប់ការជួញដូរ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ប្រើធម្មតា

```python
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")
# Output: Balance: $10000.00
```

---

### ឧទាហរណ៍ 2៖ ពិនិត្យមុនជួញដូរ

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Insufficient balance for trading")
    return

print("Balance sufficient - proceeding with trade")
```

---

### ឧទាហរណ៍ 3៖ គណនាទឹកប្រាក់ហានិភ័យ

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Balance:     ${balance:.2f}")
print(f"Risk (2%):   ${risk_amount:.2f}")

# Better: use calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot size:    {lot_size:.2f}")
```

---

## វិធីពាក់ព័ន្ធ

**វិធី balance ផ្សេងទៀត៖**

* `get_equity()` — balance បូកចំណេញ/ខាតអណ្តែត
* `get_margin()` — margin កំពុងប្រើ
* `get_free_margin()` — margin ទំនេរសម្រាប់ជួញដូរ
* `get_floating_profit()` — ចំណេញ/ខាតអណ្តែតបច្ចុប្បន្ន
* `get_account_info()` — យកទិន្នន័យគណនីទាំងអស់ម្ដង

**របៀបគួរប្រើ៖**

```python
# Instead of calling get_balance, get_equity, etc separately:
account_info = await sugar.get_account_info()
# Now you have: balance, equity, margin, free_margin, profit, etc.
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំ balance ជាមួយ equity**

```python
# WRONG - using Balance when you need Equity
balance = await sugar.get_balance()  # Doesn't include open positions!

# CORRECT - use Equity for total account value
equity = await sugar.get_equity()  # Includes floating P/L
```

**ដំណោះស្រាយ៖** balance មិនរាប់ទីតាំងបើក។ បើចង់បានតម្លៃគណនីពិត ប្រើ `get_equity()`។

**កំហុស 2៖ ភ្លេច await**

```python
# WRONG - forgetting await
balance = sugar.get_balance()  # Returns coroutine, not float!

# CORRECT - always await async methods
balance = await sugar.get_balance()
```

**ដំណោះស្រាយ៖** វិធីនេះជា async។ ត្រូវ `await` ទើបបាន `float`។

---

## គន្លឹះ

**គន្លឹះ 1៖ តម្លៃច្រើន ប្រើ `get_account_info()`**

សន្សំជាងហៅវិធីដាច់ៗម្តងមួយៗ។

**គន្លឹះ 2៖ គណនាហានិភ័យពី balance**

ទំហំទីតាំងគិតពី balance មិនមែនពី equity។

**គន្លឹះ 3៖ ពិនិត្យមុនជួញដូរ**

មើលថា balance គ្រប់ មុនពេលបើកការជួញដូរ។

**គន្លឹះ 4៖ តាមដានការប្រែប្រួល**

មើល balance តាមពេល ដើម្បីវាស់លទ្ធផល។

**គន្លឹះ 5៖ equity ជាតម្លៃពិតឥឡូវ**

balance ជាលទ្ធផលដែលបានបិទរួច។ equity ជាតម្លៃគណនីពេលនេះ។

---

## 📚 មើលផងដែរ

- [get_equity](get_equity.md) — យក equity (balance + ចំណេញ/ខាតអណ្តែត)
- [get_account_info](get_account_info.md) — យកទិន្នន័យគណនីទាំងអស់ម្ដង
