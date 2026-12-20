## market_book_get — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `market_book_get()` เพื่อดึง **snapshot ปัจจุบันของ Depth of Market (DOM)** และคำนวณ **สภาพคล่องตามฝั่ง BUY และ SELL** ด้วย ตรรกะที่กำหนดเอง

ในตัวอย่างนี้ใช้ DOM เป็นแหล่งข้อมูลสถานะตลาด ณ ขณะนั้น ส่วนการวิเคราะห์และตีความทั้งหมดทำในฝั่ง client

---

## ลายเซ็นเมธอด

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* ส่งกลับ **snapshot DOM ปัจจุบัน** ไม่ใช่ stream ของการอัปเดต
* ไม่รวมข้อมูลหรือวิเคราะห์ข้อมูล
* ต้องเปิด subscription ของ DOM ไว้ก่อนแล้ว

---

## 🧩 ตัวอย่างโค้ด — คำนวณสภาพคล่องรวม

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. เปิด DOM
        await account.market_book_add(symbol)

        # 2. ดึง snapshot DOM ปัจจุบัน
        dom_data = await account.market_book_get(symbol)

        # 3. คำนวณ volume รวมแยกตามฝั่ง
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  จำนวนระดับ DOM ทั้งหมด: {len(dom_data.mql_book_infos)}")
        print(f"  ปริมาณ ฝั่ง BUY: {buy_volume:.2f} lot")
        print(f"  ปริมาณ ฝั่ง SELL: {sell_volume:.2f} lot")
        print(f"  ปริมาณ รวม: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] สภาพคล่องฝั่ง BUY สูง")
            elif sell_percent > 60:
                print("  [SIGNAL] สภาพคล่องฝั่ง SELL สูง")
            else:
                print("  [SIGNAL] สภาพคล่องสมดุล")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

ตัวอย่างนี้แสดงขั้นตอนคำนวณสภาพคล่องในฝั่งผู้ใช้โดยใช้ข้อมูล DOM

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เปิด DOM

```python
await account.market_book_add(symbol)
```

ในขั้นตอนนี้:

* terminal เริ่มดูแล Order Book ของ Symbol
* หากไม่เรียกเมธอดนี้ `market_book_get` อาจส่งข้อมูลว่างกลับมา

---

### 2️⃣ ดึง Snapshot ของ DOM

```python
dom_data = await account.market_book_get(symbol)
```

เมธอดส่งกลับ:

* รายการระดับ Order ใน `mql_book_infos`
* แต่ละ element แทนระดับหนึ่งของ Order Book

ข้อมูลนี้เป็น **snapshot ณ ขณะนั้น** ไม่ใช่ stream

---

### 3️⃣ แยก Order ตามฝั่ง

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

ประเภท Order เป็นตัวกำหนดฝั่งของตลาด:

* SELL — สภาพคล่องฝั่งเสนอขาย
* BUY — สภาพคล่องฝั่งซื้อ

ผู้ใช้เป็นผู้ตีความ type

---

### 4️⃣ รวม Volume

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

ในขั้นตอนนี้:

* รวม volume แยกตามฝั่ง
* API ไม่ได้รวมข้อมูลให้

---

### 5️⃣ วิเคราะห์ในฝั่งผู้ใช้

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

ค่า threshold:

* ผู้ใช้เป็นผู้กำหนด
* ไม่มีค่าตายตัวใน API

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`market_book_get()`**:

* ส่งกลับสถานะ Order Book ปัจจุบัน
* ไม่เก็บประวัติ
* ไม่คำนวณสภาพคล่อง
* ไม่สร้าง signal

**โค้ดของผู้ใช้**:

* รวม volume
* คำนวณเปอร์เซ็นต์
* ตีความสมดุลระหว่างอุปสงค์กับอุปทาน

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการวิเคราะห์ DOM:

> **ดึง snapshot Order Book → รวมระดับข้อมูล → ประเมินสภาพคล่อง → สรุปผล**

เมธอด `market_book_get()` ให้ข้อมูล DOM ดิบ ส่วนการวิเคราะห์และ signal ทั้งหมดสร้างขึ้นในโค้ดของผู้ใช้
