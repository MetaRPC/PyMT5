## symbol_params_many — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `symbol_params_many()` เพื่อดึง **พารามิเตอร์ของ Symbol ทั้งหมด** โดยแบ่งโหลดเป็นหน้า

เมธอด `symbol_params_many()` ออกแบบมาสำหรับดึงข้อมูลของหลาย Symbol เป็นชุด เนื่องจากอาจมี Symbol จำนวนมาก API จึงใช้ **pagination**

---

## ลายเซ็นเมธอด

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* ส่งพารามิเตอร์ request ผ่าน object `SymbolParamsManyRequest`
* ระบุการตั้งค่า pagination ไว้ใน request
* แต่ละ call ส่งกลับข้อมูลครั้งละหนึ่งหน้า

---

## 🧩 ตัวอย่างโค้ด — วนดึงข้อมูลทุกหน้า

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"หน้า {page_number}: ดึงข้อมูล Symbol ได้ {len(data.symbol_infos)} รายการ")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"จำนวน Symbol ที่ดึงได้ทั้งหมด: {len(all_symbols)}")
    return all_symbols
```

ตัวอย่างนี้เรียกเมธอด `symbol_params_many()` ภายใน loop เพื่อดึงข้อมูลทุกหน้าตามลำดับ

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ กำหนดพารามิเตอร์ Pagination

```python
page_number = 0
items_per_page = 100
```

* `page_number` ระบุหมายเลขหน้า (เริ่มนับจาก `0`)
* `items_per_page` กำหนดจำนวน Symbol สูงสุดในแต่ละหน้า

ผู้ใช้กำหนดขนาดหน้าให้เหมาะกับความเร็วและปริมาณข้อมูล

---

### 2️⃣ สร้าง Request

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

ในแต่ละรอบของ loop:

* สร้าง request object ใหม่
* กำหนดพารามิเตอร์ของหน้าปัจจุบันใน object นั้น

เมธอดไม่ได้เก็บ state ของ pagination ไว้ การจัดการหน้าทั้งหมดอยู่ในโค้ดของผู้ใช้

---

### 3️⃣ ดึงข้อมูลหนึ่งหน้า

```python
data = await account.symbol_params_many(request)
```

ในขั้นตอนนี้:

* เรียก asynchronous call หนึ่งครั้ง
* server ส่งข้อมูล Symbol กลับมาหนึ่งหน้า
* response ประกอบด้วย:

  * รายการพารามิเตอร์ของ Symbol ในหน้าปัจจุบัน
  * จำนวน Symbol ทั้งหมด (`symbols_total`)

---

### 4️⃣ รวบรวมผลลัพธ์

```python
all_symbols.extend(data.symbol_infos)
```

เพิ่มข้อมูลที่ดึงมาเข้าไปในรายการรวม

API ไม่รวมข้อมูลจากแต่ละหน้าให้อัตโนมัติ ผู้ใช้ต้องทำในโค้ดเอง

---

### 5️⃣ เงื่อนไขออกจาก Loop

```python
if len(all_symbols) >= data.symbols_total:
    break
```

loop จะหยุดเมื่อ:

* จำนวน Symbol ที่รวบรวมได้ครบตามจำนวนทั้งหมด

---

```python
if len(data.symbol_infos) == 0:
    break
```

การตรวจสอบเพื่อความปลอดภัยเพิ่มเติม:

* หาก server ส่งหน้าว่างกลับมา
* ก็ไม่มีเหตุผลที่จะ request หน้าถัดไป

---

### 6️⃣ ไปยังหน้าถัดไป

```python
page_number += 1
```

หลังประมวลผลหน้าปัจจุบันแล้ว จะเพิ่มหมายเลขหน้าและทำ loop ต่อ

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`symbol_params_many()`**:

* ส่งกลับพารามิเตอร์ Symbol หนึ่งหน้า
* แจ้งจำนวน Symbol ทั้งหมด
* ไม่จัดการ pagination
* ไม่รวมข้อมูล

**`get_all_symbols()`**:

* จัดการหมายเลขหน้า
* รวบรวมผลลัพธ์
* กำหนดเงื่อนไขหยุดทำงาน
* สร้างรายการผลลัพธ์สุดท้าย

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบมาตรฐานในการใช้เมธอด low-level ที่แบ่งข้อมูลเป็นหน้า:

> **request หน้า → ประมวลผลข้อมูล → ตรวจสอบเงื่อนไข → request หน้าถัดไป**

เมธอด `symbol_params_many()` ให้เข้าถึงข้อมูลทีละหน้า ส่วนตรรกะสำหรับวนดูและรวมข้อมูลอยู่ในโค้ดของผู้ใช้ทั้งหมด
