# ดูจำนวน Position ที่เปิดอยู่ทั้งหมด

> **request:** ดูจำนวน position ที่เปิดอยู่ในบัญชีเทรดขณะนี้

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.positions_total(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradeFunctions`
* **นิยาม Proto:** `PositionsTotal` (ประกาศไว้ใน `mt5-term-api-trade-functions.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** ไม่มี enum (นับจำนวนอย่างเดียว)

### RPC

* **บริการ:** `mt5_term_api.TradeFunctions`
* **เมธอด:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูจำนวน position ที่เปิดอยู่ทั้งหมด โดยไม่ต้องดึงรายละเอียดแต่ละ position
* **ใช้ทำไม** ใช้ตรวจสอบ position ที่เปิดอยู่อย่างรวดเร็ว เหมาะกับการจัดการความเสี่ยงและ ตรรกะการเทรด
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการเพียงจำนวน position หากต้องการรายละเอียดให้ใช้ `opened_orders()`

---

## 🎯 จุดประสงค์

ใช้ดูจำนวน position ที่เปิดอยู่ เช่น:

* ตรวจสอบว่ามี position เปิดอยู่หรือไม่
* ตรวจสอบจำนวน position ก่อนส่งคำสั่งเทรดใหม่
* กำหนดขีดจำกัด position (จำนวนสูงสุดที่เปิดพร้อมกัน)
* ตรวจสอบสถานะอย่างรวดเร็วโดยไม่ต้องโหลดข้อมูล position ทั้งหมด
* ทำงานมีประสิทธิภาพและรับส่งข้อมูลน้อย

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [positions_total - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## รูปแบบเมธอด

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**ข้อความ request:**

```protobuf
message Empty {
  // ไม่ต้องระบุพารามิเตอร์
}
```

**ข้อความ Reply:**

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

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                    |

**ไม่มีพารามิเตอร์เพิ่มเติม** — เมธอดนี้ส่งกลับเฉพาะจำนวนทั้งหมด

**ตัวเลือก deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. กำหนด deadline (แนะนำ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. ใช้ cancellation event
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. ไม่กำหนด deadline (ใช้ timeout เริ่มต้นหากตั้งค่าไว้)
result = await account.positions_total()
```

---

## ⬆️ ข้อมูลขาออก - `PositionsTotalData`

| ฟิลด์             | ประเภท    | ประเภท Python | คำอธิบาย                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | จำนวน position ที่เปิดอยู่ในขณะนี้         |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืนออบเจ็กต์ `PositionsTotalData` โดยอ่านฟิลด์ `total_positions` ได้จากแอตทริบิวต์

**อ่านจำนวน position:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Position ที่เปิดอยู่: {count} รายการ")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** เมธอด `MT5Account` มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **ใช้ payload น้อย:** เมธอดนี้ส่งกลับเฉพาะจำนวน หากต้องการรายละเอียด position ให้ใช้ `opened_orders()`
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อนใช้เมธอดนี้
* **จำนวนปัจจุบัน:** จำนวนที่ส่งกลับสะท้อนสถานะ ณ เวลาที่เรียกเมธอด
* **รองรับการเรียกพร้อมกัน:** เรียกเมธอด async พร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้อัตโนมัติ หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูจำนวน position ที่เปิดอยู่ทั้งหมด

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # สร้าง instance ของบัญชี
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # เชื่อมต่อก่อน
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # กำหนด deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ดูจำนวน position ทั้งหมด
        data = await account.positions_total(deadline=deadline)

        print(f"จำนวน position ที่เปิดอยู่ทั้งหมด: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ตรวจสอบว่ามี position เปิดอยู่หรือไม่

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
        print(f"[OK] มี position เปิดอยู่ {data.total_positions} รายการ")
    else:
        print("[OK] ไม่มี position เปิดอยู่")

    return has_positions

# ตัวอย่างการใช้งาน:
if await has_open_positions(account):
    print("บัญชีมี position ที่เปิดอยู่")
else:
    print("บัญชีไม่มี position เปิดอยู่")
```

### 3) ตรวจสอบขีดจำกัด position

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
        print(f"[WARNING] ถึงขีดจำกัด position แล้ว: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] เปิด position เพิ่มได้อีก {remaining} รายการ")
    return True

# ตัวอย่างการใช้งาน:
if await check_position_limit(account, max_positions=5):
    # ส่งคำสั่งใหม่
    pass
else:
    print("เปิด position ใหม่ไม่ได้ — ถึงขีดจำกัดแล้ว")
```

### 4) ติดตามจำนวน position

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
                    print(f"[+] เปิด position แล้ว รวม {count} รายการ")
                else:
                    print(f"[-] ปิด position แล้ว เหลือ {count} รายการ")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] จำนวน position: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ตัวอย่างการใช้งาน:
# await monitor_positions(account, interval=5.0)  # อัปเดตทุก 5 วินาที
```

### 5) ตรวจสอบก่อนเทรด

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
    # ดูจำนวน position
    data = await account.positions_total()
    count = data.total_positions

    # ตรวจสอบขีดจำกัด position
    if count >= max_positions:
        print(f"[ERROR] จำนวน position เกินขีดจำกัด: {count}/{max_positions}")
        return False

    print(f"[OK] จำนวน position ปัจจุบัน: {count}/{max_positions}")
    return True

# ตัวอย่างการใช้งาน:
if await validate_can_trade(account, max_positions=10):
    # ส่งคำสั่งเทรด
    pass
else:
    print("ระงับการเทรด — มี position มากเกินไป")
```

### 6) รอให้ position ปิด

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

    print("กำลังรอให้ position ทั้งหมดปิด...")

    while True:
        # ตรวจสอบ timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # ดูจำนวน position
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] ปิด position ทั้งหมดแล้ว")
            return

        print(f"[INFO] กำลังรอ... ยังมี position เปิดอยู่ {count} รายการ")
        await asyncio.sleep(check_interval)

# ตัวอย่างการใช้งาน:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) ระบบแจ้งเตือนจำนวน position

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
                print(f"[CRITICAL] มี position {count} รายการ — ถึงขีดจำกัดแล้ว!")
            elif count >= warning_threshold:
                print(f"[WARNING] มี position {count} รายการ — ใกล้ถึงขีดจำกัด")
            else:
                print(f"[OK] มี position {count} รายการ")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ตัวอย่างการใช้งาน:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) เปรียบเทียบจำนวน position กับเป้าหมาย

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
        print(f"[OK] ถึงเป้าหมายพอดี: {current} position")
    elif difference > 0:
        print(f"[INFO] เกินเป้าหมาย {abs(difference)} position ({current}/{target_positions})")
    else:
        print(f"[INFO] ขาดจากเป้าหมาย {abs(difference)} position ({current}/{target_positions})")

    return result

# ตัวอย่างการใช้งาน:
result = await compare_with_target(account, target_positions=5)
print(f"สถานะ: {result['status']}")
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจสอบ position อย่างรวดเร็ว

```python
async def is_flat(account: MT5Account) -> bool:
    """ตรวจสอบว่าบัญชีไม่มี position เปิดอยู่หรือไม่"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### ป้องกันไม่ให้เกินขีดจำกัด position

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """ตรวจสอบว่าสามารถเปิด position เพิ่มได้หรือไม่"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### ตรวจสอบความเสี่ยงก่อนเทรด

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """ตรวจสอบความเสี่ยงอย่างครบถ้วนก่อนเทรด"""
    data = await account.positions_total()

    # เปิด position พร้อมกันได้ไม่เกิน 10 รายการ
    if data.total_positions >= 10:
        print("[ERROR] มี position เปิดอยู่มากเกินไป")
        return False

    print(f"[OK] ผ่านการตรวจสอบความเสี่ยง (มี {data.total_positions} position)")
    return True
```

---

## 📚 ดูเพิ่มเติม

* [opened_orders](./opened_orders.md) - ดูรายละเอียดทั้งหมดของ order และ position ที่เปิดอยู่
* [opened_orders_tickets](./opened_orders_tickets.md) - ดูเฉพาะ ticket ID (payload เล็กกว่า `opened_orders`)
* [positions_history](./positions_history.md) - ดูประวัติ position ที่ปิดแล้ว
