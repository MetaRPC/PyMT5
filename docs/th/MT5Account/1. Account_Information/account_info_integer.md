# ดึง Property ชนิด Integer ของบัญชี

> **Request:** ดึง property ของบัญชีชนิด integer ที่ระบุจาก terminal **MT5** โดยใช้ property identifier

**ข้อมูล API:**

* **Low-level API:** `MT5Account.account_info_integer(...)` (ประกาศใน `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definition:** `AccountInfoInteger` (ประกาศใน `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **client ระดับ low-level (สร้างจาก protobuf):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ดึง property ของบัญชีชนิด integer ตาม ID ที่ระบุ (เช่น login, leverage, trade mode)
* **ทำไมจึงต้องใช้:** ดูการตั้งค่าบัญชีเฉพาะรายการโดยไม่ต้องดึงข้อมูลทั้งหมด เหมาะกับการตรวจสอบ configuration
* **ควรใช้เมื่อใด:** ใช้ `account_summary()` เมื่อต้องการหลาย property และใช้เมธอดนี้เมื่อต้องการดูเพียงรายการเดียว

---

## 🎯 จุดประสงค์

ใช้เมธอดนี้เพื่อเรียกดู property ชนิด integer ของบัญชีที่ระบุ:

* ดูหมายเลข login ของบัญชี
* ตรวจสอบ leverage ของบัญชี
* ตรวจสอบสิทธิ์ซื้อขาย (อนุญาตให้ซื้อขายและอนุญาต Expert Advisor)
* ตรวจสอบโหมดบัญชี (demo/real/contest)
* ดูจำนวน pending order สูงสุดที่อนุญาต
* ตรวจสอบโหมดคำนวณ margin
* ตรวจสอบการตั้งค่า FIFO close และ hedge

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [account_info_integer - วิธีการทำงาน](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## รูปแบบเมธอด

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**ข้อความ Request:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**ข้อความ Reply:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์ | Type | คำอธิบาย |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | ตัวระบุ property ที่ต้องการดึง |
| `deadline` | `datetime` (optional) | Deadline ของ gRPC call (เวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

**ตัวเลือก Deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. กำหนด deadline (แนะนำ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. ใช้ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. ไม่กำหนด deadline (ใช้ timeout เริ่มต้นหากตั้งค่าไว้)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์ | ชนิดข้อมูล | ชนิดข้อมูล Python | คำอธิบาย |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int` | ค่าของ property บัญชีที่ร้องขอ |

**ค่าที่ส่งกลับ:** เมธอดจะคืนค่า `int` โดยตรง ซึ่งดึงมาจาก `AccountInfoIntegerData.requested_value`

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ตารางใช้ชื่อ constant แบบย่อเพื่อให้อ่านง่าย
> ในโค้ด Python ใช้ได้ทั้งรูปแบบเต็มและแบบย่อ:
>
> **รูปแบบเต็ม:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **รูปแบบย่อ:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> ทั้งสองรูปแบบใช้ได้กับ Python protobuf โดยแนะนำให้ใช้ **รูปแบบย่อ** เพื่อความกระชับ

### `AccountInfoIntegerPropertyType`

ประกาศไว้ใน `mt5-term-api-account-information.proto`

| Constant | Value | คำอธิบาย |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | หมายเลขบัญชี |
| `ACCOUNT_TRADE_MODE` | 1 | โหมดซื้อขายของบัญชี (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | leverage ของบัญชี |
| `ACCOUNT_LIMIT_ORDERS` | 3 | จำนวน pending order ที่เปิดค้างได้สูงสุด |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | โหมดกำหนด margin ขั้นต่ำที่อนุญาต |
| `ACCOUNT_TRADE_ALLOWED` | 5 | สถานะการอนุญาตซื้อขายของบัญชีปัจจุบัน |
| `ACCOUNT_TRADE_EXPERT` | 6 | สถานะการอนุญาตให้ Expert Advisor ซื้อขาย |
| `ACCOUNT_MARGIN_MODE` | 7 | โหมดคำนวณ margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | จำนวนหลักทศนิยมของสกุลเงินบัญชี |
| `ACCOUNT_FIFO_CLOSE` | 9 | flag ที่ระบุว่าปิด position ได้ตามกฎ FIFO เท่านั้น |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | อนุญาตให้ทำ hedging |

**การใช้งานใน Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# เข้าถึง constant โดยตรง
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# หรือใช้ชื่อ enum แบบเต็ม
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** All `MT5Account` methods have built-in protection against transient gRPC errors with automatic reconnection via `execute_with_reconnect`.
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ จนกว่าจะหมดเวลา timeout ของ server
* **แนะนำให้ใช้ account_summary:** หากต้องการหลาย property ให้ใช้ `account_summary()` แทน เพื่อลดการเรียกไปกลับหลายครั้ง
* **ต้องเชื่อมต่อก่อน:** ต้องเรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อนใช้เมธอดนี้
* **ค่า Boolean:** property เช่น `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` ส่งคืน 1 (true) หรือ 0 (false)
* **ความปลอดภัยเมื่อติดต่อหลาย Thread:** สามารถเรียก async method ทุกตัวพร้อมกันจากหลาย asyncio task ได้อย่างปลอดภัย.
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้โดยอัตโนมัติ
  หากต้องการกำหนดเอง (เช่น ในกรณี streaming) ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู leverage ของบัญชี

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

        # ดู leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"เลเวอเรจของบัญชี: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ดูหมายเลข login ของบัญชี

```python
async def get_account_login(account: MT5Account) -> int:
    """ดูหมายเลข login ของบัญชี"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# วิธีใช้
login = await get_account_login(account)
print(f"หมายเลข หมายเลขบัญชี ของบัญชี: {login}")
```

### 3) ตรวจสอบว่าอนุญาตให้ซื้อขายหรือไม่

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    ตรวจสอบว่าบัญชีนี้ได้รับอนุญาตให้ซื้อขายหรือไม่

    Returns:
        True หากได้รับอนุญาตให้ซื้อขาย มิฉะนั้นเป็น False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # ส่งคืน 1 (true) หรือ 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] อนุญาตให้ซื้อขาย")
    else:
        print("[ERROR] ปิดการซื้อขายไว้")

    return is_allowed

# วิธีใช้
if await is_trading_allowed(account):
    # ส่งคำสั่งซื้อขาย
    pass
else:
    print("บัญชีนี้ไม่สามารถซื้อขายได้")
```

### 4) ตรวจสอบสิทธิ์ของ Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """ตรวจสอบว่าอนุญาตให้ Expert Advisor ซื้อขายหรือไม่"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# วิธีใช้
if await is_ea_allowed(account):
    print("[OK] Expert Advisor สามารถซื้อขายได้")
else:
    print("[ERROR] ปิดการซื้อขายของ Expert Advisor ไว้")
```

### 5) ดูจำนวน pending order สูงสุดที่อนุญาต

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """ดูจำนวน pending order สูงสุดที่อนุญาต"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# วิธีใช้
max_orders = await get_max_pending_orders(account)
print(f"จำนวน pending order สูงสุด: {max_orders}")

if max_orders == 0:
    print("[WARNING] ไม่มีการจำกัดจำนวน pending order (หรือไม่จำกัด)")
```

### 6) ตรวจสอบประเภทบัญชี (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Get account trade mode.

    Returns:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # แปลงเป็นชื่อที่อ่านเข้าใจง่าย
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"ประเภทบัญชี: {mode_name}")

    return mode_name

# วิธีใช้
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] กำลังใช้บัญชี demo")
elif account_type == "REAL":
    print("[CRITICAL] กำลังใช้บัญชีจริง โปรดใช้ความระมัดระวัง!")
```

### 7) ตรวจสอบการตั้งค่า hedging

```python
async def check_hedging_settings(account: MT5Account):
    """ตรวจสอบว่าเปิดใช้ hedging และ การปิดแบบ FIFO หรือไม่"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ตรวจสอบว่าอนุญาต hedging หรือไม่
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # ตรวจสอบกฎการปิดตาม FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"การตั้งค่า Hedging:")
    print(f"  อนุญาต Hedging: {'Yes' if hedge_allowed else 'No'}")
    print(f"  การปิดแบบ FIFO: {'เปิดใช้งาน' if fifo_close else 'ปิดใช้งาน'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# วิธีใช้
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] เปิด position คนละทิศทางใน symbol เดียวกันได้")
else:
    print("[INFO] ทำ hedge ไม่ได้ ใช้ได้เฉพาะโหมด netting")
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจสอบก่อนซื้อขาย

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    ตรวจสอบว่าบัญชีพร้อมซื้อขายหรือไม่

    Returns:
        True หากบัญชีพร้อมซื้อขาย
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ตรวจสอบว่าอนุญาตให้ซื้อขายหรือไม่
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] ปิดการซื้อขายในบัญชีนี้ไว้")
        return False

    # ตรวจสอบว่า leverage อยู่ในระดับเหมาะสม
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] ตั้งค่า leverage ไม่ถูกต้อง")
        return False

    print(f"[OK] บัญชีพร้อมซื้อขาย (เลเวอเรจ: 1:{leverage})")
    return True
```

### ตรวจสอบประเภทบัญชี

```python
async def require_demo_account(account: MT5Account):
    """ตรวจสอบให้แน่ใจว่ากำลังใช้บัญชี demo (เพื่อความปลอดภัย)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! ปัจจุบัน mode: {trade_mode}"
        )

    print("[OK] ยืนยันแล้ว: กำลังใช้บัญชี DEMO")
```

---

## 📚 ดูเพิ่มเติม

* [account_summary](./account_summary.md) - ดู property บัญชีทั้งหมดในครั้งเดียว (แนะนำ)
* [account_info_double](./account_info_double.md) - ดู property บัญชีชนิด double ที่ระบุ
* [account_info_string](./account_info_string.md) - ดู property บัญชีชนิด string ที่ระบุ
