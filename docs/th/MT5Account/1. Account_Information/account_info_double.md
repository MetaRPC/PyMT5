# ดึง Property ชนิด Double ของบัญชี

> **Request:** ดึง property ของบัญชีชนิด double ที่ระบุจาก terminal **MT5** โดยใช้ property identifier

**ข้อมูล API:**

* **Low-level API:** `MT5Account.account_info_double(...)` (ประกาศใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountInformation`
* **นิยาม Proto:** `AccountInfoDouble` (ประกาศใน `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **เมธอด:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Low-level client (สร้างจากโค้ด):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ดึง property ของบัญชีชนิด double ตาม ID ที่ระบุ (เช่น balance, equity, margin)
* **ทำไมจึงต้องใช้:** ดูค่าบัญชีเฉพาะรายการโดยไม่ต้องดึงข้อมูลทั้งหมด เหมาะกับการตรวจสอบจุดใดจุดหนึ่ง
* **ควรใช้เมื่อใด:** ใช้ `account_summary()` เมื่อต้องการหลาย property และใช้เมธอดนี้เมื่อต้องการดูเพียงรายการเดียว

---

## 🎯 จุดประสงค์

ใช้เมธอดนี้เพื่อเรียกดู property ตัวเลขของบัญชีที่ระบุ:

* ตรวจสอบ balance ของบัญชีก่อนซื้อขาย
* ติดตามการใช้ margin และระดับ margin
* ตรวจสอบ margin ที่พร้อมใช้
* ติดตามกำไร/ขาดทุนลอยตัว
* ติดตามระดับ margin call และ stop out

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [account_info_double - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## รูปแบบเมธอด

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**ข้อความ Request:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**ข้อความ Reply:**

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

## 🔽 ข้อมูลขาเข้า

| Parameter | Type | คำอธิบาย |
| --- | --- | --- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | ตัวระบุ property ที่ต้องการดึง |
| `deadline` | `datetime` (optional) | Deadline ของ gRPC call (เวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

**ตัวเลือก Deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. กำหนด deadline (แนะนำ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. ใช้ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# ภายหลังเรียก cancel_event.set() เพื่อยกเลิก

# 3. ไม่กำหนด deadline (ใช้ timeout เริ่มต้นหากตั้งค่าไว้)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์ | ชนิดข้อมูล | ชนิดข้อมูล Python | คำอธิบาย |
| --- | --- | --- | --- |
| `requested_value` | `double` | `float` | ค่าของ property บัญชีที่ร้องขอ |

**ค่าที่ส่งกลับ:** เมธอดส่งคืน `float` โดยตรง (ดึงจาก `AccountInfoDoubleData.requested_value`)

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **💡 หมายเหตุ:** ตารางใช้ชื่อ constant แบบย่อเพื่อให้อ่านง่าย
> ในโค้ด Python ใช้ได้ทั้งรูปแบบเต็มและแบบย่อ:
>
> **รูปแบบเต็ม:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **รูปแบบย่อ:** `account_info_pb2.ACCOUNT_BALANCE`
>
> ทั้งสองรูปแบบใช้ได้กับ Python protobuf โดยแนะนำให้ใช้ **รูปแบบย่อ** เพื่อความกระชับ

### `AccountInfoDoublePropertyType`

ประกาศไว้ใน `mt5-term-api-account-information.proto`

| Constant | Value | คำอธิบาย |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | ยอดเงินในบัญชี หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_CREDIT` | 1 | เครดิตของบัญชี หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_PROFIT` | 2 | กำไรปัจจุบันของบัญชี หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_EQUITY` | 3 | equity ของบัญชี หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_MARGIN` | 4 | margin ที่บัญชีใช้อยู่ หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_MARGIN_FREE` | 5 | margin ที่พร้อมใช้ของบัญชี หน่วยเป็นสกุลเงินฝาก |
| `ACCOUNT_MARGIN_LEVEL` | 6 | ระดับ margin ของบัญชี หน่วยเป็นเปอร์เซ็นต์ |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | ระดับ margin call (หน่วยเป็นเปอร์เซ็นต์หรือสกุลเงินฝาก) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | ระดับ margin stop out (หน่วยเป็นเปอร์เซ็นต์หรือสกุลเงินฝาก) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | margin เริ่มต้น (สำรองไว้สำหรับ pending order) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | maintenance margin (equity ขั้นต่ำที่กันไว้) |
| `ACCOUNT_ASSETS` | 11 | สินทรัพย์ปัจจุบันของบัญชี |
| `ACCOUNT_LIABILITIES` | 12 | หนี้สินปัจจุบันของบัญชี |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | จำนวน commission ที่ถูกกันไว้ในขณะนี้ |

**การใช้งานใน Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# เข้าถึง constant โดยตรง
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# หรือใช้ชื่อ enum แบบเต็ม
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** เมธอด `MT5Account` ทุกตัวมีระบบรองรับ gRPC error ชั่วคราวและเชื่อมต่อใหม่ผ่าน `execute_with_reconnect`
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **ชนิดของ Property:** ระดับ margin call และ stop out อาจแสดงเป็นเปอร์เซ็นต์หรือสกุลเงินฝาก ขึ้นอยู่กับการตั้งค่าบัญชี
* **ความปลอดภัยเมื่อติดต่อหลาย Thread:** เรียก async methods ทุกตัวพร้อมกันจากหลาย asyncio tasks ได้อย่างปลอดภัย

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูยอดเงินในบัญชี

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # สร้าง instance ของบัญชี
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # เชื่อมต่อก่อน
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # กำหนด deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ดู balance
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"ยอดเงินในบัญชี: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ดู equity ปัจจุบัน

```python
async def get_equity(account: MT5Account) -> float:
    """ดู equity ปัจจุบันของบัญชี"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# วิธีใช้
equity = await get_equity(account)
print(f"มูลค่าทรัพย์สินสุทธิปัจจุบัน: ${equity:.2f}")
```

### 3) ตรวจสอบระดับ margin ก่อนซื้อขาย

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    ตรวจสอบว่าระดับ margin สูงกว่าค่าขั้นต่ำหรือไม่

    Args:
        account: instance ของ MT5Account
        min_level: ระดับ margin ขั้นต่ำที่ต้องการ (%)

    Returns:
        True หากระดับ margin เพียงพอ

    Raises:
        ValueError: หากระดับ margin ต่ำกว่าค่าขั้นต่ำ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"ระดับ Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# วิธีใช้
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] ซื้อขายได้อย่างปลอดภัย")
except ValueError as e:
    print(f"[ERROR] ซื้อขายไม่ได้: {e}")
```

### 4) ดู margin ที่พร้อมใช้

```python
async def get_free_margin(account: MT5Account) -> float:
    """ดู free margin ที่พร้อมใช้"""
    # ไม่กำหนด deadline — ใช้ timeout เริ่มต้น
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# วิธีใช้
free_margin = await get_free_margin(account)
print(f"มาร์จินที่ใช้ได้: ${free_margin:.2f}")
```

### 5) ติดตามกำไร/ขาดทุนลอยตัว

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """ติดตาม floating P/L ทุก N วินาที"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] กำไร/ขาดทุนลอยตัว (P/L): {sign}${profit:.2f}")

        except Exception as e:
            print(f"เกิด error: {e}")

        await asyncio.sleep(interval)

# วิธีใช้
# await monitor_profit(account, interval=5.0)  # อัปเดตทุก 5 วินาที
```

### 6) ตรวจสอบหลาย property ตามลำดับ

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """ดึงข้อมูล margin โดยละเอียด"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ดู margin ที่ใช้ไป
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # ดู margin ที่พร้อมใช้
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # ดูระดับ margin
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# วิธีใช้
info = await get_margin_info(account)
print(f"ข้อมูล Margin:")
print(f"  ใช้ไป: ${info.used_margin:.2f}")
print(f"  พร้อมใช้: ${info.free_margin:.2f}")
print(f"  ระดับ: {info.margin_level:.2f}%")

# หมายเหตุ: เพื่อประสิทธิภาพที่ดีขึ้น ให้ใช้ account_summary() แทน
# เพื่อดึง property ทั้งหมดในครั้งเดียว
```

### 7) ใช้ cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """ดู balance พร้อมรองรับการยกเลิก"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("ยกเลิกการทำงานแล้ว")
        raise

# วิธีใช้
cancel_event = asyncio.Event()

# เริ่มการทำงาน
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# ยกเลิกหลังผ่านไป 1 วินาที
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("ผู้ใช้ยกเลิกการทำงาน")
```

---

## 🔧 รูปแบบการใช้งานทั่วไป

### ตรวจสอบก่อนซื้อขายอย่างปลอดภัย

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    ตรวจสอบว่าบัญชีมี free margin เพียงพอสำหรับซื้อขายหรือไม่

    Args:
        account: instance ของ MT5Account
        required_margin: margin ที่ต้องใช้สำหรับการซื้อขาย

    Returns:
        True หากมี margin เพียงพอ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margin ไม่เพียงพอ: ต้องใช้ ${required_margin:.2f} แต่มี ${free_margin:.2f}")
        return False

    print(f"[OK] Margin เพียงพอ: พร้อมใช้ ${free_margin:.2f}")
    return True
```

### ระบบเตือนระดับ Margin

```python
async def check_margin_warning(account: MT5Account):
    """ตรวจสอบระดับ margin และแจ้งเตือนหากต่ำเกินไป"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] ระดับ Margin {level:.2f}% - ใกล้ถึง Stop out แล้ว!")
    elif level < 200:
        print(f"[WARNING] ระดับ Margin {level:.2f}% - อยู่ในช่วง Margin call")
    elif level < 500:
        print(f"[CAUTION] ระดับ Margin {level:.2f}% - ควรติดตามอย่างใกล้ชิด")
    else:
        print(f"[OK] ระดับ Margin {level:.2f}%")
```

### ตรวจสอบสถานะบัญชี

```python
async def check_account_health(account: MT5Account):
    """ตรวจสอบสถานะบัญชีโดยละเอียด"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ดูค่าที่สำคัญทั้งหมด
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

    print(f"รายงานสถานะบัญชี:")
    print(f"  ยอดเงิน: ${balance:.2f}")
    print(f"  มูลค่าทรัพย์สินสุทธิ: ${equity:.2f}")
    print(f"  กำไร/ขาดทุนลอยตัว (P/L): ${profit:+.2f}")
    print(f"  ระดับ Margin: {margin_level:.2f}%")

    # ประเมินระดับสุขภาพบัญชี
    if margin_level > 500 and equity >= balance:
        print("  สถานะ: [HEALTHY]")
    elif margin_level > 200:
        print("  สถานะ: [MODERATE]")
    else:
        print("  สถานะ: [RISKY]")
```

---

## 📚 ดูเพิ่มเติม

* [account_summary](./account_summary.md) - ดู property บัญชีทั้งหมดในครั้งเดียว (แนะนำ)
* [account_info_integer](./account_info_integer.md) - ดู property บัญชีชนิด integer ที่ระบุ
* [account_info_string](./account_info_string.md) - ดู property บัญชีชนิด string ที่ระบุ
