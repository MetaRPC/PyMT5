## market_book_add / market_book_get / market_book_release — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดง **วงจรการทำงานกับ Depth of Market (DOM) ตั้งแต่ต้นจนจบ**:

1. สมัครรับข้อมูล DOM ของ Symbol
2. ดึงสถานะ Order Book ปัจจุบันเป็นระยะ
3. แสดงระดับของ Order
4. ปิด subscription ให้ถูกต้อง

ในตัวอย่างนี้ DOM ทำหน้าที่เป็น **สถานะตลาดแบบเรียลไทม์** ที่เปลี่ยนแปลงตามเวลา ส่วนเมธอด low-level ใช้เป็นแหล่งข้อมูลและควบคุมการทำงาน

---

## เมธอดที่ใช้

ตัวอย่างนี้ใช้เมธอด low-level สามรายการ:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

หน้าที่ของแต่ละเมธอด:

* `market_book_add` — เปิด DOM และเริ่ม subscription
* `market_book_get` — ส่งกลับ snapshot ของ Order Book ปัจจุบัน
* `market_book_release` — ปิด DOM และคืน resource

---

## 🧩 ตัวอย่างโค้ด — สมัครรับข้อมูลและติดตาม DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """สมัครรับข้อมูลและติดตาม DOM ตามระยะเวลาที่กำหนด"""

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
        # 1. สมัครรับข้อมูล DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] สมัครรับข้อมูล DOM ของ {symbol} ไม่สำเร็จ")
            return

        print(f"[SUBSCRIBED] กำลังติดตาม DOM ของ {symbol} เป็นเวลา {duration} วินาที\n")

        start_time = asyncio.get_event_loop().time()

        # 2. อ่าน snapshot ของ DOM เป็นระยะ
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # ล้างหน้าจอ

            print(f"=== Depth of Market ของ {symbol} ===")
            print(f"จำนวนระดับทั้งหมด: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'ราคา':<15} {'ปริมาณ':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. ยกเลิกการสมัครรับข้อมูล DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] หยุดติดตาม DOM ของ {symbol} แล้ว")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ สมัครรับข้อมูล DOM

```python
result = await account.market_book_add(symbol)
```

ในขั้นตอนนี้:

* terminal เปิด Order Book ของ Symbol
* server เริ่มดูแลสถานะ DOM
* ส่ง flag แจ้งผลการดำเนินการกลับมา

หากไม่ทำขั้นตอนนี้ `market_book_get` จะทำงานไม่ได้

---

### 2️⃣ Loop สำหรับติดตาม

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Loop นี้:

* ทำงานตามระยะเวลาที่กำหนด
* request สถานะ DOM ปัจจุบันเป็นระยะ
* ไม่เก็บประวัติ แต่เก็บเฉพาะ snapshot ปัจจุบัน

---

### 3️⃣ ดึงสถานะ Order Book ปัจจุบัน

```python
dom_data = await account.market_book_get(symbol)
```

เมธอดส่งกลับ:

* รายการระดับของ Order
* แต่ละระดับมีราคา volume และ type

ข้อมูลนี้เป็น **snapshot สถานะตลาด ณ เวลาปัจจุบัน**

---

### 4️⃣ แสดงระดับข้อมูล

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

โค้ดของผู้ใช้:

* เลือกจำนวนระดับที่จะแสดง
* ตีความประเภท Order (BUY / SELL)
* จัดรูปแบบผลลัพธ์

API ไม่มีส่วนในการจัดรูปแบบการแสดงผล

---

### 5️⃣ ปิด Subscription

```python
await account.market_book_release(symbol)
```

ข้อควรทราบ:

* ต้องสั่งปิด DOM อย่างชัดเจน
* การปิดจะคืน resource บน server และ terminal
* หากไม่ปิด subscription จะยังทำงานอยู่

---

## บทบาทของเมธอดระดับ Low-levels

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`market_book_add`**:

* เปิด DOM
* เริ่ม subscription

**`market_book_get`**:

* ส่งกลับ snapshot ของ Order Book ปัจจุบัน
* ไม่ได้ stream ข้อมูล

**`market_book_release`**:

* ปิด DOM
* คืน resource

**โค้ดของผู้ใช้**:

* กำหนดความถี่ในการ polling
* จัดรูปแบบข้อมูล
* กำหนดระยะเวลาที่จะติดตามตลาด

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบมาตรฐานในการใช้ DOM:

> **สมัครรับข้อมูล → ดึงสถานะเป็นระยะ → ประมวลผล → ยกเลิก subscription ให้ถูกต้อง**

เมธอด low-level ควบคุมการเข้าถึง DOM ส่วนตรรกะสำหรับติดตามและใช้ข้อมูลทั้งหมดอยู่ในโค้ดของผู้ใช้
