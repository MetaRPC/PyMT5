# Ping ម៉ាស៊ីនមេ MT5 (`ping`)

> **វិធី Sugar៖** សាកថាម៉ាស៊ីនមេឆ្លើយដែរឬទេ ដោយសំណើស្រាល។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.ping(timeout: float = 5.0)`
* **ត្រឡប់៖** `True` បើម៉ាស៊ីនមេឆ្លើយ បើមិនអញ្ចឹង `False`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | ទេ | `5.0` | វិនាទីដែលរង់ចាំការឆ្លើយពី ping |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើម៉ាស៊ីនមេឆ្លើយក្នុងពេលកំណត់ បើមិនអញ្ចឹង `False` |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ផ្ញើសំណើស្រាលទៅម៉ាស៊ីនមេ MT5
- រង់ចាំការឆ្លើយក្នុងពេលកំណត់
- សាកសុខភាពម៉ាស៊ីនមេពិត (មិនមែនត្រឹមស្ថានភាព channel)
- ត្រឡប់ False បើអស់ពេល ឬមានកំហុស

**ឥរិយាបថសំខាន់៖**

- ប្រើ `get_symbols_total()` ជាសំណើ ping
- លំនាំដើម 5 វិនាទី
- ចាប់ `TimeoutError` និង exception ទាំងអស់
- មិនប្តូរស្ថានភាពអ្វីទេ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.ping()
    ↓ wraps with asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ calls
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar រុំសំណើក្នុង `asyncio.timeout`
2. ហៅ `Service.get_symbols_total()` ដោយ `selected_only=True`
3. Service បញ្ជូនទៅ `Account.symbols_total()`
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. បើមានការឆ្លើយក្នុងពេលកំណត់ ត្រឡប់ True
6. បើអស់ពេល ឬមាន exception ត្រឡប់ False

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:318`
- Service៖ `src/pymt5/mt5_service.py:377`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## ពេលណាគួរប្រើ

**ប្រើ `ping()` ពេល៖**

- សាកថាម៉ាស៊ីនមេឆ្លើយពិត
- ផ្ទៀងផ្ទាត់ការតភ្ជាប់បន្ទាប់ពីអស់ពេល
- ពិនិត្យសុខភាពក្នុងប្រព័ន្ធតាមដាន
- មុនប្រតិបត្តិការសំខាន់

**កុំប្រើពេល៖**

- ត្រូវការតែស្ថានភាព channel (ប្រើ `is_connected()`)
- កំពុងធ្វើប្រតិបត្តិការពិត (មិនបាច់ ping សិន)
- ពិនិត្យញឹកពេក (ធ្ងន់ដោយមិនចាំបាច់)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ Ping ម៉ាស៊ីនមេមូលដ្ឋាន

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping server
    responsive = await sugar.ping()

    if responsive:
        print("Server is responsive")
    else:
        print("Server not responding")

# Output:
# Server is responsive
```

### ឧទាហរណ៍ 2៖ Ping ដោយពេលកំណត់ផ្ទាល់ខ្លួន

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Quick ping with 2 second timeout
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server responded within 2 seconds")
    else:
        print("Server slow or unresponsive")
```

### ឧទាហរណ៍ 3៖ តាមដានសុខភាពការតភ្ជាប់

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Check both channel and server
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Health: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Health: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconnecting...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើមុនរាល់ប្រតិបត្តិការ**
```python
# BAD: Pinging before every operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Too much overhead!
```

**ដំណោះស្រាយ៖** ping ម្ដងម្កាល មិនមែនមុនរាល់ប្រតិបត្តិការ
```python
# Ping once at start
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Then perform operations without pinging
for _ in range(100):
    balance = await sugar.get_balance()
```

**កំហុស 2៖ ពេលកំណត់ខ្លីពេក**
```python
# ERROR: 0.1 second timeout too short
responsive = await sugar.ping(timeout=0.1)
# May fail even with good connection
```

**ដំណោះស្រាយ៖** ប្រើពេលសមរម្យ (2–5 វិនាទី)
```python
# Give enough time for network round-trip
responsive = await sugar.ping(timeout=3.0)
```

**កំហុស 3៖ មិនដោះស្រាយលទ្ធផល False**
```python
# No action when ping fails
if not await sugar.ping():
    pass  # What now?
```

**ដំណោះស្រាយ៖** មានតក្កភ្ជាប់ឡើងវិញ
```python
if not await sugar.ping():
    print("Ping failed - attempting reconnect")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Reconnect failed: {e}")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ផ្សំជាមួយ `is_connected` សម្រាប់ការពិនិត្យពេញ**

```python
# Complete connection check
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Fast channel check
    server_ok = await sugar.ping()     # Actual server test

    return channel_ok and server_ok

# Use before critical operations
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**គន្លឹះ 2៖ សាកពេលខ្លីសិន រួចពេលវែង**
```python
# Try quick ping first, then longer
async def smart_ping(sugar):
    # Quick attempt (1 second)
    if await sugar.ping(timeout=1.0):
        return True

    # Slower attempt (5 seconds)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**គន្លឹះ 3៖ កត់ពេល ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: timeout")

    return responsive
```

---

## 📚 មើលផងដែរ

- [is_connected](is_connected.md) — ពិនិត្យស្ថានភាព channel
- [quick_connect](quick_connect.md) — ភ្ជាប់ទៅ cluster MT5
