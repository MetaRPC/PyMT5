# យកព័ត៌មានតម្លៃពេញ (`get_price_info`)

> **វិធី Sugar៖** ត្រឡប់ទិន្នន័យតម្លៃពេញ (BID, ASK, spread, ពេលវេលា) ក្នុងការហៅតែម្តង។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_price_info(symbol: Optional[str] = None)`
* **ត្រឡប់៖** dataclass `PriceInfo` មាន `bid`, `ask`, `spread`, `time`, `symbol`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | ឈ្មោះ symbol (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |

---

## តម្លៃត្រឡប់

| វាល | ប្រភេទ | ការពិពណ៌នា |
|-------|------|-------------|
| `symbol` | `str` | ឈ្មោះ symbol |
| `bid` | `float` | តម្លៃ BID បច្ចុប្បន្ន (តម្លៃលក់) |
| `ask` | `float` | តម្លៃ ASK បច្ចុប្បន្ន (តម្លៃទិញ) |
| `spread` | `float` | spread បច្ចុប្បន្ន (ask - bid) |
| `time` | `datetime` | ពេលវេលានៃតម្លៃ |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកទិន្នន័យ tick ពេញពី terminal MT5
- គណនា spread ឱ្យស្រាប់
- ត្រឡប់ dataclass `PriceInfo` ដែលរៀបរួច
- ប្រើ symbol លំនាំដើម បើមិនបញ្ជាក់

**ឥរិយាបថសំខាន់៖**

- បោះ `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- ត្រឡប់ទិន្នន័យទីផ្សារភ្លាមៗ
- spread គណនាចេញ (មិនមែនយកពីវាល spread របស់ terminal)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar ផ្ទៀង symbol (ប្រើលំនាំដើម ឬបោះកំហុស)
2. Service យក tick តាមស្រទាប់ Account
3. Account ផ្ញើសំណើ gRPC ទៅ terminal
4. Sugar រុំលទ្ធផលក្នុង dataclass `PriceInfo` រួម spread ដែលបានគណនា

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:530`
- Service៖ `src/pymt5/mt5_service.py:1145`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_price_info()` ពេល៖**

- អ្នកត្រូវការទិន្នន័យតម្លៃពេញនៅពេលហៅ រួមពេលវេលា
- កំពុងសង់ប្រព័ន្ធតាមដានតម្លៃ
- ត្រូវកត់តម្លៃជាមួយម៉ោងនោះ
- ចង់បានទិន្នន័យរៀបរួច ជំនួសការហៅដាច់ៗ

**កុំប្រើពេល៖**

- ត្រូវការតែ BID ឬ ASK (ប្រើ `get_bid()` ឬ `get_ask()`)
- ត្រូវការតែ spread (ប្រើ `get_spread()`)
- ត្រូវការបច្ចុប្បន្នភាព stream (ប្រើ stream ចំណេញទីតាំងវិញ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ព័ត៌មានតម្លៃមូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get complete price info
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### ឧទាហរណ៍ 2៖ តម្លៃសម្រាប់ symbol ជាក់លាក់

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Get prices for multiple symbols
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### ឧទាហរណ៍ 3៖ ប្រព័ន្ធកត់តម្លៃ

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Log prices every 5 seconds
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនបានកំណត់ symbol លំនាំដើម**
```python
# ERROR: No symbol specified
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**ដំណោះស្រាយ៖** កំណត់លំនាំដើម ឬដាក់ symbol ឱ្យច្បាស់
```python
# Option 1: Set default
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Option 2: Pass explicitly
price = await sugar.get_price_info("EURUSD")
```

**កំហុស 2៖ ប្រើទិន្នន័យតម្លៃចាស់**
```python
# Price is snapshot, not live-updating
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Shows old price from 60 seconds ago
```

**ដំណោះស្រាយ៖** យកទិន្នន័យថ្មីជានិច្ចមុនប្រើ
```python
# Get new snapshot when needed
price = await sugar.get_price_info()
print(price.bid)  # Current price
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ទិន្នន័យរៀបរួច ងាយអាន**

```python
price = await sugar.get_price_info()

# Clean access to all fields
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**គន្លឹះ 2៖ ប្រើផ្ទៀងតម្លៃ**

```python
price = await sugar.get_price_info()

# Check if spread is too wide
if price.spread > 0.0005:  # 5 pips for EURUSD
    print(f"Warning: Wide spread detected ({price.spread})")
```

**គន្លឹះ 3៖ ផ្សំជាមួយព័ត៌មាន symbol**

```python
# Get price and calculate in account currency
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Use price with symbol digits for proper formatting
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 មើលផងដែរ

- [get_bid](get_bid.md) — យកតែតម្លៃ BID
- [get_ask](get_ask.md) — យកតែតម្លៃ ASK
- [get_spread](get_spread.md) — យកតែ spread
- [wait_for_price](wait_for_price.md) — រង់ចាំតម្លៃថ្មី ជាមួយ timeout
