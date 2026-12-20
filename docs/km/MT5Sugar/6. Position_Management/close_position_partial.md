# បិទទីតាំងមួយផ្នែក (`close_position_partial`)

> **វិធី Sugar៖** បិទផ្នែកមួយនៃទីតាំង តាមបរិមាណដែលកំណត់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.close_position_partial(ticket, volume)`
* **ត្រឡប់៖** `True` បើបិទផ្នែកបាន `False` បើមិនបាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំង |
| `volume` | `float` | បាទ | - | បរិមាណដែលត្រូវបិទ (ត្រូវតិចជាងបរិមាណទីតាំង) |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើបិទផ្នែកបាន (`return_code == 10009`) បើមិនដូច្នោះ `False` |

**បោះ៖**

- `ValueError` បើរកទីតាំងមិនឃើញ
- `ValueError` បើ `volume` ធំជាង ឬស្មើបរិមាណទីតាំង

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បិទបរិមាណដែលកំណត់នៃទីតាំងបើក
- បរិមាណដែលនៅសល់នៅជាទីតាំងដើម
- បង្កើត order ទីផ្សារផ្ទុយតាមបរិមាណនោះ
- ticket ទីតាំងដើមនៅដដែល តែបរិមាណថយ

**ឥរិយាបថសំខាន់៖**

- បរិមាណត្រូវតិចជាងបរិមាណទីតាំង
- ទីតាំង BUY៖ បិទដោយ SELL តាមតម្លៃ bid
- ទីតាំង SELL៖ បិទដោយ BUY តាមតម្លៃ ask
- ទីតាំងដែលនៅសល់រក្សាលេខ ticket ដដែល
- ប្រើ slippage លំនាំដើម 10 points

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar យកទីតាំងទាំងអស់ ដើម្បីរក ticket ដែលត្រូវ
2. បោះ `ValueError` បើរកទីតាំងមិនឃើញ
3. ផ្ទៀងថា `volume` < `position.volume` (បោះ បើធំជាង ឬស្មើ)
4. កំណត់ប្រភេទ order ផ្ទុយ (BUY→SELL, SELL→BUY)
5. យកតម្លៃ tick បច្ចុប្បន្ន (bid សម្រាប់ SELL, ask សម្រាប់ BUY)
6. បង្កើត `OrderSendRequest` ជាមួយប្រតិបត្តិការផ្ទុយ និងបរិមាណផ្នែក
7. ផ្ញើ order តាម `Service.place_order()`
8. ត្រឡប់ `True` បើ `returned_code == 10009`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1241`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `close_position_partial()` ពេល៖**

- យកចំណេញមួយផ្នែកតាមគោលដៅ
- បិទចេញពីទីតាំងបន្តិចម្តង
- បន្ថយហានិភ័យ ដោយទុកទីតាំងឱ្យនៅបើក
- អនុវត្តការចេញជាថ្នាក់

**កុំប្រើពេល៖**

- អ្នកចង់បិទទីតាំងទាំងមូល (ប្រើ `close_position()`)
- បរិមាណស្មើ ឬលើសបរិមាណទីតាំង
- ទីតាំងបានបិទរួចហើយ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកចំណេញពាក់កណ្តាល

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot position
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Position opened: #{ticket}, 0.10 lots")

    # Wait for profit (simplified)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Close half the position
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Closed 0.05 lots, 0.05 lots remaining")
    else:
        print("Partial close failed")

```

### ឧទាហរណ៍ 2៖ យុទ្ធសាស្ត្រចេញជាថ្នាក់

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.3 lot position
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots at {entry_price}")

    # Exit in 3 stages
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # Wait for price to reach target
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Closed {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("All targets hit, position fully closed")

```

### ឧទាហរណ៍ 3៖ បន្ថយហានិភ័យពេលមានចំណេញ

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Close 75% when in 50 pips profit, let 25% run
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Close 0.15 lots (75%), keep 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Closed 75%, letting 25% run with trailing stop")

                # Move remaining 0.05 lots to breakeven
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ បរិមាណធំពេក**
```python
# Position has 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ERROR: Can't close 0.10 or more
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**ដំណោះស្រាយ៖** បិទតិចជាងបរិមាណទីតាំងជានិច្ច
```python
# Close part, not all
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**កំហុស 2៖ មិនតាមដានបរិមាណដែលនៅសល់**
```python
# Open 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# Close 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ERROR: Can't close 0.06 (only 0.05 remaining)
await sugar.close_position_partial(ticket, volume=0.06)
```

**ដំណោះស្រាយ៖** តាមដាន ឬពិនិត្យបរិមាណដែលនៅសល់
```python
# Check position volume before closing
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Remaining volume: {remaining}")

        # Close only what remains
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**កំហុស 3៖ បិទផ្នែកច្រើនដង ដោយមិនធ្វើបច្ចុប្បន្នភាពបរិមាណ**
```python
# Open 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# Close in steps
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# ERROR: Position fully closed, ticket invalid for further partials
await sugar.close_position_partial(ticket, 0.05)
```

**ដំណោះស្រាយ៖** ពិនិត្យថាទីតាំងនៅមាន
```python
# After each partial close, verify position exists
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Check if position still exists
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Position fully closed")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ បិទចេញតាមភាគរយ**
```python
# Get current position volume
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Close 50% of position
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Closed 50%: {close_volume} lots")
```

**គន្លឹះ 2៖ ផ្សំជាមួយការកែ SL**
```python
# Close partial and move SL to breakeven
entry_price = 1.0850

# Close 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Move SL to breakeven for remaining
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**គន្លឹះ 3៖ យុទ្ធសាស្ត្រចេញជាសាជីជ្រុង**
```python
# Exit in pyramid fashion (larger amounts first)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Close half
    (0.10, "33%"),  # Close third of remaining
    (0.05, "17%")   # Let small amount run
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Closed {label}: {volume} lots")

    await asyncio.sleep(60)  # Wait between exits
```

---

## 📚 មើលផងដែរ

- [close_position](close_position.md) — បិទទីតាំងទាំងមូល
- [close_all_positions](close_all_positions.md) — បិទទីតាំងទាំងអស់
- [modify_position_sltp](modify_position_sltp.md) — កែ SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — បើកទីតាំង BUY
