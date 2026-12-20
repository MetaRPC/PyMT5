# Ping เซิร์ฟเวอร์ MT5 (`ping`)

> **เมธอด Sugar:** ทดสอบการตอบสนองของเซิร์ฟเวอร์ด้วย request ขนาดเล็ก

**ข้อมูล API:**

* **เมธอด:** `sugar.ping(timeout: float = 5.0)`
* **ค่าที่คืน:** `True` หากเซิร์ฟเวอร์ตอบสนอง มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | ไม่ | `5.0` | ระยะเวลาสูงสุดที่รอการ ping (วินาที) |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากเซิร์ฟเวอร์ตอบภายในเวลาที่กำหนด มิฉะนั้นเป็น `False` |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ส่ง request ขนาดเล็กไปยังเซิร์ฟเวอร์ MT5
- รอ response ภายในเวลาที่กำหนด
- ตรวจสอบสถานะเซิร์ฟเวอร์จริง ไม่ใช่แค่สถานะ channel
- คืนค่า False เมื่อหมดเวลาหรือเกิด error

**พฤติกรรมหลัก:**

- ใช้ get_symbols_total() เป็น ping request
- ค่า timeout เริ่มต้นคือ 5 วินาที
- ดักจับ TimeoutError และ exception ทุกชนิด
- ไม่เปลี่ยนสถานะใด ๆ

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.ping()
    ↓ ครอบการทำงานด้วย asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ เรียกใช้
MT5Account.symbols_total()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ใช้ context ของ asyncio.timeout ครอบ request
2. เรียก Service.get_symbols_total() โดยกำหนด selected_only=True
3. Service ส่งต่อไปยัง Account.symbols_total()
4. Account ส่ง gRPC request ไปยัง terminal
5. คืนค่า True หากได้รับ response ภายในเวลาที่กำหนด
6. คืนค่า False เมื่อหมดเวลาหรือเกิด exception

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## ควรใช้เมื่อใด

**ใช้ `ping()` เมื่อ:**

- ทดสอบการตอบสนองจริงของเซิร์ฟเวอร์
- ตรวจสอบการเชื่อมต่อหลัง timeout
- ตรวจสอบสถานะในระบบ monitoring
- ก่อนดำเนินการสำคัญ

**ไม่ควรใช้เมื่อ:**

- ต้องการตรวจสอบเฉพาะสถานะ channel (ใช้ `is_connected()`)
- ทำงานจริงโดยไม่จำเป็นต้อง ping ก่อน
- ตรวจสอบถี่มากจนเพิ่มภาระเกินไป

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: Ping เซิร์ฟเวอร์พื้นฐาน

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping เซิร์ฟเวอร์
    responsive = await sugar.ping()

    if responsive:
        print("เซิร์ฟเวอร์ตอบสนองแล้ว")
    else:
        print("เซิร์ฟเวอร์ไม่ตอบสนอง")

# Output:
# Server is responsive
```

### ตัวอย่างที่ 2: Ping โดยกำหนด timeout เอง

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping แบบเร็วโดยกำหนด timeout 2 วินาที
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("เซิร์ฟเวอร์ตอบกลับภายใน 2 วินาที")
    else:
        print("เซิร์ฟเวอร์ตอบสนองช้าหรือไม่ตอบสนอง")
```

### ตัวอย่างที่ 3: ตรวจสอบความพร้อมใช้งานของการเชื่อมต่อ

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # ตรวจสอบทั้ง channel และเซิร์ฟเวอร์
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("สถานะ: ปกติ")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"สถานะ: ล้มเหลว ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("กำลังเชื่อมต่อใหม่...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: เรียกใช้ก่อนทุก operation**
```python
# ไม่ควรทำ: ping ก่อนทุก operation
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # เพิ่มภาระการทำงานมากเกินไป
```

**วิธีแก้:** เรียก ping เป็นระยะ ไม่ใช่ก่อนทุก operation
```python
# Ping หนึ่งครั้งเมื่อเริ่มต้น
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# จากนั้นทำ operation ต่อโดยไม่ต้อง ping ซ้ำ
for _ in range(100):
    balance = await sugar.get_balance()
```

**ปัญหาที่ 2: กำหนด timeout สั้นเกินไป**
```python
# ข้อผิดพลาด: timeout 0.1 วินาทีสั้นเกินไป
responsive = await sugar.ping(timeout=0.1)
# อาจล้มเหลวได้แม้การเชื่อมต่อจะปกติดี
```

**วิธีแก้:** กำหนด timeout ให้เหมาะสม (2–5 วินาที)
```python
# เผื่อเวลาให้เพียงพอสำหรับการรับส่งข้อมูลผ่านเครือข่าย
responsive = await sugar.ping(timeout=3.0)
```

**ปัญหาที่ 3: ไม่จัดการเมื่อได้ค่า False**
```python
# ไม่มีการดำเนินการเมื่อ ping ล้มเหลว
if not await sugar.ping():
    pass  # แล้วจะทำอย่างไรต่อ?
```

**วิธีแก้:** เพิ่มตรรกะสำหรับกู้คืนการเชื่อมต่อ
```python
if not await sugar.ping():
    print("Ping ล้มเหลว กำลังพยายามเชื่อมต่อใหม่")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"เชื่อมต่อใหม่ไม่สำเร็จ: {e}")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ร่วมกับ is_connected เพื่อตรวจสอบให้ครบถ้วน**

```python
# ตรวจสอบการเชื่อมต่อให้ครบถ้วน
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # ตรวจสอบ channel อย่างรวดเร็ว
    server_ok = await sugar.ping()     # ทดสอบ server จริง

    return channel_ok and server_ok

# ใช้ก่อนทำ operation สำคัญ
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**เคล็ดลับที่ 2: เพิ่ม timeout เป็นลำดับ**
```python
# ลอง ping แบบเร็ว แล้วค่อยเพิ่มเวลา
async def smart_ping(sugar):
    # ลองครั้งแรกแบบเร็ว (1 วินาที)
    if await sugar.ping(timeout=1.0):
        return True

    # ลองอีกครั้งโดยให้เวลานานขึ้น (5 วินาที)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**เคล็ดลับที่ 3: บันทึก latency ของ ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: หมดเวลา")

    return responsive
```

---

## 📚 ดูเพิ่มเติม

- [is_connected](is_connected.md) - ตรวจสอบสถานะ channel
- [quick_connect](quick_connect.md) - เชื่อมต่อกับ MT5 cluster
