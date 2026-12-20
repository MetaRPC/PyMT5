# นับ Position ที่เปิดอยู่ (`count_open_positions`)

> **เมธอด Sugar:** คืนจำนวน Position ที่เปิดอยู่ โดยเลือกกรองตาม Symbol ได้

**ข้อมูล API:**

* **เมธอด:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **ค่าที่คืน:** จำนวน Position ในรูปแบบ integer
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | กรองตาม Symbol (None = นับทั้งหมด) |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | จำนวน Position ที่เปิดอยู่ (เป็น 0 หากไม่มี) |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- นับ Position ที่เปิดอยู่
- เลือกกรองตาม Symbol ได้
- คืนจำนวนเป็น integer
- คืนค่า 0 หากไม่มี Position

**พฤติกรรมหลัก:**

- ไม่ระบุ Symbol: นับ Position ทั้งหมด
- ระบุ Symbol: นับเฉพาะ Position ของ Symbol นั้น
- การจับคู่ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่
- คืนค่าเป็น integer เสมอ (ไม่คืน None)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.count_open_positions()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ นับจำนวนรายการด้วย len(position_infos)
    ↓ หรือรวมจำนวน pos ที่มี pos.symbol ตรงกับ symbol
    ↓ ส่งคืนจำนวน Position
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. หากไม่ระบุ Symbol: คืนค่า len(position_infos)
3. หากระบุ Symbol: นับ Position ที่ตรงกัน
4. คืนจำนวนเป็น integer

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `count_open_positions()` เมื่อ:**

- ต้องการทราบจำนวน Position
- ต้องการจำกัดจำนวน Position สูงสุด
- ต้องการติดตามจำนวน Position
- ต้องการสถิติและสร้างรายงาน

**ไม่ควรใช้เมื่อ:**

- ต้องการตรวจสอบเพียงว่ามี Position หรือไม่ (ใช้ `has_open_position()`)
- ต้องการรายละเอียด Position (ใช้ `get_open_positions()`)
- ต้องการ Position ที่ระบุ (ใช้ `get_position_by_ticket()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: นับ Position เบื้องต้น

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # นับ Position ทั้งหมด
    total = await sugar.count_open_positions()
    print(f"จำนวน Position ที่เปิดอยู่: {total}")

    # นับตาม Symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### ตัวอย่างที่ 2: จำกัดจำนวน Position สูงสุด

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # ตรวจสอบก่อนเปิด Position
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"เปิด Position แล้ว หมายเลข #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"ถึงจำนวน Position สูงสุดแล้ว ({max_positions})")
```

### ตัวอย่างที่ 3: จำกัดจำนวนแยกตาม Symbol

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # นับ Position ของ EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"เปิด Position {symbol} แล้ว ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"ถึงจำนวน Position สูงสุดของ {symbol} แล้ว")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่**
```python
# ข้อผิดพลาด: ตัวพิมพ์เล็กและใหญ่ของ Symbol มีผล
count = await sugar.count_open_positions("eurusd")
# คืนค่า 0 หาก Symbol ของ Position เป็น "EURUSD"
```

**วิธีแก้:** ใช้ชื่อ Symbol ตัวพิมพ์ใหญ่
```python
count = await sugar.count_open_positions("EURUSD")
```

**ปัญหาที่ 2: คาดว่าจะได้ None แทน 0**
```python
# count_open_positions คืนค่า 0 ไม่ใช่ None
count = await sugar.count_open_positions()

if count:  # กรณีนี้ใช้ได้ (0 จะถือเป็น False ในเงื่อนไข)
    print("มี Position")
```

**วิธีแก้:** เปรียบเทียบค่ากับ 0 โดยตรง หรือใช้ค่าเป็นเงื่อนไข
```python
# ทั้งสองวิธีใช้ได้
if count > 0:
    print("มี Position")

if count:
    print("มี Position")
```

**ปัญหาที่ 3: ไม่เก็บจำนวนที่คำนวณไว้**
```python
# ไม่มีประสิทธิภาพ: นับซ้ำ ๆ ภายใน loop
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # ดึง Position ทั้งหมดในทุกรอบของ loop
        pass
```

**วิธีแก้:** เก็บจำนวนไว้ในตัวแปร หากต้องตรวจสอบซ้ำหลายครั้ง
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # ใช้ค่าที่เก็บไว้
        pass
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบจำนวน Position ที่รองรับ**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """ตรวจสอบว่ายังเปิด position ได้อีกกี่รายการ"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# วิธีใช้งาน
remaining = await get_remaining_capacity(sugar)
print(f"เปิด Position ได้อีก {remaining} รายการ")
```

**เคล็ดลับที่ 2: วิเคราะห์การกระจาย Position ตาม Symbol**
```python
# วิเคราะห์การกระจาย Position ตาม Symbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} Position")
```

**เคล็ดลับที่ 3: รอจนจำนวนถึงเป้าหมาย**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """รอจนกว่าจำนวน position จะถึงค่าที่คาดไว้"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"ถึงจำนวน {current} Position แล้ว")
            break

        print(f"กำลังรอ... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 ดูเพิ่มเติม

- [has_open_position](has_open_position.md) — ตรวจสอบว่ามี Position หรือไม่
- [get_open_positions](get_open_positions.md) — ดึง Position ทั้งหมด
- [get_positions_by_symbol](get_positions_by_symbol.md) — ดึง Position ตาม Symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — ปิดทั้งหมด
