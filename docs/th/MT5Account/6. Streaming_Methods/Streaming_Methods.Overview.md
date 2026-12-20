# MT5Account - เมธอดสตรีม - ภาพรวม

> สตรีมข้อมูลแบบเรียลไทม์: Tick, การเทรด, ข้อมูลกำไร และบันทึกธุรกรรม ใช้หน้านี้เพื่อเลือก API สำหรับการสมัครรับข้อมูลแบบเรียลไทม์

## 📁 เนื้อหาในหน้านี้

### อัปเดตราคาแบบเรียลไทม์

* **[on_symbol_tick](./on_symbol_tick.md)** - สตรีมข้อมูล Tick ของ Symbol แบบเรียลไทม์

### เหตุการณ์การเทรด

* **[on_trade](./on_trade.md)** - การเปลี่ยนแปลงของ Position/Order (เปิด ปิด หรือแก้ไข)
* **[on_trade_transaction](./on_trade_transaction.md)** - บันทึกธุรกรรมโดยละเอียด (บันทึกตรวจสอบครบถ้วน)

### ติดตาม Position

* **[on_position_profit](./on_position_profit.md)** - อัปเดตกำไร/ขาดทุนเป็นระยะ
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - รายการ Ticket เป็นระยะ (ใช้ข้อมูลน้อย)

---

## 📚 บทแนะนำทีละขั้นตอน

**หมายเหตุ:** เมธอดสตรีมเป็น API ที่ทำงานผ่าน async generator โปรดดูตัวอย่างรูปแบบการใช้ asyncio และการจัดการเหตุการณ์ในหน้าเอกสารของแต่ละเมธอด

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - ตัวอย่างการสตรีม Tick โดยละเอียด
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - รูปแบบการติดตามเหตุการณ์การเทรด
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - ตัวอย่างการบันทึกธุรกรรม
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - รูปแบบการติดตาม P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ตัวอย่างการติดตาม Ticket

---

## 🧭 สรุปวิธีใช้

* **on_symbol_tick** -> **สตรีมราคาปัจจุบัน**ของ Symbol (ข้อมูล Bid, Ask และ ปริมาณ)
* **on_trade** -> **ติดตามเหตุการณ์การเทรด** (เปิด/ปิด/แก้ไข Position)
* **on_trade_transaction** -> **บันทึกตรวจสอบโดยละเอียด**ของการเทรดทั้งหมด
* **on_position_profit** -> **อัปเดต P/L เป็นระยะ**ของ Position ที่เปิดอยู่
* **on_positions_and_pending_orders_tickets** -> **รายการ Ticket เป็นระยะ** (ใช้ติดตามโดยใช้ข้อมูลน้อย)

> จำง่าย ๆ: ต้องการ**ราคาปัจจุบัน** ใช้ `on_symbol_tick`; ต้องการ**การแจ้งเตือนการเทรด** ใช้ `on_trade`; ต้องการ**บันทึกตรวจสอบโดยละเอียด** ใช้ `on_trade_transaction`; ต้องการ**ติดตาม P/L** ใช้ `on_position_profit`

---

## เลือกเมธอดอย่างรวดเร็ว

| สิ่งที่ต้องการ                                   | เมธอดที่ใช้                                        | ค่าที่ส่งกลับ (async stream)             | ข้อมูลหลักที่ต้องระบุ                          |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| ข้อมูล Tick ราคาแบบเรียลไทม์                            | `on_symbol_tick`                            | OnSymbolTickData                   | รายการชื่อ Symbol                |
| การแจ้งเตือนเหตุการณ์การเทรด                        | `on_trade`                                  | OnTradeData                        | *(ไม่มี)*                            |
| บันทึกตรวจสอบธุรกรรมโดยละเอียด                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(ไม่มี)*                            |
| ข้อมูลกำไร/ขาดทุนแบบเรียลไทม์                    | `on_position_profit`                        | OnPositionProfitData               | ช่วงเวลา (ms), flag ignore_empty    |
| ความเปลี่ยนแปลงของรายการ Ticket แบบเรียลไทม์                    | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | ช่วงเวลา (ms)                   |

---

## ℹ️ ลิงก์อ้างอิงและข้อควรระวัง

* **Streaming = async generator** - เมธอดส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **การยกเลิก** - ใช้ `asyncio.Event` แล้วเรียก `event.set()` เพื่อหยุดสตรีมอย่างเรียบร้อย
* **Async generator (ไม่ใช้ `await`)** - เมธอดสตรีมส่งคืน async generator ซึ่งต้องรับข้อมูลด้วย `async for` ไม่ใช่เรียกด้วย `await` โดยตรง
* **on_symbol_tick** - ความถี่สูง อาจส่งข้อมูลอัปเดตหลายครั้งต่อวินาที
* **on_trade** - ทำงานเมื่อเกิดเหตุการณ์เทรดแต่ละครั้ง (เปิด ปิด แก้ไข หรือลบ)
* **on_trade_transaction** - ละเอียดที่สุด ครอบคลุมธุรกรรมและสถานะทุกประเภท
* **on_position_profit** - อัปเดตตามช่วงเวลาที่กำหนด (เช่น ทุก 500 ms)
* **การจัดการ resource** - ยกเลิกสตรีมเมื่อใช้งานเสร็จเพื่อปิดการเชื่อมต่อและคืน resource
* **error-handling** - error จะถูกส่งมาในรูป exception ให้ครอบด้วย try/except เพื่อจัดการ
* **เชื่อมต่อใหม่อัตโนมัติ** - ทุกสตรีมมีระบบเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect`

---

## 🟢 ตัวอย่างโค้ดแบบย่อ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# สตรีม Tick แบบเรียลไทม์ของ EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("กำลังหยุด...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# ติดตามเหตุการณ์การเทรด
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

            if event.new_positions:
                print(f"Position ใหม่: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Position ที่ปิดแล้ว: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# ติดตามกำไร/ขาดทุนของ Position
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# ติดตาม Ticket ของ Position
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Position ที่เปิดอยู่: {len(update.position_tickets)}")
            print(f"คำสั่ง pending: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# บันทึกธุรกรรมโดยละเอียด
async def transaction_log():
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
            print(f"ธุรกรรม: คำสั่ง #{tx.order_ticket}, "
                  f"รายการซื้อขาย #{tx.deal_ticket}, สถานะ: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# ใช้หลายสตรีมพร้อมรองรับการยกเลิก
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] ได้รับ Event แล้ว")

    try:
        # เรียกใช้หลายสตรีมพร้อมกัน
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # หยุดทั้งหมดหลังจาก 30 วินาที
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# ใช้ Event สำหรับหยุดการทำงานอย่างเรียบร้อย
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """รอ Ctrl+C แล้วเริ่มการยกเลิก"""
        try:
            await asyncio.Event().wait()  # รอต่อไปโดยไม่มีกำหนด
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # สร้าง Task เพื่อจัดการการกดคีย์บอร์ดเพื่อหยุด
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # สตรีมข้อมูลพร้อมรองรับการยกเลิก
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nกำลังหยุดสตรีมอย่างเรียบร้อย...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 ดูเพิ่มเติม

* **ข้อมูลบัญชี:** [account_summary](../1.%20Account_Information/account_summary.md) - ดึงสถานะบัญชีปัจจุบัน
* **Position:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - ดึงข้อมูล Position ปัจจุบันแบบ snapshot
* **ข้อมูล Symbol:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ดึงราคา ณ ปัจจุบันแบบ snapshot
