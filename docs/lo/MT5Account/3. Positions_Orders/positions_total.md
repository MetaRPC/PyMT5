# ອ່ານຈຳນວນ position ທີ່ເປີດຢູ່ທັງໝົດ

> **Request:** ນັບຈຳນວນ position ທີ່ເປີດຢູ່ໃນບັນຊີຊື້ຂາຍປັດຈຸບັນ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.positions_total(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.TradeFunctions`
* **ຄຳນິຍາມ proto:** `PositionsTotal` (ກຳນົດໄວ້ໃນ `mt5-term-api-trade-functions.proto`)
* **enum ທີ່ method ນີ້ໃຊ້:** 0 ລາຍການ (ນັບຈຳນວນຢ່າງດຽວ)

### RPC

* **ບໍລິການ:** `mt5_term_api.TradeFunctions`
* **method:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **method ນີ້ແມ່ນຫຍັງ.** ນັບຈຳນວນ position ທີ່ເປີດຢູ່ ໂດຍບໍ່ດຶງລາຍລະອຽດຂອງ position.
* **ເປັນຫຍັງຈຶ່ງໃຊ້.** ກວດຈຳນວນ position ທີ່ເປີດຢູ່ໄດ້ຢ່າງໄວ. ເໝາະສຳລັບຈັດການຄວາມສ່ຽງແລະຂຽນ logic ການຊື້ຂາຍ.
* **ຄວນໃຊ້ເມື່ອໃດ.** ໃຊ້ເມື່ອຕ້ອງການພຽງຈຳນວນ. ຖ້າຕ້ອງການລາຍລະອຽດ position ຄົບຖ້ວນ ໃຫ້ໃຊ້ `opened_orders()`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອນັບຈຳນວນ position ທີ່ເປີດຢູ່:

* ກວດວ່າມີ position ເປີດຢູ່ຫຼືບໍ່
* ຕິດຕາມຈຳນວນ position ກ່ອນເປີດການຊື້ຂາຍໃໝ່
* ກຳນົດຂີດຈຳກັດ position (ຈຳນວນ position ທີ່ເປີດພ້ອມກັນສູງສຸດ)
* ກວດສະຖານະໄດ້ໄວ ໂດຍບໍ່ຕ້ອງໂຫຼດລາຍລະອຽດ position ທັງໝົດ
* ເຮັດວຽກໄດ້ມີປະສິດທິພາບ ເພາະສົ່ງຂໍ້ມູນໜ້ອຍ

---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດແຕ່ລະແຖວພ້ອມຕົວຢ່າງ ໃຫ້ເບິ່ງ:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**ຂໍ້ຄວາມ Request:**

```protobuf
message Empty {
  // ບໍ່ຕ້ອງມີພາຣາມິເຕີ
}
```

**ຂໍ້ຄວາມ Reply:**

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

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ     | ປະເພດ                    | ຄຳອະທິບາຍ                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາກຳນົດສິ້ນສຸດສຳລັບ gRPC call (datetime ໃນ UTC)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການເຮັດວຽກ                    |

**ບໍ່ມີພາຣາມິເຕີອື່ນເພີ່ມເຕີມ** - method ນີ້ສົ່ງກັບສະເພາະຈຳນວນລວມ.

**ການກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. ກຳນົດ deadline (ແນະນຳ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. ໃຊ້ cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. ບໍ່ກຳນົດ deadline (ຈະໃຊ້ timeout ເລີ່ມຕົ້ນຖ້າຕັ້ງຄ່າໄວ້)
result = await account.positions_total()
```

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `PositionsTotalData`

| ຟິວ             | ປະເພດ    | ປະເພດ Python | ຄຳອະທິບາຍ                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | ຈຳນວນ position ທີ່ເປີດຢູ່ໃນປັດຈຸບັນທັງໝົດ         |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `PositionsTotalData` ກັບມາ. ສາມາດເຂົ້າເຖິງ field `total_positions` ຜ່ານ attribute.

**ອ່ານຄ່າຈຳນວນ:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"position ທີ່ເປີດ: {count} ລາຍການ")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ຊົ່ວຄາວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None`, method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ເບົາ:** method ນີ້ສົ່ງກັບພຽງຈຳນວນ. ຖ້າຕ້ອງການລາຍລະອຽດ position ຄົບຖ້ວນ ໃຫ້ໃຊ້ `opened_orders()`.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ຕ້ອງເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນໃຊ້ method ນີ້.
* **ຈຳນວນແບບ real-time:** ຈຳນວນທີ່ສົ່ງກັບສະທ້ອນສະຖານະປັດຈຸບັນໃນເວລາເອີ້ນ method.
* **ປອດໄພຕໍ່ການເອີ້ນພ້ອມກັນ:** ສາມາດເອີ້ນ async method ພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ terminal instance, server ຈະສ້າງໃຫ້ເອງ. ຖ້າຕ້ອງການຄວບຄຸມເອງ (ເຊັ່ນ ໃນການໃຊ້ streaming), ໃຫ້ສົ່ງ `id_=uuid4()` ໃຫ້ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານຈຳນວນ position ທີ່ເປີດຢູ່ທັງໝົດ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # ສ້າງ instance ຂອງບັນຊີ
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # ເຊື່ອມຕໍ່ກ່ອນ
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # ກຳນົດ deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ອ່ານຈຳນວນ position ທັງໝົດ
        data = await account.positions_total(deadline=deadline)

        print(f"position ທີ່ເປີດທັງໝົດ: {data.total_positions} ລາຍການ")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ກວດວ່າມີ position ເປີດຢູ່ຫຼືບໍ່

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    ກວດວ່າມີ position ເປີດຢູ່ຫຼືບໍ່.

    ສົ່ງຄ່າກັບ:
        True ຖ້າມີ position ເປີດຢູ່
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] ມີ position ເປີດຢູ່ {data.total_positions} ລາຍການ")
    else:
        print("[OK] ບໍ່ມີ position ເປີດຢູ່")

    return has_positions

# ວິທີໃຊ້:
if await has_open_positions(account):
    print("ບັນຊີມີ position ທີ່ຍັງເຄື່ອນໄຫວ")
else:
    print("ບັນຊີບໍ່ມີ position ເປີດຢູ່")
```

### 3) ກວດຂີດຈຳກັດຈຳນວນ position

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    ກວດວ່າຈຳນວນ position ປັດຈຸບັນຕ່ຳກວ່າຂີດຈຳກັດຫຼືບໍ່.

    ອາກິວເມັນ:
        account: instance ຂອງ MT5Account
        max_positions: ຈຳນວນ position ທີ່ເປີດໄດ້ສູງສຸດ

    ສົ່ງຄ່າກັບ:
        True ຖ້າຍັງເປີດ position ເພີ່ມໄດ້
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] ເຖິງຂີດຈຳກັດ position ແລ້ວ: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] ຍັງເປີດ position ເພີ່ມໄດ້ {remaining} ລາຍການ")
    return True

# ວິທີໃຊ້:
if await check_position_limit(account, max_positions=5):
    # ສົ່ງ order ໃໝ່
    pass
else:
    print("ເປີດ position ໃໝ່ບໍ່ໄດ້ - ເຖິງຂີດຈຳກັດແລ້ວ")
```

### 4) ຕິດຕາມຈຳນວນ position

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    ຕິດຕາມຈຳນວນ position ທຸກໆ N ວິນາທີ.

    Args:
        account: ອັອບເຈັກ MT5Account
        interval: ໄລຍະເວລາອັບເດດ ເປັນວິນາທີ
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] ເປີດ position ແລ້ວ: ທັງໝົດ {count}")
                else:
                    print(f"[-] ປິດ position ແລ້ວ: ທັງໝົດ {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] ຈຳນວນ position: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ວິທີໃຊ້:
# await monitor_positions(account, interval=5.0)  # ອັບເດດທຸກໆ 5 ວິນາທີ
```

### 5) ກວດຄວາມພ້ອມກ່ອນຊື້ຂາຍ

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    ກວດສອບວ່າບັນຊີສາມາດເປີດ position ໃໝ່ໄດ້ຫຼືບໍ່.

    Args:
        account: ອັອບເຈັກ MT5Account
        max_positions: ຈຳນວນ position ສູງສຸດທີ່ເປີດພ້ອມກັນໄດ້

    Returns:
        True ຖ້າສາມາດຊື້ຂາຍໄດ້
    """
    # ດຶງຈຳນວນ position
    data = await account.positions_total()
    count = data.total_positions

    # ກວດຂີດຈຳກັດຈຳນວນ position
    if count >= max_positions:
        print(f"[ERROR] ເກີນຂີດຈຳກັດ position ແລ້ວ: {count}/{max_positions}")
        return False

    print(f"[OK] ຈຳນວນ position ປັດຈຸບັນ: {count}/{max_positions}")
    return True

# ວິທີໃຊ້:
if await validate_can_trade(account, max_positions=10):
    # ສົ່ງຄຳສັ່ງ
    pass
else:
    print("ຢຸດການຊື້ຂາຍໄວ້ - ມີ position ຫຼາຍເກີນໄປ")
```

### 6) ລໍຖ້າໃຫ້ position ປິດ

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    ລໍຖ້າຈົນກວ່າ position ທັງໝົດຈະຖືກປິດ.

    Args:
        account: ອັອບເຈັກ MT5Account
        timeout_seconds: ເວລາສູງສຸດທີ່ຈະລໍຖ້າ
        check_interval: ໄລຍະເວລາລະຫວ່າງການກວດແຕ່ລະຄັ້ງ

    Raises:
        TimeoutError: ຖ້າຍັງມີ position ເປີດຢູ່ເມື່ອໝົດເວລາລໍຖ້າ
    """
    import time
    start_time = time.time()

    print("ກຳລັງລໍຖ້າໃຫ້ position ທັງໝົດປິດ...")

    while True:
        # ກວດເບິ່ງວ່າໝົດເວລາລໍຖ້າຫຼືຍັງ
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"ໝົດເວລາລໍຖ້າ: ຍັງມີ position {data.total_positions} ລາຍການເປີດຢູ່ ຫຼັງຈາກ {timeout_seconds} ວິນາທີ"
            )

        # ດຶງຈຳນວນ position
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] ປິດ position ທັງໝົດແລ້ວ")
            return

        print(f"[INFO] ກຳລັງລໍຖ້າ... ຍັງມີ position {count} ລາຍການເປີດຢູ່")
        await asyncio.sleep(check_interval)

# ວິທີໃຊ້:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) ລະບົບແຈ້ງເຕືອນຈຳນວນ position

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    ແຈ້ງເຕືອນເມື່ອຈຳນວນ position ເຖິງຄ່າເກນທີ່ກຳນົດ.

    Args:
        account: ອັອບເຈັກ MT5Account
        warning_threshold: ແຈ້ງເຕືອນເມື່ອເຖິງຈຳນວນນີ້
        critical_threshold: ແຈ້ງເຕືອນຂັ້ນວິກິດເມື່ອເຖິງຈຳນວນນີ້
        interval: ໄລຍະຫ່າງການກວດ ເປັນວິນາທີ
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] ມີ {count} position - ເຖິງຂີດຈຳກັດແລ້ວ!")
            elif count >= warning_threshold:
                print(f"[WARNING] ມີ {count} position - ໃກ້ຮອດຂີດຈຳກັດແລ້ວ")
            else:
                print(f"[OK] ມີ {count} position")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ວິທີໃຊ້:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) ປຽບທຽບຈຳນວນ position ກັບຄ່າເປົ້າໝາຍ

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    ປຽບທຽບຈຳນວນ position ປັດຈຸບັນກັບຄ່າເປົ້າໝາຍ.

    Args:
        account: ອັອບເຈັກ MT5Account
        target_positions: ຈຳນວນ position ເປົ້າໝາຍ

    Returns:
        Dictionary ທີ່ມີຂໍ້ມູນສຳລັບການປຽບທຽບ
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
        print(f"[OK] ກົງກັບຄ່າເປົ້າໝາຍພໍດີ: {current} position")
    elif difference > 0:
        print(f"[INFO] ສູງກວ່າຄ່າເປົ້າໝາຍ {abs(difference)} ({current}/{target_positions})")
    else:
        print(f"[INFO] ຕ່ຳກວ່າຄ່າເປົ້າໝາຍ {abs(difference)} ({current}/{target_positions})")

    return result

# ວິທີໃຊ້:
result = await compare_with_target(account, target_positions=5)
print(f"ສະຖານະ: {result['status']}")
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ກວດ position ຢ່າງໄວ

```python
async def is_flat(account: MT5Account) -> bool:
    """ກວດວ່າບັນຊີບໍ່ມີ position ເປີດຢູ່ຫຼືບໍ່"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### ປ້ອງກັນບໍ່ໃຫ້ເກີນຂີດຈຳກັດ position

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """ກວດວ່າສາມາດເປີດ position ເພີ່ມອີກລາຍການໄດ້ຫຼືບໍ່"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### ກວດຄວາມສ່ຽງກ່ອນຊື້ຂາຍ

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """ກວດຄວາມສ່ຽງໂດຍລວມກ່ອນຊື້ຂາຍ"""
    data = await account.positions_total()

    # ຈຳນວນ position ທີ່ເປີດພ້ອມກັນຕ້ອງບໍ່ເກີນ 10
    if data.total_positions >= 10:
        print("[ERROR] ມີ position ເປີດຢູ່ຫຼາຍເກີນໄປ")
        return False

    print(f"[OK] ກວດຄວາມສ່ຽງຜ່ານແລ້ວ (ມີ {data.total_positions} position)")
    return True
```

---

## 📚 See also

* [opened_orders](./opened_orders.md) - ອ່ານລາຍລະອຽດຄົບຖ້ວນຂອງ order ແລະ position ທີ່ເປີດຢູ່
* [opened_orders_tickets](./opened_orders_tickets.md) - ອ່ານສະເພາະ ticket ID (ເບົາກວ່າ `opened_orders`)
* [positions_history](./positions_history.md) - ອ່ານປະຫວັດ position ທີ່ປິດແລ້ວ
