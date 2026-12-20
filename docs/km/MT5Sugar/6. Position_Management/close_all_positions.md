# បិទទីតាំងទាំងអស់ (`close_all_positions`)

> **វិធី Sugar៖** បិទទីតាំងបើកទាំងអស់ អាចត្រងតាម symbol បាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **ត្រឡប់៖** ចំនួនទីតាំងដែលបានបិទ (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | បើកំណត់ បិទតែទីតាំងរបស់ symbol នេះ |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | ចំនួនទីតាំងដែលបិទបានជោគជ័យ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទីតាំងបើកទាំងអស់ពី terminal
- បិទទីតាំងមួយៗ
- អាចត្រងតាម symbol
- បន្តបិទ ទោះបីខ្លះបរាជ័យ

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ចំនួនទីតាំងដែលបិទបាន
- ត្រងតាម symbol បើអ្នកបានផ្តល់
- បន្តទៅមុខ បើទីតាំងណាមួយបរាជ័យ (កត់កំហុស)
- សុវត្ថិភាពពេលគ្មានទីតាំង (ត្រឡប់ 0)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()` ដើម្បីយកទីតាំងទាំងអស់
2. Sugar រត់តាមបញ្ជី `position_infos`
3. បើមានតម្រង symbol រំលងទីតាំងដែលមិនត្រូវ symbol
4. សម្រាប់ទីតាំងនីមួយៗ ហៅ `close_position()` ខាងក្នុង
5. រាប់ការបិទដែលជោគជ័យ (ពេល `close_position` ត្រឡប់ `True`)
6. បន្ត ទោះបីការបិទណាមួយបរាជ័យ (កត់កំហុស)
7. ត្រឡប់ចំនួនសរុបដែលបិទបាន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1165`
- Service៖ `src/pymt5/mt5_service.py:742`
- ការបិទខាងក្នុង៖ `src/pymt5/mt5_sugar.py:1141`

---

## ពេលណាគួរប្រើ

**ប្រើ `close_all_positions()` ពេល៖**

- សម្អាតចុងថ្ងៃ ឬចុងសម័យជួញដូរ
- ចេញបន្ទាន់ពីទីតាំងទាំងអស់
- កំណត់យុទ្ធសាស្ត្រឡើងវិញ ឬចាប់ផ្តើមឡើងវិញ
- គ្រប់គ្រងហានិភ័យលើគណនីទាំងមូល

**កុំប្រើពេល៖**

- អ្នកចង់បិទទីតាំងជាក់លាក់ (ប្រើ `close_position()`)
- អ្នកត្រូវការបិទមួយផ្នែក (ប្រើ `close_position_partial()`)
- អ្នកចង់ទុកទីតាំងខ្លះឱ្យនៅបើក

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ បិទទីតាំងទាំងអស់ (គ្មានតម្រង)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open several positions
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Opened positions: #{ticket1}, #{ticket2}, #{ticket3}")

    # Close all positions
    closed_count = await sugar.close_all_positions()

    print(f"Closed {closed_count} positions")

# Output:
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### ឧទាហរណ៍ 2៖ បិទទីតាំងតាម symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open positions on different symbols
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Close only EURUSD positions
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Closed {eurusd_closed} EURUSD positions")
    print("GBPUSD position still open")

# Output:
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### ឧទាហរណ៍ 3៖ សម្អាតចុងថ្ងៃ

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trading logic during the day...
    # (open positions, monitor, etc.)

    # At 5 PM, close all positions
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 5:00 PM

        if now >= close_time:
            print("End of day - closing all positions")

            closed_count = await sugar.close_all_positions()
            print(f"Closed {closed_count} positions")

            # Show final balance
            balance = await sugar.get_balance()
            print(f"Final balance: ${balance}")

            break

        await asyncio.sleep(60)  # Check every minute
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ រំពឹងថាទីតាំងទាំងអស់នឹងបិទ**
```python
# Some positions may fail to close
closed = await sugar.close_all_positions()

# If you had 5 positions, closed might be 4 or 3
# (some may fail due to market conditions, etc.)
```

**ដំណោះស្រាយ៖** ពិនិត្យតម្លៃត្រឡប់ ហើយផ្ទៀងផ្ទាត់
```python
# Get count before closing
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Close all
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Warning: Only {closed_count}/{initial_count} closed")
    # Retry or investigate
```

**កំហុស 2៖ បិទទីតាំង ពេលនៅមាន order រង់ចាំ**
```python
# close_all_positions() only closes POSITIONS, not PENDING ORDERS
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Open position

closed = await sugar.close_all_positions()  # Only closes position
# Pending order still active!
```

**ដំណោះស្រាយ៖** លុបចោល order រង់ចាំដាច់ដោយឡែក
```python
# Close positions
await sugar.close_all_positions()

# Note: close_all_positions() closes open positions only; pending orders
# are not affected and must be cancelled through the service/account layer.
```

**កំហុស 3៖ មិនដោះស្រាយការបរាជ័យមួយផ្នែក**
```python
# If 1 out of 5 fails, you might not notice
closed = await sugar.close_all_positions()
# Silently continues, returns 4 instead of 5
```

**ដំណោះស្រាយ៖** កត់ត្រា ហើយពិនិត្យ
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Failed to close {initial - closed} positions")

    # Check which positions remain
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Position #{pos.ticket} still open")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ យកចំណេញសរុបមុនបិទ**
```python
# Check total profit/loss before closing all
total_profit = await sugar.get_floating_profit()

print(f"Total P&L: ${total_profit:.2f}")

# Close all positions
closed = await sugar.close_all_positions()

print(f"Closed {closed} positions with ${total_profit:.2f} P&L")
```

**គន្លឹះ 2៖ បិទតាម symbol ម្តងមួយ**
```python
# Close positions symbol by symbol for better control
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: closed {count} positions")
    total_closed += count

print(f"Total closed: {total_closed}")
```

**គន្លឹះ 3៖ ព្យាយាមម្ដងទៀត ពេលបិទមិនអស់**
```python
# Retry closing remaining positions
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("All positions closed")
        break

    print(f"Attempt {attempt + 1}: Closing {remaining} positions")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("All positions closed")
        break

    await asyncio.sleep(2)  # Wait before retry
```

---

## 📚 មើលផងដែរ

- [close_position](close_position.md) — បិទទីតាំងជាក់លាក់តាម ticket
- [close_position_partial](close_position_partial.md) — បិទទីតាំងមួយផ្នែក
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — យកចំណេញអណ្តែតសរុប
