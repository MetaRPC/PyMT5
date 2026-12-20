## symbol_info_double — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีดึง **คุณสมบัติตัวเลขของ Symbol สำหรับเทรด** ด้วยเมธอด asynchronous ระดับ low-level `symbol_info_double()`

เมธอดนี้ใช้ดึงพารามิเตอร์ของ Symbol ที่ MetaTrader แสดงเป็นเลขทศนิยมแบบ floating-point เช่น swap, spread, price step, ระยะห่างขั้นต่ำ และคุณลักษณะการเทรดอื่น ๆ

แต่ละ call จะ request **คุณสมบัติตัวเลขที่ระบุไว้หนึ่งรายการของ Symbol หนึ่งตัว**

---

## ลายเซ็นเมธอด

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และต้องเรียกด้วย `await`
* `symbol` — ชื่อ Symbol สำหรับเทรด (เช่น `"GBPUSD"`)
* `property` ระบุ **คุณสมบัติตัวเลขของ Symbol ที่ต้องการดึง**
* `deadline` และ `cancellation_event` ใช้ควบคุมระยะเวลาการทำงาน
* เมธอดส่งกลับ object ที่มีค่าคุณสมบัติตัวเลข

---

## 🧩 ตัวอย่างโค้ด — ดึงค่า Swap ของ Symbol

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # ดึงค่า swap ฝั่ง long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # ดึงค่า swap ฝั่ง short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"ค่า Swap ของ {symbol}:")
    print(f"  ฝั่ง long: {long_swap_data.value:.2f}")
    print(f"  ฝั่ง short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

ตัวอย่างนี้ใช้ `symbol_info_double()` ดึงค่า swap สำหรับ Position ฝั่ง long และ short ของ Symbol เดียวกัน

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ Request คุณสมบัติตัวเลขของ Symbol

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

ในขั้นตอนนี้จะเรียก asynchronous call หนึ่งครั้ง

* ส่งชื่อ Symbol ให้เมธอด
* อาร์กิวเมนต์ตัวที่สองระบุชนิดของคุณสมบัติตัวเลข
* ส่ง request ไปยัง terminal

ผลลัพธ์เป็น response object ที่มีค่าคุณสมบัตินั้น

---

### 2️⃣ เรียกซ้ำเพื่อขอคุณสมบัติอีกรายการ

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

เรียกเมธอดเดิมอีกครั้ง แต่ใช้ค่า `property` ที่ต่างออกไป

ข้อควรทราบ:

* แต่ละ call จะ request **ได้ครั้งละหนึ่ง property เท่านั้น**
* ไม่มีการ cache ค่า
* แต่ละพารามิเตอร์ต้อง request แยกกัน

---

### 3️⃣ อ่านค่าตัวเลข

```python
long_swap_data.value
short_swap_data.value
```

object ที่ส่งกลับมามี field `value`

* field นี้เก็บค่าคุณสมบัติตัวเลข
* ค่ามีชนิดเป็น `float`

เมื่อดึง `.value` แล้ว ก็ใช้ตัวเลขนี้เป็นค่า Python ทั่วไปได้

---

### 4️⃣ ใช้ข้อมูลที่ดึงมา

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

นำค่าที่ดึงมาใส่รวมกันใน dictionary

ทำเช่นนี้เพื่อให้โค้ดที่เรียกใช้สะดวกขึ้นเท่านั้น ส่วนเมธอด `symbol_info_double()`:

* ไม่รวมคุณสมบัติหลายรายการเข้าด้วยกัน
* ไม่ตีความค่า
* ไม่ทราบว่าจะนำค่าไปใช้อย่างไร

---

## สรุป

ตัวอย่างนี้ใช้ `symbol_info_double()` เป็นแหล่งข้อมูลพารามิเตอร์ตัวเลขของ Symbol สำหรับเทรด

เรียกเมธอดตามจำนวนคุณสมบัติที่ต้องการดึง ส่วนตรรกะสำหรับประมวลผลและรวมข้อมูลทำในโค้ดของผู้ใช้ทั้งหมด
