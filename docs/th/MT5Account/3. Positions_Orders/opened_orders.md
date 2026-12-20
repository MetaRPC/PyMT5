# ดึง Orders และ Positions ที่เปิดอยู่ในขณะนี้

> **request:** ดึงภาพรวมพร้อมรายละเอียดทั้งหมดของ order และ position ที่เปิดอยู่ในขณะนี้

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.opened_orders(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **นิยาม Proto:** `OpenedOrders` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูรายละเอียดทั้งหมดของ Pending order และ Position ที่เปิดอยู่
* **ใช้ทำไม** เพื่อดูสถานะการเทรดปัจจุบันอย่างครบถ้วน ทั้งรายละเอียด order และ position
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการรายละเอียดทั้งหมด หากต้องการเพียงจำนวนให้ใช้ `positions_total()` และหากต้องการเฉพาะ ticket ID ให้ใช้ `opened_orders_tickets()`

---

## 🎯 จุดประสงค์

ใช้ดูรายละเอียดของ order และ position ที่มีอยู่ในขณะนี้ เช่น:

* ดู pending order ทั้งหมด เช่น Buy Limit และ Sell Stop
* ดู position ที่เปิดอยู่ทั้งหมด (Buy/Sell พร้อม P/L)
* ติดตามสถานะการเทรดปัจจุบัน
* เขียนตรรกะสำหรับจัดการ position
* แสดง order และ position ปัจจุบันใน UI
* คำนวณ exposure รวม

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [opened_orders - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## รูปแบบเมธอด

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**ข้อความ request:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**ข้อความ Reply:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                              | คำอธิบาย                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | วิธีเรียง order (ตามเวลาหรือ ticket ID) |
| `deadline`    | `datetime` (optional)             | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                    |

**ตัวเลือก deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# กำหนดวิธีเรียงลำดับและ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# วิธีเรียงลำดับเริ่มต้น (ตามเวลาเปิดจากเก่าไปใหม่)
data = await account.opened_orders()
```

---

## ⬆️ ข้อมูลขาออก - `OpenedOrdersData`

| ฟิลด์             | ประเภท                        | Python Type               | คำอธิบาย                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | รายการ pending order                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | รายการ position ที่เปิดอยู่                   |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `OpenedOrdersData` ออบเจ็กต์ที่เข้าถึงรายการทั้งสองได้ผ่านแอตทริบิวต์

### `OpenedOrderInfo` (รายการใน `opened_orders`) — pending order

| ฟิลด์                  | ประเภท                          | คำอธิบาย                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | index เริ่มจาก 0 ในรายการผลลัพธ์                    |
| `ticket`               | `uint64`                      | ticket ของ order (ID ไม่ซ้ำกัน)                               |
| `price_current`        | `double`                      | ราคาตลาดปัจจุบัน                                   |
| `price_open`           | `double`                      | ราคาที่ร้องขอ/ราคาเปิดของ order                      |
| `stop_limit`           | `double`                      | ราคาทริกเกอร์ Stop Limit                               |
| `stop_loss`            | `double`                      | ราคา Stop Loss                                        |
| `take_profit`          | `double`                      | ราคา Take Profit                                      |
| `volume_current`       | `double`                      | ปริมาณคงเหลือที่ยังไม่ถูกจับคู่ หน่วยเป็น lot                    |
| `volume_initial`       | `double`                      | ปริมาณเริ่มต้น หน่วยเป็น lot                                 |
| `magic_number`         | `int64`                       | หมายเลข magic ของ Expert Advisor                            |
| `reason`               | `int32`                       | รหัสสาเหตุการสร้าง order                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | ประเภท order (ซื้อ/ขาย/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | สถานะ order (วางแล้ว/จับคู่แล้ว/…)                          |
| `time_expiration`      | `Timestamp`                   | เวลาหมดอายุ (เวลา server)                          |
| `time_setup`           | `Timestamp`                   | เวลาวาง order (เวลา server)                           |
| `time_done`            | `Timestamp`                   | เวลาดำเนินการ/ยกเลิก (เวลา server)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| นโยบายการจับคู่ order                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | นโยบายอายุของ order                                      |
| `position_id`          | `int64`                       | ID ของ position ที่ order นี้เกี่ยวข้อง                      |
| `position_by_id`       | `int64`                       | ID ของ position ฝั่งตรงข้าม (สำหรับ close-by)                    |
| `symbol`               | `string`                      | Symbol ที่ใช้เทรด                                         |
| `external_id`          | `string`                      | external ID จาก broker                                |
| `comment`              | `string`                      | หมายเหตุของ order                                          |
| `account_login`        | `int64`                       | login ของบัญชีเจ้าของ                                  |
| `time_expiration_utc`  | `Timestamp`                   | เวลาหมดอายุ (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | เวลาวาง order (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | เวลาดำเนินการ/ยกเลิก (UTC)                      |

### `PositionInfo` (รายการใน `position_infos`) — position ที่เปิดอยู่

| ฟิลด์                   | ประเภท                        | คำอธิบาย                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | index เริ่มจาก 0 ในรายการผลลัพธ์         |
| `ticket`                | `uint64`                    | ticket ของ position (ID ไม่ซ้ำกัน)                 |
| `open_time`             | `Timestamp`                 | เวลาเปิด position (เวลา server)            |
| `volume`                | `double`                    | ปริมาณ position หน่วยเป็น lot                     |
| `price_open`            | `double`                    | ราคาเปิด                                  |
| `stop_loss`             | `double`                    | ราคา Stop Loss                             |
| `take_profit`           | `double`                    | ราคา Take Profit                           |
| `price_current`         | `double`                    | ราคาตลาดปัจจุบัน                        |
| `swap`                  | `double`                    | ค่า swap สะสม                            |
| `profit`                | `double`                    | กำไร/ขาดทุนลอยตัวปัจจุบัน                |
| `last_update_time`      | `Timestamp`                 | เวลาอัปเดตล่าสุด (เวลา server)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | ประเภท position (ซื้อ/ขาย)                    |
| `magic_number`          | `int64`                     | หมายเลข magic ของ Expert Advisor                 |
| `identifier`            | `int64`                     | ตัวระบุ position                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | สาเหตุที่เปิด position              |
| `symbol`                | `string`                    | Symbol ที่ใช้เทรด                              |
| `comment`               | `string`                    | หมายเหตุของ position                            |
| `external_id`           | `string`                    | external ID จาก broker                     |
| `position_commission`   | `double`                    | ค่าคอมมิชชันของ position                 |
| `account_login`         | `int64`                     | login ของบัญชีเจ้าของ                       |
| `open_time_utc`         | `Timestamp`                 | เวลาเปิด position (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | เวลาอัปเดตล่าสุด (UTC)                      |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> > **หมายเหตุ:** ในโค้ด Python ใช้ enum จากโมดูล `account_helper_pb2` ได้ เมธอดนี้ใช้ **7 enum** รวม **40 constant**

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | เรียงตามเวลาเปิด จากเก่าไปใหม่ |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | เรียงตามเวลาเปิด จากใหม่ไปเก่า |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | เรียงตาม ticket ID จากน้อยไปมาก |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | เรียงตาม ticket ID จากมากไปน้อย |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (สำหรับฟิลด์ `OpenedOrderInfo.type`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | คำสั่งซื้อแบบ Market (position Long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | คำสั่งขายแบบ Market (position Short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | pending order แบบ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | pending order แบบ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | pending order แบบ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | pending order แบบ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | คำสั่ง Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | คำสั่ง Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | คำสั่งปิด position ด้วย position ฝั่งตรงข้าม |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภท order
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"คำสั่ง Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (สำหรับฟิลด์ `OpenedOrderInfo.state`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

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

# ตรวจสอบสถานะ order
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"คำสั่ง {order.ticket} ยัง active อยู่")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (สำหรับฟิลด์ `OpenedOrderInfo.type_filling`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill หรือ Kill — ต้องจับคู่ครบทั้งหมด มิฉะนั้นยกเลิก |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate หรือ Cancel — จับคู่ปริมาณที่ทำได้ทันที |
| `BMT5_ORDER_FILLING_RETURN` | 2 | โหมดดำเนินการแบบ Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book หรือ Cancel — วาง order ในสมุดคำสั่งหรือยกเลิก |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภทการจับคู่ order
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"คำสั่ง {order.ticket} ใช้ Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (สำหรับฟิลด์ `OpenedOrderInfo.type_time`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | มีผลจนกว่าจะถูกยกเลิก |
| `BMT5_ORDER_TIME_DAY` | 1 | มีผลจนสิ้นวัน |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | มีผลจนถึงเวลาที่ระบุ |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | มีผลจนถึงสิ้นวันที่ระบุ |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภทเวลา
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"คำสั่ง {order.ticket} เป็นแบบ GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (สำหรับฟิลด์ `PositionInfo.type`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | position BUY (Long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | position SELL (Short) |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบประเภท position
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"ตำแหน่ง Long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (สำหรับฟิลด์ `PositionInfo.reason`)

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | client เปิด position ด้วยตนเอง |
| `BMT5_POSITION_REASON_MOBILE` | 1 | เปิด position ผ่านแอปมือถือ |
| `BMT5_POSITION_REASON_WEB` | 2 | เปิด position ผ่านแพลตฟอร์มเว็บ |
| `BMT5_POSITION_REASON_EXPERT` | 3 | เปิด position โดย Expert Advisor |
| `ORDER_REASON_SL` | 4 | ปิด position ด้วย Stop Loss |
| `ORDER_REASON_TP` | 5 | ปิด position ด้วย Take Profit |
| `ORDER_REASON_SO` | 6 | ปิด position ด้วย Stop Out |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# ตรวจสอบสาเหตุการเปิด position
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} เปิดโดย EA")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** เมธอด `MT5Account` มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **แยกเป็นสองรายการ:** order และ position จะส่งกลับมาแยกกัน โปรดตรวจสอบทั้งสองรายการ
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อนใช้เมธอดนี้
* **รายละเอียดครบถ้วน:** เมธอดนี้ส่งกลับข้อมูล order และ position อย่างครบถ้วน หากต้องการ payload ที่เล็กกว่าให้ใช้ `opened_orders_tickets()`
* **รองรับการเรียกพร้อมกัน:** เรียกเมธอด async พร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้อัตโนมัติ หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดึง order และ position ที่เปิดอยู่ทั้งหมด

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Pending order: {len(data.opened_orders)} รายการ")
        print(f"Position ที่เปิดอยู่: {len(data.position_infos)} รายการ")

        # แสดง position
        for pos in data.position_infos:
            print(f"ตำแหน่ง #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # แสดง order
        for order in data.opened_orders:
            print(f"คำสั่ง #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) นับ order และ position แยกกัน

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """สรุป order และ position ที่เปิดอยู่"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending order: {summary['orders_count']} รายการ")
    print(f"[OK] Position ที่เปิดอยู่: {summary['positions_count']} รายการ")
    print(f"[OK] รวม: {summary['total_count']} รายการ")

    return summary

# ตัวอย่างการใช้งาน:
summary = await get_opened_summary(account)
```

### 3) คำนวณ P/L ลอยตัวรวม

```python
async def get_total_profit(account: MT5Account) -> float:
    """คำนวณกำไร/ขาดทุนลอยตัวรวมจากทุก position"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"P/L ลอยตัวรวม: ${total_profit:+.2f}")
    return total_profit

# ตัวอย่างการใช้งาน:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] บัญชีขาดทุน: ${profit:.2f}")
```

### 4) ค้นหา position ตาม Symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """ดึง position ที่เปิดอยู่ทั้งหมดของ Symbol ที่ระบุ"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] พบ {len(positions)} position ของ {symbol}")
    return positions

# ตัวอย่างการใช้งาน:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) แสดงรายละเอียด position

```python
async def display_positions(account: MT5Account):
    """แสดง position ทั้งหมดในรูปแบบที่จัดไว้"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] ไม่มี position ที่เปิดอยู่")
        return

    print(f"\n{'='*80}")
    print(f"Position ที่เปิดอยู่ ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'ปริมาณ':<8} {'ราคา':<10} {'ปัจจุบัน':<10} {'กำไร':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'รวม:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# ตัวอย่างการใช้งาน:
await display_positions(account)
```

### 6) ติดตาม order และ position ที่เปิดใหม่

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """ติดตามการเปลี่ยนแปลงของ order/position"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # รวบรวม ticket ปัจจุบันทั้งหมด
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # ตรวจหารายการใหม่
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} ใหม่: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} ปิดแล้ว: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ตัวอย่างการใช้งาน:
# await monitor_opened(account, interval=5.0)
```

### 7) ดู position โดยเรียงตามกำไร

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """ดึง position ที่มีผลลัพธ์แย่ที่สุด"""
    data = await account.opened_orders()

    # เรียงตามกำไรจากแย่ที่สุดก่อน
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nPosition {limit} รายการที่แย่ที่สุด:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# ตัวอย่างการใช้งาน:
worst = await get_worst_positions(account, limit=5)
```

### 8) ตรวจสอบว่า Symbol มี position เปิดอยู่หรือไม่

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """ตรวจสอบว่า Symbol มี position เปิดอยู่หรือไม่"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] พบ position ของ {symbol}")
    else:
        print(f"[INFO] ไม่มี position ของ {symbol}")

    return has_pos

# ตัวอย่างการใช้งาน:
if not await has_position_for_symbol(account, "EURUSD"):
    print("เปิด position EURUSD ใหม่ได้")
```

---

## รูปแบบการใช้งานทั่วไป

### ค้นหา position อย่างรวดเร็ว

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ค้นหา position ตาม ticket ที่ระบุ"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### คำนวณ exposure แยกตาม Symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """คำนวณปริมาณรวมแยกตาม Symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 ดูเพิ่มเติม

* [positions_total](./positions_total.md) - ดึงเฉพาะจำนวน (เร็วกว่า)
* [opened_orders_tickets](./opened_orders_tickets.md) - ดูเฉพาะ ticket ID
* [positions_history](./positions_history.md) - ดึงประวัติ position ที่ปิดแล้ว
* [order_history](./order_history.md) - ดูคำสั่งย้อนหลัง
