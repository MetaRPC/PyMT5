# ส่งคำสั่ง Market หรือ Pending Order

> **request:** ส่งคำสั่ง Market หรือ Pending Order ไปยังเซิร์ฟเวอร์เทรด

**ข้อมูล API:**

* **Python API:** `MT5Account.order_send(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradingHelper`
* **นิยาม Proto:** `OrderSend` (ประกาศไว้ใน `mt5-term-api-trading-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 2 enum มี 13 constant (ข้อมูลขาเข้า 2 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradingHelper`
* **เมธอด:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** ส่งคำสั่ง Market หรือ Pending Order ไปยังเซิร์ฟเวอร์เทรด MT5
* **ใช้ทำไม:** เป็นเมธอดหลักสำหรับเปิด Position และวาง Pending Order
* **รหัสเมื่อสำเร็จ:** Return code 10009 หมายถึงดำเนินการสำเร็จ

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* เปิด Position แบบ Market (BUY หรือ SELL)
* วาง Pending Order (LIMIT, STOP, STOP_LIMIT)
* กำหนดระดับ Stop Loss และ Take Profit
* ระบุเวลาหมดอายุของคำสั่ง
* เพิ่มหมายเหตุและหมายเลข magic ให้คำสั่ง

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderSend - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        ส่งคำสั่ง Market หรือ คำสั่ง pending ไปยังเซิร์ฟเวอร์เทรดแบบ async

        ส่งคืน:
            OrderSendData: ผลตอบกลับพร้อมข้อมูลยืนยัน deal/order
        """
```

**ข้อความ request:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // คำสั่ง type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // คำสั่ง volume in lots
  double price = 4;                              // คำสั่ง price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // คำสั่ง comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | request ส่งคำสั่ง (ดูฟิลด์ด้านบน)              |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderSendData`

**ฟิลด์ของ `OrderSendData`:**

| ฟิลด์                         | ประเภท      | คำอธิบาย                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Return code (10009 หมายถึงสำเร็จ)        |
| `deal`                        | `uint32`  | ticket ของ deal (สำหรับคำสั่ง Market)      |
| `order`                       | `uint32`  | ticket ของคำสั่ง (สำหรับ Pending Order)    |
| `volume`                      | `double`  | ปริมาณที่ดำเนินการแล้ว                      |
| `price`                       | `double`  | ราคาที่ดำเนินการ                      |
| `bid`                         | `double`  | ราคา Bid ปัจจุบัน                    |
| `ask`                         | `double`  | ราคา Ask ปัจจุบัน                    |
| `comment`                     | `string`  | หมายเหตุจาก Broker                       |
| `request_id`                  | `uint32`  | ID ของ request                           |
| `ret_code_external`           | `uint64`  | Return code จากภายนอก                 |
| `returned_string_code`        | `string`  | Return code ในรูปแบบ string                   |
| `returned_code_description`   | `string`  | คำอธิบาย Return code           |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `TMT5_ENUM_ORDER_TYPE`

ใช้ใน `OrderSendRequest` เพื่อระบุประเภทคำสั่ง

| ชื่อ Constant                     | ค่า | คำอธิบาย                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | คำสั่งซื้อแบบ Market                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | คำสั่งขายแบบ Market                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Pending Order แบบ Buy Limit              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Pending Order แบบ Sell Limit             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Pending Order แบบ Buy Stop               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Pending Order แบบ Sell Stop              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Pending Order แบบ Buy Stop Limit         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Pending Order แบบ Sell Stop Limit        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# เข้าถึงค่า enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

ใช้ใน `OrderSendRequest` เพื่อระบุระยะเวลาที่คำสั่งมีผล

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

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **Return code:** ตรวจสอบ `returned_code == 10009` ทุกครั้งเพื่อยืนยันว่าทำรายการสำเร็จ
* **Market และ Pending:** ใช้ operation 0 (BUY) หรือ 1 (SELL) สำหรับคำสั่ง Market ส่วนค่าอื่นใช้กับ Pending Order
* **Slippage:** กำหนดค่าให้เหมาะสมเพื่อเผื่อการเคลื่อนไหวของราคาสำหรับคำสั่ง Market
* **ปริมาณ:** ระบุปริมาณเป็น lot (เช่น 0.01 เท่ากับ 1 micro lot)
* **SL/TP:** กำหนดได้ขณะส่งคำสั่งหรือแก้ไขภายหลัง
* **Magic number:** ใช้ `expert_id` เพื่อระบุคำสั่งที่ส่งมาจาก EA ของคุณ
* **ผลลัพธ์ (deal/order):** `order_send` ส่งคืน `deal` (ID ของ deal) และ `order` (ticket ของ Pending Order) หากต้องการแก้ไขหรือปิด **Position** ที่เกิดขึ้น อย่าใช้ `deal` เป็น ticket ของ Position ให้ดึง ticket จาก `opened_orders().position_infos`
* **การตรวจสอบ:** เรียก `order_check` ก่อนส่งคำสั่งเพื่อตรวจสอบความถูกต้อง

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ส่งคำสั่ง Market BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # สร้าง request เพื่อส่งคำสั่ง Market BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 micro lot)
            price=0,      # 0 สำหรับคำสั่ง Market
            slippage=20,  # Slippage สูงสุด 20 point
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # ส่งคำสั่ง
        result = await account.order_send(request)

        # ตรวจสอบผลลัพธ์
        if result.returned_code == 10009:
            print(f"[SUCCESS] ส่งคำสั่งสำเร็จ!")
            print(f"  รายการซื้อขาย: #{result.deal}")
            print(f"  ปริมาณ: {result.volume}")
            print(f"  ราคา: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] รหัส: {result.returned_code}")
            print(f"  คำอธิบาย: {result.returned_code_description}")
            print(f"  หมายเหตุ: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) ส่งคำสั่ง Market พร้อม SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # ดึงราคาปัจจุบัน first
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # คำนวณระดับ SL/TP (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # ต่ำกว่าราคา 50 pip
        tp_price = current_ask + (50 * pip_size)  # สูงกว่าราคา 50 pip

        # สร้างคำสั่ง BUY พร้อม SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ส่งคำสั่งพร้อม SL/TP สำเร็จ!")
            print(f"  ราคาเข้า: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) วาง Pending Order BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # วาง BUY LIMIT ต่ำกว่าราคาปัจจุบัน 20 pip
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # สร้างคำสั่ง BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # ไม่ใช้กับ คำสั่ง pending
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] วางคำสั่ง BUY LIMIT แล้ว!")
            print(f"  คำสั่ง: #{result.order}")
            print(f"  ราคา: {limit_price:.5f}")
            print(f"  ปัจจุบัน: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) วางคำสั่ง BUY STOP พร้อมกำหนดเวลาหมดอายุ

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # วาง BUY STOP สูงกว่าราคาปัจจุบัน 20 pip
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # ตั้งเวลาหมดอายุอีก 1 ชั่วโมง
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # สร้างคำสั่ง BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] วางคำสั่ง BUY STOP แล้ว!")
            print(f"  คำสั่ง: #{result.order}")
            print(f"  ราคา: {stop_price:.5f}")
            print(f"  หมดอายุ: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) ส่งหลายคำสั่งพร้อมจัดการ error

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: รายการซื้อขาย #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] สำเร็จ: {successful}, ไม่สำเร็จ: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) ส่งคำสั่งพร้อมกลไกลองใหม่

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # วินาที

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="คำสั่ง with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ครั้งที่ {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] ส่งคำสั่งสำเร็จในการลองครั้งที่ {attempt}!")
                print(f"  รายการซื้อขาย: #{result.deal}")
                print(f"  ราคา: {result.price}")
                break
            else:
                print(f"[FAILED] รหัส: {result.returned_code}")
                print(f"  คำอธิบาย: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  จะลองอีกครั้งใน {retry_delay} วินาที...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  ลองครบจำนวนสูงสุดแล้ว ยุติการทำงาน")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 ดูเพิ่มเติม

* [OrderCheck](./order_check.md) - ตรวจสอบคำสั่งก่อนส่ง
* [OrderModify](./order_modify.md) - แก้ไขคำสั่งที่มีอยู่
* [OrderClose](./order_close.md) - ปิด Position
* [OrderCalcMargin](./order_calc_margin.md) - คำนวณ Margin ที่ต้องใช้
* [OrderCalcProfit](./order_calc_profit.md) - คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น
