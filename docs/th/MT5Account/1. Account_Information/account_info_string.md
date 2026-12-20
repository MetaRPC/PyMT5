# ดึง Property ชนิด String ของบัญชี

> **Request:** ดึง property ของบัญชีชนิด string ที่ระบุจาก terminal **MT5** โดยใช้ property identifier

**ข้อมูล API:**

* **Low-level API:** `MT5Account.account_info_string(...)` (ประกาศใน `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definition:** `AccountInfoString` (ประกาศใน `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **client ระดับ low-level (สร้างจาก protobuf):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ดึง property ของบัญชีชนิด string ตาม ID ที่ระบุ (เช่น name, server, currency, company)
* **ทำไมจึงต้องใช้:** ดู property ข้อความของบัญชีเฉพาะรายการโดยไม่ต้องดึงข้อมูลทั้งหมด เหมาะกับการบันทึก log และตั้งค่า
* **ควรใช้เมื่อใด:** ใช้ `account_summary()` เมื่อต้องการหลาย property และใช้เมธอดนี้เมื่อต้องการดูเพียงรายการเดียว

---

## 🎯 จุดประสงค์

ใช้เมธอดนี้เพื่อเรียกดู property ชนิด string ของบัญชีที่ระบุ:

* ดูชื่อเจ้าของบัญชี
* ดูชื่อ trading server
* ดูสกุลเงินของบัญชี (USD, EUR เป็นต้น)
* ดูชื่อโบรกเกอร์/บริษัท
* ตรวจสอบการเชื่อมต่อกับ server
* บันทึกรายละเอียดบัญชีลง log

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [account_info_string - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## รูปแบบเมธอด

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**ข้อความ Request:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**ข้อความ Reply:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์ | Type | คำอธิบาย |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | ตัวระบุ property ที่ต้องการดึง |
| `deadline` | `datetime` (optional) | Deadline ของ gRPC call (เวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

**ตัวเลือก Deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. กำหนด deadline (แนะนำ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. ใช้ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. ไม่กำหนด deadline (ใช้ timeout เริ่มต้นหากตั้งค่าไว้)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์ | ชนิดข้อมูล | ชนิดข้อมูล Python | คำอธิบาย |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str` | ค่าของ property บัญชีที่ร้องขอ |

**ค่าที่ส่งกลับ:** เมธอดจะคืนค่า `str` โดยตรง ซึ่งดึงมาจาก `AccountInfoStringData.requested_value`

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ควรใช้ path ของ enum class แบบเต็มเพื่อให้ระบุ type ได้ชัดเจน:
>
> **แนะนำ:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **ใช้ได้เช่นกัน:** `account_info_pb2.ACCOUNT_CURRENCY` (เข้าถึงโดยตรง)
>
> แนะนำให้ใช้ **รูปแบบเต็ม** เพื่อให้ IDE ช่วยแนะนำโค้ดได้ดีขึ้นและลดความสับสนระหว่าง property แต่ละชนิด

### `AccountInfoStringPropertyType`

ประกาศไว้ใน `mt5-term-api-account-information.proto`

| Constant | Value | คำอธิบาย |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | ชื่อลูกค้า |
| `ACCOUNT_SERVER` | 1 | ชื่อ trade server |
| `ACCOUNT_CURRENCY` | 2 | สกุลเงินของบัญชี (USD, EUR เป็นต้น) |
| `ACCOUNT_COMPANY` | 3 | ชื่อบริษัทที่ให้บริการบัญชีนี้ |

**การใช้งานใน Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# แนะนำให้ใช้ enum class path แบบเต็ม
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# ใช้แบบเข้าถึงโดยตรงได้เช่นกัน แต่ไม่ชัดเจนเท่า
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **แนะนำให้ใช้ account_summary:** หากต้องการหลาย property ให้ใช้ `account_summary()` แทน เพื่อลดการเรียกไปกลับหลายครั้ง
* **ต้องเชื่อมต่อก่อน:** ต้องเรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อนใช้เมธอดนี้
* **รูปแบบสกุลเงิน:** ส่งคืนสกุลเงินเป็นรหัส 3 ตัวอักษร (USD, EUR, GBP เป็นต้น)

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูสกุลเงินของบัญชี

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

        # ดูสกุลเงิน
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"สกุลเงินของบัญชี: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ดูชื่อเจ้าของบัญชี

```python
async def get_account_name(account: MT5Account) -> str:
    """ดูชื่อเจ้าของบัญชี"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# วิธีใช้
name = await get_account_name(account)
print(f"ชื่อบัญชี: {name}")
```

### 3) ดูชื่อ trading server

```python
async def get_server_name(account: MT5Account) -> str:
    """ดูชื่อ trading server"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# วิธีใช้
server = await get_server_name(account)
print(f"เซิร์ฟเวอร์ซื้อขาย: {server}")
```

### 4) ดูชื่อบริษัทโบรกเกอร์

```python
async def get_broker_name(account: MT5Account) -> str:
    """ดูชื่อโบรกเกอร์/บริษัท"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# วิธีใช้
broker = await get_broker_name(account)
print(f"โบรกเกอร์: {broker}")
```

### 5) บันทึกรายละเอียดบัญชี

```python
async def log_account_details(account: MT5Account):
    """บันทึก property ชนิด string ทั้งหมดของบัญชี"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ดึง property ชนิด string ทั้งหมด
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # บันทึกรายละเอียด
    print(f"=" * 50)
    print(f"รายละเอียดบัญชี:")
    print(f"  เจ้าของบัญชี: {name}")
    print(f"  เซิร์ฟเวอร์: {server}")
    print(f"  สกุลเงิน: {currency}")
    print(f"  โบรกเกอร์: {company}")
    print(f"=" * 50)

# วิธีใช้
await log_account_details(account)
```

### 6) ตรวจสอบการเชื่อมต่อกับ server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    ตรวจสอบว่าเชื่อมต่อกับ server ที่คาดไว้หรือไม่

    Args:
        account: MT5Account instance
        expected_server: ชื่อ server ที่คาดว่าจะเชื่อมต่อ

    Returns:
        True หากเชื่อมต่อกับ server ที่ถูกต้อง
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] เชื่อมต่อกับ {server} แต่คาดว่าจะเป็น {expected_server}")
        return False

    print(f"[OK] ยืนยันแล้ว: เชื่อมต่อกับ {server}")
    return True

# วิธีใช้
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) จัดรูปแบบตามสกุลเงิน

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    จัดรูปแบบ balance โดยใช้สัญลักษณ์สกุลเงินของบัญชี

    Args:
        account: MT5Account instance
        balance: จำนวน balance

    Returns:
        ข้อความ balance ที่จัดรูปแบบแล้ว
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # จับคู่รหัสสกุลเงินกับสัญลักษณ์
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # จัดรูปแบบตามสกุลเงิน
    if currency == "JPY":
        # JPY ไม่ใช้หลักทศนิยม
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# วิธีใช้
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"ยอดเงิน: {formatted}")  # Output: Balance: $10000.50
```

### 8) สร้างส่วนหัวของ session

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """ดึงข้อมูล session โดยละเอียดเพื่อบันทึก log"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ดึง property ชนิด string ทั้งหมด
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# วิธีใช้
session = await get_session_info(account)
print(f"เริ่ม session เมื่อ: {session.timestamp}")
print(f"บัญชี: {session.account_name}")
print(f"โบรกเกอร์: {session.broker} ({session.server})")
print(f"สกุลเงิน: {session.currency}")
```

---

## รูปแบบการใช้งานทั่วไป

### ระบุบัญชี

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    สร้างตัวระบุบัญชีที่ไม่ซ้ำกันสำหรับบันทึก log

    Returns:
        ข้อความตัวระบุ: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# วิธีใช้
account_id = await get_account_identifier(account)
print(f"ซื้อขายในชื่อ: {account_id}")
# Output: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### ตรวจสอบสกุลเงิน

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    ตรวจสอบว่าสกุลเงินของบัญชีอยู่ในรายการที่อนุญาตหรือไม่

    Args:
        account: MT5Account instance
        allowed_currencies: รายการรหัสสกุลเงินที่อนุญาต (เช่น ["USD", "EUR"])

    Returns:
        True หากอนุญาตสกุลเงินนี้
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] ไม่อนุญาตสกุลเงิน {currency} สกุลเงินที่อนุญาต: {allowed_currencies}")
        return False

    print(f"[OK] สกุลเงิน {currency} ถูกต้อง")
    return True

# วิธีใช้
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("ไม่รองรับสกุลเงินของบัญชีนี้")
```

### ตรวจสอบสภาพแวดล้อมของเซิร์ฟเวอร์

```python
async def get_environment(account: MT5Account) -> str:
    """
    ระบุสภาพแวดล้อม (production/demo) จากชื่อ server

    Returns:
        "PRODUCTION", "DEMO" หรือ "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# วิธีใช้
env = await get_environment(account)
print(f"สภาพแวดล้อม: {env}")

if env == "PRODUCTION":
    print("[WARNING] กำลังซื้อขายบน PRODUCTION server!")
```

---

## 📚 ดูเพิ่มเติม

* [account_summary](./account_summary.md) - ดู property บัญชีทั้งหมดในครั้งเดียว (แนะนำ)
* [account_info_double](./account_info_double.md) - ดู property บัญชีชนิด double ที่ระบุ
* [account_info_integer](./account_info_integer.md) - ดู property บัญชีชนิด integer ที่ระบุ
