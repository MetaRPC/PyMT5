# គណនាទំហំទីតាំង (`calculate_position_size`)

> **វិធី Sugar៖** គណនាទំហំទីតាំងសមស្រប ពីភាគរយហានិភ័យរបស់គណនី និងចម្ងាយ SL។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **ត្រឡប់៖** ទំហំទីតាំងជា lot (`float`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | - | symbol ជួញដូរ (ឧ. "EURUSD") |
| `risk_percent` | `float` | បាទ | - | ហានិភ័យជាភាគរយនៃ balance (ឧ. 2.0 សម្រាប់ 2%) |
| `sl_pips` | `float` | បាទ | - | ចម្ងាយ SL គិតជា pip |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `float` | ទំហំទីតាំងសមស្របជា lot ស្របតាមដែនកំណត់របស់ symbol |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- គណនាទំហំទីតាំងពីភាគរយហានិភ័យថេរ
- ប្រើរូបមន្តគ្រប់គ្រងហានិភ័យ forex ស្តង់ដារ
- បង្គត់ volume ឲ្យស្ថិតក្នុងដែនកំណត់របស់ symbol ដោយស្វ័យប្រវត្តិ
- ត្រឡប់ volume ដែលអ្នកដាក់ក្នុង order បានភ្លាម

**ឥរិយាបថសំខាន់៖**

- រូបមន្ត៖ `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- តម្លៃ pip គណនាដូចនេះ៖ `point × 10 × contract_size`
- បង្គត់តាម `volume_step` របស់ symbol
- តម្រឹមឲ្យស្ថិតក្នុង `volume_min` និង `volume_max`
- គិតពី balance គណនីបច្ចុប្បន្ន

**រូបមន្តគ្រប់គ្រងហានិភ័យ៖**

1. គណនាទឹកប្រាក់ហានិភ័យជារូបិយប័ណ្ណគណនី
2. គណនាតម្លៃ pip សម្រាប់ 1 lot
3. គណនា volume = risk_amount / (sl_pips × pip_value)
4. បង្គត់ ហើយតម្រឹមឲ្យស្ថិតក្នុងដែនកំណត់របស់ symbol

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `get_balance()` ដើម្បីយក balance បច្ចុប្បន្ន
2. Sugar ហៅ `get_symbol_info()` ដើម្បីយកប៉ារ៉ាម៉ែត្រ symbol
3. Sugar គណនា `risk_amount` ពី balance និង `risk_percent`
4. Sugar គណនា `pip_value` ពី `point` និង `contract_size`
5. Sugar គណនា volume ឆៅតាមរូបមន្ត
6. Sugar បង្គត់ volume តាម `volume_step`
7. Sugar តម្រឹមឲ្យស្ថិតក្នុង `volume_min` និង `volume_max`
8. ត្រឡប់ volume ចុងក្រោយ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1724`
- ប្រើ៖ get_balance (បន្ទាត់ 386), get_symbol_info (បន្ទាត់ 1615)

---

## ពេលណាគួរប្រើ

**ប្រើ `calculate_position_size()` ពេល៖**

- អនុវត្តការគ្រប់គ្រងហានិភ័យតាមភាគរយថេរ
- សង់ប្រព័ន្ធជួញដូរស្វ័យប្រវត្តិ
- គណនាទំហំទីតាំងដែលមានសុវត្ថិភាព
- កំណត់ទំហំទីតាំងតាមហានិភ័យ
- ធ្វើតាមច្បាប់គ្រប់គ្រងទឹកប្រាក់

**កុំប្រើពេល៖**

- អ្នកប្រើទំហំ lot ថេរ
- អ្នកកំណត់ទំហំទីតាំងដោយដៃ
- អ្នកមិនប្រើ SL
- ត្រូវការគណនាហានិភ័យស្មុគស្មាញជាងនេះ
- ទំហំទីតាំងកំណត់ទុកមុនរួចហើយ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ហានិភ័យ 2% ក្នុងមួយការជួញដូរ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risk 2% per trade
    sl_pips = 50  # 50 pip stop loss

    # Calculate position size
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Get account info
    balance = await sugar.get_balance()

    print(f"Account balance: ${balance:.2f}")
    print(f"Risk per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Position size: {volume} lots")

    # Place order with calculated size
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order placed: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### ឧទាហរណ៍ 2៖ កម្រិតហានិភ័យផ្សេងៗ

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Try different risk levels
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Position sizes for {symbol} with {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### ឧទាហរណ៍ 3៖ SL ជិត ធៀបនឹង SL ធំ

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Different stop loss sizes
    stop_losses = [20, 50, 100, 200]

    print(f"Position sizes at {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើ point ជំនួស pip**

```python
# ERROR: sl_pips expects pips, not points
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Calculates for 200 pips instead of 20 pips, volume will be 10x too small
```

**ដំណោះស្រាយ៖** បម្លែង point ទៅ pip

```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**កំហុស 2៖ មិនពិនិត្យ volume អប្បបរមា**

```python
# Very tight SL or low risk might give volume < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Returns volume_min (0.01) even if calculation gives 0.001
```

**ដំណោះស្រាយ៖** ពិនិត្យតម្លៃដែលអ្នកបាន

```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Warning: Using minimum volume {volume}")
    print("Consider increasing risk% or widening stop loss")
```

**កំហុស 3៖ balance ប្តូរពេលកំពុងជួញដូរ**

```python
# Calculated volume based on starting balance
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# After several trades, balance changed
# But using old volume calculation
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**ដំណោះស្រាយ៖** គណនាឡើងវិញមុនការជួញដូរនីមួយៗ

```python
# Always calculate fresh before each trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Immediately use it
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ គណនាទំហំទីតាំងដោយមានការផ្ទៀង**

```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calculate position size with validation."""
    # Calculate
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Get constraints
    info = await sugar.get_symbol_info(symbol)

    # Check if at minimum
    if volume == info.volume_min:
        print(f"WARNING: At minimum volume {volume}")
        print(f"Actual risk may be higher than {risk_pct}%")

    # Check if at maximum
    if volume == info.volume_max:
        print(f"WARNING: At maximum volume {volume}")
        print(f"Risk exceeds {risk_pct}% - reduce risk or widen SL")

    return volume

# Usage
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**គន្លឹះ 2៖ គណនាហានិភ័យជាដុល្លារពិត**

```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calculate and display dollar risk."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Get symbol info
    info = await sugar.get_symbol_info(symbol)

    # Calculate pip value
    pip_value = info.point * 10 * info.contract_size

    # Calculate dollar risk
    dollar_risk = sl_pips * pip_value * volume

    print(f"Balance: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Actual risk: ${dollar_risk:.2f}")

# Usage
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**គន្លឹះ 3៖ ចែកហានិភ័យឲ្យទីតាំងច្រើន**

```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # Divide risk equally
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Usage
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Each position risks 2% (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 មើលផងដែរ

- [calculate_required_margin](calculate_required_margin.md) — គណនា margin សម្រាប់ទីតាំង
- [can_open_position](can_open_position.md) — ពិនិត្យថាបើកទីតាំងបានឬទេ
- [get_balance](../2.%20Account_Properties/get_balance.md) — យក balance គណនី
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — យកប៉ារ៉ាម៉ែត្រ symbol
