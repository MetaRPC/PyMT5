## tick_value_with_size — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `tick_value_with_size()` เพื่อดึง **ค่า Tick และขนาด Tick ของสินทรัพย์** แล้วนำไป **คำนวณระยะ Stop Loss ที่ยอมรับได้** สำหรับวงเงินขาดทุนสูงสุดที่กำหนด

ใช้เมธอดนี้เป็นแหล่งข้อมูลพารามิเตอร์ตลาดของสินทรัพย์ ส่วนการคำนวณความเสี่ยงทั้งหมดทำในโค้ดของผู้ใช้

---

## ลายเซ็นเมธอด

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* รับรายการ Symbol (แม้ต้องการเพียงหนึ่งรายการก็ตาม)
* ส่งกลับพารามิเตอร์ค่า Tick และขนาด Tick
* ไม่คำนวณความเสี่ยงหรือ SL

---

## 🧩 ตัวอย่างโค้ด — คำนวณระยะ Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """คำนวณระยะ SL สูงสุดสำหรับวงเงินขาดทุนที่กำหนด"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"ไม่พบ Symbol {symbol}")

    info = data.symbol_tick_size_infos[0]

    # คำนวณจำนวน Pip ที่ยอมรับได้
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nการคำนวณ Stop Loss สำหรับ {symbol}:")
    print(f"  ปริมาณ: {lots} lot")
    print(f"  ขาดทุนสูงสุด: ${max_loss:.2f}")
    print(f"  กำไรต่อ Pip: ${profit_per_pip:.2f}")
    print(f"  ระยะ SL สูงสุด: {max_pips:.1f} Pip")

    return max_pips
```

ตัวอย่างนี้แสดงการคำนวณพารามิเตอร์ Stop Loss ในฝั่งผู้ใช้โดยใช้ข้อมูลตลาด

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ ดึงพารามิเตอร์ Tick ของสินทรัพย์

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

ในขั้นตอนนี้:

* ส่ง asynchronous request หนึ่งครั้ง
* server ส่งพารามิเตอร์ของสินทรัพย์กลับมา
* ข้อมูลมาในรูปแบบรายการ `symbol_tick_size_infos`

เมธอดไม่ทราบว่าจะนำค่าเหล่านี้ไปใช้อย่างไร

---

### 2️⃣ ตรวจสอบว่ามีข้อมูล Symbol หรือไม่

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"ไม่พบ Symbol {symbol}")
```

นี่เป็นการตรวจสอบป้องกันในฝั่งผู้ใช้:

* ตรวจสอบว่า server ส่งข้อมูลกลับมาหรือไม่
* หยุดการคำนวณหากไม่มีข้อมูล

---

### 3️⃣ อ่านข้อมูล Symbol

```python
info = data.symbol_tick_size_infos[0]
```

แต่ละรายการมีข้อมูล:

* `TradeTickValue` — มูลค่าของ Tick หนึ่งหน่วย
* ขนาด Tick และพารามิเตอร์สัญญา

ผู้ใช้เลือก field ที่ต้องการใช้

---

### 4️⃣ คำนวณมูลค่า Pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

เริ่มใช้ตรรกะทางธุรกิจตรงนี้:

* ปรับสเกลค่า Tick
* คำนึงถึง volume ของ Position ในหน่วย lot
* ใช้สมมติฐานเกี่ยวกับขนาด Pip

API ไม่ได้คำนวณส่วนนี้

---

### 5️⃣ คำนวณระยะ Stop Loss ที่ยอมรับได้

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

ในขั้นตอนนี้:

* แปลงวงเงินขาดทุนสูงสุดที่ยอมรับได้เป็น Pip
* เพิ่มการป้องกันกรณีหารด้วยศูนย์

การตัดสินใจส่วนนี้อยู่ในฝั่งผู้ใช้ทั้งหมด

---

### 6️⃣ แสดงผลและส่งค่ากลับ

```python
return max_pips
```

ฟังก์ชันส่งกลับค่าที่ตีความไว้แล้ว พร้อมนำไปใช้ตัดสินใจเทรด

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`tick_value_with_size()`**:

* ส่งกลับพารามิเตอร์ค่า Tick และขนาด Tick
* ไม่ทราบ volume ของ Position
* ไม่ทราบระดับความเสี่ยงที่ยอมรับได้
* ไม่คำนวณ Stop Loss

**โค้ดของผู้ใช้**:

* กำหนด volume และความเสี่ยง
* ทำการคำนวณทั้งหมด
* ตัดสินใจเรื่องการเทรด

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบพื้นฐานในการจัดการความเสี่ยง:

> **ดึงพารามิเตอร์ตลาด → คำนวณความเสี่ยง → กำหนดระดับการเทรด**

เมธอด `tick_value_with_size()` ให้ข้อมูลต้นทาง ส่วนตรรกะสำหรับจัดการความเสี่ยงทั้งหมดทำในโค้ดของผู้ใช้
