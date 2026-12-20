# ពិនិត្យស្ថានភាពការតភ្ជាប់ (`is_connected`)

> **វិធី Sugar៖** ពិនិត្យថាការតភ្ជាប់ gRPC ទៅម៉ាស៊ីនមេ MT5 នៅសកម្មឬទេ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.is_connected()`
* **ត្រឡប់៖** `True` បើបានភ្ជាប់ បើមិនអញ្ចឹង `False`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)
* **ប្រភេទ៖** វិធី synchronous (គ្មាន async/await)

---

## ហត្ថលេខាវិធី

```python
def is_connected(self) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

គ្មាន

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើ channel gRPC នៅ READY ឬ IDLE បើមិនអញ្ចឹង `False` |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ពិនិត្យស្ថានភាពតភ្ជាប់របស់ channel gRPC
- ត្រឡប់ True សម្រាប់ស្ថានភាព READY ឬ IDLE
- ត្រឡប់ False បើ channel មិនមាន ឬស្ថិតក្នុងស្ថានភាពកំហុស
- មិនព្យាយាមភ្ជាប់ (ពិនិត្យដោយមិនរង់ចាំ)

**ឥរិយាបថសំខាន់៖**

- វិធី synchronous (មិនត្រូវការ await)
- ហៅពេលណាក៏បាន (ចាប់ exception)
- មិនប្តូរស្ថានភាពការតភ្ជាប់
- ត្រឡប់ False បើមាន exception

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**ខ្សែហៅ៖**

1. Sugar យក MT5Account ពី service
2. ពិនិត្យថា account មានគុណលក្ខណៈ channel
3. ហៅ `channel.get_state()` ដោយ `try_to_connect=False`
4. ប្រៀបធៀបស្ថានភាពជាមួយ READY ឬ IDLE
5. ត្រឡប់ True បើបានភ្ជាប់ បើមិនអញ្ចឹង False
6. ចាប់ exception ទាំងអស់ ហើយត្រឡប់ False

**ឯកសារពាក់ព័ន្ធ៖**
- Sugar៖ `src/pymt5/mt5_sugar.py:291`

---

## ពេលណាគួរប្រើ

**ប្រើ `is_connected()` ពេល៖**

- ពិនិត្យការតភ្ជាប់មុនប្រតិបត្តិការ
- តាមដានសុខភាពការតភ្ជាប់
- ផ្ទៀងផ្ទាត់ស្ថានភាពមុនប្រតិបត្តិការសំខាន់
- សង់តក្កព្យាយាមភ្ជាប់ម្ដងទៀត

**កុំប្រើពេល៖**

- ចង់ ping ម៉ាស៊ីនមេ (ប្រើ `ping()`)
- ត្រូវសាកថាម៉ាស៊ីនមេឆ្លើយពិត
- ចង់បើកការតភ្ជាប់ (ប្រើ `quick_connect()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យការតភ្ជាប់មូលដ្ឋាន

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Create MT5Sugar instance
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Check connection (no await needed - synchronous)
if sugar.is_connected():
    print("Connected to MT5 server")
else:
    print("Not connected")

# Output:
# Connected to MT5 server
```

### ឧទាហរណ៍ 2៖ ប្រតិបត្តិការតាមលក្ខខណ្ឌ

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Connect first
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Check before operation
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")
    else:
        print("Cannot get balance - not connected")
```

### ឧទាហរណ៍ 3៖ រង្វិលជុំតាមដានការតភ្ជាប់

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Monitor connection every 10 seconds
    while True:
        if sugar.is_connected():
            print("Connection OK")
        else:
            print("Connection lost - reconnecting...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំជាមួយ ping**
```python
# is_connected() only checks channel state, not server health
if sugar.is_connected():
    # Channel is open, but server might not respond
    pass
```

**ដំណោះស្រាយ៖** ប្រើ `ping()` ដើម្បីសាកសុខភាពម៉ាស៊ីនមេពិត
```python
# Check channel state
channel_ok = sugar.is_connected()

# Check server responsiveness
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Fully connected and responsive")
```

**កំហុស 2៖ ប្រើ await (វា synchronous)**
```python
# ERROR: is_connected() is NOT async
connected = await sugar.is_connected()  # SyntaxError
```

**ដំណោះស្រាយ៖** ហៅដោយគ្មាន await
```python
# Correct: synchronous call
connected = sugar.is_connected()
```

**កំហុស 3៖ សន្មតថា False មានន័យថាខូចអចិន្ត្រៃយ៍**
```python
if not sugar.is_connected():
    print("Connection permanently lost")
    # Not necessarily true - might just be initializing
```

**ដំណោះស្រាយ៖** ផ្សំជាមួយការព្យាយាមម្ដងទៀត
```python
if not sugar.is_connected():
    print("Not connected - attempting to connect")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ពិនិត្យរហ័សមុនប្រតិបត្តិការ**
```python
# Check before critical operations
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Proceed with operations
balance = await sugar.get_balance()
```

**គន្លឹះ 2៖ ប្រើក្នុង assertion ពេលបំបាត់កំហុស**
```python
# Ensure connection in tests
assert sugar.is_connected(), "Must be connected before test"

# Run test operations
await sugar.buy_market(volume=0.01)
```

**គន្លឹះ 3៖ កត់ពេលស្ថានភាពការតភ្ជាប់ប្តូរ**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Connection restored")
        else:
            print("Connection lost")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 មើលផងដែរ

- [ping](ping.md) — សាកថាម៉ាស៊ីនមេឆ្លើយ
- [quick_connect](quick_connect.md) — ភ្ជាប់ទៅ cluster MT5
