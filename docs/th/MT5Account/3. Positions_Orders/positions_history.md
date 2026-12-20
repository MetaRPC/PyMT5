# ดึงประวัติ Position ที่ปิดแล้ว

> **request:** ดึง position ที่ปิดแล้วในช่วงเวลาที่กำหนด พร้อมรองรับการเรียงลำดับและแบ่งหน้า

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.positions_history(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.AccountHelper`
* **นิยาม Proto:** `PositionsHistory` (ประกาศไว้ใน `mt5-term-api-account-helper.proto`)
* **Enum ที่ใช้ในเมธอดนี้:** 2 enum รวม 13 constant (input 1 รายการ, output 1 รายการ)

### RPC

* **บริการ:** `mt5_term_api.AccountHelper`
* **เมธอด:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึง position ที่ปิดแล้ว โดยกรองตามช่วงเวลาเปิด position
* **ใช้ทำไม** ใช้วิเคราะห์ผลการเทรดและคำนวณสถิติของ position ที่ปิดแล้ว
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการข้อมูล position ที่ปิดแล้ว หากต้องการประวัติ order/deal ให้ใช้ `order_history()`

---

## 🎯 จุดประสงค์

ใช้ดึงประวัติ position ที่ปิดแล้ว เช่น:

* ดู position ที่ปิดแล้วในช่วงวันที่ระบุ
* วิเคราะห์ผลลัพธ์ของ position
* คำนวณกำไร/ขาดทุนแยกตาม position
* ตรวจสอบดีลที่ปิดแล้ว
* กรองตามเวลาเปิด position
* รองรับการแบ่งหน้าเมื่อมีข้อมูลจำนวนมาก

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [positions_history - วิธีทำงาน](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## รูปแบบเมธอด

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**ข้อความ request:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**ข้อความ Reply:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์       | ประเภท                                        | คำอธิบาย                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, required) | รูปแบบการเรียงลำดับ positions                 |
| `open_from`     | `datetime` (optional)                       | เวลาเริ่มต้นของตัวกรองเวลาเปิด (UTC)                      |
| `open_to`       | `datetime` (optional)                       | เวลาสิ้นสุดของตัวกรองเวลาเปิด (UTC)                        |
| `page`          | `int` (optional)                            | หมายเลขหน้าสำหรับแบ่งหน้า (ค่าเริ่มต้น 0)               |
| `size`          | `int` (optional)                            | จำนวนรายการต่อหน้า (ค่าเริ่มต้น 0 = ทั้งหมด)                     |
| `deadline`      | `datetime` (optional)                       | กำหนดเวลาสิ้นสุดของการเรียก gRPC (เวลา UTC)            |
| `cancellation_event` | `asyncio.Event` (optional)             | Event สำหรับยกเลิกการทำงาน                        |

**วิธีใช้:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดึง position ที่เปิดในช่วง 7 วันล่าสุด
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ ข้อมูลขาออก - `PositionsHistoryData`

| ฟิลด์               | ประเภท                           | Python Type                  | คำอธิบาย                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | รายการ position ที่ปิดไปแล้วในประวัติ      |
| `total_count`       | `int32`                        | `int`                        | จำนวน position ที่ตรงกันจากทุกหน้า |
| `next_page_token`   | `string`                       | `str`                        | cursor สำหรับหน้าถัดไป (ว่างเมื่อเป็นหน้าสุดท้าย) |

**ข้อมูล `PositionHistoryInfo` แต่ละรายการประกอบด้วย:**

| ฟิลด์              | ประเภท               | คำอธิบาย                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | index ในชุดผลลัพธ์                              |
| `position_ticket`  | `uint64`           | ticket ของ position ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | ประเภท order (BUY, SELL, etc.)          |
| `open_time`        | `Timestamp`        | เวลาเปิด position (เวลา server)                     |
| `open_time_utc`    | `Timestamp`        | เวลาเปิด position (UTC)                             |
| `close_time`       | `Timestamp`        | เวลาปิด position ตามเวลาของเซิร์ฟเวอร์                    |
| `close_time_utc`   | `Timestamp`        | เวลาปิด position (UTC)                            |
| `volume`           | `double`           | ปริมาณ position หน่วยเป็น lot                              |
| `open_price`       | `double`           | ราคาเปิด                                           |
| `close_price`      | `double`           | Close price                                          |
| `stop_loss`        | `double`           | ระดับ Stop Loss                                      |
| `take_profit`      | `double`           | ระดับ Take Profit                                    |
| `market_value`     | `double`           | Market value                                         |
| `commission`       | `double`           | ค่าคอมมิชชัน charged                                   |
| `fee`              | `double`           | ค่าธรรมเนียมเพิ่มเติมs                                      |
| `profit`           | `double`           | Position profit/loss                                 |
| `swap`             | `double`           | ค่า swap (rollover)                                      |
| `comment`          | `string`           | Comment                                              |
| `symbol`           | `string`           | ชื่อ Symbol                                          |
| `magic`            | `int64`            | Magic number (EA identifier)                         |

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto`

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | เรียงตามเวลาเปิดจากน้อยไปมาก |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | เรียงตามเวลาเปิดจากมากไปน้อย |
| `AH_POSITION_TICKET_ASC` | 2 | เรียงตาม ticket ID จากน้อยไปมาก |
| `AH_POSITION_TICKET_DESC` | 3 | เรียงตาม ticket ID จากมากไปน้อย |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

กำหนดไว้ใน `mt5-term-api-account-helper.proto` Used in `PositionHistoryInfo` to indicate order type.

| constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | คำสั่งซื้อแบบ Market |
| `AH_ORDER_TYPE_SELL` | 1 | คำสั่งขายแบบ Market |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | pending order แบบ Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | pending order แบบ Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | pending order แบบ Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | pending order แบบ Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | pending order แบบ Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | pending order แบบ Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | ปิด position ด้วย position ฝั่งตรงข้าม |

**วิธีใช้:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# กรอง position ประเภทซื้อ
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"ตำแหน่ง BUY: {pos.position_ticket}")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **กรองตามเวลาเปิด:** `open_from` และ `open_to` ใช้กรองตามเวลาเปิด position ไม่ใช่เวลาปิด
* **การแบ่งหน้า:** ใช้ `page` และ `size` เมื่อข้อมูลมีจำนวนมาก กำหนด `size=0` เพื่อดึงผลลัพธ์ทั้งหมด
* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อน
* **รองรับการเรียกพร้อมกัน:** เรียกพร้อมกันจาก asyncio task หลายรายการได้อย่างปลอดภัย
* **การจัดการ UUID:** หากไม่ได้ระบุ UUID ของ terminal instance ไว้ server จะสร้าง UUID ให้อัตโนมัติ หากต้องการกำหนดเอง เช่น ในกรณี streaming ให้ส่ง `id_=uuid4()` ไปยัง constructor

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู position ที่ปิดแล้วในช่วง 30 วันล่าสุด

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 30 วันล่าสุด
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Position ที่ปิดแล้ว: {len(data.history_positions)} รายการ")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) คำนวณกำไรรวมจาก position ที่ปิดแล้ว

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """คำนวณกำไรรวมจาก position ที่ปิดแล้ว"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Get all
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"สถิติ position ที่ปิดแล้ว:")
    print(f"  Position ทั้งหมด: {len(data.history_positions)}")
    print(f"  กำไรก่อนหักค่าใช้จ่าย: ${total_profit:+.2f}")
    print(f"  คอมมิชชัน: ${total_commission:.2f}")
    print(f"  ค่า swap: ${total_swap:+.2f}")
    print(f"  กำไรสุทธิ: ${net_profit:+.2f}")

    return net_profit

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) วิเคราะห์อัตราการชนะ

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """วิเคราะห์ผลลัพธ์ของ position ที่ปิดแล้ว"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nการวิเคราะห์ Position:")
    print(f"  ทั้งหมด: {total}")
    print(f"  กำไร: {wins} ({win_rate:.1f}%)")
    print(f"  ขาดทุน: {losses}")
    print(f"  กำไรเฉลี่ย: ${avg_win:.2f}")
    print(f"  ขาดทุนเฉลี่ย: ${avg_loss:.2f}")
    print(f"  กำไร Factor: {result['profit_factor']:.2f}")

    return result

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) ดู position ที่ทำผลงานดีที่สุดและแย่ที่สุด

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """ดึง position ที่ทำผลงานดีที่สุดและแย่ที่สุด"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # เรียงตามกำไร
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nPosition {limit} รายการที่ทำผลงานดีที่สุด:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nPosition {limit} รายการที่ทำผลงานแย่ที่สุด:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) ดู position ตาม Symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """ดึง position ที่ปิดแล้วของ Symbol ที่ระบุ"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nPosition ที่ปิดแล้วของ {symbol}: {len(symbol_positions)} รายการ")
    print(f"กำไรรวม: ${total_profit:+.2f}")

    return symbol_positions

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) ส่งออกเป็น CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ส่งออก position ที่ปิดแล้วเป็น CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'เวลาเปิด', 'เวลาปิด',
            'ปริมาณ', 'ราคาเปิด', 'ราคาปิด',
            'กำไร', 'ค่าคอมมิชชัน', 'ค่า swap', 'รวม'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] ส่งออก position {len(data.history_positions)} รายการไปยัง {filename} แล้ว")

# ตัวอย่างการใช้งาน:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## รูปแบบการใช้งานทั่วไป

### คำนวณกำไรรายวัน

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """คำนวณกำไรรายวันจาก position ที่ปิดแล้ว"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### ดึง position แบบแบ่งหน้า

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """ดึง position ทั้งหมดโดยแบ่งหน้า"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 ดูเพิ่มเติม

* [order_history](./order_history.md) - ดึงประวัติ order และ deal
* [opened_orders](./opened_orders.md) - ดึง position ที่เปิดอยู่ในขณะนี้
* [positions_total](./positions_total.md) - ดึงจำนวน position ที่เปิดอยู่
