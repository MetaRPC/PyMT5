# យកចំណេញតាម symbol (`get_profit_by_symbol`)

> **វិធី Sugar៖** ត្រឡប់ចំណេញ/ខាតអណ្តែតសរុបរបស់ symbol មួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_profit_by_symbol(symbol)`
* **ត្រឡប់៖** ចំណេញ/ខាតអណ្តែតសរុបរបស់ symbol ជា `float`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | ចំណេញ/ខាតអណ្តែតសរុបរបស់ symbol ជារូបិយប័ណ្ណគណនី (វិជ្ជមាន = ចំណេញ អវិជ្ជមាន = ខាត) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បូកចំណេញ/ខាតនៃទីតាំងទាំងអស់របស់ symbol នោះ
- ត្រឡប់ចំណេញ/ខាតអណ្តែតសរុបរបស់ symbol
- ត្រឡប់ 0.0 បើ symbol នោះគ្មានទីតាំង
- គណនាជារូបិយប័ណ្ណគណនី

**ឥរិយាបថសំខាន់៖**

- ផ្គូផ្គង symbol ដោយប្រកាន់អក្សរធំតូច
- រួមទាំងទីតាំង BUY និង SELL
- ត្រឡប់ 0.0 បើគ្មានទីតាំងផ្គូផ្គង
- តែចំណេញ/ខាតអណ្តែត (មិនទាន់បិទ)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_opened_orders()`
2. Sugar ត្រង `position_infos` តាម symbol
3. បូក `pos.profit` សម្រាប់ទីតាំងដែលផ្គូផ្គង
4. ត្រឡប់ផលបូក (0.0 បើគ្មាន)

**ឯកសារពាក់ព័ន្ធ៖**
- Sugar៖ `src/pymt5/mt5_sugar.py:1383`
- Service៖ `src/pymt5/mt5_service.py:742`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_profit_by_symbol()` ពេល៖**

- តាមដានលទ្ធផលតាម symbol
- គ្រប់គ្រងហានិភ័យតាម symbol
- ប្រៀបធៀបចំណេញរវាង symbol
- យុទ្ធសាស្ត្រផ្តោតលើ symbol

**កុំប្រើពេល៖**

- ត្រូវការចំណេញសរុបគ្រប់ symbol (ប្រើ `get_total_profit()`)
- ត្រូវការចំណេញនៃទីតាំងមួយ (ប្រើ `position.profit`)
- ត្រូវការចំណេញដែលបានបិទរួច (ប្រើវិធីប្រវត្តិ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ចំណេញ/ខាត symbol ធម្មតា

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get profit for EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven or no positions")
```

### ឧទាហរណ៍ 2៖ ប្រៀបធៀបលទ្ធផលតាម symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbol Performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: no positions")
```

### ឧទាហរណ៍ 3៖ SL តាម symbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # Open EURUSD positions
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitoring {symbol} for max loss ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max loss reached, closing all {symbol} positions")

            # Close all symbol positions
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions")
            break

        await asyncio.sleep(5)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ symbol ប្រកាន់អក្សរធំតូច**
```python
# ERROR: Symbol case matters
profit = await sugar.get_profit_by_symbol("eurusd")
# Returns 0.0 if positions are "EURUSD"
```

**ដំណោះស្រាយ៖** ប្រើ symbol អក្សរធំ
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**កំហុស 2៖ រំពឹង None ជំនួស 0**
```python
# Returns 0.0 if no positions, not None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Have profit/loss")
```

**ដំណោះស្រាយ៖** ប្រៀបធៀបច្បាស់
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat or no positions")
```

**កំហុស 3៖ មិនពិនិត្យថាមានទីតាំងឬទេ**
```python
# Getting profit for symbol without positions
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Returns 0.0, can't distinguish between:
# 1. No positions
# 2. Positions at breakeven
```

**ដំណោះស្រាយ៖** ពិនិត្យចំនួនទីតាំងសិន
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions: ${profit:.2f}")
else:
    print("No XAUUSD positions")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ រក symbol ល្អបំផុត និងអាក្រក់បំផុត**
```python
# Get all traded symbols
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Find best performer
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**គន្លឹះ 2៖ ទំហំកាន់ symbol ព្រមចំណេញ/ខាត**
```python
async def symbol_exposure(sugar, symbol):
    """Get complete symbol exposure info."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Usage
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**គន្លឹះ 3៖ បិទ symbol បើខាត**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Close positions for symbols with loss > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions (loss: ${profit:.2f})")
```

---

## 📚 មើលផងដែរ

- [get_total_profit](get_total_profit.md) — ចំណេញសរុបគ្រប់ symbol
- [get_positions_by_symbol](get_positions_by_symbol.md) — យកទីតាំងតាម symbol
- [count_open_positions](count_open_positions.md) — រាប់តាម symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — បិទទាំងអស់របស់ symbol
