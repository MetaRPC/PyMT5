# ปิด Position หรือยกเลิกคำสั่งเทรด

> **request:** ปิด Position ในตลาดหรือยกเลิก Pending Order

**ข้อมูล API:**

* **Python API:** `MT5Account.order_close(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradingHelper`
* **นิยาม Proto:** `OrderClose` (ประกาศไว้ใน `mt5-term-api-trading-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 1 enum มี 3 constant (ข้อมูลขาออก 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradingHelper`
* **เมธอด:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 สรุปสั้น ๆ

* **คืออะไร:** ปิด Position แบบ Market หรือลบ Pending Order
* **ใช้ทำไม:** ออกจาก Position หรือยกเลิก Pending Order
* **ปิดบางส่วน:** กำหนด volume ให้น้อยกว่าปริมาณ Position เพื่อปิดบางส่วน หรือกำหนดเป็น 0 เพื่อปิดทั้งหมด

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ปิด Position แบบ Market ทั้งหมดหรือบางส่วน
* ลบ Pending Order
* ออกจาก Position ที่ขาดทุนได้อย่างรวดเร็ว
* ปิดทำกำไรจาก Position ที่มีกำไร
* ยกเลิก Pending Order ที่ยังไม่ถูกจับคู่


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        ปิดคำสั่ง Market หรือ คำสั่ง pending แบบ async

        ส่งคืน:
            OrderCloseData: ผลการปิดและ Return code
        """
```

**ข้อความ request:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // คำสั่ง/position ticket to close
  double volume = 2;      // ปริมาณ to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | request ปิด (ดูฟิลด์ด้านบน)              |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderCloseData`

**field ใน OrderCloseData:**

| ฟิลด์                         | ประเภท      | คำอธิบาย                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Return code (10009 หมายถึงสำเร็จ)        |
| `returned_string_code`        | `string`  | Return code ในรูปแบบ string                   |
| `returned_code_description`   | `string`  | คำอธิบาย Return code           |
| `close_mode`                  | `int32`   | โหมดปิดที่ใช้                      |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `MRPC_ORDER_CLOSE_MODE`

ใช้ใน `OrderCloseData` เพื่อระบุโหมดการปิด

| ชื่อ Constant                      | ค่า | คำอธิบาย                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | ปิด Position ทั้งหมด                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | ปิด Position บางส่วน               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | ลบ Pending Order                |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# เข้าถึงค่า enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderClose - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **Return code:** ตรวจสอบ `returned_code == 10009` ทุกครั้งเพื่อยืนยันว่าทำรายการสำเร็จ
* **ปิดทั้งหมด:** ตั้ง `volume = 0` เพื่อปิด Position ทั้งหมด
* **ปิดบางส่วน:** กำหนดค่า `volume` ตามปริมาณที่ต้องการปิด
* **Slippage:** กำหนดค่าให้เหมาะสมเพื่อเผื่อการเคลื่อนไหวของราคาสำหรับ Position แบบ Market
* **Pending Order:** ระบบจะไม่ใช้ Slippage เมื่อลบ Pending Order
* **หมายเลข Ticket:** หากต้องการปิด **Position** ให้ใช้ ticket ของ Position (`opened_orders().position_infos`) หากต้องการลบ **Pending Order** ให้ใช้ ticket ของคำสั่ง (`opened_orders().opened_orders`) อย่าใช้ `deal` จาก `order_send`
  
---

## 🔗 ตัวอย่างการใช้งาน

### 1) ปิด Position ทั้งหมด

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # ปิด Position ด้วย ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = ปิดทั้งหมด
            slippage=20  # Slippage สูงสุด 20 point
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ปิด Position แล้ว!")
            print(f"  โหมด: {result.close_mode}")
        else:
            print(f"[FAILED] รหัส: {result.returned_code}")
            print(f"  คำอธิบาย: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) ปิด Position ที่เปิดอยู่ทั้งหมด

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # ดึง Position ที่เปิดอยู่ทั้งหมด
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # ปิด Position ทีละรายการ
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # ปิดทั้งหมด
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] ปิด Position #{position.ticket} แล้ว")
            else:
                failed_count += 1
                print(f"[FAILED] ปิด Position #{position.ticket} ไม่สำเร็จ: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] ปิดแล้ว: {closed_count}, ไม่สำเร็จ: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) ปิด Position บางส่วน

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # ปิดครึ่งหนึ่งของ Position ขนาด 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # ปิด 0.05 lot
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ปิด Position บางส่วนแล้ว!")
            print(f"  ปริมาณที่ปิด: 0.05 lot")
            print(f"  ปริมาณคงเหลือ: 0.05 lot")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) ลบ Pending Order

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # ลบ คำสั่ง pending
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # ไม่ใช้ Slippage กับ คำสั่ง pending
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ลบคำสั่ง pending แล้ว!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) ปิด Position ตาม Symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # ดึง Position ที่เปิดอยู่ทั้งหมด
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # ปิด Position ของ Symbol ที่ระบุ
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] ปิด Position {symbol} หมายเลข #{position.ticket} แล้ว")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] ปิดแล้ว: {len(closed)}, ไม่สำเร็จ: {len(failed)}")

    finally:
        await account.channel.close()

# ปิด Position EURUSD ทั้งหมด
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) ปิด Position พร้อมลองใหม่และจัดการ error

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ครั้งที่ {attempt}/{max_retries}]")
            # ก่อนส่งคำสั่งปิด (หรือส่งซ้ำ) ให้ตรวจสอบว่า Position ยังเปิดอยู่
            # (เพื่อป้องกันกรณีปิดไปแล้วหรือใช้ ticket เก่า)
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Position #{ticket} ไม่ได้เปิดอยู่แล้ว จึงไม่มีอะไรต้องปิด")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # อนุญาตให้ใช้ Slippage สูงขึ้นเมื่อส่งคำสั่งซ้ำ
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] ปิด Position สำเร็จในการลองครั้งที่ {attempt}!")
                    return True
                else:
                    print(f"[FAILED] รหัส: {result.returned_code}")
                    print(f"  คำอธิบาย: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  จะลองอีกครั้งใน 1 วินาที...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[ยุติการลอง] ปิด Position ไม่สำเร็จหลังลอง {max_retries} ครั้ง")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 ดูเพิ่มเติม

* [OrderSend](./order_send.md) - เปิด Position
* [OrderModify](./order_modify.md) - แก้ไข Position/คำสั่งเทรด
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ดึง Position ที่เปิดอยู่
