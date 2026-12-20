# គណនា Margin ដែលត្រូវការ (`calculate_required_margin`)

> **វិធី Sugar៖** គណនា margin ដែលត្រូវការ ដើម្បីបើកទីតាំងតាម symbol និង volume ដែលផ្តល់។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **ត្រឡប់៖** margin ដែលត្រូវការ ជារូបិយប័ណ្ណគណនី (`float`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | - | symbol ជួញដូរ (ឧ. "EURUSD") |
| `volume` | `float` | បាទ | - | បរិមាណទីតាំងជា lot |
| `order_type` | `Optional[int]` | ទេ | `None` | enum ប្រភេទ order (លំនាំដើមជា BUY) |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | margin ដែលត្រូវការ ជារូបិយប័ណ្ណគណនី (ឧ. USD) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- គណនា margin ដែលត្រូវ ដើម្បីបើកទីតាំង
- ប្រើការគណនា margin ដែលមានស្រាប់ក្នុង MT5
- គិតទាំង leverage និងលក្ខណៈរបស់ symbol
- ត្រឡប់ចំនួនជារូបិយប័ណ្ណគណនី

**ឥរិយាបថសំខាន់៖**

- បើមិនបញ្ជាក់ប្រភេទ ប្រើ order BUY
- ប្រើតម្លៃទីផ្សារបច្ចុប្បន្ន (ASK សម្រាប់ BUY, BID សម្រាប់ SELL)
- រូបមន្ត៖ `margin = (volume × contract_size × price) / leverage`
- រំលងស្រទាប់ Service ហៅ Account ផ្ទាល់
- ត្រឡប់ margin ពិតដែល MT5 ត្រូវការ

**រូបមន្ត៖**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_tick()` ដើម្បីយកតម្លៃបច្ចុប្បន្ន
2. Sugar ជ្រើសតម្លៃតាម `order_type` (ASK សម្រាប់ BUY, BID សម្រាប់ SELL)
3. Sugar បង្កើត `OrderCalcMarginRequest` ដោយមាន symbol, type, volume, price
4. Sugar យក Account ពី Service
5. Sugar ហៅ `Account.order_calc_margin()` ផ្ទាល់
6. Account ផ្ញើសំណើ gRPC ដើម្បីគណនា margin
7. Terminal គណនា margin ពិតដែលត្រូវការ
8. ត្រឡប់តម្លៃ margin ជា `float`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1841`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## ពេលណាគួរប្រើ

**ប្រើ `calculate_required_margin()` ពេល៖**

- ពិនិត្យថា margin គ្រប់ មុនជួញដូរ
- គណនាទំហំទីតាំងធំបំផុតដែលមានលទ្ធភាព
- គណនាក្នុងការគ្រប់គ្រងហានិភ័យ
- ផ្ទៀងមុនការជួញដូរ
- តាមដានកម្រិត margin

**កុំប្រើពេល៖**

- អ្នកមិនត្រូវការ margin ពិត (ប្រើការប៉ាន់ប្រមាណ)
- អ្នកដឹង margin ប្រហាក់ប្រហែលរួចហើយ
- អ្នកមិនជាប់កម្រិត margin
- ល្បឿនសំខាន់ខ្លាំង

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យ Margin មុនជួញដូរ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Calculate required margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Get available margin
    free_margin = await sugar.get_free_margin()

    print(f"Required margin: ${margin_needed:.2f}")
    print(f"Available margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Sufficient margin - opening position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order opened: {ticket}")
    else:
        print("Insufficient margin")
        shortage = margin_needed - free_margin
        print(f"Short by: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### ឧទាហរណ៍ 2៖ គណនា Volume ធំបំផុតដែលមានលទ្ធភាព

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get available margin
    free_margin = await sugar.get_free_margin()

    print(f"Available margin: ${free_margin:.2f}")

    # Binary search for maximum volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Round to symbol step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maximum affordable volume: {best_volume} lots")
    print(f"Margin required: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### ឧទាហរណ៍ 3៖ ប្រៀបធៀប Margin រវាង symbol

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin required for {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Get available margin
    free_margin = await sugar.get_free_margin()
    print(f"\nAvailable margin: ${free_margin:.2f}")

    # Find cheapest symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nCheapest to trade: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនគិតទីតាំងដែលមានស្រាប់**

```python
# ERROR: Free margin already accounts for open positions
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# This is correct - free_margin is already reduced by open positions
if margin_needed <= free_margin:
    # Safe to open
```

**ដំណោះស្រាយ៖** `get_free_margin()` បានដកទីតាំងបើករួចហើយ។ ប្រៀបធៀបដូចក្នុងកូដខាងលើគឺត្រឹមត្រូវ។

**កំហុស 2៖ ប្រើការគណនា margin ចាស់**

```python
# ERROR: Price changes, margin changes
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Margin calculation is now stale
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**ដំណោះស្រាយ៖** គណនាភ្លាមមុនជួញដូរ

```python
# Calculate fresh margin right before trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Immediately execute
    await sugar.buy_market("EURUSD", volume=1.0)
```

**កំហុស 3៖ មិនអើពើប៉ារ៉ាម៉ែត្រ `order_type`**

```python
# For most cases, BUY/SELL margin is same
# But some symbols might have directional margin differences

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Defaults to BUY
```

**ដំណោះស្រាយ៖** បញ្ជាក់ប្រភេទ order បើអ្នកត្រូវការ

```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# For BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# For SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍ជំនួយពិនិត្យ margin**

```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Check if sufficient margin for position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Usage
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Cannot open: {e}")
```

**គន្លឹះ 2៖ គណនាកម្រិត margin បន្ទាប់ពីការជួញដូរ**

```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Show how margin level would change after trade."""
    # Current state
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Calculate additional margin needed
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulated state after trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Current state:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Free margin: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nAfter opening {volume} lots of {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Free margin: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWARNING: Margin level would drop below 100%!")

# Usage
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**គន្លឹះ 3៖ រក volume សមស្របសម្រាប់កម្រិត margin គោលដៅ**

```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calculate volume that maintains target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Calculate maximum additional margin allowed
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Already below target margin level")
        return 0.0

    # Binary search for volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Round to symbol step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Usage
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Safe volume to maintain 200% margin level: {volume} lots")
```

---

## 📚 មើលផងដែរ

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — យក margin ដែលនៅប្រើបាន
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) — យកកម្រិត margin ជាភាគរយ
- [can_open_position](can_open_position.md) — ផ្ទៀងថាបើកទីតាំងបានឬទេ
- [calculate_position_size](calculate_position_size.md) — គណនាទំហំទីតាំងតាមហានិភ័យ
