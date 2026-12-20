# យកចំនួនទីតាំងបើកសរុប

> **ស្នើ៖** ចំនួនសរុបនៃទីតាំងដែលកំពុងបើកលើគណនីជួញដូរ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.positions_total(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.TradeFunctions`
* **និយមន័យ proto៖** `PositionsTotal` (កំណត់ក្នុង `mt5-term-api-trade-functions.proto`)
* **enum ក្នុងវិធីនេះ៖** 0 enum (តែចំនួនសាមញ្ញ)

### RPC

* **សេវា៖** `mt5_term_api.TradeFunctions`
* **វិធី៖** `PositionsTotal(Empty) -> PositionsTotalReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកចំនួនសរុបនៃទីតាំងបើក ដោយមិនទាញទិន្នន័យទីតាំងលម្អិត។
* **ហេតុអ្វីត្រូវការ។** ពិនិត្យរហ័សថាមានទីតាំងបើក។ មានប្រយោជន៍សម្រាប់គ្រប់គ្រងហានិភ័យ និងសម្រេចជួញដូរ។
* **ពេលណាគួរប្រើ។** ប្រើពេលអ្នកត្រូវការតែចំនួន។ ប្រើ `opened_orders()` បើចង់បានព័ត៌មានទីតាំងពេញ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកចំនួនសាមញ្ញនៃទីតាំងបើក៖

* ពិនិត្យថាមានទីតាំងបើកឬអត់
* តាមដានចំនួនទីតាំង មុនដាក់ការជួញដូរថ្មី
* កំណត់ដែនទីតាំង (ទីតាំងបើកស្របគ្នាអតិបរមា)
* ពិនិត្យស្ថានភាពរហ័ស ដោយមិនផ្ទុកទិន្នន័យទីតាំងពេញ
* សន្សំ — ផ្ទេរទិន្នន័យតិច

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [positions_total - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**សារស្នើ៖**

```protobuf
message Empty {
  // No parameters needed
}
```

**សារឆ្លើយ៖**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**គ្មានប៉ារ៉ាម៉ែត្របន្ថែម** — វិធីនេះត្រឡប់តែចំនួនសរុប។

**ជម្រើស deadline៖**

```python
from datetime import datetime, timedelta, timezone

# 1. With deadline (recommended)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. With cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. No deadline (uses default timeout if configured)
result = await account.positions_total()
```

---

## ⬆️ លទ្ធផល - `PositionsTotalData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `total_positions` | `int32` | `int` | ចំនួនសរុបនៃទីតាំងដែលកំពុងបើក |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `PositionsTotalData` ដែលអានវាល `total_positions` ជា attribute បាន។

**យកចំនួន៖**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Open positions: {count}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញតាម `execute_with_reconnect`។
* **timeout លំនាំដើម៖** បើ `deadline` ជា `None` វិធីនេះរង់ចាំមិនកំណត់ (ឬរហូតដល់ timeout របស់ម៉ាស៊ីនមេ)។
* **ស្រាល៖** វិធីនេះត្រឡប់តែចំនួន — ប្រើ `opened_orders()` បើចង់បានព័ត៌មានទីតាំងពេញ។
* **ត្រូវភ្ជាប់សិន៖** អ្នកត្រូវហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` មុនប្រើវិធីនេះ។
* **ចំនួនភ្លាមៗ៖** ចំនួនឆ្លុះស្ថានភាពពេលហៅ។
* **ហៅស្របគ្នាបាន៖** វិធី async ទាំងអស់ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។
* **ការគ្រប់គ្រង UUID៖** ម៉ាស៊ីនមេបង្កើត UUID របស់ terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។ បើចង់គ្រប់គ្រងផ្ទាល់ (ឧទាហរណ៍ក្នុងករណី streaming) ដាក់ `id_=uuid4()` ពេលបង្កើត។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកចំនួនទីតាំងបើកសរុប

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Create account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Connect first
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Set deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Get total positions
        data = await account.positions_total(deadline=deadline)

        print(f"Total open positions: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### ឧទាហរណ៍ 2៖ ពិនិត្យថាមានទីតាំងបើកឬអត់

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Check if there are any open positions.

    Returns:
        True if there are open positions
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(s) open")
    else:
        print("[OK] No open positions")

    return has_positions

# Usage:
if await has_open_positions(account):
    print("Account has active positions")
else:
    print("Account is flat")
```

### ឧទាហរណ៍ 3៖ ពិនិត្យដែនកំណត់ទីតាំង

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Check if current position count is below limit.

    Args:
        account: MT5Account instance
        max_positions: Maximum allowed open positions

    Returns:
        True if can open more positions
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Position limit reached: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Can open {remaining} more position(s)")
    return True

# Usage:
if await check_position_limit(account, max_positions=5):
    # Place new order
    pass
else:
    print("Cannot open new position - limit reached")
```

### ឧទាហរណ៍ 4៖ តាមដានចំនួនទីតាំង

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Monitor position count every N seconds.

    Args:
        account: MT5Account instance
        interval: Update interval in seconds
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position opened: {count} total")
                else:
                    print(f"[-] Position closed: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_positions(account, interval=5.0)  # Update every 5 seconds
```

### ឧទាហរណ៍ 5៖ ផ្ទៀងមុនជួញដូរ

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validate account can accept new positions.

    Args:
        account: MT5Account instance
        max_positions: Maximum concurrent positions allowed

    Returns:
        True if trading is allowed
    """
    # Get position count
    data = await account.positions_total()
    count = data.total_positions

    # Check position limit
    if count >= max_positions:
        print(f"[ERROR] Position limit exceeded: {count}/{max_positions}")
        return False

    print(f"[OK] Current positions: {count}/{max_positions}")
    return True

# Usage:
if await validate_can_trade(account, max_positions=10):
    # Place order
    pass
else:
    print("Trading blocked - too many positions")
```

### ឧទាហរណ៍ 6៖ រង់ចាំទីតាំងបិទអស់

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Wait until all positions are closed.

    Args:
        account: MT5Account instance
        timeout_seconds: Maximum time to wait
        check_interval: How often to check

    Raises:
        TimeoutError: If positions don't close within timeout
    """
    import time
    start_time = time.time()

    print("Waiting for all positions to close...")

    while True:
        # Check timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # Get position count
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] All positions closed")
            return

        print(f"[INFO] Waiting... {count} position(s) still open")
        await asyncio.sleep(check_interval)

# Usage:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### ឧទាហរណ៍ 7៖ ប្រព័ន្ធជូនដំណឹងចំនួនទីតាំង

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alert when position count reaches thresholds.

    Args:
        account: MT5Account instance
        warning_threshold: Warn at this count
        critical_threshold: Critical at this count
        interval: Check interval in seconds
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positions - at limit!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positions - approaching limit")
            else:
                print(f"[OK] {count} positions")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### ឧទាហរណ៍ 8៖ ប្រៀបធៀបចំនួនទីតាំងជាមួយគោលដៅ

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Compare current positions with target.

    Args:
        account: MT5Account instance
        target_positions: Target number of positions

    Returns:
        Dictionary with comparison data
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result

# Usage:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## លំនាំប្រើញឹកញាប់

### ពិនិត្យទីតាំងរហ័ស

```python
async def is_flat(account: MT5Account) -> bool:
    """Check if account has no open positions"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### របាំងដែនកំណត់ទីតាំង

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Check if can open another position"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### ពិនិត្យហានិភ័យមុនជួញដូរ

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Comprehensive risk check before trading"""
    data = await account.positions_total()

    # No more than 10 concurrent positions
    if data.total_positions >= 10:
        print("[ERROR] Too many open positions")
        return False

    print(f"[OK] Risk check passed ({data.total_positions} positions)")
    return True
```

---

## 📚 មើលផងដែរ

* [opened_orders](./opened_orders.md) - យកព័ត៌មានពេញរបស់ order និងទីតាំងបើកទាំងអស់
* [opened_orders_tickets](./opened_orders_tickets.md) - យកតែលេខ ticket (ស្រាលជាង opened_orders)
* [positions_history](./positions_history.md) - យកទីតាំងបិទកន្លងមក
