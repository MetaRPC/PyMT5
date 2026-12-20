# យក Margin ទំនេរ (`get_free_margin`)

> **វិធី Sugar៖** ត្រឡប់ margin ដែលនៅប្រើបានសម្រាប់ទីតាំងថ្មី ក្នុងបន្ទាត់តែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_free_margin()`
* **ត្រឡប់៖** margin ទំនេរជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_free_margin(self) -> float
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
| `float` | margin ដែលនៅប្រើបានសម្រាប់ជួញដូរ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- equity ដក margin កំពុងប្រើ គឺទឹកប្រាក់ដែលនៅសម្រាប់បើកទីតាំងថ្មី
- ផ្ទៀងថា margin គ្រប់ មុនពេលបើកការជួញដូរ
- រូបមន្ត៖ Margin ទំនេរ = Equity − Margin កំពុងប្រើ

**ឥរិយាបថសំខាន់៖**

- MT5 គណនាឲ្យរួច
- ប្តូររាល់ tick
- បើទាបពេក ការបើកទីតាំងថ្មីអាចបរាជ័យ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ ហៅ service ដោយថេរ `ACCOUNT_MARGIN_FREE`
2. ស្រទាប់ Service៖ សុំលក្ខណៈនោះពីគណនី
3. ស្រទាប់ Account៖ ហៅ gRPC ដោយ enum លក្ខណៈ
4. លទ្ធផល៖ margin ទំនេរ ដែល MT5 គណនារួច

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:417`
- Service៖ `src/pymt5/mt5_service.py:298`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_free_margin()` ពេល៖**

- មុនជួញដូរ ពិនិត្យមុនបើកទីតាំងថ្មី
- គណនា lot អតិបរមាដែលសុវត្ថិភាព
- ទុក margin បម្រុងឲ្យគ្រប់
- ពិនិត្យ margin សម្រាប់ការបញ្ជាទិញច្រើន
- កុំឱ្យជួបកំហុស «ប្រាក់មិនគ្រប់»

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យមុនបើកទីតាំង

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Insufficient margin to trade")
    return

# Safe to proceed
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### ឧទាហរណ៍ 2៖ គណនាទំហំទីតាំងអតិបរមា

```python
free_margin = await sugar.get_free_margin()
# Assume 1 lot requires ~1000 margin
max_lots = free_margin / 1000

print(f"Free Margin:  ${free_margin:.2f}")
print(f"Max Lots:     {max_lots:.2f}")

# Better: use calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### ឧទាហរណ៍ 3៖ តាមដានសុខភាព margin

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Used Margin:  ${margin:.2f}")
print(f"Free Margin:  ${free_margin:.2f}")
print(f"Margin Level: {margin_level:.0f}%")

if free_margin < 500:
    print("WARNING: Low free margin!")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីទាក់ទង margin៖**

* `get_margin()` — margin កំពុងប្រើ
* `get_equity()` — តម្លៃគណនីសរុប
* `get_margin_level()` — កម្រិត margin ជាភាគរយ
* `calculate_required_margin()` — គណនា margin សម្រាប់ការជួញដូរដែលគ្រោង
* `can_open_position()` — ពិនិត្យថាបើកទីតាំងបានឬអត់

**របៀបពិនិត្យ margin៖**

```python
# Manual check
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Safe to trade
    pass

# Or use helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនពិនិត្យ margin មុនជួញដូរ**

```python
# WRONG - trading without margin check
ticket = await sugar.buy_market("EURUSD", 1.0)  # Might fail!

# CORRECT - verify free margin first
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Rough estimate
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

**ដំណោះស្រាយ៖** មើល margin ទំនេរមុន។ បើមិនគ្រប់ ការបញ្ជាទិញអាចបរាជ័យ។

**កំហុស 2៖ ប្រើតម្លៃ margin ចាស់**

```python
# WRONG - checking once and reusing
free_margin = await sugar.get_free_margin()
# ... later ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Margin might have changed!

# CORRECT - check before each trade
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

**ដំណោះស្រាយ៖** ពិនិត្យមុនការជួញដូរនីមួយៗ។ margin ទំនេរប្តូរតាមតម្លៃ។

---

## គន្លឹះ

**គន្លឹះ 1៖ ពិនិត្យរាល់ដង**

កុំបើកការជួញដូរដោយមិនមើល margin ទំនេរ។

**គន្លឹះ 2៖ ប្រើ `calculate_required_margin()`**

ច្បាស់ជាងការប៉ាន់ប្រមាណ។

**គន្លឹះ 3៖ ទុក margin បម្រុង**

កុំប្រើ margin ទំនេរ 100%។ ទុកសុវត្ថិភាពប្រហែល 20–30%។

**គន្លឹះ 4៖ margin ប្តូរតាមតម្លៃ**

margin ទំនេរផ្លាស់រាល់ tick។

**គន្លឹះ 5៖ ប្រើ `can_open_position()`**

វាពិនិត្យ margin ជាមួយលក្ខខណ្ឌផ្សេងទៀត។

---

## 📚 មើលផងដែរ

- [get_margin](get_margin.md) — យក margin កំពុងប្រើ
- [get_margin_level](get_margin_level.md) — យកកម្រិត margin ជាភាគរយ
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) — គណនា margin ដែលការជួញដូរត្រូវការ
