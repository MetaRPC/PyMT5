# ตรวจสอบสถานะการเชื่อมต่อ (`is_connected`)

> **เมธอด Sugar:** ตรวจสอบว่าการเชื่อมต่อ gRPC กับเซิร์ฟเวอร์ MT5 ยังทำงานอยู่หรือไม่

**ข้อมูล API:**

* **เมธอด:** `sugar.is_connected()`
* **ค่าที่คืน:** `True` หากเชื่อมต่ออยู่ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)
* **ชนิด:** เมธอด synchronous (ไม่ต้องใช้ async/await)

---

## รูปแบบเมธอด

```python
def is_connected(self) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

None

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` เมื่อ gRPC channel อยู่ในสถานะ READY หรือ IDLE มิฉะนั้นเป็น `False` |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ตรวจสอบสถานะการเชื่อมต่อของ gRPC channel
- คืนค่า True เมื่อสถานะเป็น READY หรือ IDLE
- คืนค่า False เมื่อ channel ใช้งานไม่ได้หรืออยู่ในสถานะ error
- ไม่พยายามเชื่อมต่อ (เป็นการตรวจสอบแบบไม่บล็อก)

**พฤติกรรมหลัก:**

- เป็นเมธอด synchronous ไม่ต้องใช้ await
- เรียกใช้ได้ทุกเวลา เพราะจัดการ exception ไว้แล้ว
- ไม่เปลี่ยนสถานะการเชื่อมต่อ
- คืนค่า False เมื่อเกิด exception ใด ๆ

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.is_connected()
    ↓ เข้าถึง
MT5Service.get_account()
    ↓ ตรวจสอบสถานะของ channel
grpc.Channel.get_state(try_to_connect=False)
    ↓ ส่งคืนผลลัพธ์
ChannelConnectivity enum (READY/IDLE/...)
```

**ลำดับการเรียก:**

1. Sugar เข้าถึง MT5Account ที่อยู่เบื้องหลังผ่าน Service
2. ตรวจสอบว่า account มี attribute channel หรือไม่
3. เรียก channel.get_state() โดยกำหนด try_to_connect=False
4. เปรียบเทียบสถานะกับ READY และ IDLE
5. คืนค่า True หากเชื่อมต่ออยู่ มิฉะนั้นคืนค่า False
6. ดักจับ exception ทั้งหมดแล้วคืนค่า False

**ไฟล์ที่เกี่ยวข้อง:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## ควรใช้เมื่อใด

**ใช้ `is_connected()` เมื่อ:**

- ตรวจสอบการเชื่อมต่อก่อนทำงาน
- ติดตามความพร้อมใช้งานของการเชื่อมต่อ
- ตรวจสอบสถานะก่อนทำงานสำคัญ
- สร้าง ตรรกะสำหรับลองเชื่อมต่อใหม่

**ไม่ควรใช้เมื่อ:**

- ต้องการ ping เซิร์ฟเวอร์ (ใช้ `ping()`)
- ต้องการทดสอบการตอบสนองจริงของเซิร์ฟเวอร์
- ต้องการเริ่มการเชื่อมต่อ (ใช้ quick_connect())

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบการเชื่อมต่อเบื้องต้น

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# สร้าง instance ของ MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# ตรวจสอบการเชื่อมต่อ (ไม่ต้องใช้ await เพราะเป็น synchronous)
if sugar.is_connected():
    print("เชื่อมต่อกับเซิร์ฟเวอร์ MT5 แล้ว")
else:
    print("ยังไม่ได้เชื่อมต่อ")

# Output:
# Connected to MT5 server
```

### ตัวอย่างที่ 2: ทำงานตามเงื่อนไข

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # เชื่อมต่อก่อน
    await sugar.quick_connect("FxPro-MT5 Demo")

    # ตรวจสอบก่อนทำ operation
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"ยอดเงินคงเหลือ: ${balance}")
    else:
        print("ดึงยอดเงินคงเหลือไม่ได้ เนื่องจากยังไม่ได้เชื่อมต่อ")
```

### ตัวอย่างที่ 3: วนตรวจสอบการเชื่อมต่อ

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ตรวจสอบการเชื่อมต่อทุก 10 วินาที
    while True:
        if sugar.is_connected():
            print("การเชื่อมต่อปกติ")
        else:
            print("การเชื่อมต่อหลุด กำลังพยายามเชื่อมต่อใหม่...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: สับสนกับ ping**
```python
# is_connected() ตรวจสอบเฉพาะสถานะ channel ไม่ได้ตรวจสอบสถานะเซิร์ฟเวอร์
if sugar.is_connected():
    # Channel เปิดอยู่ แต่เซิร์ฟเวอร์อาจไม่ตอบสนอง
    pass
```

**วิธีแก้:** ใช้ ping() เพื่อตรวจสอบสถานะเซิร์ฟเวอร์จริง
```python
# ตรวจสอบสถานะ channel
channel_ok = sugar.is_connected()

# ตรวจสอบการตอบสนองของเซิร์ฟเวอร์
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("เชื่อมต่อครบถ้วนและเซิร์ฟเวอร์ตอบสนองแล้ว")
```

**ปัญหาที่ 2: ใช้ await ทั้งที่เมธอดเป็น synchronous**
```python
# ข้อผิดพลาด: is_connected() ไม่ใช่เมธอด async
connected = await sugar.is_connected()  # SyntaxError
```

**วิธีแก้:** เรียกใช้โดยไม่ต้องใส่ await
```python
# ถูกต้อง: เรียกใช้แบบ synchronous
connected = sugar.is_connected()
```

**ปัญหาที่ 3: เข้าใจว่า False หมายถึงล้มเหลวถาวร**
```python
if not sugar.is_connected():
    print("การเชื่อมต่อขาดหายถาวร")
    # อาจไม่ใช่เช่นนั้นเสมอไป ระบบอาจกำลังเริ่มต้นทำงาน
```

**วิธีแก้:** ใช้ร่วมกับ ตรรกะสำหรับลองใหม่
```python
if not sugar.is_connected():
    print("ยังไม่ได้เชื่อมต่อ — กำลังพยายามเชื่อมต่อ")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบก่อนเริ่มทำงาน**
```python
# ตรวจสอบก่อนทำ operation สำคัญ
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ดำเนินการต่อ
balance = await sugar.get_balance()
```

**เคล็ดลับที่ 2: ใช้ assertion เพื่อ debug**
```python
# ตรวจสอบให้แน่ใจว่าเชื่อมต่อแล้วก่อนทดสอบ
assert sugar.is_connected(), "Must be connected before test"

# เรียกใช้ operation สำหรับทดสอบ
await sugar.buy_market(volume=0.01)
```

**เคล็ดลับที่ 3: บันทึกการเปลี่ยนแปลงสถานะการเชื่อมต่อ**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("การเชื่อมต่อกลับมาแล้ว")
        else:
            print("การเชื่อมต่อขาดหาย")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 ดูเพิ่มเติม

- [ping](ping.md) - ทดสอบการตอบสนองของเซิร์ฟเวอร์
- [quick_connect](quick_connect.md) - เชื่อมต่อกับ MT5 cluster
