# คู่มืออ้างอิง Return Codes (RetCodes) ของ MT5 - Python

## 🛡️ RetCode คืออะไร?

**RetCode** (Return Code) คือ status code ที่ MT5 terminal ส่งกลับหลังดำเนิน trading operation โดย code นี้ระบุว่าทำสำเร็จหรือเกิด error ด้วยเหตุผลใด

RetCodes **ปรากฏเฉพาะใน trading methods** เพราะมีเพียง trading operations ที่ส่งผ่าน broker และอาจถูกปฏิเสธได้ด้วยหลายเหตุผล (margin ไม่พอ, ราคาไม่ถูกต้อง, ตลาดปิด ฯลฯ)

### ตัวอย่างอย่างย่อ: จัดการ RetCode ให้ถูกต้อง

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# ส่ง order
result = await service.place_order(request)

# ✅ ตรวจสอบ returned_code โดยตรงทุกครั้ง
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ ส่งคำสั่งเทรดสำเร็จ! คำสั่ง #{result.order}")
else:
    print(f"✗ ส่งคำสั่งเทรดไม่สำเร็จ: {get_retcode_message(result.returned_code)}")
    # ตัวอย่าง: "เงินไม่เพียงพอ" (10019) หรือ "ตลาดปิด" (10018)
```

**ประเด็นสำคัญ:** ไม่มี exception หมายความว่า API ทำงานแล้ว แต่ต้อง **ตรวจ RetCode** เพื่อยืนยันว่า **การเทรดสำเร็จหรือไม่**

---

## แหล่งที่มาของ RetCode

RetCodes เป็น **codes มาตรฐานของ MQL5** ซึ่งระบุไว้ในเอกสารทางการของ MetaQuotes:

**เอกสาร MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

codes เหล่านี้:

- **เหมือนกันในทุกภาษา** (C#, Python, Java, Node.js, Go, PHP)
- **สอดคล้องกับ MT5 terminal** — ส่งกลับโดยตรงจาก trading server
- **กำหนดไว้ใน protobuf** — คืนค่าเป็นฟิลด์ `uint32` ชื่อ `returned_code` ในโครงสร้างผลลัพธ์การเทรด
- **มีเป็น Python constants** — กำหนดไว้ใน `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 RetCode ใช้ตรงไหนใน API?

RetCode จะถูกส่งกลับจาก **trading operations ทั้งหมด** ที่แก้ไข positions หรือ orders:

### 1. OrderSend (เปิด Orders)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# ใช้ Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] เปิดคำสั่งแล้ว: #{ticket}")
except ApiError as e:
    # ตรวจว่าเป็น trade error ที่มี RetCode หรือไม่
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"คำอธิบาย: {e.mql_error_trade_description()}")

# ใช้ Service API (ระดับกลาง)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] เปิดคำสั่งแล้ว! Ticket: {result.order}")
else:
    print(f"[X] ส่งคำสั่งไม่สำเร็จ: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (แก้ไข SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# ใช้ Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] แก้ไข SL/TP สำเร็จ")
except ApiError as e:
    print(f"[X] แก้ไขไม่สำเร็จ: {e.mql_error_trade_description()}")

# ใช้ Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] แก้ไข SL/TP สำเร็จ")
else:
    print(f"[X] แก้ไขไม่สำเร็จ: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (ปิด Positions)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# ใช้ Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] ปิด Position แล้ว")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position ปิดไปแล้ว")
    else:
        print(f"[X] ปิดไม่สำเร็จ: {e}")

# ใช้ Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] ปิด Position แล้ว")
```

---

## 👁️ ทำไม RetCode จึงมีเฉพาะใน Trading Methods?

**Informational methods** (อ่านราคา, symbols, balance) **ไม่คืน RetCode** เพราะ:

- ไม่ได้ส่งผ่าน broker
- ไม่สามารถถูก “ปฏิเสธ” ได้ — มีข้อมูลให้ หรือเกิด gRPC error
- ทำงานกับข้อมูลใน terminal ที่เชื่อมต่ออยู่

**Trading methods** คืน RetCode เพราะ:

- request ถูกส่งไปยัง broker ผ่าน trading server
- broker ตรวจสอบ margin, กฎของ symbol, เวลาทำการ และ limits
- broker อาจปฏิเสธ request ได้จากหลายสิบสาเหตุ
- แต่ละสาเหตุมี code เฉพาะของตัวเอง

---

## รายการ RetCode ทั้งหมด

### Codes เมื่อสำเร็จ

| รหัส | Python Constant | คำอธิบาย | ส่งกลับเมื่อใด |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **ดำเนิน request สำเร็จ** | เปิด/ปิด market order แล้ว |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **ดำเนินการบางส่วน** | ทำรายการได้เพียงบางส่วนของ volume |
| **10008** | `TRADE_RETCODE_PLACED` | **วาง pending order แล้ว** | วาง Limit/Stop order แล้ว |

### Codes Requote (แนะนำให้ลองใหม่)

| รหัส | Python Constant | คำอธิบาย | การดำเนินการ |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | ราคาเปลี่ยน ให้ส่ง request อีกครั้ง |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **ราคาเปลี่ยน** | คล้าย requote ให้ลองใหม่ |

**ฟังก์ชันช่วย:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # ลองใหม่ด้วยราคาที่อัปเดตแล้ว
    pass
```

### ⚠️ Errors จากการตรวจสอบ Request

| รหัส | Python Constant | คำอธิบาย | สาเหตุที่พบบ่อย |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **request ไม่ถูกต้อง** | พารามิเตอร์ไม่ถูกต้อง |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **volume ไม่ถูกต้อง** | Volume < MinVolume หรือ > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **ราคาไม่ถูกต้อง** | ราคาไม่ตรงตามกฎของ symbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **stops ไม่ถูกต้อง** | SL/TP ใกล้ราคามากเกินไป (ตรวจ StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **วันหมดอายุไม่ถูกต้อง** | เวลา expiration ไม่ถูกต้อง |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **ประเภทการ fill order ไม่ถูกต้อง** | ไม่อนุญาต fill type นี้ |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **ประเภท order ไม่ถูกต้อง** | symbol ไม่อนุญาต order type นี้ |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **volume สำหรับปิดไม่ถูกต้อง** | volume ที่ปิดมากกว่า volume ของ position |

### 🚫 ข้อจำกัดการเทรด

| รหัส | Python Constant | คำอธิบาย | เหตุผล |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **ปิดการเทรด** | symbol นี้ไม่อนุญาตให้เทรด |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **ตลาดปิด** | อยู่นอกเวลาทำการ |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **server ปิดการเทรดอัตโนมัติ** | server ปิด auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **client ปิดการเทรดอัตโนมัติ** | terminal ปิด auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **ใช้ได้เฉพาะบัญชีจริง** | ใช้ action นี้บน demo ไม่ได้ |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **อนุญาตเฉพาะ position long** | ไม่อนุญาต position short |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **อนุญาตเฉพาะ position short** | ไม่อนุญาต position long |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **อนุญาตเฉพาะการปิด position** | ไม่อนุญาตเปิด positions ใหม่ |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **ปิด position ได้ตามกฎ FIFO เท่านั้น** | broker บังคับใช้กฎ FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **ไม่อนุญาต positions ฝั่งตรงข้าม** | ปิดการใช้ hedging |

### 💰 ขีดจำกัด Resources

| รหัส | Python Constant | คำอธิบาย | วิธีแก้ |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **เงินไม่เพียงพอ** | ตรวจ free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **ถึงขีดจำกัด pending orders** | ปิด pending orders บางรายการ |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **ถึงขีดจำกัด volume** | ลด volume ของ position |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **ถึงขีดจำกัด positions** | ปิด positions บางรายการ |

### 🔄 ปัญหาทางเทคนิค (ลองใหม่ได้)

| รหัส | Python Constant | คำอธิบาย | ลองใหม่ได้หรือไม่ |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **เกิด error ระหว่างประมวลผล** | ไม่ได้ |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **request หมดเวลา** | ได้ |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **ไม่มี quotes** | ได้ |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **ส่ง requests ถี่เกินไป** | ได้ (เว้นช่วงก่อน) |
| **10028** | `TRADE_RETCODE_LOCKED` | **กำลังประมวลผล request อยู่** | ได้ |
| **10029** | `TRADE_RETCODE_FROZEN` | **order หรือ position ถูก freeze** | ได้ |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **ไม่มีการเชื่อมต่อ** | ได้ |

**ฟังก์ชันช่วย:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # ลองใหม่ได้อย่างปลอดภัยโดยเพิ่มช่วงเวลารอแบบ exponential backoff
    await asyncio.sleep(2)
    # ลองทำ operation อีกครั้ง...
```

### การจัดการ State

| รหัส | Python Constant | คำอธิบาย | ความหมาย |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **สถานะ Order เปลี่ยนแล้ว** | Order ถูกแก้ไข/ปิดไปแล้ว |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **ไม่มีการเปลี่ยนแปลง** | พารามิเตอร์ใหม่เหมือนกับค่าปัจจุบัน |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **ปิด Position แล้ว** | ไม่มี position นี้อยู่ |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **มี close order อยู่แล้ว** | ปิดเกิน volume ของ position ไม่ได้ |

### ❌ Codes เมื่อถูกปฏิเสธ

| รหัส | Python Constant | คำอธิบาย | เหตุผล |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request ถูกปฏิเสธ** | broker ปฏิเสธ |
| **10007** | `TRADE_RETCODE_CANCEL` | **ยกเลิก request แล้ว** | ผู้เทรดยกเลิก |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **ปฏิเสธการเปิดใช้งาน pending order** | ปฏิเสธและยกเลิกการเปิดใช้งาน |

---

## ตัวจัดการ Errors แบบรวมศูนย์ (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 มี module จัดการ errors แบบรวมศูนย์** เพื่อให้ทำงานกับ RetCodes ได้ง่ายขึ้น

แทนที่จะตรวจ return codes และเขียนข้อความ error เอง คุณสามารถใช้ helper functions ที่มีมาให้ใน `package/MetaRpcMT5/helpers/errors.py`:

### ภายในมีอะไรบ้าง

module นี้ประกอบด้วย:

- **RetCode constants ทั้งหมด** (เช่น `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **ฟังก์ชัน helper** สำหรับตรวจ return codes (`is_retcode_success`, `is_retcode_requote` ฯลฯ)

- **ข้อความ error ที่อ่านเข้าใจง่าย** สำหรับ RetCodes ทั้งหมด

- **ตรรกะจัดการ errors ที่เตรียมไว้แล้ว** สำหรับสถานการณ์ทั่วไป

### ทำไมจึงควรใช้?

✅ **ไม่ต้องใช้ magic numbers** — ใช้ constants ที่มีชื่อแทน `10009`, `10019`

✅ **คำอธิบาย error อัตโนมัติ** — รับข้อความที่อ่านเข้าใจง่ายสำหรับ RetCode ใดก็ได้

✅ **จัดหมวดหมู่อย่างชาญฉลาด** — แยก requotes, errors ที่ลองใหม่ได้ ฯลฯ ได้ง่าย

✅ **จัดการ errors ได้สม่ำเสมอ** — ใช้ตรรกะเดียวกันทั่วทั้งโปรเจกต์

### ควรตรวจ RetCode โดยตรงเมื่อใด

**สำคัญมาก:** คุณ **ต้องตรวจสอบ** `returned_code` หลังทุก trading operation:

```python
# ❌ ผิด — แค่จับ exceptions ยังไม่เพียงพอ!
try:
    result = await service.place_order(request)
    print(f"วางคำสั่งแล้ว: {result.order}")  # ← ไม่ได้หมายความว่าทำรายการสำเร็จ!
except ApiError as e:
    print(f"Error: {e}")

# ✅ ถูกต้อง — ตรวจ returned_code ทุกครั้ง
try:
    result = await service.place_order(request)

    # ต้องตรวจ RetCode โดยตรง
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ วางคำสั่งแล้ว: {result.order}")
    else:
        print(f"✗ ส่งคำสั่งไม่สำเร็จ: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API error: {e}")
```

**เพราะอะไร?**

- ไม่มี exception หมายถึง **API call สำเร็จ** (เชื่อมต่อได้และ terminal ตอบกลับ)

- แต่ **ไม่ได้** หมายความว่า **การเทรดสำเร็จ** (broker อาจปฏิเสธคำสั่ง)

- คุณต้องตรวจ `returned_code` เพื่อทราบ **ผลการเทรดจริง**

---

## Helper Functions ของ Python

module `package/MetaRpcMT5/helpers/errors.py` มี helper functions สำหรับจัดการ RetCodes:

### is_retcode_success()

ตรวจว่า RetCode ระบุว่าดำเนินการเทรดสำเร็จหรือไม่

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# วิธีใช้
if is_retcode_success(result.returned_code):
    print("เทรดสำเร็จ!")

# คืนค่า True เฉพาะเมื่อ retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

ตรวจว่า RetCode ระบุว่าราคาเปลี่ยน (requote) หรือไม่ — สามารถลองใหม่ได้ทันทีอย่างปลอดภัย

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# วิธีใช้
if is_retcode_requote(result.returned_code):
    print("ราคาเปลี่ยน กำลังลองใหม่...")
    # ลองใหม่ด้วยราคาที่อัปเดตแล้ว

# คืนค่า True เมื่อเป็น 10004 หรือ 10020
```

### is_retcode_retryable()

ตรวจว่า RetCode ระบุ temporary error หรือไม่ — สามารถลองใหม่หลังเว้นช่วงได้อย่างปลอดภัย

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# วิธีใช้
if is_retcode_retryable(result.returned_code):
    # errors เหล่านี้เกิดขึ้นชั่วคราว ให้ลองใหม่หลังเว้นช่วง
    await asyncio.sleep(2)
    # ลองทำ operation อีกครั้ง

# คืนค่า True สำหรับ: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

คืนคำอธิบายที่อ่านเข้าใจง่ายสำหรับ RetCode ใดก็ได้

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# วิธีใช้
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# คืนคำอธิบายที่อ่านเข้าใจง่ายสำหรับ RetCode ใดก็ได้
```

### check_retcode()

พิมพ์ข้อความที่จัดรูปแบบพร้อมคำแนะนำ และคืนค่า `True` หากสำเร็จ

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# วิธีใช้
result = await service.place_order(request)
if check_retcode(result.returned_code, "คำสั่ง placement"):
    print(f"หมายเลข Ticket ของ คำสั่ง: {result.order}")

# พิมพ์ข้อความที่จัดรูปแบบและคำแนะนำที่เป็นประโยชน์สำหรับ errors ที่พบบ่อย
```

---

## ตัวอย่างการใช้งาน

### ตัวอย่างที่ 1: ส่ง Order พื้นฐานและตรวจ RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # สร้าง MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # เชื่อมต่อกับ MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # สร้าง service และ sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # ส่ง buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # ตรวจ RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] เปิด คำสั่ง สำเร็จ!")
            print(f"   Ticket: #{result.order}")
            print(f"   ปริมาณ: {result.volume:.2f} lots")
            print(f"   ราคา: {result.price:.5f}")
        else:
            print(f"[X] ส่งคำสั่งไม่สำเร็จ!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   คำอธิบาย: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### ตัวอย่างที่ 2: จัดการ Errors ที่พบบ่อย (if/elif Statement)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] เปิด คำสั่ง #{ticket} แล้ว")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] เงินไม่เพียงพอ!")
        print("   วิธีแก้: ลด volume หรือเพิ่ม margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] ตลาดปิด")
        print("   วิธีแก้: ลองใหม่ในเวลาทำการ")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP ใกล้ราคาตลาดเกินไป")
        print("   วิธีแก้: เพิ่มระยะห่าง (ตรวจ StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] volume ไม่ถูกต้อง")
        # อ่านขีดจำกัดของ symbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   ต่ำสุด: {symbol_info.volume_min:.2f}, "
              f"สูงสุด: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] ราคาเปลี่ยน กำลังลองใหม่...")
        await asyncio.sleep(0.1)
        # ลองส่ง order อีกครั้ง

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### ตัวอย่างที่ 3: ตรรกะการลองใหม่เมื่อเกิดข้อผิดพลาดชั่วคราว

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """ส่ง order พร้อมตรรกะการลองใหม่อัตโนมัติ"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # สำเร็จ
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — ลองใหม่ทันที
            if is_retcode_requote(retcode):
                print(f"เกิด Requote ในครั้งที่ {attempt} กำลังลองใหม่...")
                await asyncio.sleep(0.1)
                continue

            # error ที่ลองใหม่ได้ — เพิ่มช่วงเวลารอแบบ exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"เกิด error ชั่วคราวในครั้งที่ {attempt}, "
                      f"รอ {wait_time} วินาที...")
                await asyncio.sleep(wait_time)
                continue

            # error ถาวร — หยุดลองใหม่
            raise RuntimeError(
                f"เกิด error ถาวร: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # error อื่น ๆ (เครือข่าย ฯลฯ)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# วิธีใช้
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"วางคำสั่งแล้ว: #{ticket}")
except Exception as e:
    print(f"วางคำสั่งไม่สำเร็จ: {e}")
```

### ตัวอย่างที่ 4: ใช้ check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode พิมพ์ข้อความที่จัดรูปแบบและคืน True เมื่อสำเร็จ
if check_retcode(result.returned_code, "คำสั่ง placement"):
    print(f"Ticket ของคำสั่ง: {result.order}")

# Output on success:
#   [OK] Order placement successful (RetCode: 10009)

# Output on failure (e.g., market closed):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### ตัวอย่างที่ 5: แก้ไข SL/TP พร้อมตรวจสอบความถูกต้อง

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] อัปเดต SL/TP สำเร็จ")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP ใหม่เหมือนค่าเดิม — ไม่มีการดำเนินการ")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position ถูกปิดไปแล้วโดย SL/TP หรือปิดด้วยตนเอง")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] ระยะ SL/TP ไม่ถูกต้อง")
        # อ่าน stop level ของ symbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   ระยะต่ำสุด: {symbol_info.spread} points")

    else:
        print(f"[X] แก้ไขไม่สำเร็จ: {get_retcode_message(retcode)}")
```

---

## แนวทางปฏิบัติที่ดี

### ควรทำ:

1. **ตรวจ returned_code ทุกครั้ง** หลัง trading operations
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # สำเร็จ
       pass
   ```

2. **ใช้ helper functions** เพื่อให้โค้ดอ่านง่าย
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **ลองใหม่เมื่อเกิด requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # ลองใหม่ด้วยราคาที่อัปเดตแล้ว
       pass
   ```

4. **ตรวจ margin ก่อนเทรด** เพื่อหลีกเลี่ยง code 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margin ไม่เพียงพอ!")
   ```

### ❌ ไม่ควรทำ:

1. **อย่ามองข้าม returned_code** — แค่จับ exceptions อย่างเดียวยังไม่พอ!
   ```python
   # ❌ ผิด — อันตราย! ดูเหมือนสำเร็จ แต่การเทรดอาจล้มเหลว!
   try:
       result = await service.place_order(request)
       print(f"คำสั่ง: {result.order}")  # ← ไม่ถูกต้อง! ค่านี้อาจเป็น 0 หากเทรดไม่สำเร็จ
       # ไม่ตรวจ RetCode อาจทำให้ไม่รู้ว่ารายการล้มเหลว!
   except ApiError:
       pass

   # ✅ ถูกต้อง — ตรวจ returned_code ทุกครั้ง
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # ตอนนี้ยืนยันได้แล้วว่าเทรดสำเร็จ
           print(f"คำสั่ง: {result.order}")
       else:
           # เทรดไม่สำเร็จ — จัดการ error
           print(f"ไม่สำเร็จ: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # จัดการ API/connection error
        print(f"API error: {e}")
   ```

2. **อย่าใช้ magic numbers** — ให้ใช้ constants
   ```python
   # ไม่ถูกต้อง:
   if retcode == 10009: ...

   # ถูกต้อง:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **อย่าลองใหม่เมื่อเกิด errors ถาวร** (margin ไม่พอ, ตลาดปิด)
   ```python
   # ใช้ is_retcode_retryable() เพื่อตรวจสอบ
   if is_retcode_retryable(retcode):
       # ลองใหม่ได้อย่างปลอดภัย
       pass
   ```

4. **อย่าสรุปว่าไม่มี exception = สำเร็จ**
   ```python
   # ต้องตรวจทั้ง exception และ RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
           # จัดการ error
       pass
   ```

---

## ℹ️ ตารางอ้างอิงฉบับย่อ

| หมวดหมู่ | RetCodes | การดำเนินการ |
|----------|----------|--------|
| **สำเร็จ** | 10008, 10009, 10010 | ทำงานต่อได้ตามปกติ |
| **Requote** | 10004, 10020 | ลองใหม่ทันที |
| **ชั่วคราว** | 10012, 10021, 10024, 10028, 10029, 10031 | ลองใหม่หลังเว้นช่วง |
| **ตรวจสอบความถูกต้อง** | 10013-10016, 10022, 10030, 10035, 10038 | แก้ไขพารามิเตอร์ |
| **ข้อจำกัด** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | ตรวจเงื่อนไขการเทรด |
| **ขีดจำกัด** | 10019, 10033, 10034, 10040 | ลด volume/จำนวน positions |
| **สถานะ** | 10023, 10025, 10036, 10039 | ตรวจสอบสถานะปัจจุบัน |
| **ปฏิเสธ** | 10006, 10007, 10041 | ตรวจสอบ request |
| **ทางเทคนิค** | 10011 | ติดต่อฝ่ายสนับสนุน |

---

## รายการ Constants

RetCode constants ทั้งหมดกำหนดไว้ใน `package/MetaRpcMT5/helpers/errors.py`:

```python
# codes เมื่อสำเร็จ
TRADE_RETCODE_SUCCESS = 0           # สำเร็จ (ค่า generic ซึ่งไม่ค่อยใช้ — แนะนำ DONE)
TRADE_RETCODE_DONE = 10009          # ดำเนิน request สำเร็จ
TRADE_RETCODE_DONE_PARTIAL = 10010  # ดำเนินการ request ได้เพียงบางส่วน
TRADE_RETCODE_PLACED = 10008        # วางคำสั่งแล้ว (เปิดใช้งาน pending order)

# codes Requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (ราคาเปลี่ยน ต้องลองใหม่)
TRADE_RETCODE_PRICE_CHANGED = 10020 # ราคาเปลี่ยน (ความหมายเดียวกับ requote)

# codes เมื่อ request ถูกปฏิเสธ
TRADE_RETCODE_REJECT = 10006        # server ปฏิเสธ request
TRADE_RETCODE_CANCEL = 10007        # ผู้เทรดยกเลิก request
TRADE_RETCODE_INVALID_REQUEST = 10013       # request ไม่ถูกต้อง
TRADE_RETCODE_INVALID_VOLUME = 10014        # volume ใน request ไม่ถูกต้อง
TRADE_RETCODE_INVALID_PRICE = 10015         # ราคาใน request ไม่ถูกต้อง
TRADE_RETCODE_INVALID_STOPS = 10016         # stops ไม่ถูกต้อง (SL/TP ใกล้ราคามากเกินไป)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # วันหมดอายุของ order ไม่ถูกต้อง
TRADE_RETCODE_INVALID_FILL = 10030          # ประเภทการ fill order ไม่ถูกต้อง
TRADE_RETCODE_INVALID_ORDER = 10035         # ประเภท order ไม่ถูกต้องหรือไม่ได้รับอนุญาต
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # volume สำหรับปิดไม่ถูกต้อง

# alias เพื่อรองรับเวอร์ชันก่อนหน้า
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# codes ข้อจำกัดการเทรด
TRADE_RETCODE_TRADE_DISABLED = 10017    # ปิดการเทรด
TRADE_RETCODE_MARKET_CLOSED = 10018     # ตลาดปิด
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # server ปิด auto-trading
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # client terminal ปิด auto-trading
TRADE_RETCODE_ONLY_REAL = 10032         # operation นี้ใช้ได้เฉพาะบัญชี live
TRADE_RETCODE_LONG_ONLY = 10042         # อนุญาตเฉพาะ positions long
TRADE_RETCODE_SHORT_ONLY = 10043        # อนุญาตเฉพาะ positions short
TRADE_RETCODE_CLOSE_ONLY = 10044        # อนุญาตเฉพาะ operations ปิด position
TRADE_RETCODE_FIFO_CLOSE = 10045        # ปิด position ได้ตามกฎ FIFO เท่านั้น
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # ไม่อนุญาต positions ฝั่งตรงข้าม (ปิด hedging)

# codes ขีดจำกัด resources
TRADE_RETCODE_NO_MONEY = 10019          # เงินไม่พอ (margin ไม่เพียงพอ)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # จำนวน pending orders ถึงขีดจำกัด
TRADE_RETCODE_LIMIT_VOLUME = 10034      # volume ของ orders และ positions ถึงขีดจำกัด
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # จำนวน positions ที่เปิดอยู่ถึงขีดจำกัด

# codes ปัญหาทางเทคนิค
TRADE_RETCODE_ERROR = 10011             # เกิด error ระหว่างประมวลผล request
TRADE_RETCODE_TIMEOUT = 10012           # request ถูกยกเลิกเพราะหมดเวลา
TRADE_RETCODE_NO_QUOTES = 10021         # ไม่มี quotes สำหรับประมวลผล request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # ส่ง requests ถี่เกินไป
TRADE_RETCODE_LOCKED = 10028            # request ถูกล็อกระหว่างประมวลผล
TRADE_RETCODE_FROZEN = 10029            # order หรือ position ถูก freeze
TRADE_RETCODE_NO_CONNECTION = 10031     # ไม่มีการเชื่อมต่อกับ trade server

# aliases เพื่อรองรับเวอร์ชันก่อนหน้า
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# codes การจัดการ state
TRADE_RETCODE_ORDER_CHANGED = 10023     # สถานะ คำสั่ง เปลี่ยนระหว่าง request
TRADE_RETCODE_NO_CHANGES = 10025        # ไม่มีการเปลี่ยนแปลงใน request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position ที่มี ID นี้ถูกปิดไปแล้ว
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # มี close order ของ position นี้อยู่แล้ว
TRADE_RETCODE_REJECT_CANCEL = 10041     # ปฏิเสธและยกเลิกการเปิดใช้งาน pending order
```


## ไม่ทราบผลการเทรด (transport failure)

trade call — `order_send`, `order_modify`, `order_close` — อาจล้มเหลวที่ระดับ **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` หรือ `INTERNAL`) **หลังจาก request อาจไปถึง terminal แล้ว** หากส่งซ้ำอาจเกิดรายการเทรด **ซ้ำ** ดังนั้น SDK จึง **ไม่** retry ให้โดยอัตโนมัติ แต่จะ raise `TradeOutcomeUnknownError` แทน ส่วน calls ที่ไม่ใช่การเทรด (อ่านข้อมูลอย่างเดียว) ยังคง retry/reconnect ให้อย่างโปร่งใส

`TradeOutcomeUnknownError` เป็นทั้ง `ApiError` (โดย `error_code` คือ `"TRADE_OUTCOME_UNKNOWN"`) และ `grpc.aio.AioRpcError` ซึ่งมีสถานะ transport เดิมอยู่ใน `code()` / `details()` ดังนั้นทั้ง `except ApiError` และ `except grpc.RpcError` จึงจับ error นี้ได้ ส่วน attribute `operation` ระบุชื่อ call ที่ล้มเหลว

**อย่าส่งซ้ำโดยไม่ตรวจสอบก่อน** order อาจทำงานไปแล้วหรือยังไม่ทำงาน ให้ตรวจสอบสถานะจริงก่อน (`order_history`, `opened_orders`) และส่งซ้ำเฉพาะเมื่อยืนยันแล้วว่ารายการเทรดยังไม่เกิดขึ้น

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport ล้มเหลวหลังจาก request อาจถึง terminal แล้ว — ห้ามส่งซ้ำ
    # ตรวจสอบด้วย order_history / opened_orders ก่อนลองใหม่
    print(f"ไม่ทราบผลลัพธ์ของ {e.operation}: {e.code()} {e.details()}")
```
