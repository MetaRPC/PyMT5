# รอรับการอัปเดตราคา (`wait_for_price`)

> **เมธอด Sugar:** รอการอัปเดตราคาที่ถูกต้อง โดยกำหนด timeout ได้

**ข้อมูล API:**

* **เมธอด:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **ค่าที่คืน:** dataclass `PriceInfo` เมื่อได้รับราคา
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | ชื่อ Symbol (หากไม่ระบุ จะใช้ค่าเริ่มต้น) |
| `timeout` | `float` | ไม่ | `5.0` | เวลารอสูงสุด หน่วยเป็นวินาที |

---

## ค่าที่คืน

| ฟิลด์ | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `symbol` | `str` | ชื่อ Symbol |
| `bid` | `float` | ราคา BID ปัจจุบัน (ราคาขาย) |
| `ask` | `float` | ราคา ASK ปัจจุบัน (ราคาซื้อ) |
| `spread` | `float` | Spread ปัจจุบัน (ASK - BID) |
| `time` | `datetime` | เวลาของราคา |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- พยายามดึงราคาภายในช่วง timeout
- ใช้ asyncio.timeout เพื่อจำกัดเวลาการทำงาน
- เกิด TimeoutError หากไม่ได้รับราคาภายในเวลาที่กำหนด
- คืน PriceInfo เมื่อสำเร็จ

**พฤติกรรมหลัก:**

- เกิด `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้นไว้
- เกิด `TimeoutError` หากหมดเวลาก่อนรับราคา
- timeout เริ่มต้นคือ 5 วินาที
- ภายในเรียก `get_price_info()`

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.wait_for_price()
    ↓ ครอบการเรียกใช้ด้วย timeout ที่กำหนด
MT5Sugar.get_price_info()
    ↓ เรียกใช้
MT5Service.get_symbol_tick()
    ↓ เรียกใช้
MT5Account.symbol_info_tick()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ครอบ get_price_info() ด้วย context ของ asyncio.timeout
2. หากได้รับราคาภายใน timeout จะคืน PriceInfo
3. หากหมดเวลา จะเกิด TimeoutError พร้อมข้อความอธิบาย
4. กลไก timeout ป้องกันไม่ให้โปรแกรมค้างไม่มีกำหนด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- เรียก get_price_info() ภายใน: `src/pymt5/mt5_sugar.py:530`

---

## ควรใช้เมื่อใด

**ใช้ `wait_for_price()` เมื่อ:**

- เริ่มระบบและต้องการยืนยันว่าเชื่อมต่อตลาดแล้ว
- ตรวจสอบว่า Symbol มีราคาตลาดที่อัปเดตอยู่
- ต้องการราคาโดยกำหนด timeout ไว้
- สร้างขั้นตอนเริ่มระบบที่ทนทานต่อ error

**ไม่ควรใช้เมื่อ:**

- ทราบว่าตลาดเปิดอยู่แล้ว (ใช้ `get_price_info()`)
- ต้องการรับข้อมูลสตรีมของกำไร Position
- ไม่จำเป็นต้องกำหนด timeout (ใช้ `get_price_info()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เริ่มการเชื่อมต่ออย่างปลอดภัย

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # รอราคาที่ถูกต้องไม่เกิน 10 วินาที
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"ตรวจสอบการเชื่อมต่อแล้ว! BID: {price.bid}")

    except TimeoutError as e:
        print(f"ดึงราคาไม่สำเร็จ: {e}")
        await sugar.disconnect()
        return

    # ดำเนินตรรกะการเทรดต่อ
    await sugar.disconnect()
```

### ตัวอย่างที่ 2: ตรวจสอบหลาย Symbol

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: ปกติ (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: ไม่มีราคา quote")

    await sugar.disconnect()
```

### ตัวอย่างที่ 3: ลองใหม่โดยเพิ่มเวลารอแบบ Exponential Backoff

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"สำเร็จในการลองครั้งที่ {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"ครั้งที่ {attempt + 1} ล้มเหลว กำลังลองใหม่...")
            timeout *= 2  # การเพิ่มช่วงเวลารอแบบ exponential backoff

            if attempt == max_attempts - 1:
                print("การลองทุกครั้งล้มเหลว")

    await sugar.disconnect()
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: กำหนด timeout สั้นเกินไป**
```python
# ข้อผิดพลาด: timeout สั้นเกินไปสำหรับการเชื่อมต่อที่ช้า
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # อาจล้มเหลวทั้งที่การเชื่อมต่อปกติ
    pass
```

**วิธีแก้:** กำหนด timeout ให้เหมาะสม (5–10 วินาที)
```python
# เผื่อเวลาให้เพียงพอสำหรับเครือข่ายและ terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**ปัญหาที่ 2: เรียกใช้ตอนตลาดปิด**
```python
# ตลาดปิด จึงจะหมดเวลาเสมอ
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # เป็นเรื่องปกติในช่วงสุดสัปดาห์หรือวันหยุด
    pass
```

**วิธีแก้:** ตรวจสอบเวลาเปิดทำการของตลาดก่อน หรือจัดการ timeout ให้เหมาะสม
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("ตลาดอาจปิดหรือไม่มี Symbol นี้")
```

**ปัญหาที่ 3: ไม่จัดการ TimeoutError**
```python
# ข้อผิดพลาด: หากไม่จัดการ exception โปรแกรมจะหยุดทำงาน
price = await sugar.wait_for_price(timeout=3.0)  # อาจ raise exception!
```

**วิธีแก้:** ครอบการเรียกใช้ด้วย try-except เสมอ
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # จัดการ timeout อย่างเหมาะสม
    logger.error(f"ราคา timeout: {e}")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบการเชื่อมต่อหลังเชื่อมต่อแล้ว**
```python
await sugar.quick_connect("YourBroker-Demo")

# ตรวจสอบให้แน่ใจว่าการเชื่อมต่อพร้อมใช้งานเต็มที่
try:
    await sugar.wait_for_price(timeout=10.0)
    print("การเชื่อมต่อพร้อมใช้งาน")
except TimeoutError:
    print("เชื่อมต่อแล้ว แต่ยังไม่มีข้อมูลตลาด")
```

**เคล็ดลับที่ 2: ใช้ตรวจสอบเวลาเปิดทำการของตลาด**
```python
# ตรวจสอบอย่างรวดเร็วว่าตลาดเปิดให้บริการหรือไม่
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"ตลาด {'เปิด' if market_open else 'ปิด'}")
```

**เคล็ดลับที่ 3: ใช้ร่วมกับการเลือก Symbol**
```python
# ตรวจสอบว่าเลือก Symbol แล้วและมีราคา quote
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# รอรับราคาเพื่อยืนยันว่าการเลือก Symbol สำเร็จ
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} เลือกแล้วและกำลังรับราคา quote")
except TimeoutError:
    print(f"{symbol} เลือกไม่สำเร็จหรือไม่มีราคา quote")
```

---

## 📚 ดูเพิ่มเติม

- [get_price_info](get_price_info.md) — ดึงราคาโดยไม่กำหนด timeout
- [get_bid](get_bid.md) — ดึงเฉพาะราคา BID
- [get_ask](get_ask.md) — ดึงเฉพาะราคา ASK
- [get_spread](get_spread.md) — ดึงเฉพาะ Spread
