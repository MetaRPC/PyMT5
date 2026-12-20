# MT5Account - การดำเนินการเทรด - ภาพรวม

> ส่งคำสั่ง แก้ไข และจัดการการเทรด: ส่งคำสั่งเทรด ปิด Position ตรวจสอบ request และคำนวณ Margin

## 📁 เนื้อหาในหน้านี้

### การส่งคำสั่งเทรด

* **[order_send](./order_send.md)** - ส่งคำสั่ง Market หรือ Pending Order
* **[order_close](./order_close.md)** - ปิด Position หรือลบ Pending Order
* **[order_modify](./order_modify.md)** - แก้ไข SL/TP ราคา หรือเวลาหมดอายุ

### การตรวจสอบและคำนวณคำสั่ง

* **[order_check](./order_check.md)** - ตรวจสอบคำสั่งก่อนส่ง
* **[order_calc_margin](./order_calc_margin.md)** - คำนวณ Margin ที่ต้องใช้
* **[order_calc_profit](./order_calc_profit.md)** - คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น

---

## 📚 บทแนะนำทีละขั้นตอน

**หมายเหตุ:** เมธอดการเทรดทั้งหมดเป็น async โปรดดูตัวอย่างโดยละเอียดในหน้าเอกสารของแต่ละเมธอด

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - ตัวอย่างการส่งคำสั่ง
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - รูปแบบการปิด Position
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - ตัวอย่างการแก้ไข SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - รูปแบบการตรวจสอบคำสั่ง
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - ตัวอย่างการคำนวณ Margin
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - ตัวอย่างการคำนวณกำไร/ขาดทุน

---

## 🧭 สรุปวิธีใช้

* **order_send** -> **เปิด Position** หรือวาง Pending Order (BUY, SELL, LIMIT, STOP)
* **order_close** -> **ปิด Position** ทั้งหมดหรือบางส่วน หรือลบ Pending Order
* **order_modify** -> **แก้ไข SL/TP** หรือปรับพารามิเตอร์ของ Pending Order
* **order_check** -> **ตรวจสอบคำสั่ง** ก่อนส่ง (ตรวจสอบ Margin และพารามิเตอร์)
* **order_calc_margin** -> **คำนวณ Margin** ที่ต้องใช้สำหรับแผนการเทรด
* **order_calc_profit** -> **คำนวณกำไร/ขาดทุน** ที่อาจเกิดขึ้นจากแผนการเทรด (วิเคราะห์ความเสี่ยงต่อผลตอบแทน)

> จำง่าย ๆ: **เปิด** ใช้ `order_send`; **ปิด** ใช้ `order_close`; **ปรับ** ใช้ `order_modify`; **ตรวจสอบ** ใช้ `order_check`; **วางแผน Margin** ใช้ `order_calc_margin`; **ประเมินกำไร** ใช้ `order_calc_profit`

---

## เลือกเมธอดอย่างรวดเร็ว

| สิ่งที่ต้องการ                                      | เมธอดที่ใช้          | ค่าที่ส่งกลับ              | ข้อมูลหลักที่ต้องระบุ                          |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| เปิด Position แบบ Market (BUY/SELL)                | `order_send`        | OrderSendData              | symbol, operation, volume, ราคา    |
| วาง Pending Order (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, ราคา    |
| ปิด Position ทั้งหมด                              | `order_close`       | OrderCloseData             | ticket, volume=0, Slippage          |
| ปิด Position บางส่วน                               | `order_close`       | OrderCloseData             | ticket, volume, Slippage            |
| ลบ Pending Order                                  | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| เพิ่ม/แก้ไข Stop Loss หรือ Take Profit              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| เปลี่ยนราคา Pending Order                          | `order_modify`      | OrderModifyData            | ticket, ราคา                       |
| ตรวจสอบคำสั่งก่อนส่ง                               | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (ใน OrderCheckRequest)                    |
| คำนวณ Margin สำหรับแผนการเทรด                      | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| คำนวณกำไร/ขาดทุนสำหรับแผนการเทรด                    | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> หมายเหตุ: ทุกเมธอดรับออบเจ็กต์ `request` โดยค่าคอลัมน์สุดท้ายคือ **ฟิลด์ภายใน request** ไม่ใช่อาร์กิวเมนต์แยกที่ส่งเข้าเมธอดโดยตรง

---

## ℹ️ ลิงก์อ้างอิงและข้อควรระวัง

* **Return code:** ตรวจสอบ `returned_code == 10009` เมื่อส่ง/ปิดคำสั่ง และตรวจสอบ `== 0` สำหรับเมธอดตรวจสอบ
* **เมธอด Async:** เมธอดการเทรดทั้งหมดเป็น async ให้เรียกด้วย `await`
* **เชื่อมต่อใหม่อัตโนมัติ:** ทุกเมธอดมีระบบเชื่อมต่อใหม่ผ่าน `execute_with_reconnect`
* **ปริมาณ = 0:** ใน `order_close` การกำหนด volume=0 หมายถึงปิด Position ทั้งหมด
* **Ticket:** `order_send` ส่งคืน `deal` (ID ของ deal) และ `order` (ticket ของคำสั่ง) ซึ่ง **ไม่มีค่าใดเป็น ticket ของ Position โดยอัตโนมัติ** หากต้องการแก้ไขหรือปิด Position ให้ดึง `ticket` จาก `opened_orders().position_infos`
* **Slippage:** กำหนด Slippage ให้เหมาะกับคำสั่ง Market (เช่น 20 point)
* **SL/TP = 0:** ใน `order_modify` กำหนดค่าเป็น 0 เพื่อลบ SL หรือ TP
* **ตรวจสอบก่อนส่ง:** ใช้ `order_check` ก่อน `order_send` เสมอเมื่อส่งคำสั่งขนาดใหญ่
* **การคำนวณ Margin:** `order_check` รวมการตรวจสอบ Margin ส่วน `order_calc_margin` ใช้คำนวณ Margin เท่านั้น
* **การคำนวณกำไร:** `order_calc_profit` คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้นเพื่อวิเคราะห์ความเสี่ยงต่อผลตอบแทน
* **Freeze level:** แก้ไขคำสั่งไม่ได้หากราคาอยู่ใกล้ราคาตลาดเกินไป (ขึ้นอยู่กับการตั้งค่าของ Broker)
* **ระยะห่างขั้นต่ำ:** Broker กำหนดระยะห่างขั้นต่ำระหว่าง SL/TP กับราคาปัจจุบัน

---

## 🟢 ตัวอย่างโค้ดแบบย่อ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ส่งคำสั่ง Market BUY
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] รายการซื้อขาย: #{result.deal}, ราคา: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# ปิด Position
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # ปิดทั้งหมด
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] ปิด position แล้ว")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# แก้ไข Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # ค่า 0 จะลบ TP หากต้องการคงไว้ ให้ส่งค่าปัจจุบันกลับไป
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] ปรับ SL เป็น {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# ตรวจสอบคำสั่งก่อนส่ง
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # สร้าง request เทรด
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # หรือDER_TYPE_BUY
            type_filling=2,  # หรือDER_FILLING_RETURN
            type_time=0  # หรือDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # ตรวจสอบก่อน
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Margin: ${check_result.mql_trade_check_result.margin:.2f}")

            # ส่งคำสั่ง
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] รายการซื้อขาย: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# คำนวณ Margin
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # หรือDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Margin ที่ต้องใช้: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# ขั้นตอนการเทรดแบบครบวงจร
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. คำนวณ Margin
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Margin: ${margin_result.margin:.2f}")

        # 2. ตรวจสอบคำสั่ง
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] ตรวจสอบไม่ผ่าน: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] คำสั่งถูกต้อง, Free Margin ที่เหลือ หลังส่งคำสั่ง: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. ส่งคำสั่ง
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] ส่งคำสั่งไม่สำเร็จ: {send_result.returned_code_description}")
            return

        print(f"[3] ส่งคำสั่งแล้ว! รายการซื้อขาย: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. แก้ไขเพื่อเพิ่ม SL/TP
        await asyncio.sleep(1)  # รอสักครู่


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] เพิ่ม SL/TP แล้ว: SL={sl:.5f}, TP={tp:.5f}")

        # 5. จากนั้นปิด Position
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] ปิด position แล้ว")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# การดำเนินการเป็นชุด
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # เปิดหลาย Position

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # รอ...
        await asyncio.sleep(10)

        # ปิดทั้งหมด positions
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 ดูเพิ่มเติม

* **Position:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ดู Position ปัจจุบัน
* **ประวัติ:** [order_history](../3.%20Positions_Orders/order_history.md) - ดูประวัติคำสั่ง
* **บัญชี:** [account_summary](../1.%20Account_Information/account_summary.md) - ดูสถานะบัญชี
* **ราคา:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ดูราคาปัจจุบัน
