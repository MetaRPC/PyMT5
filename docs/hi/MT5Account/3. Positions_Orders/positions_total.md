# खुली Positions की कुल संख्या प्राप्त करें

> **Request:** trading account पर अभी खुली positions की कुल संख्या।

**API जानकारी:**

* **Low-level API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.TradeFunctions`
* **Proto परिभाषा:** `PositionsTotal` (defined in `mt5-term-api-trade-functions.proto`)
* **इस method के enums:** 0 enums (यह केवल संख्या देता है)

### RPC

* **सेवा:** `mt5_term_api.TradeFunctions`
* **विधि:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **जनरेट किया गया Low-level client:** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** positions की विस्तृत जानकारी लिए बिना खुली positions की कुल संख्या बताता है।
* **इसकी ज़रूरत क्यों पड़ती है।** खुली positions को जल्दी जाँचने के लिए। risk management और trading logic में उपयोगी।
* **कब इस्तेमाल करें।** केवल गिनती चाहिए हो तो इसका उपयोग करें। positions की पूरी जानकारी के लिए `opened_orders()` इस्तेमाल करें।

---

## 🎯 उद्देश्य

खुली positions की कुल संख्या जानने के लिए इसका उपयोग करें:

* जाँचें कि कोई position खुली है या नहीं।
* नए trades देने से पहले positions की संख्या पर नज़र रखें
* positions की सीमा लागू करें (एक साथ अधिकतम positions)
* पूरी position जानकारी लोड किए बिना status जल्दी जाँचें
* कम data transfer के साथ तेज़ी से संख्या प्राप्त करें।

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [positions_total - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Method Signature

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Request message:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

**कोई अतिरिक्त parameters नहीं** — यह method केवल कुल संख्या लौटाता है।

**Deadline के विकल्प:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline के साथ (अनुशंसित)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. cancellation event के साथ
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline के बिना (कॉन्फ़िगर होने पर default timeout इस्तेमाल होगा)
result = await account.positions_total()
```

---

## ⬆️ आउटपुट - `PositionsTotalData`

| फ़ील्ड             | प्रकार    | Python प्रकार | विवरण                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | अभी खुली positions की कुल संख्या         |

**Return value:** method `PositionsTotalData` object लौटाता है; इसका `total_positions` field attribute के रूप में उपलब्ध है।

**संख्या प्राप्त करें:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"खुली positions: {count}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** सभी `MT5Account` methods में अस्थायी gRPC errors से बचने के लिए `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने या server timeout होने तक प्रतीक्षा करेगा।
* **Lightweight:** यह method केवल संख्या लौटाता है। positions का पूरा विवरण पाने के लिए `opened_orders()` इस्तेमाल करें।
* **Connection required:** इस method को इस्तेमाल करने से पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **Real-time count:** संख्या call किए जाने के समय की मौजूदा स्थिति दिखाती है।
* **Thread safety:** सभी async methods को कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। इसे खुद तय करने के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) खुली positions की कुल संख्या प्राप्त करें

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # बनाएँ: account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # पहले connect करें
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Set deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # प्राप्त करें: total positions
        data = await account.positions_total(deadline=deadline)

        print(f"खुली positions की कुल संख्या: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) जाँचें कि कोई position खुली है या नहीं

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
        print(f"[OK] {data.total_positions} position(s) खुली हैं")
    else:
        print("[OK] कोई position खुली नहीं है")

    return has_positions

# इस्तेमाल:
if await has_open_positions(account):
    print("account में active positions हैं")
else:
    print("account में कोई open position नहीं है")
```

### 3) position limit जाँचें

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
        print(f"[WARNING] position limit पूरी: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] {remaining} और position(s) खोल सकते हैं")
    return True

# इस्तेमाल:
if await check_position_limit(account, max_positions=5):
    # नया order दें
    pass
else:
    print("नई position नहीं खोल सकते — limit पूरी हो गई")
```

### 4) positions की संख्या पर नज़र रखें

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
                    print(f"[+] position खुली: कुल {count}")
                else:
                    print(f"[-] position बंद हुई: कुल {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await monitor_positions(account, interval=5.0)  # हर 5 सेकंड में update करें
```

### 5) trade से पहले जाँच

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
    # प्राप्त करें: position count
    data = await account.positions_total()
    count = data.total_positions

    # जाँचें: position limit
    if count >= max_positions:
        print(f"[ERROR] positions की सीमा पार हो गई: {count}/{max_positions}")
        return False

    print(f"[OK] मौजूदा positions: {count}/{max_positions}")
    return True

# इस्तेमाल:
if await validate_can_trade(account, max_positions=10):
    # order दें
    pass
else:
    print("बहुत ज़्यादा positions होने के कारण trading रोक दी गई")
```

### 6) positions बंद होने की प्रतीक्षा करें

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

    print("सभी positions बंद होने की प्रतीक्षा है...")

    while True:
        # जाँचें: timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # प्राप्त करें: position count
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] सभी positions बंद हो गईं")
            return

        print(f"[INFO] प्रतीक्षा जारी... {count} positions अभी खुली हैं")
        await asyncio.sleep(check_interval)

# इस्तेमाल:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) positions की संख्या के लिए alert system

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
                print(f"[CRITICAL] {count} positions — limit पर!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positions — limit के करीब")
            else:
                print(f"[OK] {count} positions")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# इस्तेमाल:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) positions की संख्या की लक्ष्य से तुलना करें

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
        print(f"[OK] मौजूदा संख्या लक्ष्य के बराबर है: {current} positions")
    elif difference > 0:
        print(f"[INFO] लक्ष्य से {abs(difference)} ज़्यादा ({current}/{target_positions})")
    else:
        print(f"[INFO] लक्ष्य से {abs(difference)} कम ({current}/{target_positions})")

    return result

# इस्तेमाल:
result = await compare_with_target(account, target_positions=5)
print(f"स्थिति: {result['status']}")
```

---

## आम इस्तेमाल के तरीके

### positions जल्दी जाँचें

```python
async def is_flat(account: MT5Account) -> bool:
    """जाँचें कि account में कोई position खुली नहीं है।"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### position limit की जाँच

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """जाँचें कि एक और position खोली जा सकती है या नहीं।"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### trading से पहले risk जाँचें

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """trading से पहले जोखिम की पूरी जाँच करें।"""
    data = await account.positions_total()

    # अधिकतम 10 positions एक साथ खुली रह सकती हैं
    if data.total_positions >= 10:
        print("[ERROR] बहुत अधिक positions खुली हैं")
        return False

    print(f"[OK] risk check सफल रहा ({data.total_positions} positions)")
    return True
```

---

## 📚 यह भी देखें

* [opened_orders](./opened_orders.md) - सभी खुले orders और positions का पूरा विवरण प्राप्त करें
* [opened_orders_tickets](./opened_orders_tickets.md) - केवल ticket IDs प्राप्त करें (`opened_orders` से कम data)
* [positions_history](./positions_history.md) - बंद positions का history प्राप्त करें
