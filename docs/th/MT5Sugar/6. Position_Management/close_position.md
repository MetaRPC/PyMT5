# ปิด Position (`close_position`)

> **เมธอด Sugar:** ปิด Position ที่เปิดอยู่ด้วยหมายเลข ticket ในการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.close_position(ticket: int)`
* **ค่าที่คืน:** `True` หากปิดสำเร็จ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position ที่ต้องการปิด |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากปิด Position สำเร็จ (return_code == 10009) มิฉะนั้นเป็น `False` |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ปิด Position ทั้งหมดโดยใช้หมายเลข ticket
- สร้าง Market order ฝั่งตรงข้ามให้อัตโนมัติ (BUY→SELL, SELL→BUY)
- คืนสถานะความสำเร็จแบบ boolean
- ตรวจสอบ return code จาก terminal

**พฤติกรรมหลัก:**

- ปิด Position BUY ด้วย SELL ที่ราคา BID
- ปิด Position SELL ด้วย BUY ที่ราคา ASK
- คืนค่า False หากปิดไม่สำเร็จ (ไม่เกิด exception)
- นำ Position ออกจาก terminal เมื่อปิดสำเร็จ

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.close_position()
    ↓ สร้าง OrderCloseRequest
MT5Service.close_order()
    ↓ เรียกใช้
MT5Account.order_close()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderClose()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar สร้าง OrderCloseRequest พร้อม ticket
2. Sugar เรียก Service.close_order()
3. Service ส่งต่อไปยัง Account.order_close()
4. Account ส่ง gRPC request ไปยัง terminal
5. terminal สร้าง Market order ฝั่งตรงข้ามเพื่อปิด Position
6. Sugar ตรวจสอบ return_code == 10009 (TRADE_RETCODE_DONE)
7. คืนค่า True เมื่อสำเร็จ และ False เมื่อล้มเหลว

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## ควรใช้เมื่อใด

**ใช้ `close_position()` เมื่อ:**

- ต้องการปิด Position ทั้งหมด
- ต้องการทำกำไรหรือตัดขาดทุนด้วยตนเอง
- ต้องการปิด Position ในกรณีฉุกเฉิน
- ต้องการปิด Position เมื่อจบ session การเทรด

**ไม่ควรใช้เมื่อ:**

- ต้องการปิด Position บางส่วน (ใช้ `close_position_partial()`)
- ต้องการปิดทุก Position (ใช้ `close_all_positions()`)
- Position ถูกปิดไปแล้ว

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ปิด Position พื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"เปิด Position แล้ว: #{ticket}")

    # ปิด Position
    success = await sugar.close_position(ticket)

    if success:
        print(f"ปิด Position หมายเลข #{ticket} สำเร็จแล้ว")
    else:
        print(f"ปิด Position หมายเลข #{ticket} ไม่สำเร็จ")
```

### ตัวอย่างที่ 2: ปิดหลังตรวจสอบกำไร

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.1)

    # ติดตามกำไร
    while True:
        profit = await sugar.get_floating_profit()
        print(f"กำไรปัจจุบัน: ${profit:.2f}")

        # ปิดเมื่อกำไร >= $50 หรือขาดทุน >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"ปิด Position ที่กำไร ${profit:.2f}")
                break
            else:
                print("ปิดไม่สำเร็จ กำลังลองใหม่...")

        await asyncio.sleep(5)
```

### ตัวอย่างที่ 3: ปิด Position หลายรายการ

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position หลายรายการ
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position ลำดับที่ {i+1}: #{ticket}")

    # ปิด Position ทีละรายการ
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"ปิดแล้ว #{ticket}")
        else:
            print(f"ไม่สำเร็จ #{ticket}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ไม่ตรวจสอบค่าที่คืน**
```python
# ไม่ควรทำ: คิดว่าการปิดสำเร็จเสมอ
await sugar.close_position(ticket)
# Position อาจยังเปิดอยู่หากปิดไม่สำเร็จ!
```

**วิธีแก้:** ตรวจสอบค่าที่คืนมาทุกครั้ง
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"ปิด Position {ticket} ไม่สำเร็จ")
    # จัดการเมื่อผิดพลาด (ลองใหม่ แจ้งเตือน และอื่น ๆ)
```

**ปัญหาที่ 2: พยายามปิด Position ที่ปิดไปแล้ว**
```python
# ปิด Position
await sugar.close_position(ticket)

# ข้อผิดพลาด: พยายามปิดซ้ำ
await sugar.close_position(ticket)  # ส่งกลับ False
```

**วิธีแก้:** ติดตามรายการ Position ที่ปิดแล้ว
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# ภายหลัง: ตรวจสอบก่อนปิด
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**ปัญหาที่ 3: มองข้ามสภาวะตลาด**
```python
# ตลาดปิดในช่วงสุดสัปดาห์
success = await sugar.close_position(ticket)  # ส่งกลับ False
```

**วิธีแก้:** ตรวจสอบเวลาเปิดทำการของตลาดและจัดการกรณีปิดไม่สำเร็จให้เหมาะสม
```python
success = await sugar.close_position(ticket)

if not success:
    # อาจเกิดจากตลาดปิด ปัญหาการเชื่อมต่อ หรือสาเหตุอื่น
    print("ปิดไม่สำเร็จ — ตรวจสอบสถานะตลาด")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ try-except เพื่อให้การทำงานทนทานขึ้น**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("ปิด Position แล้ว")
    else:
        print("เมธอดปิดคืนค่า False")

except Exception as e:
    print(f"เกิด Exception ระหว่างปิด Position: {e}")
```

**เคล็ดลับที่ 2: ใช้ร่วมกับการตรวจสอบกำไรของ Position**
```python
# ดึงกำไรสุดท้ายก่อนปิด
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"ปิด Position โดยได้กำไร: ${profit:.2f}")
```

**เคล็ดลับที่ 3: ปิด Position โดยใช้ Magic number**
```python
# ดึง Position ทั้งหมด
positions_data = await sugar._service.get_opened_orders()

# ปิดเฉพาะ Position ที่มี Magic number ตามที่ระบุ
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"ปิด Position ที่มี Magic number {magic_to_close}: #{pos.ticket}")
```

---

## 📚 ดูเพิ่มเติม

- [close_all_positions](close_all_positions.md) — ปิด Position ที่เปิดอยู่ทั้งหมด
- [close_position_partial](close_position_partial.md) — ปิด Position บางส่วน
- [buy_market](../4.%20Simple_Trading/buy_market.md) — เปิด Position BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) — เปิด Position SELL
