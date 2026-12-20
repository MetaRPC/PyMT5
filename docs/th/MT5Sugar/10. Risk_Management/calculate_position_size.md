# คำนวณขนาด Position (`calculate_position_size`)

> **เมธอด Sugar:** คำนวณขนาด position ที่เหมาะสมจากเปอร์เซ็นต์ความเสี่ยงของบัญชีและ Stop Loss

**ข้อมูล API:**

* **เมธอด:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **ค่าที่ส่งกลับ:** ขนาด Position ในหน่วย lot (float)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |
| `risk_percent` | `float` | ใช่ | - | ความเสี่ยงคิดเป็นเปอร์เซ็นต์ของ balance (เช่น 2.0 หมายถึง 2%) |
| `sl_pips` | `float` | ใช่ | - | ระยะ Stop Loss หน่วยเป็น pips |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `float` | ขนาด position ที่เหมาะสม หน่วยเป็น lot โดยปรับให้ตรงกับข้อจำกัดของ symbol |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- คำนวณขนาด position ตามเปอร์เซ็นต์ความเสี่ยงคงที่
- ใช้สูตรบริหารความเสี่ยงมาตรฐานสำหรับ Forex
- ปรับตามข้อจำกัด volume ของ symbol โดยอัตโนมัติ
- ส่งคืน volume ที่พร้อมใช้ในคำสั่งซื้อขาย

**พฤติกรรมหลัก:**

- สูตร: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- คำนวณมูลค่า pip ด้วยสูตร: `point × 10 × contract_size`
- ปัดค่าตาม volume_step ของ symbol
- จำกัดค่าให้อยู่ระหว่าง volume_min และ volume_max
- คำนวณจาก balance ปัจจุบันของบัญชี

**สูตรบริหารความเสี่ยง:**

1. คำนวณจำนวนเงินที่เสี่ยงในสกุลเงินของบัญชี
2. คำนวณมูลค่า pip สำหรับ 1 lot
3. คำนวณ volume = risk_amount / (sl_pips × pip_value)
4. ปัดค่าและจำกัดให้อยู่ภายในข้อกำหนดของ symbol

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.calculate_position_size()
    ↓ เรียกใช้
MT5Sugar.get_balance()
    ↓ เรียกใช้
MT5Sugar.get_symbol_info(symbol)
    ↓ คำนวณ:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ ปัดค่าให้ตรงกับ volume_step
    ↓ จำกัดค่าให้อยู่ระหว่าง volume_min และ volume_max
    ↓ ส่งคืน volume ที่ปรับแล้ว
```

**ลำดับการเรียก:**

1. Sugar เรียก get_balance() เพื่อดู balance ปัจจุบัน
2. Sugar เรียก get_symbol_info() เพื่อดูพารามิเตอร์ของ symbol
3. Sugar คำนวณ risk_amount จาก balance และ risk_percent
4. Sugar คำนวณ pip_value โดยใช้ point และ contract_size
5. Sugar คำนวณ volume เบื้องต้นตามสูตร
6. Sugar ปัด volume ตาม volume_step
7. Sugar จำกัด volume ให้อยู่ระหว่าง volume_min และ volume_max
8. ส่งคืน volume สุดท้าย

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- ใช้: get_balance (บรรทัด 386), get_symbol_info (บรรทัด 1615)

---

## ควรใช้เมื่อใด

**ใช้ `calculate_position_size()` when:**

- ใช้การบริหารความเสี่ยงแบบกำหนดเปอร์เซ็นต์คงที่
- สร้างระบบซื้อขายอัตโนมัติ
- คำนวณขนาด position ให้เหมาะสมกับความเสี่ยง
- กำหนดขนาด position ตามระดับความเสี่ยง
- ปฏิบัติตามกฎการบริหารเงินทุน

**ไม่ควรใช้เมื่อ:**

- ใช้ขนาด lot คงที่
- กำหนดขนาด position ด้วยตนเอง
- ไม่ได้ใช้ Stop Loss
- ต้องคำนวณความเสี่ยงที่ซับซ้อนกว่านี้
- กำหนดขนาด position ไว้ล่วงหน้า

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เสี่ยง 2% ต่อการซื้อขาย

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # เสี่ยง 2% ต่อการซื้อขาย
    sl_pips = 50  # ระยะ Stop Loss 50 pips

    # คำนวณขนาด position
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # ดูข้อมูลบัญชี
    balance = await sugar.get_balance()

    print(f"ยอดเงินในบัญชี: ${balance:.2f}")
    print(f"ความเสี่ยงต่อการซื้อขาย: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop Loss: {sl_pips} pips")
    print(f"ขนาด position: {volume} lots")

    # ส่งคำสั่งโดยใช้ขนาดที่คำนวณได้
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"ส่งคำสั่งแล้ว: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### ตัวอย่างที่ 2: ระดับความเสี่ยงที่แตกต่างกัน

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # ทดลองระดับความเสี่ยงที่แตกต่างกัน
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"ขนาด position ของ {symbol} เมื่อ SL อยู่ที่ {sl_pips} pips:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  ความเสี่ยง {risk_pct}%: {volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### ตัวอย่างที่ 3: Stop Loss แคบและกว้าง

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # ใช้ระยะ Stop Loss ที่แตกต่างกัน
    stop_losses = [20, 50, 100, 200]

    print(f"ขนาด position เมื่อเสี่ยง {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pips: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## error ที่พบบ่อย

**error ที่ 1: ใช้ points แทน pips
```python
# ข้อผิดพลาด: sl_pips ต้องระบุเป็น pips ไม่ใช่ points
sl_points = 200  # 200 points = 20 pips สำหรับ EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# หากคำนวณเสมือนเป็น 200 pips แทน 20 pips ค่า volume จะน้อยกว่าที่ควร 10 เท่า
```

**วิธีแก้:** แปลง points เป็น pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**error ที่ 2: ไม่ตรวจสอบ volume ขั้นต่ำ
```python
# SL แคบมากหรือความเสี่ยงต่ำอาจทำให้ volume ที่คำนวณได้ต่ำกว่าค่าขั้นต่ำ
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# ส่งคืน volume_min (0.01) แม้ผลคำนวณจะได้ 0.001
```

**วิธีแก้:** ตรวจสอบค่าที่ได้
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"คำเตือน: ใช้ volume ขั้นต่ำ {volume}")
    print("ลองเพิ่ม risk% หรือขยายระยะ Stop Loss")
```

**error ที่ 3: balance เปลี่ยนระหว่างการซื้อขาย
```python
# คำนวณ volume จาก balance เริ่มต้น
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# หลังซื้อขายหลายครั้ง balance เปลี่ยนไปแล้ว
# แต่ยังใช้ค่า volume ที่คำนวณไว้ก่อนหน้า
await sugar.buy_market("EURUSD", volume=volume)  # ความเสี่ยงอาจมากหรือน้อยกว่า 2%
```

**วิธีแก้:** คำนวณใหม่ก่อนเปิดแต่ละ Order
```python
# คำนวณใหม่ก่อนการซื้อขายแต่ละครั้ง
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# นำค่าไปใช้ทันที
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: คำนวณขนาด Position อย่างปลอดภัยพร้อมตรวจสอบค่า**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """คำนวณขนาด position พร้อมตรวจสอบความถูกต้อง"""
    # คำนวณ
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # ดูข้อจำกัด
    info = await sugar.get_symbol_info(symbol)

    # ตรวจสอบว่าได้ค่าขั้นต่ำหรือไม่
    if volume == info.volume_min:
        print(f"คำเตือน: ใช้ volume ขั้นต่ำ {volume}")
        print(f"ความเสี่ยงจริงอาจสูงกว่า {risk_pct}%")

    # ตรวจสอบว่าได้ค่าสูงสุดหรือไม่
    if volume == info.volume_max:
        print(f"คำเตือน: ใช้ volume สูงสุด {volume}")
        print(f"ความเสี่ยงเกิน {risk_pct}% — ลดความเสี่ยงหรือขยาย SL")

    return volume

# วิธีใช้
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**เคล็ดลับที่ 2: คำนวณความเสี่ยงจริงเป็นดอลลาร์**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """คำนวณและแสดงความเสี่ยงเป็นจำนวนเงินดอลลาร์"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # ดูข้อมูล symbol
    info = await sugar.get_symbol_info(symbol)

    # คำนวณมูลค่าต่อ pip
    pip_value = info.point * 10 * info.contract_size

    # คำนวณความเสี่ยงเป็นดอลลาร์
    dollar_risk = sl_pips * pip_value * volume

    print(f"ยอดเงินในบัญชี: ${balance:.2f}")
    print(f"ความเสี่ยง: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"ปริมาณ: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"ความเสี่ยงจริง: ${dollar_risk:.2f}")

# วิธีใช้
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**เคล็ดลับที่ 3: จัดสรรความเสี่ยงให้หลาย Position**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # แบ่งความเสี่ยงเท่า ๆ กัน
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# วิธีใช้
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# แต่ละ position เสี่ยง 2% (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 ดูเพิ่มเติม

- [calculate_required_margin](calculate_required_margin.md) - คำนวณ margin สำหรับ position
- [can_open_position](can_open_position.md) - ตรวจสอบว่าสามารถเปิด position ได้หรือไม่
- [get_balance](../2.%20Account_Properties/get_balance.md) - ดู balance ของบัญชี
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - ดูพารามิเตอร์ของ symbol
