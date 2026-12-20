## on_symbol_tick — วิธีทำงาน

---

## 📌 ภาพรวม

`on_symbol_tick()` เป็นเมธอด streaming ระดับ low-level สำหรับรับ **ข้อมูล Tick ดิบแบบเรียลไทม์** ของ Symbol หนึ่งตัวหรือหลายตัว

เมธอดนี้ให้เข้าถึง Tick ของตลาดแต่ละรายการ (bid / ask) แต่ **ไม่ได้คำนวณหรือเก็บ state** ค่าอนุพันธ์ การวิเคราะห์ และตรรกะการเทรดทั้งหมดทำในฝั่งผู้ใช้

ตัวอย่างนี้ใช้ tick stream เพื่อ **รวบรวมสถิติ Bid-Ask Spread** ในช่วงเวลาที่กำหนด

---

## ลายเซ็นเมธอด

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

คุณสมบัติสำคัญ:

* เมธอด streaming แบบ asynchronous (`async for`)
* ส่งกลับ stream ของ Tick ที่อัปเดต
* ไม่มีวิธีหยุดการทำงานในตัว
* ผู้ใช้เป็นผู้ควบคุมระยะเวลาทำงานทั้งหมด

---

## 🧩 ตัวอย่างโค้ด — ติดตามสถิติ Bid-Ask Spread

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== สถิติ Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  จำนวน Tick ที่ได้รับ: {len(values)}")
            print(f"  Spread เฉลี่ย: {avg_spread * 10000:.1f} pip")
            print(f"  Spread ต่ำสุด: {min(values) * 10000:.1f} pip")
            print(f"  Spread สูงสุด: {max(values) * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เตรียมที่เก็บข้อมูล

```python
spreads = defaultdict(list)
```

สร้างโครงสร้างสำหรับรวบรวมข้อมูลของผู้ใช้:

* key — ชื่อ Symbol สำหรับเทรด
* value — รายการค่า spread ที่บันทึกไว้

เมธอด `on_symbol_tick()` **ไม่รวมข้อมูลหรือเก็บประวัติ** จึงต้องรวบรวมสถิติทั้งหมดด้วยตนเอง

---

### 2️⃣ จัดการระยะเวลาทำงานของ Stream

```python
cancel_event = asyncio.Event()
```

Stream ไม่มีวิธียุติการทำงานในตัว

ผู้ใช้ควบคุมระยะเวลาทำงานของ stream ทั้งหมดผ่าน `cancellation_event`

---

### 3️⃣ ยุติการทำงานด้วย Timer แบบ Asynchronous

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine ช่วย:

* ทำงานพร้อมกับการประมวลผล Tick
* รอตามช่วงเวลาที่กำหนด
* ยุติ stream อย่างถูกต้องโดยไม่ทำให้เกิด exception

---

### 4️⃣ สมัครรับ Tick Stream

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

ในขั้นตอนนี้:

* เริ่ม subscription สำหรับ Symbol ที่ระบุ
* server เริ่มส่ง Tick ที่อัปเดต
* แต่ละรอบของ loop ตรงกับ Tick หนึ่งรายการจากตลาด

เมธอดส่งกลับ **event stream** ไม่ใช่สถานะตลาด

---

### 5️⃣ ประมวลผล Tick ในฝั่งผู้ใช้

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

ตรรกะทางธุรกิจทั้งหมดทำงานในขั้นตอนนี้:

* คำนวณค่าอนุพันธ์
* รวมข้อมูล
* เตรียมข้อมูลสำหรับวิเคราะห์

ในกระบวนการนี้ API ทำหน้าที่เป็นแหล่งข้อมูลเท่านั้น

---

### 6️⃣ ยุติ Stream และประมวลผลภายหลัง

หลังจากตั้งค่า `cancel_event` แล้ว:

* data stream จะยุติการทำงานอย่างถูกต้อง
* โค้ดของผู้ใช้จะเริ่มวิเคราะห์ข้อมูลต่อ
* คำนวณค่าอื่น ๆ ตามต้องการ

---

### 7️⃣ ประมวลผลภายหลังและแสดงสถิติ

```python
print("\n=== สถิติ Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  จำนวน Tick ที่ได้รับ: {len(values)}")
    print(f"  Spread เฉลี่ย: {avg_spread * 10000:.1f} pip")
    print(f"  Spread ต่ำสุด: {min(values) * 10000:.1f} pip")
    print(f"  Spread สูงสุด: {max(values) * 10000:.1f} pip")
```

ในขั้นตอนนี้ stream ทำงานเสร็จแล้ว และโค้ดจะทำงาน **กับข้อมูลที่รวบรวมไว้เท่านั้น**

ในขั้นตอนนี้จะทำสิ่งต่อไปนี้:

* วนดู Symbol ทั้งหมดที่ได้รับ Tick
* วิเคราะห์ค่า spread ที่รวบรวมไว้
* คำนวณค่ารวมต่าง ๆ

---

#### จำนวน Tick ที่ได้รับ

```python
len(values)
```

แสดงข้อมูลต่อไปนี้:

* จำนวน event จากตลาดที่ได้รับ
* ความหนาแน่นจริงของ stream
* การประเมินสภาพคล่องของ Symbol ในช่วงเวลาที่เลือกโดยอ้อม

---

#### Spread เฉลี่ย

```python
avg_spread = sum(values) / len(values)
```

คำนวณค่าเฉลี่ย **หลังจาก stream จบแล้ว**:

* API ไม่มีค่ารวมที่คำนวณไว้ให้
* คำนวณในฝั่งผู้ใช้
* ปรับสูตรให้ตรงกับความต้องการได้

การแปลงเป็น pip:

```python
avg_spread * 10000
```

— นี่เป็นวิธีที่ผู้ใช้กำหนดเอง ไม่ใช่ส่วนหนึ่งของ API

---

#### Spread ต่ำสุดและสูงสุด

```python
min(values)
max(values)
```

ใช้เพื่อ:

* ประเมินช่วงการเปลี่ยนแปลงของ spread
* ระบุค่าที่สูงหรือต่ำผิดปกติ
* เปรียบเทียบพฤติกรรมของ Symbol ต่าง ๆ

---

## ขอบเขตความรับผิดชอบขั้นสุดท้าย

**`on_symbol_tick()`**:

* ส่ง event ตลาดดิบ
* ไม่ตีความข้อมูล
* ไม่จัดการระยะเวลาทำงาน
* ไม่เก็บประวัติ

**โค้ดของผู้ใช้**:

* จัดการ subscription
* กำหนดระยะเวลาประมวลผล
* คำนวณ metric
* สร้างการวิเคราะห์หรือ Strategy

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบการทำงานกับ raw data stream:

**สมัครรับข้อมูล → รับ Tick ดิบ → รวบรวมข้อมูล → คำนวณสถิติ**

ประเด็นสำคัญ:

* `on_symbol_tick()` ส่ง Tick ดิบจากตลาด (bid/ask) ไม่ใช่ metric ที่คำนวณต่อแล้ว
* Tick แต่ละรายการเป็น event ตลาดแบบ atomic
* โค้ดของผู้ใช้รับผิดชอบเรื่องต่อไปนี้:
  * เก็บประวัติ Tick
  * คำนวณค่าอนุพันธ์ (spread, ค่าเฉลี่ย, ต่ำสุด/สูงสุด)
  * กำหนดระยะเวลาทำงานของ stream
  * ประมวลผลข้อมูลที่รวบรวมไว้ภายหลัง

API ทำหน้าที่เป็นแหล่งข้อมูลเท่านั้น ส่วนการวิเคราะห์ การรวมข้อมูล และการตีความทั้งหมดอยู่ในฝั่งผู้ใช้
