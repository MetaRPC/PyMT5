# คู่มือการจัดการ gRPC Streaming และ Subscriptions

> **คู่มือฉบับสมบูรณ์** สำหรับใช้งาน subscriptions แบบ real-time ใน PyMT5

เอกสารนี้อธิบาย:

- ✅ **วิธี subscribe** market data streams อย่างถูกต้อง
- ✅ **วิธีหยุด subscriptions** โดยไม่ทำให้ resources รั่วไหล
- ✅ **รูปแบบการใช้งานที่พบบ่อย** ตั้งแต่พื้นฐานจนถึงขั้นสูง
- ✅ **สถาปัตยกรรม** และกลไกความปลอดภัยที่มีมาให้
- ✅ **การแก้ไขปัญหา** และแนวทางปฏิบัติที่ดี

---

## สารบัญ

1. [เริ่มต้นอย่างรวดเร็ว - Simple Subscription](#quick-start-simple-subscription)
2. [Streaming Methods ที่ใช้ได้](#available-streaming-methods)
3. [รูปแบบตัวอย่างครบถ้วน (พื้นฐาน → ขั้นสูง)](#complete-patterns-simple-advanced)
4. [ปัญหา: ทำไมต้องจัดการ Streams](#problem-why-streams-need-management)
5. [วิธีแก้และแนวทางปฏิบัติที่ดี](#solutions-and-best-practices)
6. [ตัวอย่างขั้นสูงพร้อม Enums](#advanced-examples-with-enums)
7. [Streams ที่ทำงานพร้อมกันหลายรายการ](#multiple-concurrent-streams)
8. [สถาปัตยกรรมและความปลอดภัย](#architecture-notes)
9. [การแก้ไขปัญหา](#troubleshooting-and-async-task-leaks)

---

## เริ่มต้นอย่างรวดเร็ว - Simple Subscription

### 1️⃣ รูปแบบที่ง่ายที่สุด (Auto-timeout)

**ใช้ asyncio.wait_for** — หยุดให้อัตโนมัติเมื่อครบเวลา:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ตั้งค่าการเชื่อมต่อ
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ รับ stream 10 วินาที แล้วหยุดให้อัตโนมัติ!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("จบการรับ Stream แล้ว")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(main())
```

**เหมาะใช้เมื่อ:** ทดลองตัวอย่าง ทดสอบ หรือเฝ้าดูช่วงสั้น ๆ

---

### 2️⃣ รูปแบบควบคุมด้วยตนเอง

**เมื่อต้องการควบคุมเต็มที่** — คุณกำหนดเองว่าจะหยุดเมื่อใด:

```python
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

    # ✅ สร้าง cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ราคา: {tick.bid:.5f}")

    # เริ่มติดตามข้อมูลใน background
    monitor_task = asyncio.create_task(monitor_prices())

    # ... ทำงานอื่นต่อ ...

    # หยุดเมื่อต้องการ
    await asyncio.sleep(5)
    cancel_event.set()  # ส่งสัญญาณให้ stream หยุด
    await asyncio.sleep(0.5)  # ให้เวลา stream cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(main())
```

**เหมาะใช้เมื่อ:** ติดตามข้อมูลระยะยาว ทำงานเป็น background service หรือใช้ใน production applications

---

## Streaming Methods ที่ใช้ได้

### MT5Account (Streams ระดับ Low-level)

เมธอด streaming ทั้งหมดคืน **async generators** ที่ส่ง data objects ออกมา

| Method | คำอธิบาย | ค่าที่คืน (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | price ticks แบบ real-time ของ symbols | `OnSymbolTickData` |
| `on_trade()` | เหตุการณ์การเทรด (ส่ง order, แก้ไข ฯลฯ) | `OnTradeData` |
| `on_position_profit()` | อัปเดต P&L ของ position | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | tickets ของ orders/positions | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | เหตุการณ์ trade transactions ระดับ low-level | `OnTradeTransactionData` |

**ทุก method รองรับพารามิเตอร์ `cancellation_event` เพื่อหยุดการทำงานอย่างเรียบร้อย!**

**เอกสาร:**

- [ภาพรวม Streaming Methods](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**ตัวอย่าง:**

- `examples/1_lowlevel/03_streaming_methods.py` — ตัวอย่าง streaming ระดับ low-level

- `examples/2_service/05_service_streaming.py` — ตัวอย่าง streaming ระดับกลาง

---

## รูปแบบตัวอย่างครบถ้วน (พื้นฐาน → ขั้นสูง)

### รูปแบบที่ 1: ตัวอย่างรวดเร็ว (5–10 วินาที)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Auto-timeout — เหมาะสำหรับการทดสอบ
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(quick_stream_example())
# หยุดอัตโนมัติเมื่อครบ 5 ticks หรือ 10 วินาที ✅
```

---

### รูปแบบที่ 2: Streaming แบบจำกัดจำนวน Events

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"ถึงจำนวน events สูงสุด ({max_events}) แล้ว — กำลังหยุด")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # รอให้ cleanup อย่างเรียบร้อย
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(event_limited_streaming())
```

---

### รูปแบบที่ 3: หยุดตามเงื่อนไข

```python
async def condition_based_stop():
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

    try:
        # ✅ หยุดเมื่อเป็นไปตามเงื่อนไขที่กำหนด
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ราคา: {tick.bid:.5f}")

            # หยุดเมื่อราคาข้ามระดับที่กำหนด
            if tick.bid > 1.10000:
                print("ถึงราคาเป้าหมายแล้ว!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(condition_based_stop())
```

---

### รูปแบบที่ 4: Background Service ที่ควบคุมด้วยตนเอง

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """เริ่มติดตามข้อมูลใน background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """ลูปติดตามข้อมูลภายใน"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """ประมวลผลแต่ละ tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # ใส่ตรรกะของคุณตรงนี้...

    async def stop(self):
        """หยุดการติดตามอย่างเรียบร้อย"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # เผื่อเวลาให้ cleanup
            await self.task

# วิธีใช้:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("กำลังติดตาม... กด Ctrl+C เพื่อหยุด")
    await asyncio.sleep(30)  # ติดตามเป็นเวลา 30 วินาที

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(main())
```

---

## ปัญหา: ทำไมต้องจัดการ Streams

เมื่อใช้ gRPC streaming ใน PyMT5 การเข้าใจ lifecycle ของ stream เป็นสิ่งสำคัญ:

**Stream subscriptions** (`on_symbol_tick`, `on_trade` ฯลฯ) คือ **async tasks ที่ทำงานอยู่พร้อม network connections** และจะทำงานต่อไปจนกว่าจะสั่งหยุด

---

## อธิบายปัญหา

### จะเกิดอะไรขึ้นหากไม่ Cleanup ให้ถูกต้อง

```python
# ❌ ไม่ควรทำ: Stream ทำงานต่อไปไม่สิ้นสุด
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ ปัญหา: Stream ยังทำงานอยู่ใน background!
                   # ❌ ปัญหา: ยังไม่ได้ปิด gRPC connection!

    # ❌ Stream ยังคงใช้ resources ต่อไป
    # ❌ Network connection ยังคงเปิดอยู่
    # ❌ มีการใช้ memory สะสมเพิ่มขึ้นเรื่อย ๆ
```

**ผลที่เกิดขึ้น:**

- Background async task ยังคงใช้ resources
- MT5 terminal ยังคงส่ง updates
- เกิด **async task leak** — tasks สะสมใน event loop
- Network connection ยังคงเปิดอยู่
- ปล่อย streams ทิ้งไว้หลายรายการทำให้เกิด **resource leak ร้ายแรง**

---

## วิธีแก้และแนวทางปฏิบัติที่ดี

## วิธีแก้ที่ 1: ใช้ cancellation_event เสมอ ✅

### รูปแบบที่ 1: สร้าง cancellation_event ตั้งแต่ต้น

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ สำคัญมาก: สร้าง cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ ส่งให้ stream
        ):
            tick = tick_data.symbol_tick
            print(f"ราคา: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ ถูกต้อง: ส่งสัญญาณให้หยุด
                break

    finally:
        # ✅ สำคัญมาก: ให้เวลา stream cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(proper_cancellation())
```

### รูปแบบที่ 2: กำหนด Timeout ด้วย asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"ราคา: {tick_data.symbol_tick.bid:.5f}")

        # ✅ หยุดอัตโนมัติหลังผ่านไป 30 วินาที
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream หมดเวลาที่กำหนดแล้ว")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(timeout_pattern())
```

---

## วิธีแก้ที่ 2: Cleanup ใน finally Block เสมอ ✅

**สำคัญมาก:** Disconnect เสมอและรอให้ stream cleanup เสร็จ

### ✅ ถูกต้อง — Cleanup อย่างเหมาะสม

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # ประมวลผลข้อมูล...
            pass

    finally:
        # ✅ สำคัญมาก: ทำ cleanup ตามลำดับ
        # ขั้นที่ 1: ส่งสัญญาณให้ streams ทั้งหมดหยุด
        cancel_event.set()

        # ขั้นที่ 2: รอให้ cleanup อย่างเรียบร้อย (0.5–1.0 วินาที)
        await asyncio.sleep(0.5)

        # ขั้นที่ 3: ปิด gRPC channel
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(proper_cleanup())
```

---

## error ที่พบบ่อยในการใช้ Streaming

### ❌ error ที่ 1: ไม่มี Cancellation Event

```python
# ❌ ไม่ถูกต้อง: ไม่มีวิธีหยุด stream อย่างเรียบร้อย
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # หากต้องการหยุด จะหยุดอย่างเรียบร้อยไม่ได้!
```

**วิธีแก้:**
```python
# ✅ ถูกต้อง: หยุดอย่างเรียบร้อยได้ทุกเมื่อ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # ตอนนี้เรียก cancel_event.set() เพื่อหยุดได้
```

---

### ❌ error ที่ 2: ใช้ Break โดยไม่ Cleanup

```python
# ❌ ไม่ถูกต้อง: Break ไม่ได้ cleanup resources
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream ยังคงทำงานอยู่!

    # ❌ ไม่ได้ cleanup — resources รั่วไหล!
```

**วิธีแก้:**
```python
# ✅ ถูกต้อง: Cleanup อย่างเหมาะสมใน finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ เวลาสำหรับ Cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")
```

---

### ❌ error ที่ 3: ไม่ Disconnect

```python
# ❌ ไม่ถูกต้อง: ไม่ปิด Channel
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # ประมวลผล...
        pass

    # ❌ ลืม disconnect — connection รั่วไหล!
```

**วิธีแก้:**
```python
# ✅ ถูกต้อง: Disconnect ใน finally เสมอ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # ประมวลผล...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ สำคัญมาก: ปิด gRPC channel
```

---

## ตัวอย่างขั้นสูงพร้อม Enums

### ตัวอย่างที่ 1: กรอง Trade Events ตาม Type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    ติดตาม trade events และกรองตาม type โดยใช้ protobuf enums
    แสดงวิธีใช้ SUB_ENUM_TRADE_TRANSACTION_TYPE
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ใช้ protobuf enums เพื่อกรองข้อมูล
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("กำลังติดตามรายการธุรกรรมเทรด (กรองตาม type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ กรองตาม transaction type โดยใช้ enums
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] หมายเลข Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"ราคา={tx.price:.5f}, ปริมาณ={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] หมายเลข Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] รายการซื้อขาย={tx.deal_ticket}, คำสั่ง={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, ราคา={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(filter_trade_events())
```

---

### ตัวอย่างที่ 2: เรียงและกรอง Positions ตามกำไร

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    ติดตามกำไรของ positions และเรียงตาม P&L
    แสดงการประมวลผลข้อมูลขั้นสูงด้วย streaming
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("กำลังติดตาม positions (เรียงตามกำไร)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ รวบรวม positions ที่อัปเดตทั้งหมด
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ เรียงตามกำไรจากมากไปน้อย — รายการกำไรสูงอยู่ด้านบน
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] จำนวน Positions ทั้งหมด: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'กำไร':<12} {'สถานะ':<10}")
            print("-" * 60)

            # ✅ แสดง 5 รายการที่กำไรสูงสุดและ 5 รายการที่ขาดทุนสูงสุด
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ กำไร" if pos.profit > 0 else "❌ ขาดทุน"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... ละ positions ตรงกลางไว้ ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ กำไร" if pos.profit > 0 else "❌ ขาดทุน"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ คำนวณสถิติ
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P&L รวม: {total_profit:+.2f} | รายการกำไร: {winners} | รายการขาดทุน: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### ตัวอย่างที่ 3: กรอง Orders ตาม State และ Type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    ติดตามเหตุการณ์การเทรดและกรอง orders ตาม state และ type
    แสดงวิธีกรองข้อมูลที่ซับซ้อนโดยใช้ enums หลายตัว
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ กำหนด enum values สำหรับกรองข้อมูล
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("กำลังติดตาม pending orders (กรองตาม state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ ประมวลผล orders ใหม่ — กรองเฉพาะ pending limit orders
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ ประมวลผล orders ที่ state เปลี่ยน — แสดงเฉพาะที่ fill หรือ cancel แล้ว
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] จับคู่ คำสั่ง #{current.ticket} แล้ว: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] ยกเลิก คำสั่ง #{current.ticket} แล้ว: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(filter_orders_by_state())
```

---

### ตัวอย่างที่ 4: รวม Ticks หลาย Symbols แล้วเรียงลำดับ

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    รวม ticks จากหลาย symbols แล้วเรียงตาม spread
    แสดงการประมวลผลข้อมูลขั้นสูงจากหลาย symbols
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ติดตาม tick ล่าสุดของแต่ละ symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"กำลังติดตาม {len(symbols)} symbols และเรียงตาม spread...")
        print("-" * 80)

        update_interval = 5  # แสดงผลที่เรียงแล้วทุก 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ อัปเดต tick ล่าสุดของ symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ แสดงสรุปที่เรียงแล้วทุก ๆ N ticks
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] สรุป Tick (เรียงตาม spread):")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ คำนวณ spreads แล้วเรียงลำดับ
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # เรียงตาม spread จากน้อยไปมาก — ค่าต่ำสุดอยู่ด้านบน
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ แสดงผลที่เรียงแล้ว
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # สำหรับคู่เงินที่แสดง 4 หลัก
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"ได้รับ ticks ทั้งหมด: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Streams หลายรายการที่ทำงานพร้อมกัน

### ตัวอย่าง: รัน Streams หลายรายการพร้อมกัน

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    รัน streaming methods หลายรายการพร้อมกัน
    แสดงวิธีจัดการ streams หลายรายการอย่างถูกต้อง
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ ใช้ cancellation event ตัวเดียวกับ streams ทั้งหมด
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """ติดตามข้อมูล tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """ติดตาม trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] ได้รับ Event: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """ติดตามกำไรของ positions"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] อัปเดต {total_positions} positions แล้ว")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """หยุดอัตโนมัติเมื่อครบเวลาที่กำหนด"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] กำลังหยุดอัตโนมัติหลัง {duration} วินาที...")
        cancel_event.set()

    try:
        print("กำลังเริ่ม streams หลายรายการพร้อมกัน...")
        print("-" * 60)

        # ✅ รัน streams ทั้งหมดพร้อมกัน
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # หยุดทั้งหมดหลัง 30 วินาที
        )

    finally:
        # ✅ ตรวจให้แน่ใจว่าได้ตั้ง cancellation event แล้ว
        cancel_event.set()

        # ✅ รอให้ streams ทั้งหมด cleanup เสร็จ
        await asyncio.sleep(0.5)

        # ✅ Disconnect (ปิด channel)
        try:
            await account.disconnect()
            print("[DONE] หยุด streams ทั้งหมดอย่างเรียบร้อยแล้ว")
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## หมายเหตุเกี่ยวกับสถาปัตยกรรม

### Streaming ของ Python ใน MT5Account ทำงานอย่างไร

**🔑 จุดสำคัญที่ต้องเข้าใจ:**

**เมธอด streaming ทั้งหมด** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) ใช้ **กลไกเดียวกันภายใน** คือ `execute_stream_with_reconnect`

ด้วยเหตุนี้:
- พฤติกรรมของ while loop จึงมีผลกับ streaming operations **ทั้งหมด**
- ต้องใช้กลไก `cancellation_event` กับ streaming methods **ทั้งหมด**
- กฎการ cleanup resources **เหมือนกัน** สำหรับ streaming operations ทุกตัว

**ผู้ใช้ไม่เห็นขั้นตอนนี้โดยตรง** — เมื่อเรียก `account.on_symbol_tick()` ภายในจะเรียก `execute_stream_with_reconnect` ซึ่งมี reconnection loop ที่ทำงานต่อเนื่อง

**การไหลของข้อมูล:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**ลำดับการส่งสัญญาณยกเลิก:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**เมื่อคุณตั้ง cancellation_event:**

1. ผู้ใช้เรียก `cancel_event.set()` ในโค้ด
2. While loop ตรวจเงื่อนไขเมื่อเริ่มรอบถัดไป:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # หลัง .set() → ทั้งสองเงื่อนไขเป็น False → loop หยุด
   ```
3. รอบปัจจุบันทำงานจนเสร็จ (async for ส่งข้อมูลรายการสุดท้าย)
4. `finally` block ทำงาน → `stream.cancel()` ปิด gRPC stream ✅
5. loop หยุด (ไม่มีการสร้าง streams ใหม่)
6. ปิด network connection
7. คืน resources ✅

**ประเด็นสำคัญ:** while loop ตรวจ `cancellation_event.is_set()` **ทุกรอบ** การเรียก `.set()` ทำให้ loop ออกจากการทำงานหลัง stream ปัจจุบันเสร็จ

### กลไก Cleanup ของ MT5Account

⚠️ **สำคัญ:** กลไกนี้ทำงาน **ภายใน เมธอด streaming ทั้งหมด** เมื่อเรียก เมธอด streaming ใดก็ตาม (`on_symbol_tick`, `on_trade` ฯลฯ) เบื้องหลังจะใช้ `execute_stream_with_reconnect`

`execute_stream_with_reconnect` มีตรรกะสำหรับการเชื่อมต่อใหม่ในตัว พร้อม cleanup stream โดยอัตโนมัติ:

```python
# โครงสร้างจริงใน MT5Account
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ สำคัญมาก: reconnection loop ทำงานต่อเนื่อง
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # ส่งข้อมูลให้ผู้ใช้
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → ลอง reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ปิด gRPC stream ปัจจุบันเสมอ

        # ตรรกะสำหรับการเชื่อมต่อใหม่
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ loop ทำงานต่อ → สร้าง stream ใหม่
        else:
            break  # ออกจาก loop ได้เฉพาะตรงนี้
```

**หมายความว่า:**

✅ **สิ่งที่กลไกนี้ทำ:**
- ปิด gRPC stream ปัจจุบันอัตโนมัติ (ใน `finally` block)
- จัดการ network errors ด้วยการ reconnect อัตโนมัติ
- cleanup resources ของแต่ละ stream

⚠️ **สิ่งที่กลไกนี้ไม่ได้ทำ:**
- **ไม่หยุด reconnection loop** หากไม่มี `cancellation_event`
- **ไม่ป้องกันการสร้าง streams ใหม่**

**สิ่งสำคัญที่ต้องเข้าใจ:**

```python
# ❌ หากไม่มี cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # ไม่มี cancellation_event!
    if count >= 10:
        break  # ผู้ใช้สั่งหยุด → ปิด stream ปัจจุบัน ✅
                # แต่ while loop ทำงานต่อ → สร้าง stream ใหม่ ❌
                # → LEAK: stream ที่ถูกทิ้งไว้ยังทำงานต่อ

# ✅ เมื่อใช้ cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # หยุด while loop ✅
        break               # ปิด stream ปัจจุบัน ✅
                            # → CLEAN: ไม่มีการสร้าง streams ใหม่
```

**สรุป:**

- ✅ `stream.cancel()` cleanup **stream ปัจจุบัน**
- ❌ มีเพียง `cancellation_event.set()` เท่านั้นที่หยุด **reconnection while loop**
- 🔑 **วิธีทำงาน**: ตรวจ `while cancellation_event is None or not cancellation_event.is_set()` ทุกรอบ
- 🔴 **ไม่มี cancellation_event** → เงื่อนไข while เป็น True เสมอ → loop ทำงานไม่หยุด → **LEAK**
- 🔴 **มี cancellation_event แต่ไม่เรียก .set()** → เงื่อนไข while ยังคงเป็น True → loop ทำงานไม่หยุด → **LEAK**
- ✅ **เรียก cancellation_event.set()** → เงื่อนไข while เป็น False → loop หยุด → **CLEAN**
- ✅ **ต้องเรียก `disconnect()`** เพื่อคืน gRPC connection (เมธอดนี้ปิด channel)

---

## คำแนะนำ

### ✅ ควรทำ:

1. **ใช้ `cancellation_event` เสมอ** กับ streaming methods
2. **เรียก `cancel_event.set()` ทุกครั้ง** ก่อนออกจากการทำงาน
3. **ใช้ `try/finally` blocks เสมอ** เพื่อ cleanup
4. **รอ 0.5–1.0 วินาทีทุกครั้ง** หลังตั้ง cancellation_event
5. **disconnect เสมอ** ใน finally block: `await account.disconnect()`
6. **ใช้ `asyncio.wait_for()`** เพื่อกำหนด timeout อัตโนมัติ
7. **ใช้ `asyncio.gather()`** เพื่อรัน streams หลายรายการพร้อมกัน

### ❌ ไม่ควรทำ:

1. **อย่าเริ่ม streaming โดยไม่มี cancellation_event**
2. **อย่าออกจาก loop โดยไม่ตั้ง cancellation_event**
3. **อย่าลืม finally block** ที่มี cleanup code
4. **อย่าข้ามช่วงเวลารอ** หลังยกเลิก
5. **อย่าปล่อย channel เปิดค้างไว้** หลัง streaming เสร็จ
6. **อย่ามองข้าม exceptions** จาก streams

---

## การแก้ไขปัญหาและ Async Task Leaks

### ตรวจหา Task Leaks

```python
import asyncio

async def check_task_leaks():
    # ก่อนเริ่ม streaming
    before = len(asyncio.all_tasks())
    print(f"จำนวน Tasks ก่อนเริ่ม: {before}")

    # ใส่โค้ด streaming ของคุณตรงนี้...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  คำเตือนขณะ Disconnect: {e}")

    # หลังจบ streaming ให้รอสักครู่เพื่อ cleanup
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"จำนวน Tasks หลังจบ: {after}")
    print(f"จำนวน Tasks ที่รั่วไหล: {after - before}")
    # ควรเหลือ 0–1 หาก cleanup ถูกต้อง

asyncio.run(check_task_leaks())
```

### ตรวจสอบ Pending Tasks

```python
import asyncio

async def debug_pending_tasks():
    # ดึง tasks ทั้งหมด
    tasks = asyncio.all_tasks()

    print(f"จำนวน pending tasks ทั้งหมด: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"งาน {i}: {task.get_name()}")
        print(f"  Coroutine: {task.get_coro()}")
        print(f"  เสร็จแล้ว: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ยังคงทำงานอยู่!")
        print()
```

### รูปแบบ Leak ที่พบบ่อย

1. **ไม่ใช้ cancellation_event:**
   ```python
   # ❌ Leak: stream ไม่หยุดทำงาน
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # ลืมพารามิเตอร์ cancellation_event
       pass
   ```

2. **ไม่ตั้ง cancellation_event:**
   ```python
   # ❌ Leak: stream ยังทำงานต่อหลัง break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # ลืม cancel_event.set()
   ```

3. **ไม่ปิด channel:**
   ```python
   # ❌ Leak: connection ยังคงเปิดอยู่
   cancel_event.set()
   await asyncio.sleep(0.5)
   # ลืม await account.disconnect()
   ```

---

## ดูเพิ่มเติม

* **[ภาพรวม Streaming Methods](../MT5Account/MT5Account.Master.Overview.md)** — เอกสาร streaming methods ฉบับเต็ม
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** — คู่มืออ้างอิง Tick streaming
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** — คู่มืออ้างอิง Trade events
* **[เอกสาร Python asyncio](https://docs.python.org/3/library/asyncio.html)** — คู่มือ asyncio อย่างเป็นทางการ
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — คู่มือ gRPC Python อย่างเป็นทางการ

---

**จำไว้:** Streams เป็นเครื่องมือที่มีประสิทธิภาพสำหรับรับ market data แบบ real-time แต่ต้องจัดการ lifecycle ให้เหมาะสม ทำความเข้าใจ cancellation_event และ cleanup ใน finally blocks เสมอ แล้วโค้ด streaming ของคุณจะทำงานได้เสถียรโดยไม่มี leaks ขอให้สนุกกับการทำ streaming! 🚀
