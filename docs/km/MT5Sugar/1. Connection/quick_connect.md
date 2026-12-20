# ភ្ជាប់រហ័សទៅ cluster MT5 (`quick_connect`)

> **វិធី Sugar៖** វិធីងាយបំផុតដើម្បីភ្ជាប់ម៉ាស៊ីនមេ MT5 តាមឈ្មោះ cluster។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **ត្រឡប់៖** None (បោះ exception បើបរាជ័យ)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | បាទ | - | ឈ្មោះ cluster MT5 (ឧ. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | ទេ | `30` | វិនាទីដែលរង់ចាំឱ្យ terminal រួច |
| `**kwargs` | - | ទេ | - | ទុកសម្រាប់ជម្រើសតភ្ជាប់នៅពេលក្រោយ |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `None` | មិនត្រឡប់អ្វីពេលជោគជ័យ បោះ exception ពេលបរាជ័យ |

**បោះ៖**

- `RuntimeError` បើព័ត៌មានចូលក្នុង MT5Account អានមិនបាន
- `Exception` បើភ្ជាប់ទៅ cluster មិនបាន

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ភ្ជាប់ម៉ាស៊ីនមេ MT5 តាមឈ្មោះ cluster
- ប្រើព័ត៌មានចូលពី MT5Account
- ផ្ទៀងផ្ទាត់ការតភ្ជាប់ជាមួយ terminal
- រង់ចាំរហូតដល់ 30 វិនាទីឱ្យ terminal រួច
- ធ្វើបច្ចុប្បន្នភាព GUID សម័យពីម៉ាស៊ីនមេ

**ឥរិយាបថសំខាន់៖**

- វិធីភ្ជាប់សាមញ្ញបំផុត (ត្រឹមឈ្មោះ cluster)
- ប្រើ `connect_by_server_name` ខាងក្នុង
- រង់ចាំរហូតដល់ terminal រួច ឬអស់ពេល
- សមសម្រាប់ភ្ជាប់ឡើងវិញ ឬប្តូរគណនី

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.quick_connect()
    ↓ validates credentials
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ waits for terminal ready (30s timeout)
    ↓ updates session GUID
```

**ខ្សែហៅ៖**

1. Sugar យក MT5Account ខាងក្រោម
2. ផ្ទៀងផ្ទាត់ថាមាន user និង password
3. ហៅ `Account.connect_by_server_name()` ជាមួយឈ្មោះ cluster
4. Account ផ្ញើសំណើ gRPC `ConnectEx` ទៅ terminal
5. Terminal ផ្ទៀងផ្ទាត់ព័ត៌មានចូល ហើយភ្ជាប់
6. រង់ចាំ `terminal_is_alive` ក្នុងពេល 30 វិនាទី
7. ធ្វើបច្ចុប្បន្នភាព GUID សម័យពីចម្លើយម៉ាស៊ីនមេ
8. ត្រឡប់ពេលជោគជ័យ ឬបោះ exception

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:340`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## ពេលណាគួរប្រើ

**ប្រើ `quick_connect()` ពេល៖**

- ភ្ជាប់ម៉ាស៊ីនមេ MT5 លើកដំបូង
- ភ្ជាប់ឡើងវិញបន្ទាប់ពីដាច់
- ប្តូររវាង cluster demo និង live
- ការតភ្ជាប់សាមញ្ញ គ្មានការកំណត់ស្មុគស្មាញ

**កុំប្រើពេល៖**

- ត្រូវការប៉ារ៉ាម៉ែត្រតភ្ជាប់ផ្ទាល់ខ្លួន
- មិនដឹងឈ្មោះ cluster
- ចង់ភ្ជាប់ដោយមិនរង់ចាំ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ការតភ្ជាប់មូលដ្ឋាន

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Create account with credentials
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connect to FxPro demo cluster
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Connected successfully")

    # Check connection
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
```

### ឧទាហរណ៍ 2៖ ភ្ជាប់ដោយពេលកំណត់ផ្ទាល់ខ្លួន

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Allow up to 60 seconds for the terminal to become ready
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Connected")
```

### ឧទាហរណ៍ 3៖ ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិពេលបរាជ័យ

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Connection attempt {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Connected successfully")
            break

        except Exception as e:
            print(f"Attempt {attempt} failed: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 seconds
                print(f"Retrying in {wait_time} seconds...")
                await asyncio.sleep(wait_time)
            else:
                print("All connection attempts failed")
                raise

    # Verify connection
    if await sugar.ping():
        print("Server is responsive")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ឈ្មោះ cluster ខុស**
```python
# ERROR: Cluster name doesn't exist or typo
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Wrong hyphen
except Exception as e:
    print(e)  # Connection failed
```

**ដំណោះស្រាយ៖** ប្រើឈ្មោះ cluster ពិតប្រាកដពី broker
```python
# Get cluster name from your broker's documentation
await sugar.quick_connect("FxPro-MT5 Demo")  # Correct
```

**កំហុស 2៖ មិនបានដាក់ព័ត៌មានចូល**
```python
# ERROR: MT5Account created without credentials
account = MT5Account(id_=uuid4())  # No user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**ដំណោះស្រាយ៖** ប្រើ `create()` ជាមួយព័ត៌មានចូលជានិច្ច
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**កំហុស 3៖ មិនដោះស្រាយការបរាជ័យតភ្ជាប់**

```python
# No error handling
await sugar.quick_connect("FxPro-MT5 Demo")
# If fails, program crashes
```

**ដំណោះស្រាយ៖** រុំក្នុង try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Connected")
except Exception as e:
    print(f"Connection failed: {e}")
    # Handle gracefully
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ទុកឈ្មោះ cluster ក្នុងការកំណត់**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**គន្លឹះ 2៖ ផ្ទៀងផ្ទាត់បន្ទាប់ពីភ្ជាប់**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Verify both channel and server
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "Server not responding"

print("Fully connected and verified")
```

**គន្លឹះ 3៖ ប្តូររវាង demo និង live**
```python
# Connect to demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Trading on DEMO")

# Later: switch to live (if using different account)
# Note: Need to create new MT5Account with live credentials
# quick_connect() uses existing credentials
```

**គន្លឹះ 4៖ ប្រើ try/finally សម្រាប់សម្អាត**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Do trading operations
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    finally:
        # Cleanup if needed
        print("Session ended")
```

---

## 📚 មើលផងដែរ

- [is_connected](is_connected.md) — ពិនិត្យស្ថានភាពការតភ្ជាប់
- [ping](ping.md) — សាកថាម៉ាស៊ីនមេឆ្លើយ
