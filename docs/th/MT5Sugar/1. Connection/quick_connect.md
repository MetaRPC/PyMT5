# เชื่อมต่อกับ MT5 Cluster อย่างรวดเร็ว (`quick_connect`)

> **เมธอด Sugar:** วิธีที่ง่ายที่สุดในการเชื่อมต่อกับเซิร์ฟเวอร์ MT5 ด้วยชื่อ cluster

**ข้อมูล API:**

* **เมธอด:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **ค่าที่คืน:** ไม่มี (จะเกิด exception หากทำงานไม่สำเร็จ)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | ใช่ | - | ชื่อระบุ cluster ของ MT5 (ตัวอย่าง: "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | ไม่ | `30` | เวลาที่รอให้ terminal พร้อมใช้งาน (วินาที) |
| `**kwargs` | - | ไม่ | - | สงวนไว้สำหรับตัวเลือกการเชื่อมต่อที่อาจเพิ่มในอนาคต |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `None` | ไม่คืนค่าเมื่อสำเร็จ และเกิด exception เมื่อทำงานไม่สำเร็จ |

**อาจเกิด exception:**

- `RuntimeError` หากไม่สามารถเข้าถึงข้อมูลรับรองใน MT5Account
- `Exception` หากเชื่อมต่อกับ cluster ไม่สำเร็จ

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- เชื่อมต่อกับเซิร์ฟเวอร์ MT5 โดยใช้ชื่อ cluster
- ใช้ข้อมูลรับรองจาก MT5Account
- ตรวจสอบการเชื่อมต่อกับ terminal
- รอให้ terminal พร้อมใช้งานไม่เกิน 30 วินาที
- อัปเดต session GUID จากเซิร์ฟเวอร์

**พฤติกรรมหลัก:**

- วิธีเชื่อมต่อที่ง่ายที่สุด เพียงระบุชื่อ cluster
- ภายในเรียกใช้ connect_by_server_name
- รอจนกว่า terminal จะพร้อมใช้งานหรือหมดเวลา
- เหมาะสำหรับเชื่อมต่อใหม่หรือสลับบัญชี

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.quick_connect()
    ↓ ตรวจสอบข้อมูลรับรอง
    ↓ เรียกใช้
MT5Account.connect_by_server_name()
    ↓ ส่งผ่าน gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ ไปยัง MT5 Terminal
    ↓ รอให้ terminal พร้อมใช้งาน (timeout 30 วินาที)
    ↓ อัปเดต session GUID
```

**ลำดับการเรียก:**

1. Sugar เข้าถึง MT5Account ที่อยู่เบื้องหลัง
2. ตรวจสอบว่ามี attribute user และ password
3. เรียก Account.connect_by_server_name() พร้อมชื่อ cluster
4. Account ส่ง gRPC request ConnectEx ไปยัง terminal
5. terminal ตรวจสอบข้อมูลรับรองและเชื่อมต่อ
6. รอ terminal_is_alive โดยกำหนด timeout 30 วินาที
7. อัปเดต session GUID จาก response ที่เซิร์ฟเวอร์ส่งกลับ
8. คืนค่าเมื่อสำเร็จ หรือเกิด exception เมื่อไม่สำเร็จ

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## ควรใช้เมื่อใด

**ใช้ `quick_connect()` เมื่อ:**

- เชื่อมต่อกับเซิร์ฟเวอร์ MT5 ครั้งแรก
- เชื่อมต่อใหม่หลังหลุดการเชื่อมต่อ
- สลับระหว่าง cluster สำหรับ demo และ live
- เชื่อมต่อแบบง่ายโดยไม่ต้องตั้งค่าซับซ้อน

**ไม่ควรใช้เมื่อ:**

- ต้องกำหนดพารามิเตอร์การเชื่อมต่อเอง
- ไม่ทราบชื่อ cluster
- ต้องการการเชื่อมต่อแบบไม่บล็อก

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: การเชื่อมต่อพื้นฐาน

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # สร้าง account พร้อมข้อมูลรับรอง
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # เชื่อมต่อกับ cluster demo ของ FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("เชื่อมต่อสำเร็จ")

    # ตรวจสอบการเชื่อมต่อ
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"ยอดเงินคงเหลือ: ${balance}")
```

### ตัวอย่างที่ 2: เชื่อมต่อโดยกำหนด timeout เอง

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # รอให้ terminal พร้อมใช้งานได้สูงสุด 60 วินาที
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("เชื่อมต่อแล้ว")
```

### ตัวอย่างที่ 3: เชื่อมต่อใหม่อัตโนมัติเมื่อผิดพลาด

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"พยายามเชื่อมต่อ {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("เชื่อมต่อสำเร็จ")
            break

        except Exception as e:
            print(f"ครั้งที่ {attempt} ล้มเหลว: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4 และ 6 วินาที
                print(f"ลองใหม่ใน {wait_time} วินาที...")
                await asyncio.sleep(wait_time)
            else:
                print("การเชื่อมต่อทุกครั้งล้มเหลว")
                raise

    # ตรวจสอบการเชื่อมต่อ
    if await sugar.ping():
        print("เซิร์ฟเวอร์ตอบสนองแล้ว")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ชื่อ cluster ไม่ถูกต้อง**
```python
# ข้อผิดพลาด: ไม่มีชื่อ cluster นี้หรือพิมพ์ชื่อผิด
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # ใช้เครื่องหมายขีดผิดตำแหน่ง
except Exception as e:
    print(e)  # Connection failed
```

**วิธีแก้:** ใช้ชื่อ cluster ให้ตรงกับที่โบรกเกอร์ระบุ
```python
# ดูชื่อ cluster จากเอกสารของโบรกเกอร์
await sugar.quick_connect("FxPro-MT5 Demo")  # ถูกต้อง
```

**ปัญหาที่ 2: ยังไม่ได้กำหนดข้อมูลรับรอง**
```python
# ข้อผิดพลาด: สร้าง MT5Account โดยไม่ได้ระบุข้อมูลรับรอง
account = MT5Account(id_=uuid4())  # ไม่มี user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**วิธีแก้:** ใช้ create() พร้อมข้อมูลรับรองเสมอ
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**ปัญหาที่ 3: ไม่จัดการกรณีเชื่อมต่อล้มเหลว**

```python
# ไม่มีการจัดการ error
await sugar.quick_connect("FxPro-MT5 Demo")
# หากล้มเหลว โปรแกรมจะหยุดทำงาน
```

**วิธีแก้:** ครอบด้วย try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("เชื่อมต่อแล้ว")
except Exception as e:
    print(f"การเชื่อมต่อล้มเหลว: {e}")
    # จัดการ error อย่างเหมาะสม
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: เก็บชื่อ cluster ไว้ใน config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**เคล็ดลับที่ 2: ตรวจสอบการเชื่อมต่อหลังเชื่อมต่อแล้ว**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# ตรวจสอบทั้ง channel และเซิร์ฟเวอร์
assert sugar.is_connected(), "Channel not connected"
assert await sugar.ping(), "เซิร์ฟเวอร์ไม่ตอบสนอง"

print("เชื่อมต่อและตรวจสอบเรียบร้อยแล้ว")
```

**เคล็ดลับที่ 3: สลับระหว่าง demo และ live**
```python
# เชื่อมต่อกับ demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("กำลังเทรดบน DEMO")

# ภายหลัง: สลับไป live (หากใช้บัญชีอื่น)
# หมายเหตุ: ต้องสร้าง MT5Account ใหม่พร้อมข้อมูลรับรอง live
# quick_connect() ใช้ข้อมูลรับรองที่มีอยู่
```

**เคล็ดลับที่ 4: ใช้ context เพื่อ cleanup อัตโนมัติ**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # ดำเนินการเทรด
        balance = await sugar.get_balance()
        print(f"ยอดเงินคงเหลือ: ${balance}")

    finally:
        # cleanup หากจำเป็น
        print("สิ้นสุด session")
```

---

## 📚 ดูเพิ่มเติม

- [is_connected](is_connected.md) - ตรวจสอบสถานะการเชื่อมต่อ
- [ping](ping.md) - ทดสอบการตอบสนองของเซิร์ฟเวอร์
