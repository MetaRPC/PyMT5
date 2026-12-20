# យក Margin កំពុងប្រើ (`get_margin`)

> **វិធី Sugar៖** ត្រឡប់ margin កំពុងប្រើ (ប្រាក់ដែលត្រូវកាន់ទុក) ក្នុងបន្ទាត់តែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_margin()`
* **ត្រឡប់៖** margin កំពុងប្រើជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_margin(self) -> float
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
| `float` | margin កំពុងប្រើឥឡូវ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បូក margin ដែលទីតាំងបើកទាំងអស់កំពុងកាន់
- ប្រើមើល margin ទំនេរមុនបើកការជួញដូរថ្មី និងគណនាកម្រិត margin
- ជា margin សរុបដែលត្រូវការដើម្បីរក្សាទីតាំងបើកបច្ចុប្បន្ន

**ឥរិយាបថសំខាន់៖**

- 0 បើគ្មានទីតាំងបើក
- មិនមែន balance និងមិនមែនប្រាក់ដែលដកបាន
- leverage ទាប ត្រូវការ margin ច្រើន

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ ហៅ service ដោយថេរ `ACCOUNT_MARGIN`
2. ស្រទាប់ Service៖ ហៅ account ដោយ `property_id` របស់ margin
3. ស្រទាប់ Account៖ ហៅ gRPC ដោយ enum លក្ខណៈនោះ
4. លទ្ធផល៖ margin កំពុងប្រើជា `float`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:406`
- Service៖ `src/pymt5/mt5_service.py:298`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_margin()` ពេល៖**

- មុនជួញដូរ ដើម្បីមើលថានៅមាន margin ទំនេរសម្រាប់ទីតាំងថ្មី
- តាមដាន margin ដែលប្រើ ធៀបនឹងទំហំគណនី
- គណនាកម្រិត margin ជា (Equity / Margin) × 100
- កំណត់ទំហំទីតាំង កុំឱ្យលើសកម្រិត margin
- តាមដាន margin សរុបពេលមានទីតាំងច្រើន

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ប្រើធម្មតា

```python
margin = await sugar.get_margin()
print(f"Used Margin: ${margin:.2f}")
# Output: Used Margin: $500.00
```

---

### ឧទាហរណ៍ 2៖ មើល margin ទំនេរមុនជួញដូរ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Used Margin:   ${margin:.2f}")
print(f"Free Margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("Not enough free margin to trade")
```

---

### ឧទាហរណ៍ 3៖ គណនាកម្រិត margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < 200:
        print("WARNING: Low margin level")
    elif margin_level < 100:
        print("DANGER: Stop-out risk!")
else:
    print("No open positions")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីទាក់ទង margin៖**

* `get_free_margin()` — margin ទំនេរសម្រាប់ជួញដូរ
* `get_margin_level()` — កម្រិត margin ជាភាគរយ
* `get_equity()` — តម្លៃគណនីបច្ចុប្បន្ន
* `calculate_required_margin()` — គណនា margin សម្រាប់ការជួញដូរដែលគ្រោង
* `get_account_info()` — ទិន្នន័យគណនីទាំងអស់ រួម margin

**ការគណនា margin៖**

```python
# Manual calculation
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Or use dedicated methods
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំ margin ជាមួយ balance**

```python
# WRONG - margin is not balance
margin = await sugar.get_margin()
print(f"I have ${margin:.2f}")  # This is locked, not available!

# CORRECT - use balance or equity
balance = await sugar.get_balance()
print(f"Balance: ${balance:.2f}")
```

**ដំណោះស្រាយ៖** margin ជាប្រាក់ដែលត្រូវកាន់ទុក មិនមែនប្រាក់ដែលនៅប្រើបាន។ ប្រាក់គណនីមើលពី balance ឬ equity។

**កំហុស 2៖ មិនពិនិត្យ margin មុនជួញដូរ**

```python
# WRONG - opening trade without margin check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# CORRECT - verify free margin first
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Insufficient margin")
```

**ដំណោះស្រាយ៖** ប្រៀប margin ទំនេរជាមួយ margin ដែលការជួញដូរត្រូវការ មុនពេលបញ្ជាទិញ។

---

## គន្លឹះ

**គន្លឹះ 1៖ margin សូន្យ = គ្មានទីតាំង**

បើគ្មានទីតាំងបើក margin គឺ 0។

**គន្លឹះ 2៖ leverage ទាប ត្រូវការ margin ច្រើន**

leverage ខ្ពស់កាត់បន្ថយ margin ដែលត្រូវកាន់។

**គន្លឹះ 3៖ មើលកម្រិត margin**

ទុកកម្រិត margin លើ 200% ដើម្បីសុវត្ថិភាព។

**គន្លឹះ 4៖ ប្រើ `get_free_margin()`**

ខ្លីជាងគណនា equity ដក margin ដោយដៃ។

**គន្លឹះ 5៖ គណនាមុនជួញដូរ**

ប្រើ `calculate_required_margin()` ដើម្បីរៀបផែនការជួញដូរ។

---

## 📚 មើលផងដែរ

- [get_free_margin](get_free_margin.md) — យក margin ទំនេរសម្រាប់ជួញដូរ
- [get_margin_level](get_margin_level.md) — យកកម្រិត margin ជាភាគរយ
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — គណនា margin ដែលការជួញដូរត្រូវការ
