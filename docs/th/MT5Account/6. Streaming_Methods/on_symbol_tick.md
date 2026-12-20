# สตรีม Tick ของ Symbol แบบเรียลไทม์

> **request:** สมัครรับข้อมูล Tick แบบเรียลไทม์ของ Symbol ที่ระบุ

**ข้อมูล API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.SubscriptionService`
* **นิยาม Proto:** `OnSymbolTick` (ประกาศไว้ใน `mt5-term-api-subscriptions.proto`)

### RPC

* **บริการ:** `mt5_term_api.SubscriptionService`
* **เมธอด:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สตรีมข้อมูล Tick ราคาของ Symbol ที่ระบุแบบเรียลไทม์
* **ใช้ทำไม:** ติดตามราคาปัจจุบัน ใช้กลยุทธ์ที่อิง Tick และติดตามความเคลื่อนไหวของตลาด
* **ความถี่สูง:** อาจมีข้อมูลอัปเดตหลายครั้งต่อวินาทีในช่วงที่ตลาดมีการซื้อขายคึกคัก

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ติดตามการเปลี่ยนแปลงราคาของ Symbol แบบเรียลไทม์
* ใช้กลยุทธ์การเทรดที่อิง Tick
* ติดตาม Spread ระหว่าง Bid/Ask แบบเรียลไทม์
* สร้าง Dashboard ราคาแบบสด
* ตรวจจับการเคลื่อนไหวของราคาได้ทันที
* รวบรวมข้อมูล Tick เพื่อวิเคราะห์


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        สมัครรับข้อมูล Tick แบบเรียลไทม์ของ Symbol ที่ระบุ

        Yields:
            OnSymbolTickData: สตรีม async ของข้อมูล Tick ที่ส่งกลับมา
        """
```

**ข้อความ request:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | ชื่อ Symbol ที่ต้องการสมัครรับข้อมูล (เช่น ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิกการสตรีม (ไม่บังคับ)          |

---

## ⬆️ ข้อมูลขาออก - Async Generator

เมธอดนี้ส่งคืน async generator ที่สร้างออบเจ็กต์ `OnSymbolTickData`

**ฟิลด์ของ `OnSymbolTickData`:**

| ฟิลด์                         | ประเภท                      | คำอธิบาย                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | ข้อมูล Tick (ดูรายละเอียดด้านล่าง)                |
| `terminal_instance_guid_id`   | `str`                     | ตัวระบุ terminal instance         |

**ฟิลด์ของ `MrpcSubscriptionMqlTick`:**

| ฟิลด์         | ประเภท                          | คำอธิบาย                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | ชื่อ Symbol                              |
| `time`        | `google.protobuf.Timestamp`   | เวลาที่อัปเดตราคาล่าสุด                |
| `time_msc`    | `int64`                       | เวลาที่อัปเดตราคาล่าสุด (milliseconds) |
| `bid`         | `float64`| ราคา Bid ปัจจุบัน                        |
| `ask`         | `float64`| ราคา Ask ปัจจุบัน                        |
| `last`        | `float64`| ราคาของ Deal ล่าสุด (Last)                |
| `volume`      | `uint64` | ปริมาณของราคา Last ปัจจุบัน        |
| `volume_real` | `float64`| ปริมาณของราคา Last ปัจจุบัน (real) |
| `flags`       | `uint32` | Flag ของ Tick (ระบุฝั่งซื้อ/ขาย)         |


---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OnSymbolTick - วิธีทำงาน](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดสตรีมของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect` โดยอัตโนมัติ
* **Async generator:** เมธอดนี้ส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **หลาย Symbol:** สมัครรับข้อมูลหลาย Symbol ภายในสตรีมเดียวได้
* **การยกเลิก:** ส่ง `asyncio.Event` และเรียก `event.set()` เพื่อหยุดสตรีมอย่างเรียบร้อย
* **ความถี่สูง:** สตรีม Tick อาจมีความถี่สูงมาก จึงควรประมวลผลข้อมูลอย่างมีประสิทธิภาพ
* **การจัดการ resource:** ยกเลิกสตรีมทุกครั้งเมื่อใช้งานเสร็จเพื่อคืน resource
* **error-handling:** error จะถูกส่งมาในรูป exception ให้ครอบด้วย try/except เพื่อจัดการ
* **การจัดการ UUID:** Server จะสร้าง UUID ของ terminal instance ให้อัตโนมัติหากไม่ได้ระบุไว้ 
  หากต้องการกำหนดเอง (เช่น เมื่อต้องสตรีมข้อมูล) ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ติดตาม Tick สดของ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # สมัครรับข้อมูล Tick ของ EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("กำลังหยุดสตรีม Tick...")

    finally:
        await account.channel.close()

# เริ่มทำงาน
asyncio.run(monitor_ticks())
```

### 2) ติดตามหลาย Symbol พร้อมยกเลิกได้

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # สร้าง Event สำหรับยกเลิก
    cancel_event = asyncio.Event()

    # หยุดหลังผ่านไป 30 วินาที
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nกำลังหยุดสตรีม...")

    try:
        # เริ่ม Task ยกเลิกอัตโนมัติ
        cancel_task = asyncio.create_task(auto_cancel())

        # สมัครรับข้อมูลหลาย Symbol
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # สำหรับคู่เงินที่มีทศนิยม 4 ตำแหน่ง

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) ติดตามสถิติ Spread ระหว่าง Bid/Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # เก็บข้อมูลสถิติ
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # หยุดหลังผ่านไป 60 วินาที
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # แสดงสถิติ
        print("\n=== สถิติ Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  จำนวน Tick ที่ได้รับ: {len(spread_list)}")
            print(f"  Spread เฉลี่ย: {avg_spread * 10000:.1f} pips")
            print(f"  Spread ต่ำสุด: {min_spread * 10000:.1f} pips")
            print(f"  Spread สูงสุด: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) ระบบแจ้งเตือนราคา

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ตั้งการแจ้งเตือนราคา
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # ตรวจสอบเมื่อราคาสูงกว่าเกณฑ์
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # ตรวจสอบเมื่อราคาต่ำกว่าเกณฑ์
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} Bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # หยุดเมื่อแจ้งเตือนครบทุกเงื่อนไข
            if len(triggered) == len(alerts) * 2:
                print("\nแจ้งเตือนครบทุกเงื่อนไขแล้ว กำลังหยุด...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) บันทึก Tick แบบเรียลไทม์ลง CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # หยุดหลังผ่านไป 5 นาที
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # เปิดไฟล์ CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'ปริมาณ'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # เขียนข้อมูลลง CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"บันทึก Tick แล้ว {tick_count} รายการ...")
                    csvfile.flush()  # เขียนข้อมูลลงดิสก์

        await stop_task
        print(f"\nจำนวน Tick ที่บันทึกทั้งหมด: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) ติดตาม Tick พร้อมกันด้วย Task หลายตัว

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """ประมวลผล Tick ของ EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # จำกัดความถี่ในการแสดงผล

async def process_gbpusd_ticks(account):
    """ประมวลผล Tick ของ GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # จำกัดความถี่ในการแสดงผล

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

    try:
        # เรียกใช้หลายสตรีมพร้อมกัน
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nกำลังหยุดสตรีม...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 ดูเพิ่มเติม

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - ดึงข้อมูล Tick ปัจจุบันแบบ snapshot (ครั้งเดียว)
* [OnTrade](./on_trade.md) - สตรีมเหตุการณ์การเทรด
* [OnPositionProfit](./on_position_profit.md) - สตรีมข้อมูลกำไรของ Position
