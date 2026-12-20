# สตรีมเหตุการณ์การเทรด

> **request:** สมัครรับข้อมูลเหตุการณ์การเทรดทั้งหมด ได้แก่ order, deal และ position

**ข้อมูล API:**

* **Python API:** `MT5Account.on_trade(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.SubscriptionService`
* **นิยาม Proto:** `OnTrade` (ประกาศไว้ใน `mt5-term-api-subscriptions.proto`)

### RPC

* **บริการ:** `mt5_term_api.SubscriptionService`
* **เมธอด:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        สมัครรับเหตุการณ์ทั้งหมดที่เกี่ยวข้องกับการเทรด ได้แก่ คำสั่ง, รายการซื้อขาย และ Position

        Yields:
            OnTradeData: ข้อมูลเหตุการณ์การเทรด
        """
```

**ข้อความ request:**

```protobuf
message OnTradeRequest {
  // ไม่ต้องระบุพารามิเตอร์ - สมัครรับ trade event ทั้งหมด
}
```

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สตรีมกิจกรรมการเทรดทั้งหมดในบัญชีแบบเรียลไทม์
* **ใช้ทำไม:** ติดตามการเทรด ตรวจจับการเปลี่ยนแปลงของ Position และดูการดำเนินการของคำสั่ง
* **ขับเคลื่อนด้วยเหตุการณ์:** ส่งข้อมูลทันทีเมื่อเกิดเหตุการณ์การเทรด

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ติดตามกิจกรรมการเทรดทั้งหมดแบบเรียลไทม์
* ตรวจจับเมื่อมีการเปิดหรือปิด Position
* ติดตามวงจรของ Pending Order
* สร้างระบบบันทึกเหตุการณ์การเทรด
* ทำระบบแจ้งเตือนการเทรด
* ซิงโครไนซ์ state ในเครื่องกับ MT5


---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิกการสตรีม (ไม่บังคับ)          |

---

## ⬆️ ข้อมูลขาออก - Async Generator

เมธอดนี้ส่งคืน async generator ที่สร้างออบเจ็กต์ `OnTradeData`

**ฟิลด์ของ `OnTradeData`:**

| ฟิลด์                         | ประเภท                      | คำอธิบาย                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | ประเภทเหตุการณ์                           |
| `event_data`                  | `OnTradeEventData`        | รายละเอียดเหตุการณ์           |
| `account_info`                | `OnEventAccountInfo`      | สถานะบัญชีปัจจุบัน                |
| `terminal_instance_guid_id`   | `str`                     | ตัวระบุ terminal instance         |

**ฟิลด์ของ `OnTradeEventData` (ทั้งหมดเป็น repeated/list):**

| ฟิลด์                         | ประเภท                              | คำอธิบาย                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | สร้าง Pending Order ใหม่           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | ลบ Pending Order               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Order ที่มีการเปลี่ยนสถานะ            |
| `new_positions`               | `repeated OnTradePositionInfo`    | เปิด Position ใหม่                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | ปิด Position                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | แก้ไข Position                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Order ใหม่ในประวัติ                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| ลบ Order ออกจากประวัติ            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| อัปเดต Order ในประวัติ          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Deal ใหม่ในประวัติ                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | ลบ Deal ออกจากประวัติ           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| อัปเดต Deal ในประวัติ            |

**โครงสร้างและการใช้ ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum ประเภทกลุ่มเหตุการณ์ (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

ใช้ในฟิลด์ `OnTradeData.type`:

| ชื่อ           | ค่า | คำอธิบาย                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | เหตุการณ์กำไรจาก Order                   |
| `OrderUpdate`  | 1     | เหตุการณ์อัปเดต Order                   |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum ที่ใช้ในโครงสร้างซ้อน:**

message type ที่ซ้อนอยู่ใน `OnTradeEventData` ใช้ enum ต่อไปนี้:

| โครงสร้างซ้อน              | ใช้ในฟิลด์                                    | Enum ที่ใช้                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | เปิด Position จากโปรแกรม Terminal บน Desktop|
| `SUB_POSITION_REASON_MOBILE`   | 1     | เปิด Position จากแอปมือถือ      |
| `SUB_POSITION_REASON_WEB`      | 2     | เปิด Position จาก Web Terminal    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | เปิด Position โดย Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | ปิด Position ด้วย Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | ปิด Position ด้วย Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | ปิด Position ด้วย Stop Out          |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum ประเภท Deal (SUB_ENUM_DEAL_TYPE):**

| ชื่อ                                  | ค่า | คำอธิบาย                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Deal ฝั่งซื้อ                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Deal ฝั่งขาย                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | รายการปรับ Balance                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | รายการเครดิต                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | ค่าใช้จ่ายเพิ่มเติม                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | รายการปรับแก้                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | โบนัส                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | ค่าคอมมิชชัน                           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Enum ประเภทการเข้า Deal (SUB_ENUM_DEAL_ENTRY):**

| ชื่อ                       | ค่า | คำอธิบาย                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | เข้าเทรดในตลาด                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | ออกจากตลาด                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | กลับทิศทาง                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum สาเหตุของ Deal (SUB_ENUM_DEAL_REASON):**

| ชื่อ                                 | ค่า | คำอธิบาย                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal จากโปรแกรม Terminal บน Desktop           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal จากแอปมือถือ                 |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal จาก Web Terminal               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal โดย Expert Advisor               |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal จาก Stop Loss                    |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal จาก Take Profit                  |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal จาก Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal จาก Rollover                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal จาก Variation Margin             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal จาก Split                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal จาก Corporate Action             |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OnTrade - วิธีทำงาน](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดสตรีมของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect` โดยอัตโนมัติ
* **Async generator:** เมธอดนี้ส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **ไม่มีพารามิเตอร์:** สตรีมนี้สมัครรับเหตุการณ์การเทรดทั้งหมดโดยอัตโนมัติ
* **ครอบคลุม:** ติดตาม Order, Position และ Deal ทั้งที่ยังดำเนินอยู่และในประวัติ
* **ขับเคลื่อนด้วยเหตุการณ์:** ข้อมูลอัปเดตทันทีที่เกิดเหตุการณ์ ไม่ได้ส่งเป็นช่วงเวลา
* **หลายรายการ:** การอัปเดตแต่ละครั้งอาจมีเหตุการณ์หลายประเภทพร้อมกัน
* **การจัดการ resource:** ยกเลิกสตรีมทุกครั้งเมื่อใช้งานเสร็จเพื่อคืน resource

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ติดตามเหตุการณ์การเทรดทั้งหมด

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Position ใหม่
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # Position ที่ปิดแล้ว
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # Position ที่อัปเดต
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # คำสั่ง pending ใหม่
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # คำสั่ง pending ที่ถูกลบ
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # ข้อมูลบัญชี
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] ยอดเงินคงเหลือ: ${acc.balance:.2f}, "
                      f"มูลค่า Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("กำลังหยุดการติดตามการเทรด...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) บันทึกเหตุการณ์การเทรด

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # บันทึก Position ใหม่
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | ดัชนี: {pos.index}")

            # บันทึก Position ที่ปิดแล้ว
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | ดัชนี: {pos.index}")

            # บันทึก Position ที่อัปเดต
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | ดัชนี: {pos.index}")

            # บันทึก คำสั่ง pending ใหม่
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | ดัชนี: {order.index}")

            # บันทึกการเปลี่ยนแปลงสถานะ คำสั่ง
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | ดัชนี: {order.index}")

            # บันทึก รายการซื้อขาย ใหม่
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | ดัชนี: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- จำนวนเหตุการณ์ที่บันทึกทั้งหมด: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nกำลังหยุดตัวบันทึก จำนวนเหตุการณ์ทั้งหมด: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) ติดตามการเปิด/ปิด Position

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # ติดตาม Position ใหม่
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Position #{pos.index}")
                print(f"   กำลังทำงาน: {len(active_positions)}, "
                      f"เปิดทั้งหมด: {total_opened}")

            # ติดตาม Position ที่ปิดแล้ว
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] ปิด Position #{pos.index}")
                print(f"   กำลังทำงาน: {len(active_positions)}, "
                      f"ปิดทั้งหมด: {total_closed}")

            # แสดงสถานะปัจจุบัน
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] สถานะปัจจุบัน:")
                print(f"   Position ที่ยังเปิดอยู่: {len(active_positions)}")
                print(f"   เปิดทั้งหมด: {total_opened}")
                print(f"   ปิดทั้งหมด: {total_closed}")
                print(f"   อัตราการชนะ: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวติดตาม...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) แจ้งเตือนการเทรดแบบเรียลไทม์

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # แจ้งเตือนเมื่อมี Position ใหม่
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] เปิด Position ใหม่แล้ว {count} รายการ")

                if trade_data.account_info:
                    print(f"   ยอดเงินคงเหลือปัจจุบัน: ${trade_data.account_info.balance:.2f}")
                    print(f"   มูลค่า Equity ปัจจุบัน: ${trade_data.account_info.equity:.2f}")

            # แจ้งเตือนเมื่อปิด Position
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] ปิด Position แล้ว {count} รายการ")

                if trade_data.account_info:
                    print(f"   ยอดเงินคงเหลือปัจจุบัน: ${trade_data.account_info.balance:.2f}")
                    print(f"   กำไรรวม: ${trade_data.account_info.profit:.2f}")

            # แจ้งเตือนเมื่อมี คำสั่ง pending
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] สร้างคำสั่ง pending ใหม่แล้ว {count} รายการ")

            # แจ้งเตือนเมื่อมีการดำเนินการกับ คำสั่ง
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} ดำเนินการหรือยกเลิก คำสั่ง pending แล้ว")

    except KeyboardInterrupt:
        print("\nกำลังหยุดการแจ้งเตือน...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) รวบรวมสถิติการเทรด

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # แสดงสถิติสรุป
        print("\n" + "=" * 60)
        print("รายงานสถิติการเทรด")
        print("=" * 60)
        print(f"เปิด Position แล้ว:     {stats['positions_opened']:>6,}")
        print(f"ปิด Position:     {stats['positions_closed']:>6,}")
        print(f"แก้ไข Position:   {stats['positions_modified']:>6,}")
        print(f"สร้างคำสั่งแล้ว:       {stats['orders_created']:>6,}")
        print(f"นำ คำสั่ง ออกแล้ว:       {stats['orders_removed']:>6,}")
        print(f"ดำเนินการ รายการซื้อขาย แล้ว:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# รวบรวมสถิติเป็นเวลา 5 นาที
asyncio.run(collect_trade_statistics(300))
```

### 6) ซิงโครไนซ์ข้อมูลการเทรดแบบเรียลไทม์

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> ข้อมูล Position
        self.orders = {}     # index -> ข้อมูล คำสั่ง

    async def sync_trades(self, account):
        """ซิงโครไนซ์ state ในเครื่องกับบัญชี MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # ซิงโครไนซ์ Position
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] เพิ่ม Position #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] นำ Position ออก #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # อัปเดตข้อมูล Position
                    print(f"[SYNC] อัปเดต Position #{pos.index}")

            # ซิงโครไนซ์ คำสั่ง
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] เพิ่ม คำสั่ง #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] นำ คำสั่ง ออก #{order.index}")

            # แสดงสถานะปัจจุบัน
            print(f"\n[STATE] สถานะในเครื่อง: {len(self.positions)} Position, "
                  f"{len(self.orders)} orders\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nกำลังหยุดตัวซิงโครไนซ์...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ดูเพิ่มเติม

* [OnTradeTransaction](./on_trade_transaction.md) - เหตุการณ์ธุรกรรมที่ละเอียดกว่า
* [OnPositionProfit](./on_position_profit.md) - สตรีมข้อมูลกำไรของ Position
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ดึงข้อมูล Position ปัจจุบันแบบ snapshot
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - ดูประวัติคำสั่ง
