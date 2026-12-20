# แก้ไขคำสั่งเทรดหรือ Position

> **request:** แก้ไข Stop Loss, Take Profit, ราคา หรือเวลาหมดอายุของคำสั่งเทรด/Position

**ข้อมูล API:**

* **Python API:** `MT5Account.order_modify(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradingHelper`
* **นิยาม Proto:** `OrderModify` (ประกาศไว้ใน `mt5-term-api-trading-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 1 enum มี 4 constant (ข้อมูลขาเข้า 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradingHelper`
* **เมธอด:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 สรุปสั้น ๆ

* **คืออะไร:** แก้ไข SL/TP ราคา หรือเวลาหมดอายุของคำสั่ง/Position ที่มีอยู่
* **ใช้ทำไม:** ปรับระดับการจัดการความเสี่ยงหรือพารามิเตอร์ของ Pending Order
* **กำหนดเป็นศูนย์:** ตั้งค่าเป็น 0 เพื่อลบ SL หรือ TP

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* เพิ่มหรือแก้ไขระดับ Stop Loss
* เพิ่มหรือแก้ไขระดับ Take Profit
* เปลี่ยนราคาของ Pending Order
* อัปเดตเวลาหมดอายุของคำสั่ง
* ปรับ Trailing Stop
* ลบ SL/TP (ตั้งค่าเป็น 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        แก้ไขคำสั่งหรือ Position ที่มีอยู่แบบ async

        ส่งคืน:
            OrderModifyData: ผลตอบกลับที่มีข้อมูลคำสั่ง/deal ที่อัปเดตแล้ว
        """
```

**ข้อความ request:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // คำสั่ง/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // ราคา Take Profit ใหม่ (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | request แก้ไข (ดูฟิลด์ด้านบน)       |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderModifyData`

**ฟิลด์ของ `OrderModifyData`:**

| ฟิลด์                         | ประเภท      | คำอธิบาย                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Return code (10009 หมายถึงสำเร็จ)        |
| `returned_string_code`        | `string`  | Return code ในรูปแบบ string                   |
| `returned_code_description`   | `string`  | คำอธิบาย Return code           |
| `deal`                        | `uint64`  | ticket ของ deal (หากดำเนินการแล้ว)            |
| `order`                       | `uint64`  | ticket ของคำสั่ง                         |
| `volume`                      | `double`  | ปริมาณ                               |
| `price`                       | `double`  | ราคาที่ดำเนินการ                      |
| `bid`                         | `double`  | ราคา Bid ปัจจุบัน                    |
| `ask`                         | `double`  | ราคา Ask ปัจจุบัน                    |
| `comment`                     | `string`  | หมายเหตุจาก Broker                       |
| `request_id`                  | `uint64`  | ID ของ request                           |
| `ret_code_external`           | `uint32`  | Return code จากภายนอก                 |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

ใช้ใน `OrderModifyRequest` เพื่อระบุประเภทเวลาหมดอายุ

| ชื่อ Constant                   | ค่า | คำอธิบาย                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | มีผลจนกว่าจะถูกยกเลิก                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | มีผลจนจบวันเทรดปัจจุบัน        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | มีผลจนถึงวันที่กำหนด             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | มีผลจนถึงวันที่กำหนด              |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# เข้าถึงค่า enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderModify - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **ตั้งค่าเป็นศูนย์เพื่อลบ:** ตั้ง `stop_loss=0` หรือ `take_profit=0` เพื่อลบระดับดังกล่าว
* **คงระดับเดิมไว้:** เนื่องจากการตั้งค่าเป็น 0 จะลบระดับนั้น หากต้องการเปลี่ยนค่าเพียงรายการเดียว ให้ส่งค่าปัจจุบันของอีกรายการกลับไปด้วย (อ่านได้จาก `opened_orders().position_infos`)
* **Ticket:** สำหรับ Position ให้ใช้ ticket ของ Position ส่วน Pending Order ให้ใช้ ticket ของคำสั่ง โดย `deal` ที่ได้จาก `order_send` ไม่ใช่ ticket ของ Position
* **Pending Order:** แก้ไขราคาและเวลาหมดอายุของ Pending Order ได้
* **Position แบบ Market:** แก้ไขได้เฉพาะ SL/TP
* **ระยะห่างขั้นต่ำ:** Broker กำหนดระยะห่างขั้นต่ำระหว่าง SL/TP กับราคาปัจจุบัน
* **Freeze level:** แก้ไขคำสั่งไม่ได้หากราคาอยู่ใกล้ราคาตลาดเกินไป (ขึ้นอยู่กับการตั้งค่าของ Broker)

---

## 🔗 ตัวอย่างการใช้งาน

### 1) เพิ่ม Stop Loss ให้ Position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # ดึงราคาปัจจุบัน
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # ตั้ง SL ต่ำกว่าราคาปัจจุบัน 50 pip
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # แก้ไข Position เพื่อเพิ่ม SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # ค่า 0 จะลบ TP (หากต้องการคงไว้ ให้ส่งค่าปัจจุบันกลับไป)
            price=0         # ไม่ใช้กับ Position แบบ Market
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] เพิ่ม Stop Loss ที่ราคา {sl_price:.5f} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) แก้ไขทั้ง SL และ TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # ดึงราคาปัจจุบัน
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL ระยะ 30 pip
        new_tp = current_bid + (60 * pip_size)  # TP ระยะ 60 pip (อัตราส่วน R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] แก้ไข SL/TP แล้ว!")
        print(f"  SL ใหม่: {new_sl:.5f}")
        print(f"  TP ใหม่: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) ลบ Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # ตั้ง SL เป็น 0 เพื่อลบออก
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # ลบ SL
            take_profit=0,   # ค่า 0 จะลบ TP (หากต้องการคงไว้ ให้ส่งค่าปัจจุบันกลับไป)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ลบ Stop Loss แล้ว!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) แก้ไขราคา Pending Order

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # ดึงราคาปัจจุบัน
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # ราคา BUY LIMIT ใหม่ (ต่ำกว่าราคาปัจจุบัน 15 pip)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # ticket ของ คำสั่ง pending
            stop_loss=0,
            take_profit=0,
            price=new_price  # ราคาเข้าใหม่
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] อัปเดตราคา คำสั่ง pending เป็น {new_price:.5f} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) การทำงานของ Trailing Stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # ดึงราคาปัจจุบัน
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # คำนวณ SL ใหม่
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # อัปเดตเฉพาะเมื่อ SL ใหม่สูงกว่าเดิม (สำหรับ BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] อัปเดต SL เป็น {new_sl:.5f} แล้ว")
                last_sl = new_sl

            await asyncio.sleep(1)  # ตรวจสอบทุกวินาที

    except KeyboardInterrupt:
        print("\nหยุด Trailing Stop แล้ว")

    finally:
        await account.channel.close()

# เลื่อน Stop ตามหลังราคา 30 pip
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss ที่จุดคุ้มทุน

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # ดึงรายละเอียด Position
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] ไม่พบ Position หมายเลข #{ticket}")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # กำไรเป็น pip ขึ้นอยู่กับทิศทางของ Position
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # เลื่อน SL ไปที่จุดคุ้มทุน
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # ตั้ง SL ให้เท่ากับราคาเข้า
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] เลื่อน SL มาที่ราคาเข้า {entry_price:.5f} แล้ว")
            print(f"  กำไรปัจจุบัน: {profit_pips:.1f} pip")
        else:
            print(f"[WAITING] กำไร {profit_pips:.1f} pip < ระดับเริ่ม {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# เลื่อนไปที่จุดคุ้มทุนเมื่อกำไรถึง 20 pip
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 ดูเพิ่มเติม

* [OrderSend](./order_send.md) - เปิด Position
* [OrderClose](./order_close.md) - ปิด Position
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ดูรายละเอียด Position
