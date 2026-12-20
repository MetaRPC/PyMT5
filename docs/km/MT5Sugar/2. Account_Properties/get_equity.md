# យក Equity គណនី (`get_equity`)

> **វិធី Sugar៖** ត្រឡប់ equity បច្ចុប្បន្ន (balance + ចំណេញ/ខាតអណ្តែត) ក្នុងបន្ទាត់តែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_equity()`
* **ត្រឡប់៖** equity បច្ចុប្បន្នជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_equity(self) -> float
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
| `float` | equity បច្ចុប្បន្ន (balance + ចំណេញអណ្តែត) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកតម្លៃគណនីបច្ចុប្បន្ន រួមចំណេញ/ខាតអណ្តែតពីទីតាំងបើក
- ប្រើមើលតម្លៃពិត គណនាកម្រិត margin និងគ្រប់គ្រងហានិភ័យ
- រូបមន្ត៖ Equity = Balance + ចំណេញអណ្តែត − ខាតអណ្តែត

**ឥរិយាបថសំខាន់៖**

- ប្តូរតាមតម្លៃទីផ្សារ ព្រោះរាប់ទីតាំងបើក
- ជាមូលដ្ឋានសម្រាប់កម្រិត margin
- បើគ្មានទីតាំងបើក equity ស្មើ balance

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ វិធី async សាមញ្ញ យកវាល equity
2. ស្រទាប់ Service៖ ត្រឡប់ dataclass `AccountSummary`
3. ស្រទាប់ Account៖ ហៅ gRPC ទៅ terminal
4. លទ្ធផល៖ balance បូកចំណេញ/ខាតពីទីតាំងបើកទាំងអស់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:396`
- Service៖ `src/pymt5/mt5_service.py:254`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_equity()` ពេល៖**

- គ្រប់គ្រងហានិភ័យ គណនាកម្រិត margin និងទឹកប្រាក់ដែលនៅប្រើបាន
- តាមដានតម្លៃគណនីពេលវេលាពិត
- មើល equity ដើម្បីកុំឱ្យជិត stop-out
- វាស់តម្លៃគណនីសរុប រួមការជួញដូរដែលនៅបើក
- មុនបើកទីតាំងថ្មី ដើម្បីមើលថា equity គ្រប់

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ប្រើធម្មតា

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### ឧទាហរណ៍ 2៖ ធៀប balance ជាមួយ equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Balance:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")

# Output:
# Balance:      $10000.00
# Equity:       $10250.50
# Floating P/L: +$250.50
```

---

### ឧទាហរណ៍ 3៖ តាមដានកម្រិត margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Margin:        ${margin:.2f}")
    print(f"Margin Level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("WARNING: Low margin level!")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីតម្លៃគណនី៖**

* `get_balance()` — balance ដោយមិនរាប់ទីតាំងបើក
* `get_floating_profit()` — តែចំណេញ/ខាតពីទីតាំងបើក
* `get_margin()` — margin កំពុងប្រើ
* `get_margin_level()` — កម្រិត margin ជាភាគរយ
* `get_account_info()` — ទិន្នន័យគណនីទាំងអស់ម្ដង

**ភាពខុសគ្នាសំខាន់៖**

```python
# Balance: What you started with + closed trades
balance = await sugar.get_balance()

# Equity: Balance + floating P/L (reality check)
equity = await sugar.get_equity()

# The difference is your open positions P/L
floating = equity - balance
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើ balance ពេលពិនិត្យ margin**

```python
# WRONG - balance doesn't reflect open positions
balance = await sugar.get_balance()
if balance < 1000:
    print("Low funds")  # Might be wrong!

# CORRECT - equity shows real account value
equity = await sugar.get_equity()
if equity < 1000:
    print("Low funds")  # Accurate check
```

**ដំណោះស្រាយ៖** ការពិនិត្យទឹកប្រាក់ពិតប្រើ `get_equity()`។ balance មិនឃើញទីតាំងបើកទេ។

**កំហុស 2៖ មិនគិតខាតអណ្តែត**

```python
# WRONG - only checking balance
balance = await sugar.get_balance()
print(f"I have ${balance:.2f}")  # Misleading if positions are losing

# CORRECT - check equity for reality
equity = await sugar.get_equity()
print(f"Real value: ${equity:.2f}")  # Shows true situation
```

**ដំណោះស្រាយ៖** បើទីតាំងកំពុងខាត balance នៅខ្ពស់។ equity បង្ហាញតម្លៃពិត។

---

## គន្លឹះ

**គន្លឹះ 1៖ equity ជាតម្លៃពិតឥឡូវ**

ប្រើ equity ពេលចង់ដឹងថាគណនីមានតម្លៃប៉ុន្មានពេលនេះ។

**គន្លឹះ 2៖ រូបមន្តកម្រិត margin**

(Equity / Margin) × 100

**គន្លឹះ 3៖ ប្រយ័ត្ន stop-out**

broker បិទទីតាំងពេលកម្រិត margin ចុះក្រោមកម្រិតកំណត់ ជាធម្មតា 20–50%។

**គន្លឹះ 4៖ តម្លៃច្រើន ប្រើ `get_account_info()`**

យក equity, balance និង margin ម្ដង។

**គន្លឹះ 5៖ តាមដាន equity តាមពេល**

មើល equity ផ្លាស់ប្តូរយ៉ាងណា ដើម្បីវាស់លទ្ធផល។

---

## 📚 មើលផងដែរ

- [get_balance](get_balance.md) — យក balance គណនីបច្ចុប្បន្ន
- [get_floating_profit](get_floating_profit.md) — យកចំណេញ/ខាតអណ្តែតបច្ចុប្បន្ន
- [get_margin_level](get_margin_level.md) — យកកម្រិត margin ជាភាគរយ
