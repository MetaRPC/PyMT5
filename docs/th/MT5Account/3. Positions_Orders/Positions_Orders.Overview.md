# MT5Account - Positions และ Orders - ภาพรวม

> จัดการ position ที่เปิดอยู่ pending order และข้อมูลการเทรดย้อนหลัง ดู Tick Value และวิเคราะห์ผลการเทรด

## 📁 เนื้อหาในหมวดนี้

* **[positions_total](./positions_total.md)** - **นับจำนวนเท่านั้น** ของ position ที่เปิดอยู่ (ตรวจสอบได้รวดเร็ว)
* **[opened_orders](./opened_orders.md)** - **รายละเอียดทั้งหมด** ของ pending order และ position ที่เปิดอยู่
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **เฉพาะ ticket ID** ของ order/position ที่เปิดอยู่ (payload เล็กกว่าการดึงรายละเอียดเต็ม)
* **[order_history](./order_history.md)** - **ประวัติ order และ deal** ในช่วงเวลาที่กำหนด พร้อมแบ่งหน้า
* **[positions_history](./positions_history.md)** - **ประวัติ position ที่ปิดแล้ว** โดยกรองตามเวลาเปิด
* **[tick_value_with_size](./tick_value_with_size.md)** - **Tick Value และขนาดสัญญา** ของหลาย Symbol (ใช้คำนวณ P/L)

---

## 📚 บทแนะนำทีละขั้นตอน

ต้องการคำอธิบายละเอียดพร้อมอธิบายโค้ดทีละบรรทัดหรือไม่ ดูได้จากคู่มือต่อไปนี้:

* **[positions_total - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 สรุปแบบเข้าใจง่าย

* **positions_total** - ดู**จำนวน** position ที่เปิดอยู่อย่างรวดเร็ว (ไม่มีรายละเอียด)
* **opened_orders** - ดู**ภาพรวมครบถ้วน**ของ pending order และ position ที่เปิดอยู่
* **opened_orders_tickets** - ดู**เฉพาะ ticket ID** (มีประสิทธิภาพกว่าการดึงรายละเอียดเต็ม)
* **order_history** - ดู**order/deal ย้อนหลัง**ในช่วงวันที่กำหนด
* **positions_history** - ดู**position ที่ปิดแล้ว**พร้อมข้อมูลกำไร/ขาดทุน
* **tick_value_with_size** - ดู**Tick Value** เพื่อคำนวณกำไรต่อ pip

> จำง่าย ๆ: ต้องการ**จำนวนอย่างเดียว** ใช้ `positions_total()`; ต้องการ**ticket ID** ใช้ `opened_orders_tickets()`; ต้องการ**รายละเอียดทั้งหมด** ใช้ `opened_orders()`; ต้องการ**ประวัติ** ใช้ `order_history()` หรือ `positions_history()`

---

## เลือกเมธอดอย่างรวดเร็ว

| สิ่งที่ต้องการ                                        | เมธอด                     | ค่าที่ส่งกลับ              | ข้อมูลหลักที่ต้องระบุ                 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| จำนวน position ที่เปิดอยู่                              | `positions_total`         | PositionsTotalData (จำนวน) | *(ไม่มี)*                            |
| รายละเอียดทั้งหมดของ order/position ที่เปิดอยู่                | `opened_orders`           | OpenedOrdersData (รายการ)   | วิธีเรียงลำดับ (ไม่บังคับ)                |
| เฉพาะ ticket ID ของรายการที่เปิดอยู่                      | `opened_orders_tickets`   | รายการ ticket ID        | *(ไม่มี)*                            |
| ประวัติ order ในช่วงเวลาที่กำหนด                  | `order_history`           | OrdersHistoryData          | from_dt, to_dt, วิธีเรียงลำดับ, page     |
| ประวัติ position ที่ปิดแล้ว                          | `positions_history`       | PositionsHistoryData       | sort_type, ช่วงเวลาเปิด, page    |
| Tick Value และขนาดสัญญา                       | `tick_value_with_size`    | TickValueWithSizeData      | รายการชื่อ Symbol                |

---

## ℹ️ ข้อมูลอ้างอิงและข้อควรระวัง

* **positions_total** - วิธีตรวจว่ามี position อยู่หรือไม่ที่เร็วที่สุด (ได้แค่จำนวน ไม่มีรายละเอียด)
* **opened_orders กับ opened_orders_tickets** - ใช้เวอร์ชัน tickets เพื่อลด payload เมื่อต้องการเพียง ID
* **order_history กับ positions_history** - `order_history` ดึง order/deal ส่วน `positions_history` ดึง position ที่ปิดแล้ว
* **การแบ่งหน้า** - `order_history` และ `positions_history` รองรับข้อมูลจำนวนมากโดยใช้พารามิเตอร์ page และ size
* **ตัวกรองเวลา** - `order_history` ใช้เวลาปิด ส่วน `positions_history` ใช้เวลาเปิด
* **Tick Value** - ใช้คำนวณ P/L ต่อ pip/tick โดยคูณกับระยะการเคลื่อนไหวของ pip และขนาด lot
* **ขนาดสัญญา** - โดยทั่วไปคู่ Forex หลักมีขนาด 100,000 ส่วนโลหะมีขนาด 100 (ขึ้นอยู่กับ Symbol)

---

## 🟢 ตัวอย่างโค้ดแบบสั้น

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# ดูจำนวน position ที่เปิดอยู่
data = await account.positions_total()
print(f"Position ที่เปิดอยู่: {data.total_positions} รายการ")
```

```python
# ดึง order และ position ที่เปิดอยู่ทั้งหมด
data = await account.opened_orders()

print(f"Pending order: {len(data.opened_orders)} รายการ")
print(f"Position ที่เปิดอยู่: {len(data.position_infos)}")

# แสดง position
for pos in data.position_infos:
    print(f"ตำแหน่ง #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ดึงเฉพาะ ticket ID (payload เล็ก)
data = await account.opened_orders_tickets()

print(f"คำสั่ง tickets: {data.opened_orders_tickets}")
print(f"ticket ของ positions: {data.opened_position_tickets}")
```

```python
# ดูประวัติ order ย้อนหลัง 7 วัน
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"รวม orders: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"รายการซื้อขาย: ${item.history_deal.profit:.2f}")
```

```python
# ดู position ที่ปิดแล้วในช่วง 30 วันล่าสุด
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Position ที่ปิดแล้ว: {len(data.history_positions)} รายการ")
print(f"กำไรรวม: ${total_profit:+.2f}")
```

```python
# ดู มูลค่าต่อ tick ของ Symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: มูลค่าต่อ tick=${info.TradeTickValue:.2f}, "
          f"ขนาดสัญญา={info.TradeContractSize:.0f}")
```

```python
# ตรวจสอบว่าสามารถเปิด position ใหม่ได้หรือไม่ (ขีดจำกัด position)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] ถึงขีดจำกัด position แล้ว!")
else:
    print(f"[OK] เปิด position เพิ่มได้อีก {max_positions - data.total_positions} รายการ")
```

```python
# คำนวณ P/L ลอยตัวรวม
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"P/L ลอยตัวรวม: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] บัญชีอยู่ในช่วง drawdown")
```

```python
# ติดตาม position ที่เปิดใหม่
async def monitor_positions(interval: float = 5.0):
    """ติดตามการเปลี่ยนแปลงของ position"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Position ใหม่: #{ticket}")
        for ticket in closed:
            print(f"[-] Position ที่ปิดแล้ว: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# วิเคราะห์ผลการเทรด
async def analyze_performance(days: int = 30):
    """วิเคราะห์ผลการเทรดย้อนหลัง N วัน"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nผลการดำเนินงาน ({days} วันที่ผ่านมา):")
    print(f"  จำนวนดีลทั้งหมด: {total}")
    print(f"  ดีลที่กำไร: {wins} ({win_rate:.1f}%)")
    print(f"  ดีลที่ขาดทุน: {losses}")
    print(f"  กำไรสุทธิ: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# คำนวณกำไรต่อ pip เพื่อกำหนดขนาด position
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """คำนวณขนาด position ตามความเสี่ยง"""
    # ดู มูลค่าต่อ tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # สมมติว่าใช้ 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks ต่อ pip

    # คำนวณขนาด lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"การกำหนดขนาด position ของ {symbol}:")
    print(f"  ความเสี่ยง: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pip")
    print(f"  ขนาด lot: {lots:.2f}")

    return lots

# ตัวอย่างการใช้งาน:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 ดูเพิ่มเติม

* **ข้อมูลบัญชี:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - ดูยอดเงิน Equity และ Leverage ของบัญชี
* **ข้อมูล Symbol:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ดูราคาและพารามิเตอร์ของ Symbol
* **การดำเนินการเทรด:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ส่งและจัดการคำสั่งเทรด
