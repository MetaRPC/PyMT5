# คำนวณ Margin ที่ต้องใช้ (`calculate_required_margin`)

> **เมธอด Sugar:** คำนวณ margin ที่ต้องใช้เพื่อเปิด position ตามพารามิเตอร์ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **ค่าที่ส่งกลับ:** Margin ที่ต้องใช้ในสกุลเงินของบัญชี (float)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |
| `volume` | `float` | ใช่ | - | volume ของ position หน่วยเป็น lot |
| `order_type` | `Optional[int]` | ไม่ | `None` | enum ประเภทคำสั่ง (ค่าเริ่มต้นคือ BUY) |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `float` | margin ที่ต้องใช้ในสกุลเงินของบัญชี (เช่น USD) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- คำนวณ margin ที่ต้องใช้เพื่อเปิด position
- ใช้ฟังก์ชันคำนวณ margin ที่มีอยู่ใน MT5
- คำนึงถึง leverage และข้อกำหนดของ symbol
- ส่งคืนจำนวนเงินในสกุลเงินของบัญชี

**พฤติกรรมหลัก:**

- ใช้คำสั่ง BUY หากไม่ได้ระบุประเภทคำสั่ง
- ใช้ราคาตลาดปัจจุบัน (ASK สำหรับ BUY, BID สำหรับ SELL)
- สูตรคำนวณ: `margin = (volume × contract_size × price) / leverage`
- ข้าม Service layer และเรียก Account โดยตรง
- ส่งคืน margin ที่ MT5 คำนวณได้จริง

**สูตร:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.calculate_required_margin()
    ↓ เรียกใช้
MT5Service.get_symbol_tick(symbol)
    ↓ สร้าง OrderCalcMarginRequest
    ↓ เรียกใช้
MT5Account.order_calc_margin(request)
    ↓ ส่งผ่าน gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ ไปยัง MT5 Terminal คำนวณ Margin
    ↓ ส่งคืนค่า result.margin
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_tick() เพื่อดูราคาปัจจุบัน
2. Sugar เลือกราคาตาม order_type (ASK สำหรับ BUY, BID สำหรับ SELL)
3. Sugar สร้าง OrderCalcMarginRequest โดยระบุ symbol, type, volume และ price
4. Sugar ดึง instance ของ Account จาก Service
5. Sugar เรียก Account.order_calc_margin() โดยตรง
6. Account ส่ง request คำนวณ margin ผ่าน gRPC
7. Terminal คำนวณ margin ที่ต้องใช้จริงอย่างแม่นยำ
8. ส่งคืนค่า margin เป็น float

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## ควรใช้เมื่อใด

**ใช้ `calculate_required_margin()` when:**

- ตรวจสอบว่า margin เพียงพอก่อนซื้อขายหรือไม่
- คำนวณขนาด position สูงสุดที่เปิดได้ตามเงินทุน
- คำนวณเพื่อบริหารความเสี่ยง
- ตรวจสอบก่อนส่งคำสั่งซื้อขาย
- ติดตามระดับ margin

**ไม่ควรใช้เมื่อ:**

- ไม่ต้องการค่า margin ที่แน่นอน (ใช้ค่าประมาณได้)
- ทราบค่า margin โดยประมาณอยู่แล้ว
- ไม่มีข้อจำกัดด้าน margin
- ต้องให้ความสำคัญกับประสิทธิภาพสูงสุด

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบ Margin ก่อนซื้อขาย

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # คำนวณ margin ที่ต้องใช้
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # ดู margin ที่พร้อมใช้
    free_margin = await sugar.get_free_margin()

    print(f"Margin ที่ต้องใช้: ${margin_needed:.2f}")
    print(f"Margin ที่พร้อมใช้: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margin เพียงพอ — กำลังเปิด position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"เปิดคำสั่งแล้ว: {ticket}")
    else:
        print("Margin ไม่เพียงพอ")
        shortage = margin_needed - free_margin
        print(f"ขาดอีก: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### ตัวอย่างที่ 2: คำนวณ Volume สูงสุดที่เปิดได้

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ดู margin ที่พร้อมใช้
    free_margin = await sugar.get_free_margin()

    print(f"Margin ที่พร้อมใช้: ${free_margin:.2f}")

    # ใช้ binary search เพื่อหา volume สูงสุด
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # ปัดค่าตามขั้นของ symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"ปริมาณ สูงสุดที่เปิดได้: {best_volume} lots")
    print(f"Margin ที่ต้องใช้: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### ตัวอย่างที่ 3: เปรียบเทียบ Margin ของ Symbol ต่าง ๆ

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin ที่ต้องใช้สำหรับ {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # ดู margin ที่พร้อมใช้
    free_margin = await sugar.get_free_margin()
    print(f"\nMargin ที่พร้อมใช้: ${free_margin:.2f}")

    # หา symbol ที่ใช้ margin น้อยที่สุด
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nใช้ margin น้อยที่สุด: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## error ที่พบบ่อย

**error ที่ 1: ไม่คำนึงถึง position ที่เปิดอยู่แล้ว
```python
# ข้อผิดพลาด: free margin คำนวณรวม position ที่เปิดอยู่แล้ว
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# ถูกต้องแล้ว เพราะ free_margin ถูกหักตาม position ที่เปิดอยู่แล้ว
if margin_needed <= free_margin:
    # เปิด position ได้อย่างปลอดภัย
```

**error ที่ 2: ใช้ผลคำนวณ margin ที่ล้าสมัย
```python
# ข้อผิดพลาด: เมื่อราคาเปลี่ยน ค่า margin ก็เปลี่ยนตาม
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# ผลคำนวณ margin นี้จึงล้าสมัยแล้ว
if margin <= free_margin:  # ค่า margin เก่า
    await sugar.buy_market("EURUSD", volume=1.0)
```

**วิธีแก้:** คำนวณก่อนเทรดทันที
```python
# คำนวณ margin ใหม่ทันทีก่อนซื้อขาย
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # ส่งคำสั่งทันที
    await sugar.buy_market("EURUSD", volume=1.0)
```

**error ที่ 3: ไม่คำนึงถึงพารามิเตอร์ order_type
```python
# โดยทั่วไป margin ของ BUY และ SELL เท่ากัน
# แต่บาง symbol อาจกำหนด margin ต่างกันตามทิศทาง

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# ค่าเริ่มต้นคือ BUY
```

**วิธีแก้:** ระบุประเภท Order หากจำเป็น
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# สำหรับ BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# สำหรับ SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ฟังก์ชันช่วยตรวจสอบ Margin**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """ตรวจสอบว่า margin เพียงพอสำหรับ position หรือไม่"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# วิธีใช้
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"เปิดไม่ได้: {e}")
```

**เคล็ดลับที่ 2: คำนวณระดับ Margin หลังเทรด**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """แสดงว่าระดับ Margin จะเปลี่ยนไปอย่างไรหลังเทรด"""
    # สถานะปัจจุบัน
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # คำนวณ margin เพิ่มเติมที่ต้องใช้
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # สถานะจำลองหลังซื้อขาย
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("สถานะปัจจุบัน:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  margin ที่ใช้ได้: ${free_margin:.2f}")
    print(f"  ระดับ Margin: {margin_level:.2f}%")

    print(f"\nหลังเปิด {volume} lots ของ {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  margin ที่ใช้ได้: ${new_free_margin:.2f}")
    print(f"  ระดับ Margin: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWARNING: ระดับ Margin จะลดลงต่ำกว่า 100%!")

# วิธีใช้
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**เคล็ดลับที่ 3: หา volume ที่เหมาะสมกับระดับ Margin เป้าหมาย**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calculate volume that maintains target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # คำนวณ margin เพิ่มเติมสูงสุดที่อนุญาต
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"ระดับ Margin ต่ำกว่าเป้าหมายอยู่แล้ว")
        return 0.0

    # ใช้ binary search เพื่อหา volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # ปัดค่าตามขั้นของ symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# วิธีใช้
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"ปริมาณ ที่ปลอดภัยเพื่อรักษาระดับ Margin ที่ 200%: {volume} lots")
```

---

## 📚 ดูเพิ่มเติม

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - ดู margin ที่ใช้ได้
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - ดูเปอร์เซ็นต์ระดับ margin
- [can_open_position](can_open_position.md) - ตรวจสอบว่าสามารถเปิด position ได้หรือไม่
- [calculate_position_size](calculate_position_size.md) - คำนวณขนาด position ตามความเสี่ยง
