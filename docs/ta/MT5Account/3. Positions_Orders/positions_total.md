# திறந்த position-களின் மொத்த எண்ணிக்கையைப் பெறுதல்

> வர்த்தகக் கணக்கில் தற்போது எத்தனை நிலைகள் திறந்துள்ளன என்பதைப் பெறலாம்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.positions_total(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.TradeFunctions`
* **Proto வரையறை:** `PositionsTotal` (`mt5-term-api-trade-functions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** 0 enum (எண்ணிக்கை மட்டும்)

### RPC

* **Service:** `mt5_term_api.TradeFunctions`
* **Method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **உருவாக்கப்பட்ட Low-level client:** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** திறந்த வர்த்தக நிலைகளின் மொத்த எண்ணிக்கையை மட்டும் வழங்குகிறது.
* **எதற்கு?** திறந்த position உள்ளதா என விரைவாகச் சரிபார்க்க. risk management மற்றும் trading logic-க்கு இது பயனுள்ளது.
* **எப்போது?** எண்ணிக்கை மட்டும் தேவைப்படும்போது இதைப் பயன்படுத்தவும். முழு விவரங்களுக்கு `opened_orders()`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

திறந்த position-களின் எண்ணிக்கையை மட்டும் பெற இதைப் பயன்படுத்தவும்:

* ஏதேனும் position திறந்துள்ளதா எனச் சரிபார்த்தல்
* புதிய trade இடுவதற்கு முன் position எண்ணிக்கையைக் கண்காணித்தல்
* position வரம்புகளைச் செயல்படுத்துதல் (ஒரே நேரத்தில் அதிகபட்சமாகத் திறக்கக்கூடியவை)
* முழு position data-ஐ ஏற்றாமல் நிலையை விரைவாகச் சரிபார்த்தல்
* திறமையானது - மிகக் குறைந்த data பரிமாற்றம்

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [positions_total  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

**கூடுதல் அளவுருக்கள் இல்லை** - இந்த method மொத்த எண்ணிக்கையை மட்டும் தரும்.

**Deadline விருப்பங்கள்:**

```python
from datetime import datetime, timedelta, timezone

# 1. deadline உடன் (பரிந்துரைக்கப்படுகிறது)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. cancellation event உடன்
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. deadline இல்லை (அமைத்திருந்தால் இயல்புநிலை timeout பயன்படுத்தப்படும்)
result = await account.positions_total()
```

---

## ⬆️ வெளியீடு - `PositionsTotalData`

| புலம்             | வகை    | Python வகை | விளக்கம்                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | தற்போது திறந்திருக்கும் position-களின் மொத்த எண்ணிக்கை         |

**திரும்பும் மதிப்பு:** இந்த method `PositionsTotalData` object-ஐத் திருப்புகிறது. அதில் `total_positions` பண்பாக அணுகக்கூடிய புலம் உள்ளது.

**எண்ணிக்கையைப் பெறுதல்:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"திறந்த position-கள்: {count}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழை ஏற்பட்டால், `MT5Account` செயல்முறைகள் `execute_with_reconnect` மூலம் தானாக மீண்டும் இணைக்க முயலும்.
* **இயல்புநிலை timeout:** `deadline` என்பது `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **குறைந்த தரவு பரிமாற்றம்:** இந்த method எண்ணிக்கையை மட்டும் தரும்; position விவரங்களுக்கு `opened_orders()`-ஐப் பயன்படுத்தவும்.
* **இணைப்பு தேவை:** இந்த method-ஐப் பயன்படுத்துவதற்கு முன் `connect_by_host_port()` அல்லது `connect_by_server_name()`-ஐ அழைக்க வேண்டும்.
* **நிகழ்நேர எண்ணிக்கை:** அழைக்கும் நேரத்தில் உள்ள தற்போதைய நிலையை எண்ணிக்கை காட்டும்.
* **Thread பாதுகாப்பு:** அனைத்து async method-களையும் பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.
* **UUID கையாளுதல்:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும். (streaming போன்ற சூழல்களில்) இதைத் தெளிவாகக் கட்டுப்படுத்த constructor-க்கு `id_=uuid4()` அனுப்பவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) திறந்த position-களின் மொத்த எண்ணிக்கையைப் பெறுதல்

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # account instance-ஐ உருவாக்குதல்
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # முதலில் இணைக்கவும்
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # deadline அமைத்தல்
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # மொத்த position எண்ணிக்கையைப் பெறுதல்
        data = await account.positions_total(deadline=deadline)

        print(f"திறந்த position-களின் மொத்த எண்ணிக்கை: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ஏதேனும் position திறந்துள்ளதா எனச் சரிபார்த்தல்

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    திறந்த positions உள்ளனவா எனச் சரிபார்க்கவும்.

    திருப்பும் மதிப்பு:
        திறந்த positions இருந்தால் True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(s) open")
    else:
        print("[OK] திறந்த position-கள் இல்லை")

    return has_positions

# பயன்பாடு:
if await has_open_positions(account):
    print("account-இல் position-கள் திறந்துள்ளன")
else:
    print("account-இல் திறந்த position இல்லை")
```

### 3) position வரம்பைச் சரிபார்த்தல்

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    தற்போதைய position எண்ணிக்கை வரம்புக்குக் கீழே உள்ளதா எனச் சரிபார்க்கவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        max_positions: அனுமதிக்கப்படும் அதிகபட்ச திறந்த positions எண்ணிக்கை

    திருப்பும் மதிப்பு:
        மேலும் positions திறக்க முடியுமானால் True
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[எச்சரிக்கை] position வரம்பை எட்டிவிட்டது: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] திறக்கலாம் {remaining} மேலும் position-கள்")
    return True

# பயன்பாடு:
if await check_position_limit(account, max_positions=5):
    # புதிய order இடுதல்
    pass
else:
    print("புதிய position திறக்க முடியாது - வரம்பை எட்டிவிட்டது")
```

### 4) position எண்ணிக்கையைக் கண்காணித்தல்

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    ஒவ்வொரு N வினாடிக்கும் position எண்ணிக்கையைக் கண்காணிக்கவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        interval: புதுப்பிக்கும் இடைவெளி, வினாடிகளில்
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] position திறக்கப்பட்டது: {count} total")
                else:
                    print(f"[-] position மூடப்பட்டது: {count} total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions: {count}")

            previous_count = count

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await monitor_position-கள்(account, interval=5.0)  # ஒவ்வொரு 5 விநாடிக்கும் புதுப்பிக்கவும்
```

### 5) trading-க்கு முந்தைய சரிபார்ப்பு

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    புதிய positions திறக்கக் கணக்கு அனுமதிக்கிறதா எனச் சரிபார்க்கவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        max_positions: ஒரே நேரத்தில் அனுமதிக்கப்படும் அதிகபட்ச positions எண்ணிக்கை

    திருப்பும் மதிப்பு:
        வர்த்தகத்திற்கு அனுமதி இருந்தால் True
    """
    # position எண்ணிக்கையைப் பெறுதல்
    data = await account.positions_total()
    count = data.total_positions

    # position வரம்பைச் சரிபார்த்தல்
    if count >= max_positions:
        print(f"[பிழை] position வரம்பு மீறப்பட்டது: {count}/{max_positions}")
        return False

    print(f"[OK] தற்போதைய position-கள்: {count}/{max_positions}")
    return True

# பயன்பாடு:
if await validate_can_trade(account, max_positions=10):
    # order இடுதல்
    pass
else:
    print("trading தடுக்கப்பட்டது - position-கள் அதிகம்")
```

### 6) position-கள் மூடப்படும் வரை காத்திருத்தல்

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    அனைத்து positions-உம் மூடப்படும் வரை காத்திருக்கவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        timeout_seconds: காத்திருக்கக்கூடிய அதிகபட்ச நேரம்
        check_interval: சரிபார்ப்புகளுக்கு இடையிலான இடைவெளி

    எழுப்பும் exception:
        TimeoutError: Timeout முடியும் வரை positions மூடப்படாவிட்டால்
    """
    import time
    start_time = time.time()

    print("அனைத்து position-களும் மூடப்படும் வரை காத்திருக்கிறது...")

    while True:
        # timeout-ஐச் சரிபார்த்தல்
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # position எண்ணிக்கையைப் பெறுதல்
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] அனைத்து position-களும் மூடப்பட்டன")
            return

        print(f"[INFO] காத்திருக்கிறது... {count} position(s) இன்னும் திறந்துள்ளது")
        await asyncio.sleep(check_interval)

# பயன்பாடு:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[பிழை] {e}")
```

### 7) position எண்ணிக்கை எச்சரிக்கை அமைப்பு

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Position எண்ணிக்கை குறிப்பிட்ட வரம்புகளை எட்டும்போது எச்சரிக்கவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        warning_threshold: இந்த எண்ணிக்கையில் எச்சரிக்கவும்
        critical_threshold: இந்த எண்ணிக்கையில் critical எச்சரிக்கை வழங்கவும்
        interval: சரிபார்க்கும் இடைவெளி, வினாடிகளில்
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} position-கள் - வரம்பை எட்டியுள்ளது!")
            elif count >= warning_threshold:
                print(f"[எச்சரிக்கை] {count} position-கள் - வரம்பை நெருங்குகிறது")
            else:
                print(f"[OK] {count} position-கள்")

        except Exception as e:
            print(f"[பிழை] {e}")

        await asyncio.sleep(interval)

# பயன்பாடு:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) position எண்ணிக்கையை இலக்குடன் ஒப்பிடுதல்

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    தற்போதைய positions எண்ணிக்கையை இலக்குடன் ஒப்பிடவும்.

    அளவுருக்கள்:
        account: MT5Account instance
        target_positions: இலக்காக நிர்ணயிக்கப்பட்ட positions எண்ணிக்கை

    திருப்பும் மதிப்பு:
        ஒப்பீட்டு data கொண்ட dictionary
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
        print(f"[OK] Exactly at target: {current} position-கள்")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} இலக்கை விட அதிகம் ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} இலக்கை விடக் குறைவு ({current}/{target_positions})")

    return result

# பயன்பாடு:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### விரைவான position சரிபார்ப்பு

```python
async def is_flat(account: MT5Account) -> bool:
    """Check if account has no open position-கள்"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### position வரம்புப் பாதுகாப்பு

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """மற்றொரு position திறக்கலாமா எனச் சரிபார்த்தல்"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### trading-க்கு முன் risk சரிபார்ப்பு

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """trading-க்கு முன் முழுமையான risk சரிபார்ப்பு"""
    data = await account.positions_total()

    # No more than 10 concurrent position-கள்
    if data.total_positions >= 10:
        print("[பிழை] திறந்த position-கள் அதிகம்")
        return False

    print(f"[OK] risk சரிபார்ப்பு வெற்றி ({data.total_positions} position-கள்)")
    return True
```

---

## 📚 மேலும் பார்க்க

* [opened_orders](./opened_orders.md) - திறந்திருக்கும் அனைத்து order மற்றும் position-களின் முழு விவரங்களைப் பெறுதல்
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID-களை மட்டும் பெறுதல் (`opened_orders`-ஐவிட குறைந்த payload)
* [positions_history](./positions_history.md) - மூடப்பட்ட position-களின் பழைய வரலாற்றைப் பெறுதல்
