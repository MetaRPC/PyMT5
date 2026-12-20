# យកកម្រិត Margin (`get_margin_level`)

> **វិធី Sugar៖** ត្រឡប់កម្រិត margin ជាភាគរយ (Equity/Margin × 100) ក្នុងបន្ទាត់តែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_margin_level()`
* **ត្រឡប់៖** កម្រិត margin ជា `float` (ភាគរយ)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_margin_level(self) -> float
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
| `float` | កម្រិត margin ជាភាគរយ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ឲ្យសមាមាត្រ equity ធៀបនឹង margin កំពុងប្រើ ជាភាគរយ
- ប្រើមើលសុខភាពគណនី និងកុំឱ្យជិត margin call
- រូបមន្ត៖ កម្រិត Margin = (Equity / Margin កំពុងប្រើ) × 100

**ឥរិយាបថសំខាន់៖**

- MT5 គណនាឲ្យរួច
- កម្រិតទាប មានន័យថាគណនីតឹង
- 0 បើគ្មានទីតាំងបើក

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ ហៅ service ដោយថេរ `ACCOUNT_MARGIN_LEVEL`
2. ស្រទាប់ Service៖ សុំលក្ខណៈកម្រិត margin
3. ស្រទាប់ Account៖ ហៅ gRPC ទៅ terminal
4. លទ្ធផល៖ កម្រិត margin ដែល MT5 គណនារួច

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:428`
- Service៖ `src/pymt5/mt5_service.py:298`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_margin_level()` ពេល៖**

- តាមដានសុវត្ថិភាពគណនីជាប់ៗ
- កុំឱ្យ broker បង្ខំបិទទីតាំង (stop-out)
- សម្រេចថាពេលណាគួរបិទ ឬបន្ថយទីតាំង
- កំណត់កម្រិត margin អប្បបរមាសម្រាប់ជួញដូរ
- ប្រព័ន្ធស្វ័យប្រវត្តិដែលត្រូវការព្រមាន ឬធ្វើសកម្មភាពតាមកម្រិត

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យកម្រិត margin

```python
margin_level = await sugar.get_margin_level()
print(f"Margin Level: {margin_level:.2f}%")

if margin_level < 200:
    print("WARNING: Low margin level")
# Output: Margin Level: 450.00%
```

---

### ឧទាហរណ៍ 2៖ គ្រប់គ្រងទីតាំងតាមហានិភ័យ

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("CRITICAL: Stop-out imminent!")
    # Close losing positions
    await sugar.close_all_positions()
elif margin_level < 200:
    print("WARNING: Reduce exposure")
    # Close 50% of positions
elif margin_level > 500:
    print("Safe to trade")
```

---

### ឧទាហរណ៍ 3៖ ផ្ទាំង margin ពេញ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("MARGIN HEALTH DASHBOARD")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"Used Margin:   ${margin:>10,.2f}")
print(f"Free Margin:   ${free_margin:>10,.2f}")
print(f"Margin Level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Status: {status}")
```

---

## វិធីពាក់ព័ន្ធ

**វិធីវិភាគ margin៖**

* `get_equity()` — តម្លៃគណនីសរុប
* `get_margin()` — margin កំពុងប្រើ
* `get_free_margin()` — margin ទំនេរ
* `get_balance()` — balance គណនី
* `get_account_info()` — ទិន្នន័យគណនីទាំងអស់ម្ដង

**យល់កម្រិត margin៖**

```python
# Manual calculation
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Or get directly from MT5
margin_level = await sugar.get_margin_level()

# Both should match
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនដឹងកម្រិតរបស់ broker**

```python
# WRONG - not knowing broker limits
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Need to close positions")  # Too late!

# CORRECT - act early
if margin_level < 200:
    print("Reduce exposure now")
elif margin_level < 100:
    print("CRITICAL: Close positions immediately")
```

**ដំណោះស្រាយ៖** ចាប់ផ្តើមបន្ថយទីតាំងតាំងពីប្រហែល 200%។ រង់ចាំដល់ក្រោម 50% យឺតពេក។

**កំហុស 2៖ មិនគិតករណី margin សូន្យ**

```python
# WRONG - division by zero when no positions
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error if margin = 0!

# CORRECT - use get_margin_level() or check first
margin_level = await sugar.get_margin_level()
# Or manual with check:
level = (equity / margin * 100) if margin > 0 else 0
```

**ដំណោះស្រាយ៖** ប្រើ `get_margin_level()` ឬពិនិត្យ `margin > 0` មុនចែក។ គ្មានទីតាំងបើក កម្រិតគឺ 0។

---

## គន្លឹះ

**គន្លឹះ 1៖ កម្រិតធម្មតារបស់ broker**

stop-out ជាញឹក 20–50%។ margin call ជាញឹក 80–100%។

**គន្លឹះ 2៖ ពិនិត្យជាប់ៗ**

ពេលជួញដូរផ្ទាល់ មើលរៀងរាល់ពីរបីនាទី។

**គន្លឹះ 3៖ ដាក់ការព្រមាន**

កំណត់ព្រមាននៅ 200%, 150% និង 100%។

**គន្លឹះ 4៖ ធ្វើសកម្មភាពទាន់**

កុំរង់ចាំ margin call។ បន្ថយទីតាំងតាំងពី 200%។

**គន្លឹះ 5៖ សូន្យ = គ្មានទីតាំង**

កម្រិត margin គឺ 0 បើគ្មានទីតាំងបើក។

---

## 📚 មើលផងដែរ

- [get_margin](get_margin.md) — យក margin កំពុងប្រើ
- [get_free_margin](get_free_margin.md) — យក margin ទំនេរសម្រាប់ជួញដូរ
- [get_equity](get_equity.md) — យក equity (balance + ចំណេញ/ខាតអណ្តែត)
