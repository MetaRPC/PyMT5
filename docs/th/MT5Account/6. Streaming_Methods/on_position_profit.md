# สตรีมกำไร/ขาดทุนของ Position แบบเรียลไทม์

> **request:** สมัครรับข้อมูลกำไร/ขาดทุนแบบเรียลไทม์ของ Position ที่เปิดอยู่

**ข้อมูล API:**

* **Python API:** `MT5Account.on_position_profit(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.SubscriptionService`
* **นิยาม Proto:** `OnPositionProfit` (ประกาศไว้ใน `mt5-term-api-subscriptions.proto`)

### RPC

* **บริการ:** `mt5_term_api.SubscriptionService`
* **เมธอด:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 สรุปสั้น ๆ

* **คืออะไร:** สตรีมข้อมูลกำไร/ขาดทุนของ Position เป็นระยะ
* **ใช้ทำไม:** ติดตาม P/L ใช้ตรรกะสำหรับ Stop Loss และดูผลการดำเนินงานของบัญชี
* **อัปเดตเป็นระยะ:** ส่งข้อมูลตามช่วงเวลาที่กำหนด (เช่น ทุก 500 ms)

---

## 🎯 วัตถุประสงค์

ใช้เมธอดนี้เพื่อ:

* ติดตามกำไร/ขาดทุนแบบเรียลไทม์ของ Position ที่เปิดอยู่
* ใช้ตรรกะ Stop Loss และ Take Profit ที่ปรับเปลี่ยนได้
* ติดตามผลการดำเนินงานของบัญชีแบบเรียลไทม์
* ตั้งการแจ้งเตือนกำไร/ขาดทุน
* สร้าง Dashboard P/L แบบเรียลไทม์
* ตรวจจับการเปลี่ยนแปลงของ Position ได้ทันที

---

## 📚 บทแนะนำ

ดูคำอธิบายทีละบรรทัดพร้อมตัวอย่างได้ที่:
**[OnPositionProfit - วิธีทำงาน](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        สมัครรับข้อมูลกำไรของ Position ที่เปิดอยู่แบบเรียลไทม์

        Yields:
            OnPositionProfitData: ข้อมูลอัปเดตกำไร
        """
```

**ข้อความ request:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // ช่วงเวลา Polling หน่วยเป็นมิลลิวินาที
  bool ignore_empty_data = 2;           // ข้ามเฟรมที่ไม่มีการเปลี่ยนแปลง (ค่าเริ่มต้น: true)
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์            | ประเภท                           | คำอธิบาย                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | ช่วงเวลา (หน่วยมิลลิวินาที) สำหรับดึงข้อมูลจาก Server   |
| `ignore_empty`       | `bool`                         | ข้ามเฟรมที่ไม่มีการเปลี่ยนแปลง (ค่าเริ่มต้น: True)    |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event สำหรับยกเลิกการสตรีม (ไม่บังคับ)          |

---

## ⬆️ ข้อมูลขาออก - Async Generator

เมธอดนี้ส่งคืน async generator ที่สร้างออบเจ็กต์ `OnPositionProfitData`

**ฟิลด์ของ `OnPositionProfitData`:**

| ฟิลด์                         | ประเภท                                   | คำอธิบาย                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | ประเภทข้อมูลอัปเดต                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Position ที่เพิ่งเปิด               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Position ที่กำไรเปลี่ยนแปลง        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Position ที่ปิดแล้ว                     |
| `account_info`                | `OnEventAccountInfo`                   | ข้อมูลบัญชีปัจจุบัน          |
| `terminal_instance_guid_id`   | `str`                                  | ตัวระบุ terminal instance         |

**ฟิลด์ของ `OnPositionProfitPositionInfo`:**

| ฟิลด์             | ประเภท     | คำอธิบาย                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | index ของ Position ในรายการ               |
| `ticket`          | `uint64` | หมายเลข Ticket ของ Position                   |
| `profit`          | `double` | กำไร/ขาดทุนปัจจุบัน                      |
| `position_symbol` | `string` | Symbol ที่ใช้เทรด                           |

**ฟิลด์ของ `OnEventAccountInfo`:**

| ฟิลด์             | ประเภท     | คำอธิบาย                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Balance ของบัญชี                          |
| `equity`          | `double` | Equity ของบัญชี                           |
| `profit`          | `double` | กำไรรวม                             |
| `margin`          | `double` | Margin ที่ใช้ไป                              |
| `margin_free`     | `double` | มาร์จิ้นคงเหลือ                              |

**Enum ประเภท Position (SUB_ENUM_POSITION_TYPE):**

| ชื่อ                      | ค่า | คำอธิบาย                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Position ฝั่ง BUY (Long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Position ฝั่ง SELL (Short)                |

**ตัวอย่างการใช้งาน:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# เข้าถึงค่า enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 หมายเหตุและคำแนะนำ

* **เชื่อมต่อใหม่อัตโนมัติ:** เมธอดสตรีมของ `MT5Account` มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว และเชื่อมต่อใหม่ผ่าน `execute_stream_with_reconnect` โดยอัตโนมัติ
* **Async generator:** เมธอดนี้ส่งคืน async generator ให้ใช้ `async for` เพื่อรับข้อมูล
* **ช่วงเวลา Polling:** เลือกช่วงเวลาตามความต้องการ ช่วงที่สั้นลงจะได้ข้อมูลถี่ขึ้น แต่เพิ่มภาระการทำงาน
* **ข้ามข้อมูลว่าง:** ตั้ง `ignore_empty=True` เพื่อข้ามการอัปเดตเมื่อไม่มีความเปลี่ยนแปลง (แนะนำ)
* **สามรายการ:** การอัปเดตแต่ละครั้งมี `new_positions`, `updated_positions` และ `deleted_positions`
* **ข้อมูลบัญชี:** การอัปเดตแต่ละครั้งมี Balance, Equity และ Margin ปัจจุบันของบัญชี
* **การจัดการ resource:** ยกเลิกสตรีมทุกครั้งเมื่อใช้งานเสร็จเพื่อคืน resource

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ติดตาม P/L ของ Position ทั้งหมด

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Poll ทุก 500 ms และข้ามข้อมูลอัปเดตที่ไม่มีการเปลี่ยนแปลง
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Position ใหม่
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Position ใหม่ #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Position ที่อัปเดต (กำไรเปลี่ยนแปลง)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] อัปเดต Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Position ที่ปิดแล้ว
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] ปิด Position #{pos.ticket} ({pos.position_symbol}): "
                          f"Final P&L={pos.profit:.2f}")

            # สรุปข้อมูลบัญชี
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] ยอดเงินคงเหลือ={acc.balance:.2f}, "
                      f"มูลค่า Equity={acc.equity:.2f}, กำไร={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("กำลังหยุดสตรีม...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard P/L รวมแบบเรียลไทม์

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ติดตาม Position ทั้งหมด
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # เพิ่ม Position ใหม่
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # อัปเดต Position ที่มีอยู่
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # ลบ Position ที่ปิดแล้ว
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # คำนวณ P/L รวม
            total_profit = sum(profit for _, profit in positions.values())

            # แสดง Dashboard
            print("\033[2J\033[H")  # ล้างหน้าจอ
            print("=" * 60)
            print(f"แดชบอร์ด P/L แบบเรียลไทม์")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"ยอดเงินคงเหลือ:  ${acc.balance:,.2f}")
                print(f"มูลค่า Equity:   ${acc.equity:,.2f}")
                print(f"Margin:   ${acc.margin:,.2f}")
                print(f"มาร์จิ้นคงเหลือ:     ${acc.free_margin:,.2f}")
                print(f"กำไร:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPosition ที่เปิดอยู่: {len(positions)}")
            print(f"P/L รวม: ${total_profit:,.2f}\n")

            # แสดง Position แยกแต่ละรายการ
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nกำลังหยุด Dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) ใช้ Stop Loss อัตโนมัติเมื่อถึงเป้ากำไร

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
            # ตรวจสอบว่า Position ที่อัปเดตถึงเป้ากำไรหรือยัง
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] ถึงเป้ากำไรแล้วสำหรับ #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # ปิด Position
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # ปิดทั้งหมด
                        deviation=20,
                        comment="ปิดอัตโนมัติเมื่อถึง TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # สำเร็จ
                        print(f"[SUCCESS] ปิด Position #{pos.ticket} แล้ว")
                    else:
                        print(f"[FAILED] ปิดไม่สำเร็จ #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nกำลังหยุด TP อัตโนมัติ...")

    finally:
        await account.channel.close()

# ปิด Position เมื่อกำไรถึง $100
asyncio.run(auto_take_profit(100.0))
```

### 4) ป้องกันเมื่อขาดทุนถึงขีดจำกัด

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
            # ตรวจสอบการขาดทุนที่สูงเกินไป
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] ขาดทุนเกินขีดจำกัดสำหรับ #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # ปิดฉุกเฉิน
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # อนุญาตให้ใช้ Slippage สูงขึ้นในกรณีฉุกเฉิน
                        comment="หยุดฉุกเฉิน"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] ปิด Position #{pos.ticket} แล้ว")
                    else:
                        print(f"[FAILED] ปิดไม่สำเร็จ: {result.error.description}")

    except KeyboardInterrupt:
        print("\nกำลังหยุดระบบป้องกันการขาดทุน...")

    finally:
        await account.channel.close()

# ปิด Position เมื่อขาดทุนเกิน $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) ติดตามสถิติ P/L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # เพิ่ม Position ใหม่
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # อัปเดตสถิติ
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # ทำเครื่องหมาย Position ที่ถูกลบ
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # แสดงสถิติ
        print("\n" + "=" * 70)
        print("รายงานสถิติ P/L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  กำไรสูงสุด:    ${s['max_profit']:>10,.2f}")
            print(f"  ขาดทุนสูงสุด:      ${s['max_loss']:>10,.2f}")
            print(f"  จำนวนอัปเดต:       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P/L สุดท้าย:     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P/L ปัจจุบัน:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# ติดตามสถิติเป็นเวลา 5 นาที
asyncio.run(track_pnl_stats(300))
```

### 6) แจ้งเตือนเมื่อกำไรรวมของบัญชีถึงเป้า

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # ตรวจสอบว่าถึงเป้าหมายหรือยัง
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"กำไรรวมของบัญชี: ${total_profit:.2f}")
                    print(f"ยอดเงินคงเหลือ: ${update.account_info.balance:.2f}")
                    print(f"มูลค่า Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # แสดงความคืบหน้า
                progress = (total_profit / target) * 100
                print(f"\rกำไร: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% of target)", end="")

    except KeyboardInterrupt:
        print("\nกำลังหยุดระบบแจ้งเตือน...")

    finally:
        await account.channel.close()

# แจ้งเตือนเมื่อกำไรรวมถึง $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 ดูเพิ่มเติม

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - ดึงรายละเอียด Position ทั้งหมด (snapshot)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - ปิด Position
* [OnSymbolTick](./on_symbol_tick.md) - สตรีมข้อมูลอัปเดตราคา
* [AccountSummary](../1.%20Account_Information/account_summary.md) - ดูข้อมูลบัญชี (snapshot)
