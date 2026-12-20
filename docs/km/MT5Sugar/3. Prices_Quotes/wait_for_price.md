# រង់ចាំតម្លៃថ្មី (`wait_for_price`)

> **វិធី Sugar៖** រង់ចាំតម្លៃដែលប្រើបាន ដោយ timeout ដែលកំណត់បាន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **ត្រឡប់៖** dataclass `PriceInfo` ពេលបានតម្លៃ
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | ឈ្មោះ symbol (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |
| `timeout` | `float` | ទេ | `5.0` | វិនាទីរង់ចាំយូរបំផុត |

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

- ព្យាយាមយកតម្លៃក្នុងពេលកំណត់
- ប្រើ `asyncio.timeout` សម្រាប់ប្រតិបត្តិការមានពេលកំណត់
- បោះ `TimeoutError` បើមិនបានតម្លៃទាន់ពេល
- ត្រឡប់ `PriceInfo` ពេលជោគជ័យ

**ឥរិយាបថសំខាន់៖**

- បោះ `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- បោះ `TimeoutError` បើអស់ពេលមុនបានតម្លៃ
- ពេលកំណត់លំនាំដើម 5 វិនាទី
- នៅខាងក្នុងហៅ `get_price_info()`

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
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

1. Sugar រុំ `get_price_info()` ក្នុង `asyncio.timeout`
2. បើបានតម្លៃក្នុងពេលកំណត់ ត្រឡប់ `PriceInfo`
3. បើអស់ពេល បោះ `TimeoutError` ជាមួយសារពន្យល់
4. យន្តការពេលកំណត់មិនឱ្យរង់ចាំគ្មានទីបញ្ចប់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:545`
- ការហៅខាងក្នុង `get_price_info`៖ `src/pymt5/mt5_sugar.py:530`

---

## ពេលណាគួរប្រើ

**ប្រើ `wait_for_price()` ពេល៖**

- ទើបចាប់ផ្តើម ហើយត្រូវឱ្យប្រាកដថាភ្ជាប់ទីផ្សារបាន
- ផ្ទៀងថា symbol មានតម្លៃផ្ទាល់
- ត្រូវការតម្លៃដែលឈប់រង់ចាំបើយូរពេក
- សរសេរជំហានចាប់ផ្តើមឲ្យមាំ

**កុំប្រើពេល៖**

- អ្នកដឹងថាទីផ្សារបើក (ប្រើ `get_price_info()`)
- ត្រូវការបច្ចុប្បន្នភាព stream (ប្រើ stream ចំណេញទីតាំង)
- ពេលកំណត់មិនសំខាន់ (ប្រើ `get_price_info()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ចាប់ផ្តើមការភ្ជាប់ដោយសុវត្ថិភាព

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Wait up to 10 seconds for valid price
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connection validated! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Failed to get price: {e}")
        await sugar.disconnect()
        return

    # Continue with trading logic
    await sugar.disconnect()
```

### ឧទាហរណ៍ 2៖ ផ្ទៀង symbol ច្រើន

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: No quotes available")

    await sugar.disconnect()
```

### ឧទាហរណ៍ 3៖ ព្យាយាមម្តងទៀតដោយបង្កើនពេលទ្វេរ

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Success on attempt {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Attempt {attempt + 1} failed, retrying...")
            timeout *= 2  # Exponential backoff

            if attempt == max_attempts - 1:
                print("All attempts failed")

    await sugar.disconnect()
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ពេលកំណត់ខ្លីពេក**
```python
# ERROR: Timeout too short for slow connections
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Fails even with valid connection
    pass
```

**ដំណោះស្រាយ៖** ប្រើពេលសមរម្យ (5–10 វិនាទី)
```python
# Give enough time for network and terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**កំហុស 2៖ ប្រើពេលទីផ្សារបិទ**
```python
# Market closed, will always timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Expected during weekends/holidays
    pass
```

**ដំណោះស្រាយ៖** ពិនិត្យម៉ោងទីផ្សារសិន ឬចាប់កំហុសឱ្យបានស្អាត
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Market may be closed or symbol unavailable")
```

**កំហុស 3៖ មិនចាប់ `TimeoutError`**
```python
# ERROR: Unhandled exception crashes program
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**ដំណោះស្រាយ៖** រុំក្នុង `try`/`except` ជានិច្ច
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Handle timeout gracefully
    logger.error(f"Price timeout: {e}")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ផ្ទៀងបន្ទាប់ពី `quick_connect`**
```python
await sugar.quick_connect("YourBroker-Demo")

# Ensure connection is fully operational
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connection ready")
except TimeoutError:
    print("Connection established but no market data")
```

**គន្លឹះ 2៖ ប្រើរកថាទីផ្សារបើកឬបិទ**
```python
# Quick market availability check
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Market {'open' if market_open else 'closed'}")
```

**គន្លឹះ 3៖ ផ្សំជាមួយការរើ symbol**
```python
# Ensure symbol is selected and has quotes
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Wait for price to confirm selection worked
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} selected and receiving quotes")
except TimeoutError:
    print(f"{symbol} selection failed or no quotes")
```

---

## 📚 មើលផងដែរ

- [get_price_info](get_price_info.md) — យកតម្លៃដោយគ្មានពេលកំណត់
- [get_bid](get_bid.md) — យកតែតម្លៃ BID
- [get_ask](get_ask.md) — យកតែតម្លៃ ASK
- [get_spread](get_spread.md) — យកតែ spread
