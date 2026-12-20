# کھلی پوزیشنز کی کل تعداد

> **درخواست:** ٹریڈنگ اکاؤنٹ پر موجودہ کھلی پوزیشنز کی کل گنتی۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.TradeFunctions`
* **Proto تعریف:** `PositionsTotal` (`mt5-term-api-trade-functions.proto` میں بیان کیا گیا ہے)
* **اس میتھڈ میں Enums:** 0 enums (صرف سادہ شمار)

### RPC

* **سروس:** `mt5_term_api.TradeFunctions`
* **میتھڈ:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے.** تفصیلی پوزیشن ڈیٹا حاصل کیے بغیر کھلی پوزیشنز کی کل گنتی حاصل کریں۔
* **آپ کو کیوں چاہیے.** کھلی پوزیشنز کے لیے فوری چیک کریں۔ رسک مینجمنٹ اور ٹریڈنگ منطق کے لیے مفید ہے۔
* **کب استعمال کریں.** اسے استعمال کریں جب آپ کو صرف گنتی کی ضرورت ہو۔ مکمل پوزیشن کی تفصیلات کے لیے `opened_orders()` استعمال کریں۔

---

## 🎯 مقصد

کھلی پوزیشنز کی سادہ گنتی حاصل کرنے کے لیے اسے استعمال کریں:

* چیک کریں کہ آیا کوئی کھلی پوزیشنیں ہیں۔
* نئی تجارت کرنے سے پہلے پوزیشن کی گنتی کی نگرانی کریں۔
* پوزیشن کی حدود کو نافذ کریں (زیادہ سے زیادہ بیک وقت پوزیشنز)
* فل پوزیشن ڈیٹا لوڈ کیے بغیر فوری اسٹیٹس چیک کریں۔
* موثر - کم سے کم ڈیٹا کی منتقلی۔

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [positions_total - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData


```

**درخواست کا پیغام:**

```protobuf
message Empty {
  // No parameters needed
}


```

**جواب کا پیغام:**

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

## 🔽 Input

| Parameter | Type | Description |
| ------------- | ------------------------ | ------------------------------------------------------------------ |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**کوئی اضافی پیرامیٹرز نہیں** - یہ میتھڈ صرف کل گنتی لوٹاتا ہے۔

**ڈیڈ لائن کے اختیارات:**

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

## ⬆️ Output — `PositionsTotalData`

| Field | Type | Python Type | Description |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int` | فی الحال کھلی پوزیشنز کی کل تعداد |

**واپسی کی قدر:** یہ میتھڈ `PositionsTotalData` آبجیکٹ کو `total_positions` فیلڈ کے ساتھ واپس کرتا ہے جو بطور خاص قابل رسائی ہے۔

**گنتی تک رسائی:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Open positions: {count}")

```

---

## 🧩 نوٹس اور ٹپس

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` طریقوں میں `execute_with_reconnect` کے ذریعے خودکار دوبارہ کنکشن کے ساتھ عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ ہے۔
* **ڈیفالٹ ٹائم آؤٹ:** اگر `deadline` `None` ہے، تو میتھڈ غیر معینہ مدت تک انتظار کرے گا (یا سرور کا وقت ختم ہونے تک)۔
* **ہلکا پھلکا:** یہ میتھڈ صرف گنتی واپس کرتا ہے - پوزیشن کی مکمل تفصیلات حاصل کرنے کے لیے `opened_orders()` استعمال کریں۔
* **کنکشن درکار ہے:** یہ میتھڈ استعمال کرنے سے پہلے آپ کو `connect_by_host_port()` یا `connect_by_server_name()` کو کال کرنا چاہئے۔
* **ریئل ٹائم گنتی:** گنتی کال کے وقت موجودہ حالت کی عکاسی کرتی ہے۔
* **تھریڈ سیفٹی:** تمام async طریقے ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنے کے لیے محفوظ ہیں۔
* **UUID ہینڈلنگ:** ٹرمینل مثال UUID سرور کے ذریعہ خود کار طریقے سے تیار کیا جاتا ہے اگر فراہم نہیں کیا جاتا ہے۔ واضح کنٹرول کے لیے (مثلاً، سلسلہ بندی کے منظرناموں میں)، کنسٹرکٹر کو `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) کل کھلی پوزیشنیں حاصل کریں.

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

### 2) چیک کریں کہ آیا کوئی پوزیشنیں کھلی ہیں.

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

### 3) پوزیشن کی حد چیکر```python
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

### 4) پوزیشن کی گنتی کی نگرانی کریں.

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

### 5) تجارت سے پہلے کی توثیق```python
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

### 6) پوزیشنز بند ہونے کا انتظار کریں.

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

### 7) پوزیشن کاؤنٹ الرٹ سسٹم```python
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

### 8) پوزیشن کی گنتی کا ہدف کے ساتھ موازنہ کریں.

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

## مشترکہ پیٹرن

### فوری پوزیشن چیک کریں.

```python
async def is_flat(account: MT5Account) -> bool:
    """Check if account has no open positions"""
    data = await account.positions_total()
    return data.total_positions == 0

```

### پوزیشن کی حد کا محافظ```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Check if can open another position"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent

```

### ٹریڈنگ سے پہلے رسک چیک کریں.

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

## 📚 یہ بھی دیکھیں

* [opened_orders](./opened_orders.md) - تمام اوپن آرڈرز اور پوزیشنز کی مکمل تفصیلات حاصل کریں
* [opened_orders_tickets](./opened_orders_tickets.md) - صرف ٹکٹ آئی ڈی حاصل کریں (opened_orders سے ہلکے)
* [positions_history](./positions_history.md) - تاریخی بند پوزیشنیں حاصل کریں