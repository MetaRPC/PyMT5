# ពិនិត្យថាមានទីតាំងបើក (`has_open_position`)

> **វិធី Sugar៖** ពិនិត្យរហ័សថាមានទីតាំងបើកឬទេ អាចត្រងតាម symbol បាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.has_open_position(symbol: Optional[str] = None)`
* **ត្រឡប់៖** `True` បើមានទីតាំង បើមិនអញ្ចឹង `False`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | ត្រងតាម symbol (`None` = ពិនិត្យ symbol ណាមួយ) |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើមានទីតាំង (តាមតម្រង) បើមិនអញ្ចឹង `False` |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ពិនិត្យថាមានទីតាំងបើកឬទេ
- ត្រងតាម symbol បានបើចង់
- ត្រឡប់ boolean (`True`/`False`)
- ពិនិត្យរហ័ស ដោយមិនទាញព័ត៌មានពេញ

**ឥរិយាបថសំខាន់៖**

- គ្មាន symbol៖ ពិនិត្យថាមានទីតាំងបើកណាមួយ
- មាន symbol៖ ពិនិត្យតែ symbol នោះ
- ផ្គូផ្គង symbol ដោយប្រកាន់អក្សរធំតូច
- ត្រឡប់ False បើគ្មានទីតាំង

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. បើគ្មាន symbol៖ ពិនិត្យថា `position_infos` មានប្រវែង > 0
3. បើមាន symbol៖ ពិនិត្យថាមានទីតាំងណាផ្គូផ្គង symbol
4. ត្រឡប់ True បើឃើញ បើមិនអញ្ចឹង False

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1359`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `has_open_position()` ពេល៖**

- ពិនិត្យរហ័សថាមានទីតាំង មុនប្រតិបត្តិការ
- ផ្ទៀងថាគ្មានទីតាំង មុនបន្ត
- សម្រេចតាមថាមានទីតាំងឬអត់
- ពិនិត្យមុនចាប់ផ្តើម

**កុំប្រើពេល៖**

- ត្រូវការចំនួនទីតាំង (ប្រើ `count_open_positions()`)
- ត្រូវការព័ត៌មានទីតាំង (ប្រើ `get_open_positions()`)
- ត្រូវការទីតាំងជាក់លាក់ (ប្រើ `get_position_by_ticket()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យមុនបើក

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Only open if no positions
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Opened position #{ticket}")
    else:
        print("Already have open positions, skipping")
```

### ឧទាហរណ៍ 2៖ ពិនិត្យតាម symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Check specific symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD positions: {'Yes' if has_eurusd else 'No'}")
    print(f"GBPUSD positions: {'Yes' if has_gbpusd else 'No'}")

    # Open only if no EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### ឧទាហរណ៍ 3៖ រង់ចាំរហូតបិទអស់

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Close all positions
    await sugar.close_all_positions()

    print("Waiting for all positions to close...")

    # Wait until no positions remain
    while await sugar.has_open_position():
        print("Still have open positions...")
        await asyncio.sleep(2)

    print("All positions closed")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ symbol ប្រកាន់អក្សរធំតូច**
```python
# ERROR: Symbol case matters
has_pos = await sugar.has_open_position("eurusd")
# Returns False if positions are "EURUSD"
```

**ដំណោះស្រាយ៖** ប្រើ symbol អក្សរធំ
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**កំហុស 2៖ ច្រឡំជាមួយចំនួន**
```python
# has_open_position returns bool, not count
if await sugar.has_open_position():
    # Don't know HOW MANY positions
    pass
```

**ដំណោះស្រាយ៖** ប្រើការរាប់ បើអ្នកត្រូវការចំនួន
```python
count = await sugar.count_open_positions()
print(f"Have {count} positions")
```

**កំហុស 3៖ ភ្លេច await (វិធី async)**
```python
# ERROR: Forgetting await
if sugar.has_open_position():  # Missing await
    pass
```

**ដំណោះស្រាយ៖** ត្រូវ `await` វិធី async ជានិច្ច
```python
if await sugar.has_open_position():
    pass
```

---

## គន្លឹះ

**គន្លឹះ 1៖ លំនាំពិនិត្យមុនធ្វើ**
```python
# Common pattern: check before action
if await sugar.has_open_position("EURUSD"):
    print("Already trading EURUSD")
else:
    # Safe to open new position
    await sugar.buy_market("EURUSD", volume=0.1)
```

**គន្លឹះ 2៖ ពិនិត្យ symbol ច្រើន**
```python
# Check multiple symbols efficiently
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: trading")
    else:
        print(f"{symbol}: flat")
```

**គន្លឹះ 3៖ ប្រើជាការអះអាងក្នុងតេស្ត**
```python
# Ensure no positions before test
assert not await sugar.has_open_position(), "Must start with no positions"

# Run test logic
ticket = await sugar.buy_market(volume=0.01)

# Verify position opened
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 មើលផងដែរ

- [count_open_positions](count_open_positions.md) — យកចំនួនទីតាំង
- [get_open_positions](get_open_positions.md) — យកទីតាំងទាំងអស់
- [get_positions_by_symbol](get_positions_by_symbol.md) — យកទីតាំងតាម symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — បិទទាំងអស់
