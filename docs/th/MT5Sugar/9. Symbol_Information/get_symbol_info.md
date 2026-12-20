# ดูข้อมูล Symbol (`get_symbol_info`)

> **เมธอด Sugar:** ส่งคืนพารามิเตอร์การเทรดทั้งหมดของ Symbol

**ข้อมูล API:**

* **เมธอด:** `sugar.get_symbol_info(symbol)`
* **ค่าที่คืน:** dataclass `SymbolInfo` ซึ่งมีพารามิเตอร์การซื้อขาย
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |

---

## ค่าที่ส่งกลับ

dataclass `SymbolInfo` ที่มีฟิลด์ดังต่อไปนี้:

| ฟิลด์ | Type | คำอธิบาย |
|-------|------|-------------|
| `name` | `str` | ชื่อ symbol |
| `bid` | `float` | ราคา BID ปัจจุบัน |
| `ask` | `float` | ราคา ASK ปัจจุบัน |
| `spread` | `int` | spread ปัจจุบัน หน่วยเป็น points |
| `digits` | `int` | จำนวนหลักทศนิยมของราคา |
| `point` | `float` | การเปลี่ยนแปลงราคาขั้นต่ำ (EURUSD เท่ากับ 0.00001) |
| `volume_min` | `float` | volume ขั้นต่ำ หน่วยเป็น lot |
| `volume_max` | `float` | volume สูงสุด หน่วยเป็น lot |
| `volume_step` | `float` | ขั้นของ volume (เช่น 0.01) |
| `contract_size` | `float` | ขนาดสัญญา (100,000 สำหรับ Forex มาตรฐาน) |

**อาจเกิด exception:**

- `ValueError` หากไม่พบ symbol

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ดึงพารามิเตอร์ทั้งหมดของ symbol ได้ใน request เดียว
- ส่งคืน object `SymbolInfo` ที่จัดโครงสร้างไว้
- มีประสิทธิภาพกว่าการเรียกหลายครั้งแยกกัน
- รวมราคาปัจจุบันและข้อจำกัดการซื้อขาย

**พฤติกรรมหลัก:**

- ทำให้เกิด ValueError หากไม่มี symbol ดังกล่าว
- ส่งคืนราคาปัจจุบัน (bid/ask)
- รวมข้อจำกัด volume สำหรับใช้ตรวจสอบ
- มี contract size สำหรับคำนวณ margin และ pip

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.get_symbol_info()
    ↓ เรียกใช้
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ เรียกใช้
MT5Account.symbol_params_many()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ ไปยัง MT5 Terminal
    ↓ ดึงข้อมูลสำคัญ 10 รายการใส่ใน SymbolInfo
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_params_many() พร้อมตัวกรอง symbol
2. Service ส่งต่อ request ไปยัง Account.symbol_params_many()
3. Account ส่ง gRPC request ไปยัง terminal
4. Sugar ดึงข้อมูลสำคัญ 10 ฟิลด์จาก SymbolParams
5. ส่งคืน dataclass `SymbolInfo`

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ควรใช้เมื่อใด

**ใช้ `get_symbol_info()` เมื่อ:**

- ต้องการพารามิเตอร์หลายรายการของ symbol
- ตรวจสอบ volume ก่อนซื้อขาย
- คำนวณมูลค่า pip
- จัดรูปแบบราคาให้มีจำนวนหลักถูกต้อง
- ตรวจสอบข้อจำกัดการซื้อขาย

**ไม่ควรใช้เมื่อ:**

- ต้องการเพียงราคาปัจจุบัน (ใช้ `get_bid()`/`get_ask()`)
- ต้องการพารามิเตอร์เพียงรายการเดียว (ใช้เมธอดเฉพาะ)
- ต้องการ symbol ทั้งหมด (ใช้ `get_all_symbols()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ข้อมูลพื้นฐานของ Symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดูข้อมูล EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"ชื่อ Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"จำนวนหลักทศนิยม: {info.digits}")
    print(f"Point: {info.point}")
    print(f"ขอบเขต volume: {info.volume_min} - {info.volume_max}")
    print(f"ขั้น volume: {info.volume_step}")
    print(f"ขนาดสัญญา: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### ตัวอย่างที่ 2: ตรวจสอบ Volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # ดูข้อมูล symbol
    info = await sugar.get_symbol_info(symbol)

    # ตรวจสอบ volume
    if desired_volume < info.volume_min:
        print(f"ปริมาณ น้อยเกินไป (ขั้นต่ำ: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"ปริมาณ มากเกินไป (สูงสุด: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # ปัดให้ตรงกับขั้นที่ใกล้ที่สุด
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"ปรับ volume: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # ตอนนี้จึงค่อยส่งคำสั่งซื้อขาย
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### ตัวอย่างที่ 3: คำนวณมูลค่า Pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # คำนวณมูลค่า pip สำหรับ 1 lot
    # สำหรับ Forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} มูลค่า Pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  ขนาดสัญญา: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # สำหรับ 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} ต่อ pip")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## error ที่พบบ่อย

**error ที่ 1: ไม่จัดการ ValueError**
```python
# ข้อผิดพลาด: ไม่มี Symbol นี้
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**วิธีแก้:** ใช้ try-except ครอบไว้ หรือตรวจสอบก่อน
```python
# ตรวจสอบก่อนว่ามี symbol หรือไม่
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**error ที่ 2: ใช้ราคาที่ล้าสมัย**
```python
# ราคาใน SymbolInfo เป็นค่าจากช่วงเวลาที่ดึงข้อมูล
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# ตอนนี้ info.bid และ info.ask เป็นค่าเมื่อ 60 วินาทีก่อน
```

**วิธีแก้:** ดึงข้อมูลใหม่ หรือใช้ get_bid()/get_ask()
```python
# หากต้องการราคาปัจจุบัน ให้ใช้เมธอดเฉพาะ
current_bid = await sugar.get_bid("EURUSD")

# หรือดึงข้อมูล symbol ใหม่
info = await sugar.get_symbol_info("EURUSD")
```

**error ที่ 3: สับสนระหว่าง point กับ pip**
```python
# Point ไม่เท่ากับ Pip
info = await sugar.get_symbol_info("EURUSD")

# Point คือการเปลี่ยนแปลงราคาขั้นต่ำ (0.00001)
# Pip เท่ากับ 10 points (0.0001)

# คำนวณ pips จาก points
spread_pips = info.spread / 10  # แปลง points เป็น pips
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: จัดรูปแบบราคาให้ถูกต้อง**
```python
info = await sugar.get_symbol_info("EURUSD")

# ใช้ digits ในการจัดรูปแบบ
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"ราคา: {formatted}")  # 1.08432 (5 decimals)
```

**เคล็ดลับที่ 2: ตรวจสอบและปรับ volume**
```python
def adjust_volume(desired, info):
    """ปรับ volume ให้เป็นไปตามข้อจำกัดของ symbol"""
    # จำกัดค่าให้อยู่ระหว่างค่าต่ำสุดและสูงสุด
    volume = max(info.volume_min, min(desired, info.volume_max))

    # ปัดค่าให้ตรงกับขั้น volume
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**เคล็ดลับที่ 3: เก็บข้อมูล symbol ใน cache**
```python
# เก็บข้อมูล symbol ที่ใช้บ่อยไว้ใน cache
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """ดึงข้อมูล symbol พร้อมใช้ cache"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# ใช้ข้อมูลที่เก็บไว้ใน cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 ดูเพิ่มเติม

- [get_all_symbols](get_all_symbols.md) - แสดงรายชื่อ symbol ทั้งหมดที่ใช้งานได้
- [is_symbol_available](is_symbol_available.md) - ตรวจสอบว่ามี symbol หรือไม่
- [get_symbol_digits](get_symbol_digits.md) - ดูจำนวนหลักทศนิยม
- [get_min_stop_level](get_min_stop_level.md) - ดูระยะขั้นต่ำของ SL/TP
