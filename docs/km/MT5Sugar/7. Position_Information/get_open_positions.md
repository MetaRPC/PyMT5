# យកទីតាំងបើកទាំងអស់ (`get_open_positions`)

> **វិធី Sugar៖** ត្រឡប់បញ្ជីទីតាំងដែលកំពុងបើកទាំងអស់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_open_positions()`
* **ត្រឡប់៖** បញ្ជី object ទីតាំង
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_open_positions(self)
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
| `list[PositionInfo]` | បញ្ជីទីតាំងបើកទាំងអស់ (បញ្ជីទទេបើគ្មាន) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ទាញទីតាំងដែលកំពុងបើកទាំងអស់ពី terminal
- ត្រឡប់ជាបញ្ជី Python
- ទីតាំងនីមួយៗមានព័ត៌មានពេញ (ticket, symbol, volume, profit ។ល។)
- ត្រឡប់បញ្ជីទទេ បើគ្មានទីតាំងបើក

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ object ទីតាំងពិត (មិនមែនសង្ខេប)
- បញ្ជីអាចទទេ (គ្មានទីតាំង)
- ទីតាំងនីមួយៗមាន ticket, symbol, type, volume, price_open, profit, sl, tp ។ល។
- តម្រៀបតាមលំនាំដើម (`sort_mode=0`)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()` ដោយ `sort_mode=0`
2. Service បញ្ជូនទៅ `Account.opened_orders()`
3. Account ផ្ញើសំណើ gRPC ទៅ terminal
4. Terminal ត្រឡប់ទីតាំងបើកទាំងអស់
5. Sugar ប្តូរទៅបញ្ជី Python ពី `position_infos`
6. ត្រឡប់បញ្ជី (អាចទទេ)

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1338`
- Service៖ `src/pymt5/mt5_service.py:742`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_open_positions()` ពេល៖**

- ចង់មើលទីតាំងម្តងមួយៗ
- ពិនិត្យព័ត៌មានទីតាំង
- ត្រងទីតាំងតាមលក្ខខណ្ឌផ្ទាល់ខ្លួន
- តាមដានការជួញដូរដែលកំពុងបើក

**កុំប្រើពេល៖**

- ត្រូវការតែចំនួន (ប្រើ `count_open_positions()`)
- ពិនិត្យតែថាមានទីតាំងឬទេ (ប្រើ `has_open_position()`)
- ត្រូវការទីតាំងជាក់លាក់ (ប្រើ `get_position_by_ticket()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ រាយទីតាំងទាំងអស់

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all positions
    positions = await sugar.get_open_positions()

    if not positions:
        print("No open positions")
    else:
        print(f"Open positions: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### ឧទាហរណ៍ 2៖ គណនាស្ថិតិ

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calculate stats
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total positions: {len(positions)}")
        print(f"Total volume: {total_volume} lots")
        print(f"Total profit: ${total_profit:.2f}")
        print(f"Profitable: {profitable}, Losing: {losing}")
```

### ឧទាហរណ៍ 3៖ បិទទីតាំងដែលចំណេញ

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Closed #{pos.ticket} with ${pos.profit:.2f} profit")

    print(f"Closed {closed_count} profitable positions")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ សន្មតថាបញ្ជីទីតាំងមិនទទេ**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**ដំណោះស្រាយ៖** ពិនិត្យជានិច្ចថាបញ្ជីទទេឬទេ
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("No positions open")
```

**កំហុស 2៖ កែប្រែពេលកំពុងរត់លើបញ្ជី**
```python
# ERROR: Modifying list while iterating
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List may change during iteration
```

**ដំណោះស្រាយ៖** រត់លើច្បាប់ចម្លង ឬប្រមូល ticket សិន
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**កំហុស 3៖ មិនពិនិត្យប្រភេទទីតាំង**
```python
# Treating all positions as BUY
for pos in positions:
    # pos.type might be SELL!
    pass
```

**ដំណោះស្រាយ៖** ពិនិត្យប្រភេទទីតាំង
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY position: {pos.symbol}")
    else:  # SELL
        print(f"SELL position: {pos.symbol}")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ត្រងតាមលក្ខខណ្ឌច្រើន**
```python
positions = await sugar.get_open_positions()

# Get large profitable EUR positions
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Found {len(eur_profitable)} large profitable EUR positions")
```

**គន្លឹះ 2៖ ដាក់ជាក្រុមតាម symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Group positions by symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**គន្លឹះ 3៖ តម្រៀបតាមចំណេញ**

```python
positions = await sugar.get_open_positions()

# Sort by profit (descending)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Best performers:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 មើលផងដែរ

- [get_position_by_ticket](get_position_by_ticket.md) — យកទីតាំងជាក់លាក់
- [get_positions_by_symbol](get_positions_by_symbol.md) — ត្រងតាម symbol
- [count_open_positions](count_open_positions.md) — យកចំនួនទីតាំង
- [has_open_position](has_open_position.md) — ពិនិត្យថាមានទីតាំងឬទេ
