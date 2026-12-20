# ตรวจสอบว่ามี Position หรือไม่ (`has_open_position`)

> **เมธอด Sugar:** ตรวจสอบอย่างรวดเร็วว่ามี Position เปิดอยู่หรือไม่ โดยเลือกกรองตาม Symbol ได้

**ข้อมูล API:**

* **เมธอด:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **ค่าที่คืน:** `True` หากมี Position อยู่ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | กรองตาม Symbol (None = ตรวจทุก Symbol) |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากมี Position ที่ตรงกับตัวกรอง มิฉะนั้นเป็น `False` |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ตรวจสอบว่ามี Position เปิดอยู่หรือไม่
- เลือกกรองตาม Symbol ได้
- คืนค่า boolean (True/False)
- ตรวจสอบได้อย่างมีประสิทธิภาพโดยไม่ต้องดึงรายละเอียดทั้งหมด

**พฤติกรรมหลัก:**

- ไม่ระบุ Symbol: ตรวจสอบ Position ที่เปิดอยู่รายการใดก็ได้
- ระบุ Symbol: ตรวจสอบเฉพาะ Position ของ Symbol นั้น
- การจับคู่ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่
- คืนค่า False หากไม่มี Position

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.has_open_position()
    ↓ เรียกใช้
MT5Service.get_opened_orders(sort_mode=0)
    ↓ ตรวจสอบว่า len(position_infos) > 0 หรือไม่
    ↓ หรือมี pos ใดที่ pos.symbol ตรงกับ symbol หรือไม่
    ↓ ส่งคืนค่า boolean
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_opened_orders()
2. หากไม่ระบุ Symbol: ตรวจว่า position_infos มีความยาวมากกว่า 0 หรือไม่
3. หากระบุ Symbol: ตรวจว่ามี Position ที่ตรงกับ Symbol หรือไม่
4. คืนค่า True หากพบ มิฉะนั้นคืนค่า False

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## ควรใช้เมื่อใด

**ใช้ `has_open_position()` เมื่อ:**

- ต้องการตรวจสอบอย่างรวดเร็วก่อนทำ operation
- ต้องการยืนยันว่าไม่มี Position ก่อนดำเนินการ
- ต้องการใช้เงื่อนไขตามสถานะ Position
- ต้องการตรวจสอบก่อนเริ่มทำงาน

**ไม่ควรใช้เมื่อ:**

- ต้องการจำนวน Position (ใช้ `count_open_positions()`)
- ต้องการรายละเอียด Position (ใช้ `get_open_positions()`)
- ต้องการ Position ที่ระบุ (ใช้ `get_position_by_ticket()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบก่อนเปิด Position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # เปิด Position เฉพาะเมื่อยังไม่มี Position
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"เปิด Position แล้ว หมายเลข #{ticket}")
    else:
        print("มี Position เปิดอยู่แล้ว ข้ามขั้นตอนนี้")
```

### ตัวอย่างที่ 2: ตรวจสอบแยกตาม Symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ตรวจสอบ Symbol ที่ระบุ
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Position EURUSD: {'Yes' if has_eurusd else 'No'}")
    print(f"Position GBPUSD: {'Yes' if has_gbpusd else 'No'}")

    # เปิด Position เฉพาะเมื่อไม่มี Position EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### ตัวอย่างที่ 3: รอจนกว่าจะปิดทั้งหมด

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ปิด Position ทั้งหมด
    await sugar.close_all_positions()

    print("กำลังรอให้ Position ทั้งหมดปิด...")

    # รอจนไม่มี Position เหลืออยู่
    while await sugar.has_open_position():
        print("ยังมี Position เปิดอยู่...")
        await asyncio.sleep(2)

    print("ปิด Position ทั้งหมดแล้ว")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ชื่อ Symbol แยกตัวพิมพ์เล็กและใหญ่**
```python
# ข้อผิดพลาด: ตัวพิมพ์เล็กและใหญ่ของ Symbol มีผล
has_pos = await sugar.has_open_position("eurusd")
# คืนค่า False หาก Symbol ของ Position เป็น "EURUSD"
```

**วิธีแก้:** ใช้ชื่อ Symbol ตัวพิมพ์ใหญ่
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**ปัญหาที่ 2: สับสนกับการนับจำนวน**
```python
# has_open_position คืนค่า bool ไม่ใช่จำนวน
if await sugar.has_open_position():
    # ไม่ทราบจำนวน Position
    pass
```

**วิธีแก้:** หากต้องการทราบจำนวน ให้ใช้ count
```python
count = await sugar.count_open_positions()
print(f"มี {count} Position")
```

**ปัญหาที่ 3: ลืมใช้ await (เมธอด async)**
```python
# ข้อผิดพลาด: ลืมใช้ await
if sugar.has_open_position():  # ลืม await
    pass
```

**วิธีแก้:** ใช้ await กับเมธอด async ทุกครั้ง
```python
if await sugar.has_open_position():
    pass
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: รูปแบบตรวจสอบล่วงหน้าอย่างรวดเร็ว**
```python
# รูปแบบทั่วไป: ตรวจสอบก่อนดำเนินการ
if await sugar.has_open_position("EURUSD"):
    print("กำลังเทรด EURUSD อยู่แล้ว")
else:
    # เปิด Position ใหม่ได้อย่างปลอดภัย
    await sugar.buy_market("EURUSD", volume=0.1)
```

**เคล็ดลับที่ 2: ตรวจสอบหลาย Symbol**
```python
# ตรวจหลาย Symbol อย่างมีประสิทธิภาพ
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: กำลังเทรด")
    else:
        print(f"{symbol}: ไม่มี Position")
```

**เคล็ดลับที่ 3: ใช้เป็น assertion**
```python
# ตรวจสอบว่าไม่มี Position ก่อนทดสอบ
assert not await sugar.has_open_position(), "Must start with no positions"

# เรียกใช้ตรรกะสำหรับการทดสอบ
ticket = await sugar.buy_market(volume=0.01)

# ตรวจสอบว่าเปิด Position แล้ว
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 ดูเพิ่มเติม

- [count_open_positions](count_open_positions.md) — นับจำนวน Position
- [get_open_positions](get_open_positions.md) — ดึง Position ทั้งหมด
- [get_positions_by_symbol](get_positions_by_symbol.md) — ดึง Position ตาม Symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — ปิดทั้งหมด
