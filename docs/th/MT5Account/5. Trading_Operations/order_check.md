# ตรวจสอบความถูกต้องของคำสั่งเทรด

> **request:** ตรวจสอบว่า request เทรดสามารถดำเนินการได้ภายใต้สภาวะตลาดปัจจุบันหรือไม่

**ข้อมูล API:**

* **Python API:** `MT5Account.order_check(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradeFunctions`
* **นิยาม Proto:** `OrderCheck` (ประกาศไว้ใน `mt5-term-api-trade-functions.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 4 enum มี 23 constant (ข้อมูลขาเข้า 4 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradeFunctions`
* **เมธอด:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ตรวจสอบความถูกต้องของ request เทรดก่อนส่งคำสั่ง
* **ใช้ทำไม:** ตรวจสอบว่า Margin ในบัญชีเพียงพอและพารามิเตอร์ของคำสั่งถูกต้องหรือไม่
* **ใช้ก่อนส่งคำสั่ง:** ตรวจสอบคำสั่งเทรดก่อนส่งทุกครั้งเพื่อลดโอกาสถูกปฏิเสธ

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ตรวจสอบว่า Margin เพียงพอก่อนเปิด Position
* ตรวจสอบพารามิเตอร์คำสั่ง (ราคา ปริมาณ SL/TP)
* ตรวจสอบข้อจำกัดของ Broker
* คำนวณ Margin ที่ต้องใช้
* ประมาณการการเปลี่ยนแปลงของ Balance/Equity
* ป้องกันคำสั่งถูกปฏิเสธ


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        ตรวจสอบว่า request เทรดสามารถดำเนินการได้สำเร็จหรือไม่

        ส่งคืน:
            OrderCheckData: ผลการตรวจสอบ request เทรด
        """
```

**ข้อความ request:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // request เทรดที่ต้องการตรวจสอบ
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // ticket ของคำสั่ง
  string symbol = 4;                           // ชื่อ Symbol
  double volume = 5;                           // ปริมาณ in lots
  double price = 6;                            // ราคา
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // คำสั่ง type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // คำสั่ง lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | request เทรดที่ต้องการตรวจสอบ                     |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderCheckData` พร้อมผลการตรวจสอบ

**ฟิลด์ของ `OrderCheckData`:**

| ฟิลด์                    | ประเภท                          | คำอธิบาย                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | โครงสร้างผลการตรวจสอบ          |

**ฟิลด์ของ `MrpcMqlTradeCheckResult`:**

| ฟิลด์                | ประเภท      | คำอธิบาย                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Return code (0 หมายถึงสำเร็จ)            |
| `balance_after_deal` | `double`  | Balance หลังดำเนินการตามคำสั่ง        |
| `equity_after_deal`  | `double`  | Equity หลังดำเนินการตามคำสั่ง         |
| `profit`             | `double`  | กำไร/ขาดทุนโดยประมาณ                |
| `margin`             | `double`  | Margin ที่ต้องใช้                      |
| `free_margin`        | `double`  | Free Margin หลังดำเนินการตามคำสั่ง              |
| `margin_level`       | `double`  | เปอร์เซ็นต์ Margin Level              |
| `comment`            | `string`  | หมายเหตุหรือคำอธิบาย error         |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

ใช้ใน `MrpcMqlTradeRequest` เพื่อระบุประเภทการดำเนินการเทรด

| ชื่อ Constant           | ค่า | คำอธิบาย                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | ส่งคำสั่ง Market                   |
| `TRADE_ACTION_PENDING`  | 1     | วาง Pending Order                  |
| `TRADE_ACTION_SLTP`     | 2     | แก้ไข SL/TP                         |
| `TRADE_ACTION_MODIFY`   | 3     | แก้ไขคำสั่ง                         |
| `TRADE_ACTION_REMOVE`   | 4     | ยกเลิกคำสั่ง                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

ใช้ใน `MrpcMqlTradeRequest` เพื่อระบุประเภทคำสั่ง

| ชื่อ Constant                  | ค่า | คำอธิบาย                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | คำสั่งซื้อแบบ Market                     |
| `ORDER_TYPE_TF_SELL`           | 1     | คำสั่งขายแบบ Market                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Pending Order แบบ Buy Limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Pending Order แบบ Sell Limit             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Pending Order แบบ Buy Stop               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Pending Order แบบ Sell Stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Pending Order แบบ Buy Stop Limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Pending Order แบบ Sell Stop Limit        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

ใช้ใน `MrpcMqlTradeRequest` เพื่อระบุรูปแบบการจับคู่คำสั่ง

| ชื่อ Constant           | ค่า | คำอธิบาย                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | จับคู่ให้ครบทั้งหมด มิฉะนั้นยกเลิก                         |
| `ORDER_FILLING_IOC`     | 1     | จับคู่ทันทีเท่าที่ทำได้ มิฉะนั้นยกเลิก                  |
| `ORDER_FILLING_RETURN`  | 2     | ดำเนินการกับปริมาณที่จับคู่ได้ และคงส่วนที่เหลือไว้ในระบบ                         |
| `ORDER_FILLING_BOC`     | 3     | ลงในสมุดคำสั่ง มิฉะนั้นยกเลิก                       |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

ใช้ใน `MrpcMqlTradeRequest` เพื่อระบุระยะเวลาที่คำสั่งมีผล

| ชื่อ Constant              | ค่า | คำอธิบาย                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | มีผลจนกว่าจะถูกยกเลิก                  |
| `ORDER_TIME_DAY`           | 1     | มีผลจนจบวันเทรดปัจจุบัน        |
| `ORDER_TIME_SPECIFIED`     | 2     | มีผลจนถึงวันที่และเวลาที่กำหนด             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | มีผลจนถึงวันที่กำหนด              |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderCheck - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **ไม่มีการส่งคำสั่งจริง:** เมธอดนี้ตรวจสอบคำสั่งเท่านั้น ไม่ได้ส่งคำสั่ง
* **โครงสร้างซ้อนกัน:** request ใช้ `OrderCheckRequest` ซึ่งมี `MrpcMqlTradeRequest` อยู่ภายใน
* **ตรวจสอบ Margin:** ส่งคืน Margin ที่ต้องใช้และ Free Margin หลังทำรายการ
* **Return code:** ตรวจสอบฟิลด์ `returned_code` (0 หมายถึงสำเร็จ)
* **แนวทางที่แนะนำ:** ตรวจสอบก่อนส่งคำสั่งเสมอ โดยเฉพาะเมื่อใช้ปริมาณมาก
* **ไม่ได้รับประกันว่าจะดำเนินการสำเร็จ:** แม้การตรวจสอบผ่านก็ไม่ได้รับประกันว่าจะจับคู่คำสั่งได้ เพราะสภาวะตลาด (ราคา Spread และ Margin) อาจเปลี่ยนก่อนเรียก `order_send`

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบคำสั่งเบื้องต้น

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # สร้าง request ตรวจสอบคำสั่ง
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # ตรวจสอบความถูกต้องของคำสั่ง
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = ผ่านการตรวจสอบ
            print(f"[VALID] คำสั่งสามารถดำเนินการได้!")
            print(f"  Margin ที่ต้องใช้: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Free Margin ที่เหลือ หลังทำรายการ: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  ยอดเงินคงเหลือ หลังทำรายการ: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] ไม่สามารถดำเนินการตามคำสั่งได้!")
            print(f"  รหัส: {result.mql_trade_check_result.returned_code}")
            print(f"  หมายเหตุ: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) รูปแบบตรวจสอบแล้วส่งคำสั่ง

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # สร้าง request ตรวจสอบคำสั่ง
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # ขั้นแรก ตรวจสอบคำสั่ง
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] คำสั่งผ่านการตรวจสอบ")
            print(f"  Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # จากนั้นส่งคำสั่งเป็นคำสั่ง Market
            # OrderSendRequest ไม่มี mql_trade_request ซ้อนอยู่ และประกาศไว้ใน trading_helper
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] ส่งคำสั่งสำเร็จ!")
                print(f"  รายการซื้อขาย: #{send_result.deal}")
                print(f"  ราคา: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] ไม่สามารถส่งคำสั่งได้")
            print(f"  สาเหตุ: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) ตรวจสอบหลายขนาดปริมาณ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("กำลังตรวจสอบปริมาณคำสั่ง BUY ของ EURUSD:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lot - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) หาปริมาณสูงสุด

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # ใช้วิธีค้นหาแบบ Binary Search เพื่อหาปริมาณสูงสุด
        current = 0.01

        while current <= 10.0:  # ตรวจสอบปริมาณสูงสุดไม่เกิน 10 lot
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] ปริมาณสูงสุด: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) คำนวณการใช้ Margin

> **หมายเหตุ:** Margin ที่ต้องใช้ไม่ใช่ขาดทุนสูงสุดของการเทรด ตัวอย่างนี้วัด **การใช้ Margin** ไม่ใช่ความเสี่ยง หากต้องการคำนวณความเสี่ยงจริง (ขาดทุนเมื่อถึง SL) ให้ใช้ `order_calc_profit`

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # ดึงยอด ยอดเงินคงเหลือ ปัจจุบัน
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # ตรวจสอบคำสั่ง
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[การใช้ MARGIN]")
            print(f"  ปริมาณ: {volume:.2f} lots")
            print(f"  ยอดเงินคงเหลือ ปัจจุบัน: ${current_balance:,.2f}")
            print(f"  Margin ที่ต้องใช้: ${margin_required:,.2f}")
            print(f"  การใช้ Margin: {margin_use_percent:.2f}% of balance")
            print(f"  Free Margin ที่เหลือ หลังทำรายการ: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) ตรวจสอบคำสั่งก่อนเทรดอัตโนมัติ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """ตรวจสอบความถูกต้องของ order ก่อนดำเนินการ"""

        # ตรวจสอบคำสั่ง
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # ตรวจสอบเกณฑ์ Free Margin ที่เหลือ (เช่น ต้องเหลืออย่างน้อย 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Free Margin ที่เหลือ ไม่เพียงพอ (< 30%)'
            }

        # ส่งคำสั่งเทรด OrderSendRequest ไม่มี mql_trade_request ซ้อนอยู่และประกาศ
        # ไว้ใน trading_helper ให้จับคู่ฟิลด์ที่ตรวจสอบแล้ว (ค่าเชิงตัวเลขของประเภทคำสั่ง TF และ TMT5
        # ตรงกัน ดังนั้นจึงใช้ order_type -> operation ได้อย่างปลอดภัย)
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # สร้าง request สำหรับเทรด
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] รายการซื้อขาย: #{result['deal']}, ราคา: {result['price']}")
        else:
            print(f"[FAILED] ขั้นตอน: {result['stage']}, error: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ดูเพิ่มเติม

* [OrderSend](./order_send.md) - ส่งคำสั่งหลังตรวจสอบแล้ว
* [OrderCalcMargin](./order_calc_margin.md) - คำนวณ Margin เท่านั้น
* [OrderCalcProfit](./order_calc_profit.md) - คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ดู balance และ margin ของบัญชี
