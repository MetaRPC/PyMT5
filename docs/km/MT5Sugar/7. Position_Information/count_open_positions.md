# រាប់ទីតាំងបើក (`count_open_positions`)

> **វិធី Sugar៖** ត្រឡប់ចំនួនទីតាំងបើក អាចត្រងតាម symbol បាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **ត្រឡប់៖** ចំនួនទីតាំងជាចំនួនគត់
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | ត្រងតាម symbol (`None` = រាប់ទាំងអស់) |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | ចំនួនទីតាំងបើក (0 បើគ្មាន) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- រាប់ទីតាំងបើក
- ត្រងតាម symbol បានបើចង់
- ត្រឡប់ចំនួនគត់
- ត្រឡប់ 0 បើគ្មានទីតាំង

**ឥរិយាបថសំខាន់៖**

- គ្មាន symbol៖ រាប់ទីតាំងទាំងអស់
- មាន symbol៖ រាប់តែ symbol នោះ
- ផ្គូផ្គង symbol ដោយប្រកាន់អក្សរធំតូច
- ត្រឡប់ចំនួនគត់ជានិច្ច (មិនដែលជា None)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. បើគ្មាន symbol៖ ត្រឡប់ `len(position_infos)`
3. បើមាន symbol៖ រាប់ទីតាំងដែលផ្គូផ្គង
4. ត្រឡប់ចំនួនគត់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1368`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `count_open_positions()` ពេល៖**

- ត្រូវការចំនួនទីតាំង
- កំណត់ចំនួនទីតាំងអតិបរមា
- តាមដានចំនួនទីតាំង
- ធ្វើស្ថិតិ និងរបាយការណ៍

**កុំប្រើពេល៖**

- ពិនិត្យតែថាមានឬទេ (ប្រើ `has_open_position()`)
- ត្រូវការព័ត៌មានទីតាំង (ប្រើ `get_open_positions()`)
- ត្រូវការទីតាំងជាក់លាក់ (ប្រើ `get_position_by_ticket()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ រាប់ទីតាំងធម្មតា

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Count all positions
    total = await sugar.count_open_positions()
    print(f"Total open positions: {total}")

    # Count by symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### ឧទាហរណ៍ 2៖ កំណត់ចំនួនទីតាំងអតិបរមា

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Check before opening
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Opened position #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Maximum positions reached ({max_positions})")
```

### ឧទាហរណ៍ 3៖ កំណត់ចំនួនតាម symbol

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Count EURUSD positions
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Opened {symbol} position ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Max {symbol} positions reached")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ symbol ប្រកាន់អក្សរធំតូច**
```python
# ERROR: Symbol case matters
count = await sugar.count_open_positions("eurusd")
# Returns 0 if positions are "EURUSD"
```

**ដំណោះស្រាយ៖** ប្រើ symbol អក្សរធំ
```python
count = await sugar.count_open_positions("EURUSD")
```

**កំហុស 2៖ រំពឹង None ជំនួស 0**
```python
# count_open_positions returns 0, not None
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("Have positions")
```

**ដំណោះស្រាយ៖** ប្រៀបធៀបច្បាស់ ឬប្រើតម្លៃពិត/មិនពិត
```python
# Both work
if count > 0:
    print("Have positions")

if count:
    print("Have positions")
```

**កំហុស 3៖ មិនទុកចំនួនទុក**
```python
# Inefficient: counting repeatedly in loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Fetches all positions every iteration
        pass
```

**ដំណោះស្រាយ៖** ទុកចំនួនទុក បើពិនិត្យច្រើនដង
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Use cached value
        pass
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ពិនិត្យចំនួននៅសល់**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Get how many more positions can be opened."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Usage
remaining = await get_remaining_capacity(sugar)
print(f"Can open {remaining} more positions")
```

**គន្លឹះ 2៖ មើលការបែងចែកតាម symbol**
```python
# Analyze position distribution across symbols
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**គន្លឹះ 3៖ រង់ចាំរហូតចំនួនដល់គោលដៅ**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Wait until position count reaches expected."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Reached {current} positions")
            break

        print(f"Waiting... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 មើលផងដែរ

- [has_open_position](has_open_position.md) — ពិនិត្យថាមានទីតាំងឬទេ
- [get_open_positions](get_open_positions.md) — យកទីតាំងទាំងអស់
- [get_positions_by_symbol](get_positions_by_symbol.md) — យកទីតាំងតាម symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — បិទទាំងអស់
