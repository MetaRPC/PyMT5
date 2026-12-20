# เปิด Position BUY พร้อม SL/TP (`buy_market_with_sltp`)

> **เมธอด Sugar:** เปิด Position BUY ที่ราคาตลาดพร้อม Stop Loss และ Take Profit ด้วยการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของสถานะที่เปิดอยู่ (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | Symbol ที่ใช้เทรด (ใช้ค่าเริ่มต้นหากไม่ได้ระบุ) |
| `volume` | `float` | ไม่ | `0.01` | ปริมาณสถานะที่เปิดอยู่ หน่วยเป็น lot |
| `sl` | `Optional[float]` | ไม่ | `None` | ราคา Stop Loss (ระบุเป็นราคาจริง) |
| `tp` | `Optional[float]` | ไม่ | `None` | ราคา Take Profit (ระบุเป็นราคาจริง) |
| `sl_pips` | `Optional[float]` | ไม่ | `None` | ระยะ Stop Loss เป็น pips (ใช้แทน sl ได้) |
| `tp_pips` | `Optional[float]` | ไม่ | `None` | ระยะ Take Profit เป็น pips (ใช้แทน tp ได้) |
| `comment` | `str` | ไม่ | `""` | ข้อความ comment ของคำสั่ง (แสดงใน terminal) |
| `magic` | `int` | ไม่ | `0` | หมายเลข Magic สำหรับระบุคำสั่ง |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | หมายเลข ticket ของสถานะที่เปิดอยู่ (ตัวระบุเฉพาะ) |

**อาจเกิด exception:**

- `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้น
- `RuntimeError` หากดำเนินการ Order ไม่สำเร็จ (returned_code != 10009)

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- เปิด Position BUY ที่ราคา ASK ปัจจุบัน
- กำหนด Stop Loss และ Take Profit ให้อัตโนมัติ
- รองรับทั้งการระบุราคาจริงและระยะเป็น pips
- คำนวณ SL/TP จาก pips โดยใช้ค่า point ของ Symbol

**พฤติกรรมหลัก:**

- BUY: SL อยู่ต่ำกว่าราคาเข้า และ TP อยู่สูงกว่าราคาเข้า
- เลือกใช้ราคาจริง (sl, tp) หรือ pips (sl_pips, tp_pips) ได้
- การคำนวณ pips: `price ± (pips × point × 10)`
- ดึงข้อมูล Symbol เมื่อใช้ pips
- slippage เริ่มต้น: 10 points

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.buy_market_with_sltp()
    ↓ ดึงราคาปัจจุบัน
MT5Service.get_symbol_tick()
    ↓ ดึงข้อมูลเมื่อมีการระบุ pips
MT5Sugar.get_symbol_info()
    ↓ คำนวณราคา SL/TP
    ↓ สร้าง OrderSendRequest พร้อม SL/TP
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ดึง Tick ปัจจุบัน (ราคา ASK)
2. หากระบุ sl_pips หรือ tp_pips จะดึงข้อมูล Symbol เพื่ออ่านค่า point
3. คำนวณราคา SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. สร้าง OrderSendRequest พร้อมฟิลด์ stop_loss และ take_profit
5. ส่ง Order ผ่าน Service → Account → gRPC
6. คืนหมายเลข ticket เมื่อสำเร็จ

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `buy_market_with_sltp()` เมื่อ:**

- ต้องการจัดการความเสี่ยงตั้งแต่ตอนเข้า (จำเป็นต้องกำหนด SL/TP)
- ต้องการกำหนด SL/TP เป็น pips ซึ่งง่ายกว่าคำนวณราคาเอง
- กำลังสร้างกลยุทธ์อัตโนมัติที่กำหนดความเสี่ยง/ผลตอบแทนไว้แน่นอน
- ต้องการให้ Position มีการป้องกันความเสี่ยงทันทีที่เปิด

**ไม่ควรใช้เมื่อ:**

- ต้องการเพิ่ม SL/TP ภายหลัง (ใช้ `buy_market()` แล้วตามด้วย `modify_position_sltp()`)
- ต้องการควบคุมการแก้ไขคำสั่งซื้อขายอย่างละเอียด
- ยังไม่จำเป็นต้องกำหนด SL/TP ตั้งแต่แรก

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ใช้ pips (แนะนำ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด BUY โดยกำหนด SL 50 pips และ TP 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL ต่ำกว่าราคาเปิด 50 pips
        tp_pips=100,  # TP สูงกว่าราคาเปิด 100 pips
        comment="1:2 risk/reward"
    )

    print(f"เปิด Position BUY แล้ว: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (อัตราส่วน 1:2)")

# Output:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### ตัวอย่างที่ 2: ระบุราคาจริง

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาปัจจุบัน
    ask = await sugar.get_ask()  # 1.0850

    # เปิด BUY โดยระบุราคา SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # SL ที่ 1.0800
        tp=1.0950,  # TP ที่ 1.0950
        comment="Support/Resistance levels"
    )

    print(f"เปิด BUY ที่ราคา {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### ตัวอย่างที่ 3: กลยุทธ์จัดการความเสี่ยง

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # กำหนดความเสี่ยงคงที่: 1% ของ ยอดเงินคงเหลือ บัญชี
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # ความเสี่ยง 1%

    # คำนวณ ปริมาณ โดยอิง SL ระยะ 50 pips
    # สำหรับ EURUSD: 1 pip มีมูลค่า $1 ต่อ 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # แบบย่อ

    # เปิด คำสั่ง ด้วยอัตราส่วนความเสี่ยง/ผลตอบแทน 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # ผลตอบแทน 2 เท่า
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"หมายเลข Position: #{ticket}")
    print(f"ความเสี่ยง: ${risk_amount:.2f} (1% of ${balance})")
    print(f"ปริมาณ: {volume:.2f} lots")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ใช้ pips ปะปนกับราคา
```python
# ข้อผิดพลาด: อย่าใช้ sl/tp ปะปนกับ sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # ราคาที่ระบุโดยตรง
    tp_pips=100     # Pips
)
# ระบบจะใช้ทั้งคู่ และ tp_pips จะเขียนทับ tp
```

**วิธีแก้:** เลือกใช้ค่า absolute หรือ pip อย่างใดอย่างหนึ่ง ห้ามใช้พร้อมกัน
```python
# วิธีที่ 1: ระบุเป็น pips ทั้งหมด
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# วิธีที่ 2: ระบุเป็นราคาจริงทั้งหมด
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**ปัญหาที่ 2: กำหนดทิศทาง SL/TP สำหรับ BUY ผิด
```python
# ข้อผิดพลาด: SL อยู่เหนือราคาเข้าและ TP อยู่ใต้ราคาเข้า (กลับด้าน!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # ไม่ถูกต้อง: SL อยู่เหนือราคาเปิด
    tp=1.0800   # ไม่ถูกต้อง: TP อยู่ต่ำกว่าราคาเปิด
)
# คำสั่ง อาจล้มเหลวหรือทำงานทันที
```

**วิธีแก้:** สำหรับ BUY ให้ตั้ง SL ต่ำกว่าและ TP สูงกว่าราคาเข้า
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # ถูกต้อง: SL ต่ำกว่าราคาเปิด 50 pips
    tp=1.0950   # ถูกต้อง: TP สูงกว่าราคาเปิด 100 pips
)
```

**ปัญหาที่ 3: SL/TP อยู่ใกล้ราคาเข้ามากเกินไป
```python
# ข้อผิดพลาด: ไม่เป็นไปตามระยะ Stop ขั้นต่ำของโบรกเกอร์
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # ใกล้เกินไป (ระยะขั้นต่ำของโบรกเกอร์คือ 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**วิธีแก้:** ตรวจสอบระยะ Stop ขั้นต่ำที่โบรกเกอร์กำหนด
```python
# กำหนดระยะ SL/TP ให้เหมาะสม
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # สูงกว่าระยะขั้นต่ำของโบรกเกอร์
    tp_pips=40
)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้อัตราส่วนความเสี่ยง/ผลตอบแทน 1:2**
```python
# กำหนด TP เป็น 2 เท่าของ SL เพื่อให้ R/R เท่ากับ 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**เคล็ดลับที่ 2: ใช้ pips เพื่อให้ความเสี่ยงสม่ำเสมอในแต่ละ Symbol**
```python
# ใช้ค่า pips เดียวกันกับ Symbol ต่าง ๆ ได้
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Position ของ {symbol}: หมายเลข #{ticket}")
```

**เคล็ดลับที่ 3: คำนวณจำนวนเงินที่เสี่ยงจริง**
```python
# ตรวจสอบจำนวนเงินที่เสี่ยงจริงก่อนเทรด
sl_pips = 50
volume = 0.1

# สำหรับ EURUSD: 1 pip มีมูลค่าประมาณ $1 ต่อ 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"ความเสี่ยง: ${risk_dollars} ด้วย volume {volume} lot และ SL ที่ระยะ {sl_pips} pip")

if risk_dollars <= 100:  # ตรวจสอบความเสี่ยงสูงสุด
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 ดูเพิ่มเติม

- [sell_market_with_sltp](sell_market_with_sltp.md) — เปิด SELL พร้อม SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT พร้อม SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — เปิด BUY โดยไม่มี SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — แก้ไข SL/TP หลังเปิด Position
