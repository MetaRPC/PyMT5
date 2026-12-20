# យកចំណេញអណ្តែត (`get_floating_profit`)

> **វិធី Sugar៖** ត្រឡប់ចំណេញ/ខាតដែលមិនទាន់បិទ ពីទីតាំងបើកទាំងអស់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_floating_profit()`
* **ត្រឡប់៖** ចំណេញ/ខាតអណ្តែតជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_floating_profit(self) -> float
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
| `float` | ចំណេញអណ្តែតសរុប (វិជ្ជមាន) ឬខាត (អវិជ្ជមាន) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បូកចំណេញ/ខាតដែលមិនទាន់បិទ ពីទីតាំងបើកទាំងអស់
- ឲ្យតាមដានលទ្ធផលពេលវេលាពិត ដោយមិនបាច់បិទទីតាំង
- រូបមន្ត៖ ចំណេញ/ខាតអណ្តែត = Equity − Balance

**ឥរិយាបថសំខាន់៖**

- វិជ្ជមាន = កំពុងចំណេញ អវិជ្ជមាន = កំពុងខាត
- ប្តូររាល់ tick
- មិនទាន់ចូល balance ទាល់តែបិទទីតាំង

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar៖ ហៅ service ដោយថេរ `ACCOUNT_PROFIT`
2. ស្រទាប់ Service៖ សុំលក្ខណៈ profit ពីគណនី
3. ស្រទាប់ Account៖ ហៅ gRPC ទៅ terminal
4. លទ្ធផល៖ ផលបូកចំណេញ/ខាតនៃទីតាំងបើកទាំងអស់ ប្តូររាល់ tick

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:439`
- Service៖ `src/pymt5/mt5_service.py:298`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_floating_profit()` ពេល៖**

- តាមដានចំណេញដោយមិនបិទទីតាំង
- ពិនិត្យថាខាតលើសកម្រិតដែលកំណត់ឬនៅ
- សម្រេចថាពេលណាគួរបិទទីតាំងដែលកំពុងចំណេញ
- មើលថាខាតនៅទទួលយកបានឬអត់
- បង្ហាញចំណេញ/ខាតគណនីពេលវេលាពិតលើផ្ទាំង

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យចំណេញ/ខាតអណ្តែត

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Loss: ${profit:.2f}")

# Output: Profit: +$125.50
```

---

### ឧទាហរណ៍ 2៖ ធៀបលទ្ធផលជាមួយ balance

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Verify: equity should equal balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Starting Balance: ${balance:.2f}")
print(f"Floating P/L:     ${floating_pl:+.2f}")
print(f"Current Equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Return:           {profit_percent:+.2f}%")
```

---

### ឧទាហរណ៍ 3៖ បិទទាំងអស់បើខាតលើសកម្រិត

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Balance:      ${balance:.2f}")
print(f"Floating P/L: ${floating_pl:+.2f}")
print(f"Max Loss:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Loss limit exceeded - closing all positions")
    await sugar.close_all_positions()
```

---

## វិធីពាក់ព័ន្ធ

**វិធីតាមដានចំណេញ/ខាត៖**

* `get_balance()` — ដើមទុន បូកការជួញដូរដែលបានបិទ
* `get_equity()` — balance បូកចំណេញ/ខាតអណ្តែត
* `get_total_profit()` — ឈ្មោះមួយទៀតរបស់ `get_floating_profit()`
* `get_profit_by_symbol()` — ចំណេញ/ខាតតាម symbol
* `get_profit()` — ចំណេញប្រវត្តិក្នុងចន្លោះពេល

**ទំនាក់ទំនងចំណេញ/ខាត៖**

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# These are equivalent:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំចំណេញអណ្តែតជាមួយចំណេញដែលបានបិទ**

```python
# WRONG - floating profit is NOT realized
floating_pl = await sugar.get_floating_profit()
print(f"I made ${floating_pl:.2f}")  # Not yet!

# CORRECT - only when positions are closed
balance_before = await sugar.get_balance()
# ... close positions ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Realized profit: ${realized_profit:.2f}")
```

**ដំណោះស្រាយ៖** ចំណេញអណ្តែតមិនទាន់ចូលហោប៉ៅ។ ចំណេញពិតឃើញពេល balance ប្រែបន្ទាប់ពីបិទទីតាំង។

**កំហុស 2៖ មិនគិតតម្លៃអវិជ្ជមាន**

```python
# WRONG - assuming profit is always positive
profit = await sugar.get_floating_profit()
print(f"Profit: ${profit:.2f}")  # Confusing if negative!

# CORRECT - show sign explicitly
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Profit: +${profit:.2f}")
else:
    print(f"Loss: ${profit:.2f}")
```

**ដំណោះស្រាយ៖** បង្ហាញសញ្ញា។ តម្លៃអវិជ្ជមានគឺខាត មិនមែនចំណេញ។

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្តូរតាមតម្លៃ**

ចំណេញ/ខាតអណ្តែតផ្លាស់រាល់ tick។

**គន្លឹះ 2៖ មិនទាន់បាន ទាល់តែបិទ**

ចំណេញអណ្តែតអាចបាត់មុនពេលបិទទីតាំង។

**គន្លឹះ 3៖ ប្រើសម្រាប់តាមដាន**

មើលបាន តែកុំយកវាជាមូលដ្ឋានតែមួយគត់សម្រាប់សម្រេចចិត្ត។

**គន្លឹះ 4៖ រូបមន្ត equity**

Equity = Balance + ចំណេញ/ខាតអណ្តែត ជានិច្ច។

**គន្លឹះ 5៖ តាមឧបករណ៍**

ប្រើ `get_profit_by_symbol()` បើចង់ដឹងចំណេញតាមឧបករណ៍នីមួយៗ។

---

## 📚 មើលផងដែរ

- [get_equity](get_equity.md) — យក equity (balance + ចំណេញ/ខាតអណ្តែត)
- [get_balance](get_balance.md) — យក balance គណនីបច្ចុប្បន្ន
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) — យកចំណេញតាម symbol
