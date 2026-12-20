# យកទីតាំងតាម ticket (`get_position_by_ticket`)

> **វិធី Sugar៖** ត្រឡប់ទីតាំងជាក់លាក់តាមលេខ ticket។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_position_by_ticket(ticket)`
* **ត្រឡប់៖** object ទីតាំង ឬ `None` បើរកមិនឃើញ
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំងដែលត្រូវរក |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `PositionInfo \| None` | object ទីតាំងបើរកឃើញ `None` បើរកមិនឃើញ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ស្វែងរកទីតាំងតាមលេខ ticket
- ត្រឡប់ព័ត៌មានទីតាំងពេញ បើរកឃើញ
- ត្រឡប់ `None` បើរកមិនឃើញ
- ស្វែងក្នុងទីតាំងបើកទាំងអស់

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ None (មិនបោះ exception) បើរកមិនឃើញ
- ស្វែងតែទីតាំងបើក (មិនមែនទីតាំងដែលបានបិទ)
- ត្រឡប់លទ្ធផលដំបូង (ticket មិនស្ទួន)
- object ទីតាំងពេញ គ្រប់វាល

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. Sugar រត់លើបញ្ជី `position_infos`
3. ប្រៀប `pos.ticket` នីមួយៗជាមួយ ticket គោលដៅ
4. ត្រឡប់ object ទីតាំងពេលផ្គូផ្គង
5. ត្រឡប់ None បើរកមិនឃើញ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1343`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_position_by_ticket()` ពេល៖**

- ត្រូវការព័ត៌មានទីតាំងជាក់លាក់
- មានលេខ ticket ពីប្រតិបត្តិការមុន
- ពិនិត្យថាទីតាំងនោះនៅបើក
- តាមដានការជួញដូរជាក់លាក់

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងទាំងអស់ (ប្រើ `get_open_positions()`)
- ពិនិត្យតែថាមានឬទេ (ប្រើ `has_open_position()`)
- ត្រូវការទីតាំងតាម symbol (ប្រើ `get_positions_by_symbol()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យស្ថានភាពទីតាំង

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Opened position #{ticket}")

    # Later: get position details
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position found:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profit: ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} not found (already closed?)")
```

### ឧទាហរណ៍ 2៖ តាមដានទីតាំងរហូតដល់គោលដៅ

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitoring position #{ticket} until ${target_profit} profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position closed (SL/TP hit or manually closed)")
            break

        print(f"Current profit: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target reached, closing position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### ឧទាហរណ៍ 3៖ ផ្ទៀងទីតាំងច្រើន

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Open several positions
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Later: verify all still open
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Still open: {len(still_open)}")
    print(f"Closed: {len(closed)}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនពិនិត្យ None**
```python
# ERROR: Crashes if position closed
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**ដំណោះស្រាយ៖** ពិនិត្យ None ជានិច្ច
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position not found")
```

**កំហុស 2៖ ប្រើ ticket ខុស**
```python
# Ticket from order placement (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERROR: Pending order ticket != position ticket
position = await sugar.get_position_by_ticket(order_ticket)
# Returns None until order fills
```

**ដំណោះស្រាយ៖** បែងចែក ticket របស់ order និង ticket របស់ទីតាំង
```python
# When limit order fills, it becomes position with SAME ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Wait for order to fill...
# Then it becomes position
position = await sugar.get_position_by_ticket(order_ticket)
```

**កំហុស 3៖ ហៅញឹកពេកក្នុងរង្វិលជុំ**
```python
# Inefficient: fetching all positions repeatedly
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Fetches ALL positions every iteration
    await asyncio.sleep(0.1)  # 10 times per second!
```

**ដំណោះស្រាយ៖** កុំសួរញឹកពេក
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Once every 5 seconds
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ទុកទិន្នន័យទីតាំង**

```python
# Avoid repeated lookups
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Use cached data for multiple operations
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**គន្លឹះ 2៖ តាមដានទីតាំងតាមពេលក្រោយ**
```python
# Open and track position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# After some time
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Moved {pips_moved:.1f} pips from entry")
```

**គន្លឹះ 3៖ ពិនិត្យ ticket ច្រើនម្ដង**

```python
async def check_tickets(sugar, tickets):
    """Check multiple tickets efficiently."""
    # Get all positions once
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filter in memory
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Usage
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Found {len(positions)} of {len(tickets)} positions")
```

---

## 📚 មើលផងដែរ

- [get_open_positions](get_open_positions.md) — យកទីតាំងទាំងអស់
- [get_positions_by_symbol](get_positions_by_symbol.md) — ត្រងតាម symbol
- [has_open_position](has_open_position.md) — ពិនិត្យថាមានទីតាំងឬទេ
- [close_position](../6.%20Position_Management/close_position.md) — បិទទីតាំង
