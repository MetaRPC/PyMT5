# ดึงประวัติ Order

> **request:** ดึงข้อมูล order ย้อนหลังในช่วงเวลาที่กำหนด พร้อมรองรับการแบ่งหน้า

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.order_history(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **นิยาม Proto:** `OrderHistory` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 8 enum รวม 66 constant (input 1 รายการ, output 7 รายการ)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึง order และ deal ย้อนหลังในช่วงเวลาที่กำหนด พร้อมเรียงลำดับและแบ่งหน้า
* **ใช้ทำไม** ใช้วิเคราะห์ประวัติการเทรด คำนวณสถิติ และตรวจสอบ order
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการประวัติ order หากต้องการ position ที่ปิดแล้วให้ใช้ `positions_history()`

---

## 🎯 จุดประสงค์

ใช้ดึงข้อมูลการเทรดย้อนหลัง เช่น:

* ดู order และ deal ในช่วงวันที่ระบุ
* วิเคราะห์ผลการเทรด
* คำนวณสถิติกำไร/ขาดทุน
* ตรวจสอบกิจกรรมการเทรด
* ส่งออกประวัติการเทรด
* รองรับการแบ่งหน้าเมื่อมีข้อมูลจำนวนมาก

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [order_history - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## รูปแบบเมธอด

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**ข้อความ request:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**ข้อความ Reply:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์       | ประเภท                                 | คำอธิบาย                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (required)                | เวลาเริ่มต้นของช่วง history (เวลา server)           |
| `to_dt`         | `datetime` (required)                | เวลาสิ้นสุดของช่วง history (เวลา server)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Sort mode (by time หรือ ticket ID)           |
| `page_number`   | `int` (optional)                     | หมายเลขหน้าสำหรับแบ่งหน้า (ค่าเริ่มต้น 0)               |
| `items_per_page`| `int` (optional)                     | จำนวนรายการต่อหน้า (ค่าเริ่มต้น 0 = ทั้งหมด)                     |
| `deadline`      | `datetime` (optional)                | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)            |
| `cancellation_event` | `asyncio.Event` (optional)      | Event สำหรับยกเลิกการทำงาน                        |

**วิธีใช้:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดูประวัติย้อนหลัง 7 วัน
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ ข้อมูลขาออก - `OrdersHistoryData`

| ฟิลด์           | ประเภท                    | Python Type           | คำอธิบาย                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | รวม number of records (all pages)      |
| `pageNumber`    | `int32`                 | `int`                 | Current page number                      |
| `itemsPerPage`  | `int32`                 | `int`                 | จำนวนรายการต่อหน้า                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | รายการ order/deal ในประวัติ    |
| `next_page_token` | `string`              | `str`                 | cursor สำหรับหน้าถัดไป (ว่างเมื่อเป็นหน้าสุดท้าย) |

**ข้อมูล `HistoryData` แต่ละรายการประกอบด้วย:**

| ฟิลด์           | ประเภท               | คำอธิบาย                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | index ในชุดผลลัพธ์                              |
| `history_order` | `OrderHistoryData` | คำสั่ง details (หากมี)                        |
| `history_deal`  | `DealHistoryData`  | Deal details (หากมี)                         |

**ฟิลด์ของ `OrderHistoryData`:**

- `ticket` (uint64) - หมายเลข ticket ของ order
- `setup_time` (Timestamp) - เวลาตั้งค่า order
- `done_time` (Timestamp) - เวลาดำเนินการ order
- `state` (BMT5_ENUM_ORDER_STATE) - สถานะ order
- `price_current` (double) - ราคาปัจจุบัน
- `price_open` (double) - ราคาเปิด order
- `stop_limit` (double) - ราคา Stop Limit
- `stop_loss` (double) - ระดับ Stop Loss
- `take_profit` (double) - ระดับ Take Profit
- `volume_current` (double) - ปริมาณปัจจุบัน
- `volume_initial` (double) - ปริมาณเริ่มต้น
- `magic_number` (int64) - ID ของ Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - ประเภท order
- `time_expiration` (Timestamp) - เวลาหมดอายุของ order
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - ประเภทการจับคู่
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - ระยะเวลาที่ order มีผล
- `position_id` (uint64) - ticket ของ position
- `symbol` (string) - ชื่อ Symbol
- `external_id` (string) - external ID
- `comment` (string) - หมายเหตุของ order
- `account_login` (int64) - login บัญชี
- `setup_time_utc` (Timestamp) - เวลาตั้งค่า order (UTC)
- `done_time_utc` (Timestamp) - เวลาดำเนินการ order (UTC)
- `time_expiration_utc` (Timestamp) - เวลาหมดอายุของ order (UTC)

**ฟิลด์ของ `DealHistoryData`:**

- `ticket` (uint64) - หมายเลข ticket ของ deal
- `profit` (double) - กำไรจาก deal
- `commission` (double) - ค่าคอมมิชชัน
- `fee` (double) - ค่าธรรมเนียมเพิ่มเติม
- `price` (double) - ราคา deal
- `stop_loss` (double) - ระดับ Stop Loss ณ เวลาที่เกิด deal
- `take_profit` (double) - ระดับ Take Profit ณ เวลาที่เกิด deal
- `swap` (double) - ค่า swap
- `volume` (double) - ปริมาณ deal
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - ประเภทการเข้า deal
- `time` (Timestamp) - เวลาเกิด deal
- `type` (BMT5_ENUM_DEAL_TYPE) - ประเภท deal
- `reason` (BMT5_ENUM_DEAL_REASON) - สาเหตุของ deal
- `position_id` (uint64) - ID ของ position
- `comment` (string) - หมายเหตุของ deal
- `symbol` (string) - ชื่อ Symbol
- `external_id` (string) - external ID
- `account_login` (int64) - login บัญชี
- `time_utc` (Timestamp) - เวลาเกิด deal (UTC)
- `order` (uint64) - ticket ของ order ที่ทำให้เกิด deal
- `magic` (int64) - หมายเลข magic ของ Expert Advisor

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | เรียงตามเวลาเปิดจากน้อยไปมาก |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | เรียงตามเวลาเปิดจากมากไปน้อย |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | เรียงตามเวลาปิดจากน้อยไปมาก |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | เรียงตามเวลาปิดจากมากไปน้อย |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | เรียงตาม ticket ID จากน้อยไปมาก |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | เรียงตาม ticket ID จากมากไปน้อย |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `OrderHistoryData` to indicate order state.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | ตรวจสอบ order แล้ว แต่ broker ยังไม่ยอมรับ |
| `BMT5_ORDER_STATE_PLACED` | 1 | broker ยอมรับ order แล้ว |
| `BMT5_ORDER_STATE_CANCELED` | 2 | client ยกเลิก order |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | ดำเนินการกับ order แล้วบางส่วน |
| `BMT5_ORDER_STATE_FILLED` | 4 | ดำเนินการกับ order ครบแล้ว |
| `BMT5_ORDER_STATE_REJECTED` | 5 | order ถูกปฏิเสธ |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | order หมดอายุ |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | กำลังลงทะเบียน order (ส่งเข้าสู่ระบบเทรด) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | กำลังแก้ไข order (เปลี่ยนพารามิเตอร์) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | กำลังลบ order (นำออกจากระบบเทรด) |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบสถานะ order ในประวัติ
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"คำสั่ง {item.history_order.ticket} ถูกจับคู่แล้ว")
```

### `BMT5_ENUM_ORDER_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `OrderHistoryData` to indicate order type.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | คำสั่งซื้อแบบ Market |
| `BMT5_ORDER_TYPE_SELL` | 1 | คำสั่งขายแบบ Market |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | pending order แบบ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | pending order แบบ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | pending order แบบ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | pending order แบบ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order แบบ Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order แบบ Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | ปิด position ด้วย position ฝั่งตรงข้าม |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# กรอง order ประเภทซื้อ
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"คำสั่งซื้อ: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `OrderHistoryData` to indicate order filling type.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill หรือ Kill — ต้องจับคู่ครบ มิฉะนั้นยกเลิก |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate หรือ Cancel — จับคู่ปริมาณที่ทำได้ทันที |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book หรือ Cancel — วาง order ในสมุดคำสั่งหรือยกเลิก |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภทการจับคู่ order
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"ประเภทคำสั่ง FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `OrderHistoryData` to indicate order lifetime.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | มีผลจนกว่าจะถูกยกเลิก |
| `BMT5_ORDER_TIME_DAY` | 1 | มีผลจนจบวันเทรดปัจจุบัน |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | มีผลจนถึงวันที่ระบุ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | มีผลจนถึงวันที่ระบุ |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภทเวลา
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"ประเภทคำสั่ง GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `DealHistoryData` to indicate deal entry type.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | เปิด position |
| `BMT5_DEAL_ENTRY_OUT` | 1 | ปิด position |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | กลับทิศทาง position |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | ปิดด้วย position ฝั่งตรงข้าม |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภทการเข้า deal
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"รายการซื้อขาย เปิด position: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `DealHistoryData` to indicate deal type.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | ซื้อ |
| `BMT5_DEAL_TYPE_SELL` | 1 | ขาย |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | ยอดเงินคงเหลือ |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | เครดิต |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | ค่าใช้จ่ายเพิ่มเติม |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | รายการปรับปรุง |
| `BMT5_DEAL_TYPE_BONUS` | 6 | โบนัส |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | คอมมิชชันเพิ่มเติม |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | คอมมิชชันรายวัน |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | คอมมิชชันรายเดือน |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | คอมมิชชันตัวแทนรายวัน |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | คอมมิชชันตัวแทนรายเดือน |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | ดอกเบี้ย |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | ดีลซื้อที่ถูกยกเลิก |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | ดีลขายที่ถูกยกเลิก |
| `BMT5_DEAL_DIVIDEND` | 15 | เงินปันผล |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | เงินปันผลที่ได้รับเครดิตภาษี |
| `BMT5_DEAL_TAX` | 17 | ภาษี |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# กรอง deal ซื้อ/ขาย
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"รายการซื้อขาย ซื้อ: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"รายการยอดเงินคงเหลือ: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `DealHistoryData` to indicate deal reason.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | ส่งดีลด้วยตนเอง |
| `BMT5_DEAL_REASON_MOBILE` | 1 | ส่งดีลจากมือถือ |
| `BMT5_DEAL_REASON_WEB` | 2 | ส่งดีลจากเว็บ |
| `BMT5_DEAL_REASON_EXPERT` | 3 | ส่งดีลโดย Expert Advisor |
| `BMT5_DEAL_REASON_SL` | 4 | ส่งดีลเนื่องจาก Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | ส่งดีลเนื่องจาก Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | ส่งดีลเนื่องจาก Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | ดีลจากการ rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | ดีลจากการปรับ variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | ดีลจากการ split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | ดีลจาก corporate action |

**วิธีใช้:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบสาเหตุของ deal
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"รายการซื้อขาย จาก Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"รายการซื้อขาย จาก EA: {item.history_deal.ticket}")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **เวลา server:** พารามิเตอร์ `from_dt` และ `to_dt` ใช้เวลา server ไม่ใช่ UTC
* **การแบ่งหน้า:** ใช้ `page_number` และ `items_per_page` เมื่อข้อมูลมีจำนวนมาก กำหนด `items_per_page=0` เพื่อดึงผลลัพธ์ทั้งหมด
* **จำนวนทั้งหมด:** ฟิลด์ `arrayTotal` แสดงจำนวนระเบียนรวมจากทุกหน้า
* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อน
* **รองรับการเรียกพร้อมกัน:** เรียกพร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้อัตโนมัติ 
  หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor
  
---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูประวัติย้อนหลัง 7 วัน

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 7 วันล่าสุด
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"จำนวนระเบียนทั้งหมด: {data.arrayTotal}")
        print(f"ดึงมาแล้ว: {len(data.history_data)} ระเบียน")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"รายการซื้อขาย #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ดูประวัติแบบแบ่งหน้า

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ดึงระเบียนประวัติทั้งหมดโดยแบ่งหน้า"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] หน้า {page + 1}: {len(data.history_data)} ระเบียน")

        all_records.extend(data.history_data)

        # ตรวจสอบว่าดึงระเบียนครบแล้วหรือยัง
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] ดึงระเบียนทั้งหมดแล้ว: {len(all_records)} รายการ")
    return all_records

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) คำนวณกำไรรวมในช่วงเวลา

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """คำนวณกำไรรวมในช่วงเวลาที่กำหนด"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Get all
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"กำไรรวม ({from_dt.date()} ถึง {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# ตัวอย่างการใช้งาน:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) ดูประวัติการเทรดของวันนี้

```python
async def get_today_history(account: MT5Account):
    """ดึงรายการเทรดทั้งหมดของวันนี้"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nกิจกรรมการเทรดวันนี้:")
    print(f"จำนวนระเบียนทั้งหมด: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# ตัวอย่างการใช้งาน:
await get_today_history(account)
```

### 5) ส่งออกประวัติเป็น CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """ส่งออกประวัติ order เป็นไฟล์ CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'ปริมาณ',
            'ราคา', 'กำไร', 'ค่าคอมมิชชัน', 'ค่า swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] ส่งออก {data.arrayTotal} ระเบียนไปยัง {filename} แล้ว")

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) ดูจำนวนดีลที่กำไรเทียบกับดีลที่ขาดทุน

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """วิเคราะห์ดีลที่กำไรเทียบกับดีลที่ขาดทุน"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nสถิติการเทรด:")
    print(f"  ดีลทั้งหมด: {total_trades}")
    print(f"  ดีลที่กำไร: {wins} ({win_rate:.1f}%)")
    print(f"  ดีลที่ขาดทุน: {losses}")
    print(f"  กำไรจากดีลที่ชนะ: ${total_win_profit:.2f}")
    print(f"  ขาดทุนจากดีลที่แพ้: ${total_loss_profit:.2f}")
    print(f"  กำไรสุทธิ: ${result['net_profit']:+.2f}")

    return result

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## รูปแบบการใช้งานทั่วไป

### ดูประวัติของ Symbol ที่ระบุ

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """กรองประวัติตาม Symbol"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### คำนวณกำไรรายวัน

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """คำนวณกำไรรายวัน"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 ดูเพิ่มเติม

* [positions_history](./positions_history.md) - ดึงประวัติ position ที่ปิดแล้ว
* [opened_orders](./opened_orders.md) - ดูคำสั่งที่เปิดอยู่ในขณะนี้
* [positions_total](./positions_total.md) - ดึงจำนวน position ที่เปิดอยู่
