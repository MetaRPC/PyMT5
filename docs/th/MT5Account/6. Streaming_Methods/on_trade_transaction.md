# สตรีมเหตุการณ์ธุรกรรมการเทรด

> **request:** สมัครรับข้อมูลธุรกรรมการเทรดแบบเรียลไทม์ (บันทึกตรวจสอบโดยละเอียด)

**ข้อมูล API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.SubscriptionService`
* **นิยาม Proto:** `OnTradeTransaction` (ประกาศไว้ใน `mt5-term-api-subscriptions.proto`)

### RPC

* **บริการ:** `mt5_term_api.SubscriptionService`
* **เมธอด:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        สมัครรับเหตุการณ์ธุรกรรมการเทรดแบบเรียลไทม์

        Yields:
            OnTradeTransactionData: ข้อมูลธุรกรรมการเทรด
        """
```

**ข้อความ request:**

```protobuf
message OnTradeTransactionRequest {
  // ไม่ต้องระบุพารามิเตอร์ - สมัครรับ transaction การเทรดทั้งหมด
}
```

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สตรีมเหตุการณ์ธุรกรรมการเทรดโดยละเอียดแบบเรียลไทม์ (ครอบคลุมที่สุด)
* **ใช้ทำไม:** จัดทำบันทึกตรวจสอบที่ครบถ้วน บันทึกธุรกรรมโดยละเอียด และตรวจสอบการเทรด
* **ขับเคลื่อนด้วยเหตุการณ์:** ส่งข้อมูลทันทีที่เกิดธุรกรรมแต่ละครั้ง

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* สร้างบันทึกตรวจสอบการเทรดอย่างครบถ้วน
* ติดตามวงจรธุรกรรมโดยละเอียด
* ติดตามการเปลี่ยนแปลงสถานะ Order โดยละเอียด
* ตรวจสอบการดำเนินการเทรด
* Debug การดำเนินการเทรด
* ใช้ ตรรกะที่ทำงานตามธุรกรรม
* สร้าง Journal การเทรดโดยละเอียด

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิกการสตรีม (ไม่บังคับ)          |

---

## ⬆️ ข้อมูลขาออก - Async Generator

เมธอดนี้ส่งคืน async generator ที่สร้างออบเจ็กต์ `OnTradeTransactionData`

**ฟิลด์ของ `OnTradeTransactionData`:**

| ฟิลด์                         | ประเภท                      | คำอธิบาย                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ประเภท Transaction                     |
| `trade_transaction`           | `MqlTradeTransaction`     | รายละเอียดธุรกรรม     |
| `trade_request`               | `MqlTradeRequest`         | request เทรดต้นฉบับ               |
| `trade_result`                | `MqlTradeResult`          | ผลการดำเนินการเทรด               |
| `account_info`                | `OnEventAccountInfo`      | สถานะบัญชีปัจจุบัน                |
| `terminal_instance_guid_id`   | `str`                     | ตัวระบุ terminal instance         |

**Enum ประเภท Order (SUB_ENUM_ORDER_TYPE):**

| ชื่อ                              | ค่า | คำอธิบาย                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | คำสั่ง Market BUY                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | คำสั่ง Market SELL                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Pending Order แบบ BUY LIMIT              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Pending Order แบบ SELL LIMIT             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Pending Order แบบ BUY STOP               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Pending Order แบบ SELL STOP              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Pending Order แบบ BUY STOP LIMIT         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Pending Order แบบ SELL STOP LIMIT        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum สถานะ Order (SUB_ENUM_ORDER_STATE):**

| ชื่อ                              | ค่า | คำอธิบาย                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | ตรวจสอบ Order แล้ว แต่ยังไม่ได้รับการยอมรับ  |
| `SUB_ORDER_STATE_PLACED`          | 1     | ยอมรับ Order แล้ว                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Client ยกเลิก Order             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | ดำเนินการกับ Order แล้วบางส่วน             |
| `SUB_ORDER_STATE_FILLED`          | 4     | ดำเนินการกับ Order ครบแล้ว                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | ปฏิเสธ Order                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Order หมดอายุ                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | กำลังลงทะเบียน Order               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | กำลังแก้ไข Order                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | กำลังลบ Order                  |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum ประเภท Deal (SUB_ENUM_DEAL_TYPE):**

| ชื่อ                                      | ค่า | คำอธิบาย                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Deal ฝั่งซื้อ                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Deal ฝั่งขาย                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | รายการปรับ Balance                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | รายการเครดิต                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | ค่าใช้จ่ายเพิ่มเติม                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | รายการปรับแก้                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | โบนัส                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | ค่าคอมมิชชัน                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | ค่าคอมมิชชันรายวัน                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | ค่าคอมมิชชันรายเดือน                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | ค่าคอมมิชชันตัวแทนรายวัน               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | ค่าคอมมิชชันตัวแทนรายเดือน             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | ดอกเบี้ย                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | ยกเลิก Deal ฝั่งซื้อ                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | ยกเลิก Deal ฝั่งขาย                   |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum ประเภทการเข้าออก Deal (SUB_ENUM_DEAL_ENTRY):**

| ชื่อ                       | ค่า | คำอธิบาย                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | เข้า Position                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ออกจาก Position                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | กลับทิศทาง Position                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum สาเหตุของ Deal (SUB_ENUM_DEAL_REASON):**

| ชื่อ                                  | ค่า | คำอธิบาย                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | ส่ง Deal จากโปรแกรม Terminal บน Desktop    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | ส่ง Deal จากแอปมือถือ          |
| `SUB_DEAL_REASON_WEB`                 | 2     | ส่ง Deal จาก Web Terminal        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | ส่ง Deal โดย Expert Advisor        |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal ที่เกิดจากการทำงานของ Stop Loss     |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal ที่เกิดจากการทำงานของ Take Profit   |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal ที่เกิดจาก Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal จากการ Rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal จาก Variation Margin         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal จากการ Split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal จาก Corporate Action         |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum ประเภทระยะเวลาของ Order (SUB_ENUM_ORDER_TYPE_TIME):**

| ชื่อ                           | ค่า | คำอธิบาย                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | มีผลจนกว่าจะถูกยกเลิก                     |
| `SUB_ORDER_TIME_DAY`           | 1     | มีผลจนจบวันเทรดปัจจุบัน        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | มีผลจนถึงวันที่กำหนด             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | มีผลจนถึงวันที่กำหนด              |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum ประเภทการจับคู่ Order (SUB_ENUM_ORDER_TYPE_FILLING):**

| ชื่อ                         | ค่า | คำอธิบาย                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | จับคู่ให้ครบทั้งหมด มิฉะนั้นยกเลิก                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | จับคู่ทันทีเท่าที่ทำได้ มิฉะนั้นยกเลิก                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | ลงในสมุดคำสั่ง มิฉะนั้นยกเลิก                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | ส่งคืนปริมาณที่เหลือ                               |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum สาเหตุของ Order (SUB_ENUM_ORDER_REASON):**

| ชื่อ                         | ค่า | คำอธิบาย                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | ส่ง Order จากโปรแกรม Terminal บน Desktop   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | ส่ง Order จากแอปมือถือ         |
| `SUB_ORDER_REASON_WEB`       | 3     | ส่ง Order จาก Web Terminal       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | ส่ง Order โดย Expert Advisor       |
| `SUB_ORDER_REASON_SL`        | 5     | Order ที่ทำงานเมื่อถึง Stop Loss         |
| `SUB_ORDER_REASON_TP`        | 6     | Order ที่ทำงานเมื่อถึง Take Profit       |
| `SUB_ORDER_REASON_SO`        | 7     | Order ที่ทำงานเมื่อเกิด Stop Out          |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum ประเภท Position (SUB_ENUM_POSITION_TYPE):**

| ชื่อ                       | ค่า | คำอธิบาย                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Position ฝั่ง BUY                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | Position ฝั่ง SELL                        |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum สาเหตุของ Position (SUB_ENUM_POSITION_REASON):**

| ชื่อ                           | ค่า | คำอธิบาย                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position จากโปรแกรม Terminal บน Desktop       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Position จากแอปมือถือ             |
| `SUB_POSITION_REASON_WEB`      | 3     | Position จาก Web Terminal           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Position จาก Expert Advisor         |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**ฟิลด์ของ `MqlTradeTransaction` (รายการบางส่วน):**

| ฟิลด์                      | ประเภท     | คำอธิบาย                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | หมายเลข Ticket ของ Deal                       |
| `order_ticket`             | `uint64` | หมายเลข Ticket ของ Order                      |
| `symbol`                   | `string` | Symbol ที่ใช้เทรด                           |
| `type`                     | `enum`   | ประเภท Transaction                         |
| `order_type`               | `enum`   | ประเภท Order (Market, Limit, Stop ฯลฯ)   |
| `order_state`              | `enum`   | สถานะ Order (เริ่มแล้ว วางแล้ว ฯลฯ)      |
| `deal_type`                | `enum`   | ประเภท Deal (ซื้อ/ขาย)                    |
| `order_time_type`          | `enum`   | ประเภทระยะเวลาของ Order (GTC, DAY ฯลฯ)         |
| `price`                    | `double` | ราคา                                    |
| `price_stop_loss`          | `double` | ราคา Stop Loss                          |
| `price_take_profit`        | `double` | ราคา Take Profit                        |
| `volume`                   | `double` | ปริมาณ                                   |
| `position_ticket`          | `uint64` | Ticket ของ Position                          |

**ฟิลด์ของ `MqlTradeRequest`:**

| ฟิลด์         | ประเภท     | คำอธิบาย                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | ประเภทการดำเนินการเทรด                     |
| `magic`       | `uint64` | ID ของ Expert Advisor                        |
| `order`       | `uint64` | Ticket ของ Order                             |
| `symbol`      | `string` | Symbol ที่ใช้เทรด                           |
| `volume`      | `double` | ปริมาณที่ร้องขอ                         |
| `price`       | `double` | ราคา                                    |

**ฟิลด์ของ `MqlTradeResult`:**

| ฟิลด์                          | ประเภท     | คำอธิบาย                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | รหัสผลลัพธ์ ภายใน                     |
| `trade_return_code`            | `uint32` | รหัสผลลัพธ์ ของการดำเนินการ                    |
| `deal_ticket`                  | `uint64` | Ticket ของ Deal                              |
| `order_ticket`                 | `uint64` | Ticket ของ Order                             |
| `deal_volume`                  | `double` | ปริมาณ Deal                              |
| `deal_price`                   | `double` | ราคา Deal                               |
| `current_bid`                  | `double` | ราคา Bid ปัจจุบัน                        |
| `current_ask`                  | `double` | ราคา Ask ปัจจุบัน                        |
| `broker_comment_to_operation`  | `string` | หมายเหตุจาก Broker                           |
| `terminal_dispatch_request_id` | `uint32` | ID request จาก Terminal                      |
| `return_code_external`         | `int32`  | รหัสผลลัพธ์ ภายนอก (จาก Broker)            |

---


## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OnTradeTransaction - วิธีทำงาน](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดสตรีมของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect` โดยอัตโนมัติ
* **Async generator:** เมธอดนี้ส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **ละเอียดที่สุด:** สตรีมธุรกรรมนี้ครอบคลุมที่สุด โดยมีข้อมูล request และผลลัพธ์ครบถ้วน
* **ไม่มีพารามิเตอร์:** สมัครรับธุรกรรมการเทรดทั้งหมดโดยอัตโนมัติ
* **ทำงานตาม Event:** ข้อมูลอัปเดตทันทีเมื่อเกิดธุรกรรม ไม่ได้ส่งเป็นช่วงเวลา
* **วงจรครบถ้วน:** ติดตามการส่งคำสั่ง การแก้ไข การดำเนินการ และการยกเลิก
* **รวมกรณีล้มเหลว:** รับเหตุการณ์ทั้งธุรกรรมที่สำเร็จและไม่สำเร็จ
* **ใช้ resource มาก:** เป็นสตรีมที่ละเอียดที่สุด หากไม่ต้องการรายละเอียดระดับนี้ให้ใช้ `on_trade`

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ติดตามธุรกรรมเบื้องต้น

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[เหตุการณ์ธุรกรรม]")
            print(f"   ประเภท: {tx.type}")
            print(f"   Symbol: {tx.symbol}")
            print(f"   คำสั่ง: #{tx.order_ticket}")
            print(f"   รายการซื้อขาย: #{tx.deal_ticket}")
            print(f"   Position: #{tx.position_ticket}")
            print(f"   ราคา: {tx.price}")
            print(f"   ปริมาณ: {tx.volume}")
            print(f"   สถานะ คำสั่ง: {tx.order_state}")

            # แสดง request หากมีข้อมูล
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   request:")
                print(f"     Symbol: {req.symbol}")
                print(f"     ปริมาณ: {req.volume}")
                print(f"     ราคา: {req.price}")

            # แสดงผลลัพธ์หากมีข้อมูล
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   ผลลัพธ์:")
                print(f"     ส่งคืนปริมาณที่เหลือ รหัส: {res.trade_return_code}")
                print(f"     หมายเหตุ: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nกำลังหยุดการติดตามธุรกรรม...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) บันทึกตรวจสอบธุรกรรมอย่างครบถ้วน

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,คำสั่ง,รายการซื้อขาย,Position,ราคา,ปริมาณ,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # เขียนลงบันทึกตรวจสอบ
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] บันทึกธุรกรรมแล้ว: "
                      f"คำสั่ง #{tx.order_ticket}, รายการซื้อขาย #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nกำลังหยุดบันทึกตรวจสอบ...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) ติดตามวงจรของ Order

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> รายการสถานะ

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # ติดตามการเปลี่ยนแปลงสถานะ คำสั่ง
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[วงจรสถานะ] คำสั่ง #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. สถานะ: {state['state']}, "
                          f"ประเภท: {state['type']}, "
                          f"ราคา: {state['price']}")

    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวติดตามวงจร...")
        print(f"\nติดตาม คำสั่ง {len(order_states)} รายการ")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) ติดตามธุรกรรมที่ไม่สำเร็จ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # ตรวจสอบธุรกรรมที่ไม่สำเร็จ
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # สถานะไม่ใช่ DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[ธุรกรรมไม่สำเร็จ #{failed_count}]")
                print(f"   ส่งคืนปริมาณที่เหลือ รหัส: {res.trade_return_code}")
                print(f"   หมายเหตุ: {res.broker_comment_to_operation}")
                print(f"   Symbol: {tx.symbol}")
                print(f"   คำสั่ง: #{tx.order_ticket}")
                print(f"   ปริมาณที่ร้องขอ: {tx.volume}")
                print(f"   ราคา: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   request ต้นฉบับ:")
                    print(f"     การดำเนินการ: {req.action}")
                    print(f"     Symbol: {req.symbol}")
                    print(f"     ปริมาณ: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nกำลังหยุดการติดตาม จำนวนที่ไม่สำเร็จทั้งหมด: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) รวบรวมสถิติธุรกรรม

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # ตรวจสอบว่าสำเร็จหรือล้มเหลว
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # แสดงสถิติ
        print("\n" + "=" * 70)
        print("รายงานสถิติธุรกรรม")
        print("=" * 70)
        print(f"จำนวนธุรกรรมทั้งหมด:  {stats['total_transactions']:>6,}")
        print(f"สำเร็จ:          {stats['successful']:>6,}")
        print(f"ไม่สำเร็จ:              {stats['failed']:>6,}")

        print("\nแยกตามประเภท:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type}: {count:>6,}")

        print("\nแยกตามสถานะ:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nแยกตาม Symbol:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# รวบรวมสถิติเป็นเวลา 5 นาที
asyncio.run(collect_transaction_stats(300))
```

### 6) Journal การเทรดแบบเรียลไทม์

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # สร้างรายการใน Journal
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # เพิ่มข้อมูลผลลัพธ์หากมี
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # เพิ่มข้อมูล ยอดเงินคงเหลือ ของบัญชี
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # แสดงรายการ
            print(f"\n{'=' * 70}")
            print(f"รายการ Journal #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"เวลา:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbol:     {entry['symbol']}")
            print(f"ประเภท:       {entry['type']}")
            print(f"คำสั่ง:      #{entry['order_ticket']}")
            print(f"รายการซื้อขาย:       #{entry['deal_ticket']}")
            print(f"Position:   #{entry['position_ticket']}")
            print(f"ราคา:      {entry['price']}")
            print(f"ปริมาณ:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"สถานะ:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"ยอดเงินคงเหลือ:    ${entry['balance']:.2f}")
                print(f"มูลค่า Equity:     ${entry['equity']:.2f}")

            # บันทึก Journal เป็นระยะ
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} รายการลงใน Journal")

    except KeyboardInterrupt:
        print(f"\n\nกำลังหยุดบันทึก Journal จำนวนรายการทั้งหมด: {len(journal_entries)}")

        # ส่งออก Journal
        with open('trade_journal.txt', 'w') as f:
            f.write("บันทึกธุรกรรมการเทรด\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  เวลา: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  คำสั่ง: #{entry['order_ticket']}\n")
                f.write(f"  ราคา: {entry['price']}\n")
                f.write("\n")

        print(f"ส่งออก Journal ไปยัง trade_journal.txt แล้ว")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 ดูเพิ่มเติม

* [OnTrade](./on_trade.md) - สตรีมเหตุการณ์การเทรดแบบง่ายกว่า (รายละเอียดน้อยกว่า)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - ส่งคำสั่งเทรด
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - ตรวจสอบคำสั่งก่อนส่ง
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - ดูประวัติคำสั่ง
