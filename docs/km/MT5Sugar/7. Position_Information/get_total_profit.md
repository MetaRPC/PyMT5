# យកចំណេញអណ្តែតសរុប (`get_total_profit`)

> **វិធី Sugar៖** ត្រឡប់ចំណេញ/ខាតអណ្តែតសរុបពីទីតាំងបើកទាំងអស់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_total_profit()`
* **ត្រឡប់៖** ចំណេញ/ខាតអណ្តែតសរុបជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_total_profit(self) -> float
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
| `float` | ចំណេញ/ខាតអណ្តែតសរុបជារូបិយប័ណ្ណគណនី (វិជ្ជមាន = ចំណេញ អវិជ្ជមាន = ខាត) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បូកចំណេញ/ខាតពីទីតាំងបើកទាំងអស់
- ត្រឡប់ចំណេញ/ខាតអណ្តែតសរុប
- ត្រឡប់ 0.0 បើគ្មានទីតាំង
- គណនាជារូបិយប័ណ្ណគណនី (USD, EUR ។ល។)

**ឥរិយាបថសំខាន់៖**

- រួមទីតាំងបើកទាំងអស់
- វិជ្ជមាន = ចំណេញសរុប
- អវិជ្ជមាន = ខាតសរុប
- ត្រឡប់ 0.0 បើគ្មានទីតាំង (មិនមែន None)
- តែចំណេញ/ខាតអណ្តែត (មិនទាន់បិទ)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. Sugar រត់លើ `position_infos`
3. បូក `pos.profit` នៃទីតាំងនីមួយៗ
4. ត្រឡប់ផលបូក

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1377`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_total_profit()` ពេល៖**

- តាមដានលទ្ធផលគណនីទាំងមូល
- គ្រប់គ្រងហានិភ័យ (បិទទាំងអស់បើខាតខ្លាំងពេក)
- តាមដានចំណេញ/ខាតប្រចាំថ្ងៃ
- កំណត់កម្រិតចំណេញ/ខាតទូទាំងគណនី

**កុំប្រើពេល៖**

- ត្រូវការចំណេញរបស់ symbol មួយ (ប្រើ `get_profit_by_symbol()`)
- ត្រូវការចំណេញដែលបានបិទរួច (ប្រើវិធីប្រវត្តិ)
- ត្រូវការចំណេញអណ្តែតពីគណនី (ប្រើ `get_floating_profit()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យចំណេញ/ខាតធម្មតា

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get total profit
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total profit: ${total:.2f}")
    elif total < 0:
        print(f"Total loss: ${abs(total):.2f}")
    else:
        print("Breakeven or no positions")
```

### ឧទាហរណ៍ 2៖ បិទទាំងអស់បើខាតដល់កម្រិត

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Close all if loss exceeds $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Current P&L: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Max loss reached (${total_profit:.2f}), closing all positions")
            closed = await sugar.close_all_positions()
            print(f"Closed {closed} positions")
            break

        await asyncio.sleep(5)
```

### ឧទាហរណ៍ 3៖ គោលដៅចំណេញ

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open multiple positions
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitoring for ${target_profit} total profit...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target reached: ${total:.2f}")

            # Close all and lock in profit
            await sugar.close_all_positions()
            break

        print(f"Current: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំជាមួយ `get_floating_profit()`**
```python
# Both do same thing, but different syntax
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# Use get_floating_profit() from Account_Properties group
```

**កំហុស 2៖ រំពឹង None ជំនួស 0**
```python
# Returns 0.0 if no positions, not None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("Have profit/loss")
```

**ដំណោះស្រាយ៖** ប្រៀបធៀបច្បាស់
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("No P&L or no positions")
```

**កំហុស 3៖ យកទៅប្រើជាចំណេញដែលបានបិទរួច**
```python
# ERROR: get_total_profit() only shows OPEN positions
# Closed positions profit not included
profit = await sugar.get_total_profit()
# This is only floating (unrealized) profit
```

**ដំណោះស្រាយ៖** ប្រើវិធីប្រវត្តិ សម្រាប់ចំណេញដែលបានបិទរួច
```python
# Floating profit (open positions)
floating = await sugar.get_total_profit()

# Realized profit (closed today)
# realized = await sugar.get_profit_today()

print(f"Floating: ${floating:.2f}")
# print(f"Realized: ${realized:.2f}")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ គណនាភាគរយចំណេញ**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Floating P&L: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**គន្លឹះ 2៖ ប្រៀបជាមួយ margin កំពុងប្រើ**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Return on margin: {return_on_margin:+.2f}%")
```

**គន្លឹះ 3៖ កត់ត្រាការប្រែចំណេញ**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Log if change >= $1
            print(f"P&L changed: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 មើលផងដែរ

- [get_profit_by_symbol](get_profit_by_symbol.md) — ចំណេញរបស់ symbol ជាក់លាក់
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — ដូច `get_total_profit`
- [get_open_positions](get_open_positions.md) — យកទីតាំងទាំងអស់
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — បិទទាំងអស់
