# คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น

> **request:** คำนวณกำไรหรือขาดทุนที่อาจเกิดขึ้นจากรายการเทรดที่วางแผนไว้

**ข้อมูล API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.TradeFunctions`
* **นิยาม Proto:** `OrderCalcProfit` (ประกาศไว้ใน `mt5-term-api-trade-functions.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 1 enum มี 9 constant (ข้อมูลขาเข้า 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.TradeFunctions`
* **เมธอด:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้นจากการเทรดโดยไม่ส่งคำสั่งจริง
* **ใช้ทำไม:** วางแผนการเทรด คำนวณอัตราส่วนความเสี่ยงต่อผลตอบแทน และกำหนดขนาด Position
* **สกุลเงินบัญชี:** ผลลัพธ์กำไร/ขาดทุนเป็นสกุลเงินของบัญชี (เช่น USD หรือ EUR)

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* คำนวณกำไร/ขาดทุนก่อนเปิดการเทรด
* คำนวณอัตราส่วนความเสี่ยงต่อผลตอบแทน
* วางแผนกลยุทธ์ออกจากการเทรด
* เปรียบเทียบความสามารถในการทำกำไรของแต่ละ Symbol
* คำนวณมูลค่า pip สำหรับขนาด lot ต่าง ๆ
* ประมาณการกำไร/ขาดทุนของพอร์ต

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OrderCalcProfit - วิธีทำงาน](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้นจากรายการเทรดที่วางแผนไว้

        ส่งคืน:
            OrderCalcProfitData: กำไร/ขาดทุนที่อาจเกิดขึ้นในสกุลเงินของบัญชี
        """
```

**ข้อความ request:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // คำสั่ง type
  string symbol = 2;                  // ชื่อ Symbol
  double volume = 3;                  // ปริมาณการเทรด หน่วยเป็น lot
  double open_price = 4;              // ราคาเข้า
  double close_price = 5;             // ราคาออก
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | request คำนวณกำไร                    |
| `deadline`           | `Optional[datetime]`           | กำหนดเวลาสิ้นสุดของการทำงาน (ไม่บังคับ)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิก request (ไม่บังคับ)        |

**ฟิลด์ของ `OrderCalcProfitRequest`:**

| ฟิลด์         | ประเภท                 | คำอธิบาย                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | ประเภทคำสั่ง (enum)                    |
| `symbol`      | `string`             | ชื่อ Symbol (เช่น "EURUSD")         |
| `volume`      | `double`             | ปริมาณการเทรด หน่วยเป็น lot                 |
| `open_price`  | `double`             | ราคาเข้า                          |
| `close_price` | `double`             | ราคาออก                           |

---

## ⬆️ ข้อมูลขาออก

ส่งคืนออบเจ็กต์ `OrderCalcProfitData`

**ฟิลด์ของ `OrderCalcProfitData`:**

| ฟิลด์    | ประเภท     | คำอธิบาย                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | กำไร/ขาดทุนในสกุลเงินของบัญชี (ค่าติดลบหมายถึงขาดทุน) |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `ENUM_ORDER_TYPE_TF`

ใช้ใน `OrderCalcProfitRequest` เพื่อระบุประเภทคำสั่ง

| ชื่อ Constant            | ค่า | คำอธิบาย                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | คำสั่งซื้อแบบ Market                     |
| `ORDER_TYPE_TF_SELL`        | 1     | คำสั่งขายแบบ Market                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Pending Order แบบ Buy Limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Pending Order แบบ Sell Limit             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Pending Order แบบ Buy Stop               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Pending Order แบบ Sell Stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Pending Order แบบ Buy Stop Limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Pending Order แบบ Sell Stop Limit        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | ปิด Position ด้วย Position ฝั่งตรงข้าม           |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# เข้าถึงค่า enum
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` โดยอัตโนมัติ
* **Return code:** ตรวจสอบว่า `returned_code == 0` จึงถือว่าสำเร็จ (เมธอดตรวจสอบใช้ 0 ไม่ใช่ 10009)
* **ค่าบวก/ค่าลบ:** กำไรเป็นค่าบวกหมายถึงกำไร ส่วนค่าลบหมายถึงขาดทุน
* **สกุลเงินบัญชี:** ผลลัพธ์เป็นสกุลเงินของบัญชีเสมอ (เช่น USD หรือ EUR)
* **ไม่รวม Spread:** ค่านี้เป็นกำไรตามทฤษฎี กำไรจริงอาจต่างออกไปเนื่องจาก Spread และค่าคอมมิชชัน
* **ใช้วางแผน:** ใช้คำนวณความเสี่ยงต่อผลตอบแทนก่อนเข้าเทรด
* **มูลค่า pip:** ใช้คำนวณว่า 1 pip มีมูลค่าเท่าใดตามขนาด lot ของคุณ

---

## 🔗 ตัวอย่างการใช้งาน

### 1) คำนวณกำไรจากคำสั่ง BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # คำนวณกำไรจาก BUY EURUSD ปริมาณ 0.10 lot
        # ราคาเข้า: 1.10000, ราคาออก: 1.10100 (กำไร 10 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[การคำนวณกำไร]")
        print(f"  ราคาเข้า: 1.10000")
        print(f"  ราคาออก: 1.10100")
        print(f"  ปริมาณ: 0.10 lots")
        print(f"  กำไร: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) คำนวณขาดทุนจากคำสั่ง SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # คำนวณขาดทุนจาก SELL EURUSD ปริมาณ 0.01 lot
        # ราคาเข้า: 1.10000, ราคาออก: 1.10050 (ขาดทุน 5 pip)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # ราคาเคลื่อนไหวสวนทางกับเรา
        )

        result = await account.order_calc_profit(request)

        print(f"[การคำนวณขาดทุน]")
        print(f"  ราคาเข้า: 1.10000")
        print(f"  ราคาออก: 1.10050")
        print(f"  ปริมาณ: 0.01 lots")
        print(f"  ขาดทุน: ${result.profit:.2f}")  # ผลลัพธ์จะเป็นค่าติดลบ

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) คำนวณอัตราส่วนความเสี่ยงต่อผลตอบแทน

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL ระยะ 5 pip
        take_profit = 1.10100  # TP ระยะ 10 pip

        # คำนวณขาดทุนที่อาจเกิดขึ้นเมื่อชน SL
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # คำนวณกำไรที่อาจเกิดขึ้นเมื่อถึง TP
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] ความเสี่ยงที่คำนวณได้เป็น 0 จึงคำนวณอัตราส่วน R:R ไม่ได้")
            return

        rr_ratio = reward / risk

        print(f"[วิเคราะห์ความเสี่ยงต่อผลตอบแทน]")
        print(f"  ราคาเข้า: {entry}")
        print(f"  SL: {stop_loss} (ความเสี่ยง: ${risk:.2f})")
        print(f"  TP: {take_profit} (ผลตอบแทน: ${reward:.2f})")
        print(f"  อัตราส่วน R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) คำนวณมูลค่า pip

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # คำนวณมูลค่า 1 pip สำหรับ EURUSD ปริมาณ 0.10 lot
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # การเคลื่อนไหว 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[การคำนวณมูลค่า pip]")
        print(f"  Symbol: EURUSD")
        print(f"  ปริมาณ: 0.10 lots")
        print(f"  1 pip มีมูลค่า = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) เปรียบเทียบความสามารถในการทำกำไรระหว่าง Symbol

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[เปรียบเทียบผลกำไร]")
        print("ระยะการเคลื่อนไหวเท่ากัน (10 pip) และขนาด lot เท่ากัน (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) กำหนดขนาด Position ตามความเสี่ยง

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # ความเสี่ยงสูงสุด $100
        entry = 1.10000
        stop_loss = 1.09950  # SL ระยะ 5 pip

        # ทดลองขนาด lot ต่าง ๆ เพื่อหาขนาดที่เหมาะสม
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"ปริมาณ: {volume} lot -> ความเสี่ยง: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] แม้ใช้ปริมาณต่ำสุด ความเสี่ยงก็ยังเกิน ${max_risk}")
        else:
            print(f"\n[RECOMMENDATION] ใช้ {recommended_size} lot เพื่อจำกัดความเสี่ยงไว้ไม่เกิน ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 ดูเพิ่มเติม

* [OrderCalcMargin](./order_calc_margin.md) - คำนวณ Margin ที่ต้องใช้
* [OrderCheck](./order_check.md) - ตรวจสอบคำสั่งก่อนส่ง
* [OrderSend](./order_send.md) - ส่งคำสั่ง Market หรือ Pending Order
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ดูราคาปัจจุบัน
