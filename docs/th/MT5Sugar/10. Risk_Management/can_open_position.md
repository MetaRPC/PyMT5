# ตรวจสอบว่าสามารถเปิด Position ได้หรือไม่ (`can_open_position`)

> **เมธอด Sugar:** ตรวจสอบว่าสามารถเปิด Position ด้วยพารามิเตอร์ที่ระบุได้หรือไม่

**ข้อมูล API:**

* **เมธอด:** `sugar.can_open_position(symbol, volume)`
* **ค่าที่ส่งกลับ:** tuple ของ (can_open: bool, reason: str)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |
| `volume` | `float` | ใช่ | - | volume ของ position หน่วยเป็น lot |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `Tuple[bool, str]` | สมาชิกตัวแรกเป็น True หากเปิดได้ มิฉะนั้นเป็น False ส่วนตัวที่สองเป็นข้อความเหตุผล ("OK" หรือคำอธิบาย error) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ตรวจสอบคำสั่งก่อนส่งจริง
- ตรวจสอบข้อกำหนดด้าน margin
- ตรวจสอบว่า symbol พร้อมใช้งาน
- ตรวจสอบข้อจำกัด volume
- ส่งคืนผลตรวจสอบพร้อมเหตุผล

**พฤติกรรมหลัก:**

- จำลองคำสั่ง BUY ที่ราคา ASK ปัจจุบัน
- ไม่ได้ส่งคำสั่งซื้อขายจริง
- ใช้ฟังก์ชัน order_check ของ MT5
- ส่งคืน tuple (success, message)
- Return code 0 หมายถึงเปิด Order ได้
- หาก code ไม่ใช่ 0 แสดงว่าตรวจสอบไม่ผ่าน

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.can_open_position()
    ↓ เรียกใช้
MT5Service.get_symbol_tick(symbol)
    ↓ สร้าง MrpcMqlTradeRequest (BUY ที่ ASK)
    ↓ บรรจุไว้ใน OrderCheckRequest
    ↓ เรียกใช้
MT5Service.check_order(request)
    ↓ เรียกใช้
MT5Account.order_check()
    ↓ ส่งผ่าน gRPC protobuf
TradingService.OrderCheck()
    ↓ ไปยัง MT5 Terminal ตรวจสอบคำสั่งซื้อขาย
    ↓ ส่งคืน (returned_code, comment)
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_tick() เพื่อดูราคาปัจจุบัน
2. Sugar สร้าง MrpcMqlTradeRequest สำหรับคำสั่ง BUY
3. Sugar ใส่ request ไว้ใน OrderCheckRequest
4. Sugar เรียก Service.check_order()
5. Service ส่งต่อ request ไปยัง Account.order_check()
6. Account ส่ง request ตรวจสอบคำสั่งผ่าน gRPC
7. Terminal ตรวจสอบพารามิเตอร์คำสั่ง
8. ส่งคืนผลลัพธ์พร้อม code และ comment
9. Sugar ส่งคืน tuple (success: bool, reason: str)

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## ควรใช้เมื่อใด

**ใช้ `can_open_position()` when:**
- ตรวจสอบคำสั่งก่อนส่ง
- ตรวจสอบ margin ที่พร้อมใช้
- ตรวจสอบความพร้อมก่อนทำงานในระบบซื้อขาย
- ป้องกัน error
- สร้างแอปพลิเคชันซื้อขายที่ปลอดภัย

**ไม่ควรใช้เมื่อ:**
- มั่นใจอยู่แล้วว่าคำสั่งจะสำเร็จ
- ต้องเน้นประสิทธิภาพ (เมธอดนี้เพิ่มการเรียกอีกครั้ง)
- การตรวจสอบคำสั่งซ้ำซ้อน
- ทดสอบด้วยบัญชี demo

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบก่อนเปิด Position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # ตรวจสอบว่าเปิด position ได้หรือไม่
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"ผ่านการตรวจสอบ: {reason}")

        # เปิด position ได้อย่างปลอดภัย
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"เปิดคำสั่งแล้ว: {ticket}")
    else:
        print(f"เปิด position ไม่ได้: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### ตัวอย่างที่ 2: ตรวจสอบ Margin ก่อนซื้อขาย

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ต้องการเปิด position ขนาดใหญ่
    desired_volume = 10.0

    # ตรวจสอบว่าสามารถเปิดได้หรือไม่
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"เปิด {desired_volume} lots ไม่ได้: {reason}")

        # ลองลดขนาดลง
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"เปิด {volume} lots ได้")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"เปิดแล้ว: {ticket}")
                break
    else:
        print(f"เปิดเต็มขนาด {desired_volume} lots ได้")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### ตัวอย่างที่ 3: ตรวจสอบหลาย Symbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ตรวจสอบหลาย symbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("กำลังตรวจสอบว่า symbol ใดซื้อขายได้:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nซื้อขายได้ ({len(tradable)}): {tradable}")
    print(f"ซื้อขายไม่ได้ ({len(not_tradable)}): {not_tradable}")
```

---

## error ที่พบบ่อย

**error ที่ 1: คาดหวังข้อความ error ที่ละเอียด
```python
# ข้อผิดพลาด: ข้อความ reason อาจไม่ได้อธิบายสาเหตุอย่างละเอียด
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # May return "Check failed: code=1"
```

**วิธีแก้:** ตรวจสอบเงื่อนไขแต่ละข้อแยกกัน
```python
# ตรวจสอบ margin แยกต่างหาก
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margin ไม่เพียงพอ: ต้องใช้ ${margin_needed:.2f} แต่มี ${free_margin:.2f}")
```

**error ที่ 2: คิดว่าผ่านการตรวจสอบแล้วคำสั่งจะสำเร็จแน่นอน
```python
# แม้ผ่านการตรวจสอบ คำสั่งจริงก็ยังอาจไม่สำเร็จ
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # สภาวะตลาดอาจเปลี่ยนระหว่างตรวจสอบกับส่งคำสั่ง
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # คำสั่งอาจยังไม่สำเร็จ
```

**วิธีแก้:** จัดการ error จาก Order
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"ส่งคำสั่งไม่สำเร็จแม้ผ่านการตรวจสอบแล้ว: {e}")
```

**error ที่ 3: ตรวจสอบเฉพาะคำสั่ง BUY
```python
# can_open_position ตรวจสอบเฉพาะคำสั่ง BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# แต่คุณอาจต้องการเปิด SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**วิธีแก้:** การตรวจสอบ margin ไม่ขึ้นกับทิศทางของคำสั่งซื้อขาย
```python
# ในแง่ของ margin การตรวจสอบ BUY และ SELL คล้ายกัน
# ข้อกำหนด volume และ margin เหมือนกัน
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # ใช้ได้ทั้งสองทิศทาง
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: wrapper สำหรับส่งคำสั่งเทรดอย่างปลอดภัย**
```python
async def safe_buy_market(sugar, symbol, volume):
    """เปิด position BUY พร้อมตรวจสอบความถูกต้อง"""
    # ตรวจสอบก่อน
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # เปิด position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# วิธีใช้
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"เปิดแล้ว: {ticket}")
except ValueError as e:
    print(f"เกิด error: {e}")
```

**เคล็ดลับที่ 2: หา volume สูงสุดที่เทรดได้
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """ค้นหา volume สูงสุดที่สามารถเปิดได้"""
    volume = start_volume

    # ใช้ binary search เพื่อหาค่าสูงสุด
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # ลองใช้ค่าครึ่งหนึ่ง
        volume = volume / 2

    return 0.01  # ค่าต่ำสุด

# วิธีใช้
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"ปริมาณ สูงสุด: {max_vol} lots")
```

**เคล็ดลับที่ 3: รายการตรวจสอบก่อนเทรด**
```python
async def validate_trade(sugar, symbol, volume):
    """ตรวจสอบการเทรดให้ครบถ้วน"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # ตรวจสอบข้อ 1: มี symbol อยู่
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # ตรวจสอบข้อ 2: เปิด position ได้หรือไม่
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # ตรวจสอบข้อ 3: ตรวจสอบ margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# วิธีใช้
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"ผลการตรวจสอบ: {message}")
print(f"รายการตรวจสอบ: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 ดูเพิ่มเติม

- [calculate_required_margin](calculate_required_margin.md) - คำนวณ margin ที่ต้องใช้
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ตรวจสอบ margin ที่พร้อมใช้
- [buy_market](../4.%20Simple_Trading/buy_market.md) - เปิด position BUY
- [calculate_position_size](calculate_position_size.md) - คำนวณขนาด position ที่เหมาะสม
