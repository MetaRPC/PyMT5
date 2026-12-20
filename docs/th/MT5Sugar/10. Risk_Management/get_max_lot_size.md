# ดูขนาด Lot สูงสุด (`get_max_lot_size`)

> **เมธอด Sugar:** ส่งคืนขนาด position สูงสุดที่อนุญาตสำหรับ symbol ที่ซื้อขาย

**ข้อมูล API:**

* **เมธอด:** `sugar.get_max_lot_size(symbol)`
* **ค่าที่ส่งกลับ:** volume สูงสุดในหน่วย lot (float)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `float` | volume สูงสุด หน่วยเป็น lot (เช่น 100.0 สำหรับคู่ Forex ส่วนใหญ่) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ดึงขนาด lot สูงสุดที่โบรกเกอร์อนุญาต
- ข้อจำกัดนี้ขึ้นอยู่กับแต่ละ symbol
- จำเป็นสำหรับตรวจสอบ volume
- เป็นส่วนหนึ่งของพารามิเตอร์การซื้อขายของ symbol

**พฤติกรรมหลัก:**

- ส่งคืนค่าสูงสุดที่โบรกเกอร์กำหนด
- โดยทั่วไปคู่ Forex หลักมีค่าสูงสุด 100.0 lots
- ค่าอาจแตกต่างกันตามประเภท symbol
- หากเกินขีดจำกัดนี้ คำสั่งซื้อขายจะถูกปฏิเสธ
- มีค่าเดียวกับ SymbolInfo.volume_max

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.get_max_lot_size()
    ↓ เรียกใช้
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ เรียกใช้
MT5Account.symbol_info_double()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ ไปยัง MT5 Terminal
    ↓ ส่งคืน volume สูงสุด
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_double() โดยใช้ property SYMBOL_VOLUME_MAX
2. Service ส่งต่อ request ไปยัง Account.symbol_info_double()
3. Account ส่ง gRPC request พร้อมค่า property enum
4. Terminal ดึง volume สูงสุดของ symbol
5. ส่งคืนค่า float (จำนวน lot สูงสุด)

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## ควรใช้เมื่อใด

**ใช้ `get_max_lot_size()` when:**

- ตรวจสอบ position ขนาดใหญ่
- สร้างตัวตรวจสอบขนาด position
- ตรวจสอบขีดจำกัดการซื้อขาย
- จำกัด volume ที่คำนวณได้
- สร้างระบบบริหารความเสี่ยง

**ไม่ควรใช้เมื่อ:**

- มี SymbolInfo อยู่แล้ว (ใช้ info.volume_max)
- ซื้อขาย position ขนาดเล็ก (ไม่น่าถึงขีดจำกัด)
- กำหนดค่าสูงสุดไว้ตายตัวและทราบค่าแล้ว
- ไม่ได้ตรวจสอบ volume

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบขนาด Lot สูงสุด

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("ขนาด lot สูงสุด:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### ตัวอย่างที่ 2: ตรวจสอบ Volume ก่อนซื้อขาย

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # มากเกินไป

    # ดูค่าสูงสุด
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ข้อผิดพลาด: {desired_volume} lots เกินค่าสูงสุด {max_volume}")
        print(f"ลดลงเหลือค่าสูงสุด: {max_volume}")
        desired_volume = max_volume

    # ตอนนี้จึงซื้อขายได้อย่างปลอดภัย
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"ส่งคำสั่งแล้ว: {ticket} ({desired_volume} lots)")

# Output:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### ตัวอย่างที่ 3: จำกัด Volume ที่คำนวณได้

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # คำนวณขนาด position ตามความเสี่ยง
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # ความเสี่ยงสูง
        sl_pips=10  # SL แคบ
    )

    print(f"ปริมาณ ที่คำนวณได้: {calculated_volume} lots")

    # ดูขีดจำกัด
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # จำกัดค่าให้อยู่ในช่วง
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"ปรับ volume ให้อยู่ในช่วง: {final_volume} lots")

    # ซื้อขายด้วย volume ที่ปลอดภัย
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"ส่งคำสั่งแล้ว: {ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## error ที่พบบ่อย

**error ที่ 1: คิดว่า symbol ทุกตัวมีค่าสูงสุดเท่ากัน
```python
# ข้อผิดพลาด: ค่าสูงสุดแตกต่างกันตาม symbol
max_forex = 100.0  # กำหนดค่าตายตัวสำหรับ Forex

# Crypto อาจมีค่าสูงสุดต่างออกไป
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # อาจส่งคำสั่งไม่สำเร็จ
```

**วิธีแก้:** ดึงค่าล่าสุดจากระบบทุกครั้ง
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**error ที่ 2: ไม่ตรวจสอบค่าขั้นต่ำด้วย
```python
# ตรวจสอบเฉพาะค่าสูงสุด
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# แต่ค่าขั้นต่ำอาจเป็น 0.01
await sugar.buy_market("EURUSD", volume=volume)  # คำสั่งไม่สำเร็จ
```

**วิธีแก้:** ตรวจสอบทั้งค่าต่ำสุดและค่าสูงสุด
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**error ที่ 3: เกินขีดจำกัดเล็กน้อยจากการปัดเศษ
```python
# ผลคำนวณอาจเกินขีดจำกัดเล็กน้อยจากความคลาดเคลื่อนของ floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# การเปรียบเทียบแบบตรงตัวอาจไม่ผ่าน
if calculated > max_vol:
    # อาจปัดค่าลงโดยไม่จำเป็น
```

**วิธีแก้:** ปัดค่าให้ตรงกับ volume step ก่อน
```python
info = await sugar.get_symbol_info("EURUSD")

# ปัดค่าให้ตรงกับขั้น volume
volume = round(calculated / info.volume_step) * info.volume_step

# จากนั้นจำกัดค่าให้อยู่ในช่วง
volume = min(volume, info.volume_max)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ฟังก์ชันช่วยตรวจสอบ volume**
```python
async def validate_volume(sugar, symbol, volume):
    """ตรวจสอบและปรับ volume ให้เป็นไปตามข้อกำหนด"""
    info = await sugar.get_symbol_info(symbol)

    # ปัดค่าให้ตรงกับขั้น volume
    volume = round(volume / info.volume_step) * info.volume_step

    # จำกัดค่าให้อยู่ในช่วง
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# วิธีใช้
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"ปรับจาก {desired} เป็น {safe_volume}")
```

**เคล็ดลับที่ 2: ดึงข้อจำกัดของ volume ทั้งหมด**
```python
async def get_volume_constraints(sugar, symbol):
    """ดึงข้อกำหนดทั้งหมดที่เกี่ยวกับ volume"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# วิธีใช้
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"ช่วง volume: {constraints['range']}")
print(f"ขั้น volume: {constraints['step']}")
print(f"จำนวนค่าที่เป็นไปได้: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**เคล็ดลับที่ 3: คำนวณ volume อย่างปลอดภัย
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """คำนวณ volume โดยให้เป็นไปตามข้อกำหนดทั้งหมด"""
    info = await sugar.get_symbol_info(symbol)

    # ปัดค่าให้ตรงกับขั้น volume
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # จำกัดค่าให้อยู่ในช่วง
    if volume < info.volume_min:
        print(f"ปริมาณ {desired_volume} ต่ำกว่าค่าต่ำสุด {info.volume_min} จึงใช้ค่าต่ำสุด")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"ปริมาณ {desired_volume} สูงกว่าค่าสูงสุด {info.volume_max} จึงใช้ค่าสูงสุด")
        volume = info.volume_max

    # ตรวจสอบขั้นสุดท้าย
    if volume != desired_volume:
        print(f"ปรับ volume: {desired_volume} → {volume}")

    return volume

# วิธีใช้
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## 📚 ดูเพิ่มเติม

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - ดูข้อมูล symbol ทั้งหมด รวมถึง volume_max
- [calculate_position_size](calculate_position_size.md) - คำนวณขนาด position ตามความเสี่ยง
- [can_open_position](can_open_position.md) - ตรวจสอบว่าสามารถเปิด position ได้หรือไม่
