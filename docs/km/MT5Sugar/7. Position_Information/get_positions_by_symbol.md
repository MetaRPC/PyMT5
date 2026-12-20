# យកទីតាំងតាម symbol (`get_positions_by_symbol`)

> **វិធី Sugar៖** ត្រឡប់ទីតាំងទាំងអស់របស់ symbol មួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_positions_by_symbol(symbol)`
* **ត្រឡប់៖** បញ្ជីទីតាំងរបស់ symbol (អាចទទេ)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | - | symbol ជួញដូរ (ឧ. "EURUSD") |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `list[PositionInfo]` | បញ្ជីទីតាំងរបស់ symbol (បញ្ជីទទេបើគ្មាន) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ត្រងទីតាំងបើកទាំងអស់តាម symbol
- ត្រឡប់បញ្ជីទីតាំងដែលផ្គូផ្គង
- ត្រឡប់បញ្ជីទទេ បើគ្មាន
- ផ្គូផ្គង symbol ដោយប្រកាន់អក្សរធំតូច

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់បញ្ជី (អាចទទេ)
- ត្រូវផ្គូផ្គង symbol ឲ្យដូចគ្នា
- រួមទាំងទីតាំង BUY និង SELL
- symbol តែមួយអាចមានទីតាំងច្រើន

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. Sugar ត្រង `position_infos` តាម symbol
3. ត្រឡប់បញ្ជីទីតាំងដែលផ្គូផ្គង
4. ត្រឡប់បញ្ជីទទេ បើគ្មាន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1353`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_positions_by_symbol()` ពេល៖**

- គ្រប់គ្រងទីតាំងរបស់ symbol មួយ
- គណនាទំហំកាន់តាម symbol
- បិទទីតាំងទាំងអស់របស់ symbol
- យុទ្ធសាស្ត្រផ្តោតលើ symbol

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងទាំងអស់ (ប្រើ `get_open_positions()`)
- ត្រូវការតែចំនួន (ប្រើ `count_open_positions(symbol)`)
- ពិនិត្យតែថាមានឬទេ (ប្រើ `has_open_position(symbol)`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកទីតាំង EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get all EURUSD positions
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("No EURUSD positions")
    else:
        print(f"EURUSD positions: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### ឧទាហរណ៍ 2៖ បិទទីតាំងទាំងអស់របស់ symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Get all GBPUSD positions
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Closing {len(positions)} {symbol} positions...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Closed #{pos.ticket}")

    print(f"Closed {closed}/{len(positions)} positions")
```

### ឧទាហរណ៍ 3៖ វិភាគទំហំកាន់តាម symbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calculate net exposure
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calculate P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ អក្សរធំតូច**
```python
# ERROR: Symbol case matters
positions = await sugar.get_positions_by_symbol("eurusd")
# Returns [] if positions are "EURUSD"
```

**ដំណោះស្រាយ៖** ប្រើឈ្មោះ symbol អក្សរធំ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# or
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**កំហុស 2៖ សន្មតថាបញ្ជីមិនទទេ**
```python
# ERROR: Crashes if no positions
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**ដំណោះស្រាយ៖** ពិនិត្យថាបញ្ជីទទេឬទេ
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("No EURUSD positions")
```

**កំហុស 3៖ កែប្រែពេលកំពុងរត់លើបញ្ជី**
```python
# ERROR: Closing positions while iterating
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # List won't update during iteration
```

**ដំណោះស្រាយ៖** ប្រមូល ticket សិន
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ គណនាទីតាំងសុទ្ធ**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calculate net exposure (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**គន្លឹះ 2៖ រកទីតាំងធំបំផុត**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Largest position: #{largest.ticket} ({largest.volume} lots)")
```

**គន្លឹះ 3៖ ពិនិត្យ symbol ទាំងអស់ម្ដង**
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # Group by symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 មើលផងដែរ

- [get_open_positions](get_open_positions.md) — យកទីតាំងទាំងអស់
- [get_position_by_ticket](get_position_by_ticket.md) — យកទីតាំងជាក់លាក់
- [count_open_positions](count_open_positions.md) — រាប់តាម symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) — ចំណេញតាម symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — បិទទាំងអស់របស់ symbol
