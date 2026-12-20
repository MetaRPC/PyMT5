# យកលក្ខណៈ double របស់គណនី

> **ស្នើ៖** លក្ខណៈគណនីប្រភេទ double ជាក់លាក់ ពី terminal **MT5** ដោយប្រើលេខសម្គាល់លក្ខណៈ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.account_info_double(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountInformation`
* **និយមន័យ proto៖** `AccountInfoDouble` (កំណត់ក្នុង `mt5-term-api-account-information.proto`)

### RPC

* **សេវា៖** `mt5_term_api.AccountInformation`
* **វិធី៖** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកលក្ខណៈគណនីប្រភេទ double ជាក់លាក់ តាម ID (balance, equity, margin ។ល។)។
* **ហេតុអ្វីត្រូវការ។** យករង្វាស់គណនីម្តងមួយ ដោយមិនទាញទិន្នន័យទាំងអស់។ មានប្រយោជន៍សម្រាប់ការពិនិត្យផ្តោត។
* **ពេលណាគួរប្រើ។** ប្រើ `account_summary()` ពេលត្រូវការលក្ខណៈច្រើន។ ប្រើវិធីនេះពេលសួរលក្ខណៈតែមួយ។

---

## 🎯 គោលបំណង

ប្រើវា ដើម្បីសួរលក្ខណៈលេខជាក់លាក់របស់គណនី៖

* ពិនិត្យ balance គណនីមុន trading
* តាមដានការប្រើ margin និងកម្រិត margin
* ផ្ទៀងថាមាន margin ទំនេរ
* តាមដានចំណេញ/ខាតអណ្តែត
* តាមដានកម្រិត margin call និង stop out

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [account_info_double - របៀបដំណើរការ](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**សារស្នើ៖**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**សារឆ្លើយ៖**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | លេខសម្គាល់លក្ខណៈ បញ្ជាក់ថាត្រូវយកលក្ខណៈមួយណា |
| `deadline`    | `datetime` (ស្រេចចិត្ត)             | deadline សម្រាប់ការហៅ gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ                           |

**ជម្រើស deadline៖**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. With deadline (recommended)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. With cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Later: cancel_event.set()

# 3. No deadline (uses default timeout if configured)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ លទ្ធផល

| វាល             | ប្រភេទ      | ប្រភេទ Python | ការពិពណ៌នា                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | តម្លៃនៃលក្ខណៈគណនីដែលបានស្នើ      |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ `float` ផ្ទាល់ (យកពី `AccountInfoDoubleData.requested_value`)។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

> **💡 កំណត់សម្គាល់៖** តារាងបង្ហាញឈ្មោះថេរបែបសង្ខេប ដើម្បីងាយអាន។
> ក្នុងកូដ Python អ្នកប្រើបានទាំងទម្រង់ពេញ និងទម្រង់ខ្លី៖
>
> **ទម្រង់ពេញ៖** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **ទម្រង់ខ្លី៖** `account_info_pb2.ACCOUNT_BALANCE`
>
> ទម្រង់ទាំងពីរប្រើបានក្នុង protobuf Python។ យើងណែនាំ **ទម្រង់ខ្លី** ព្រោះសាមញ្ញ។

### `AccountInfoDoublePropertyType`

កំណត់ក្នុង `mt5-term-api-account-information.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | balance គណនីក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_CREDIT` | 1 | credit គណនីក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_PROFIT` | 2 | ចំណេញបច្ចុប្បន្នរបស់គណនីក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_EQUITY` | 3 | equity គណនីក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_MARGIN` | 4 | margin គណនីដែលបានប្រើ ក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_MARGIN_FREE` | 5 | margin ទំនេររបស់គណនីក្នុងរូបិយប័ណ្ណដាក់ប្រាក់ |
| `ACCOUNT_MARGIN_LEVEL` | 6 | កម្រិត margin គណនីគិតជាភាគរយ |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | កម្រិត margin call (ជា % ឬរូបិយប័ណ្ណដាក់ប្រាក់) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | កម្រិត margin stop out (ជា % ឬរូបិយប័ណ្ណដាក់ប្រាក់) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | margin ដើម (បម្រុងទុកសម្រាប់ pending order) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | margin ថែទាំ (equity អប្បបរមាដែលបម្រុងទុក) |
| `ACCOUNT_ASSETS` | 11 | ទ្រព្យសកម្មបច្ចុប្បន្នរបស់គណនី |
| `ACCOUNT_LIABILITIES` | 12 | បំណុលបច្ចុប្បន្នលើគណនី |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | ចំនួន commission ដែលកំពុងចាក់សោ |

**របៀបប្រើក្នុង Python៖**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Access constants directly
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# or use full enum name
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ timeout របស់ server)។
* **ប្រភេទលក្ខណៈ៖** កម្រិត margin call និង stop out អាចជាភាគរយ ឬរូបិយប័ណ្ណដាក់ប្រាក់ អាស្រ័យលើការកំណត់គណនី។
* **សុវត្ថិភាព thread៖** វិធី async ទាំងអស់ហៅព្រមគ្នាពី task asyncio ច្រើនបាន។

---

## 🔗 ឧទាហរណ៍

### 1) យក balance គណនី

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Connect first
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Set deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Get balance
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Account Balance: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) យក equity បច្ចុប្បន្ន

```python
async def get_equity(account: MT5Account) -> float:
    """Get current account equity"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Usage:
equity = await get_equity(account)
print(f"Current Equity: ${equity:.2f}")
```

### 3) ពិនិត្យកម្រិត margin មុន trading

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Check if margin level is above minimum threshold.

    Args:
        account: MT5Account instance
        min_level: Minimum required margin level (%)

    Returns:
        True if margin level is sufficient

    Raises:
        ValueError: If margin level is below minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# Usage:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Safe to trade")
except ValueError as e:
    print(f"[ERROR] Cannot trade: {e}")
```

### 4) យក margin ទំនេរ

```python
async def get_free_margin(account: MT5Account) -> float:
    """Get available free margin"""
    # No deadline - uses default timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Usage:
free_margin = await get_free_margin(account)
print(f"Free Margin: ${free_margin:.2f}")
```

### 5) តាមដានចំណេញ/ខាតអណ្តែត

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitor floating P/L every N seconds"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Floating P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_profit(account, interval=5.0)  # Update every 5 seconds
```

### 6) ពិនិត្យលក្ខណៈច្រើនតាមលំដាប់

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Get comprehensive margin information"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Get used margin
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Get free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Get margin level
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Usage:
info = await get_margin_info(account)
print(f"Margin Info:")
print(f"  Used: ${info.used_margin:.2f}")
print(f"  Free: ${info.free_margin:.2f}")
print(f"  Level: {info.margin_level:.2f}%")

# Note: For better performance, use account_summary() instead
# to get all properties in one call
```

### 7) ជាមួយ event បោះបង់

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Get balance with cancellation support"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operation cancelled")
        raise

# Usage:
cancel_event = asyncio.Event()

# Start operation
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Cancel after 1 second
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Cancelled by user")
```

---

## 🔧 លំនាំធម្មតា

### ពិនិត្យ trading ឱ្យសុវត្ថិភាព

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Check if account has enough free margin to trade.

    Args:
        account: MT5Account instance
        required_margin: Required margin for the trade

    Returns:
        True if sufficient margin available
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Insufficient margin: need ${required_margin:.2f}, have ${free_margin:.2f}")
        return False

    print(f"[OK] Sufficient margin: ${free_margin:.2f} available")
    return True
```

### ប្រព័ន្ធព្រមានកម្រិត margin

```python
async def check_margin_warning(account: MT5Account):
    """Check margin level and warn if too low"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margin level {level:.2f}% - Stop out imminent!")
    elif level < 200:
        print(f"[WARNING] Margin level {level:.2f}% - Margin call zone")
    elif level < 500:
        print(f"[CAUTION] Margin level {level:.2f}% - Monitor closely")
    else:
        print(f"[OK] Margin level {level:.2f}%")
```

### ពិនិត្យសុខភាពគណនី

```python
async def check_account_health(account: MT5Account):
    """Comprehensive account health check"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Get all critical metrics
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Account Health Report:")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Floating P/L: ${profit:+.2f}")
    print(f"  Margin Level: {margin_level:.2f}%")

    # Health score
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 មើលផងដែរ

* [account_summary](./account_summary.md) - យកលក្ខណៈគណនីទាំងអស់ក្នុងការហៅតែមួយ (ណែនាំ)
* [account_info_integer](./account_info_integer.md) - យកលក្ខណៈ integer ជាក់លាក់របស់គណនី
* [account_info_string](./account_info_string.md) - យកលក្ខណៈ string ជាក់លាក់របស់គណនី
