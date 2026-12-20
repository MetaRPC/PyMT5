# วาง BUY LIMIT พร้อม SL/TP (`buy_limit_with_sltp`)

> **เมธอด Sugar:** วางคำสั่ง BUY LIMIT ล่วงหน้า พร้อมกำหนด Stop Loss และ Take Profit

**ข้อมูล API:**

* **เมธอด:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | ไม่ | `0.01` | ปริมาณคำสั่งซื้อขาย หน่วยเป็น lot |
| `price` | `float` | ใช่ | `0.0` | ราคา Limit (ต้องต่ำกว่า ASK ปัจจุบัน) |
| `sl` | `Optional[float]` | ไม่ | `None` | ราคา Stop Loss (ระบุเป็นราคาจริง) |
| `tp` | `Optional[float]` | ไม่ | `None` | ราคา Take Profit (ระบุเป็นราคาจริง) |
| `sl_pips` | `Optional[float]` | ไม่ | `None` | ระยะ Stop Loss จากราคาเข้าเป็น pips (ใช้แทน sl ได้) |
| `tp_pips` | `Optional[float]` | ไม่ | `None` | ระยะ Take Profit จากราคาเข้าเป็น pips (ใช้แทน tp ได้) |
| `comment` | `str` | ไม่ | `""` | ข้อความ comment ของคำสั่ง (แสดงใน terminal) |
| `magic` | `int` | ไม่ | `0` | หมายเลข Magic สำหรับระบุคำสั่ง |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | หมายเลข ticket ของคำสั่ง (ตัวระบุเฉพาะ) |

**อาจเกิด exception:**

- `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้น
- `RuntimeError` หากส่ง Order ไม่สำเร็จ (returned_code != 10009)

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- วาง Order BUY LIMIT ต่ำกว่าราคาปัจจุบัน
- กำหนด SL/TP ให้กับ Pending order
- เมื่อ Order ถูกจับคู่ SL/TP จะเริ่มทำงานโดยอัตโนมัติ
- รองรับทั้งการระบุราคาจริงและระยะ pips จากราคาเข้า

**พฤติกรรมหลัก:**

- ราคา BUY LIMIT ต้องต่ำกว่า ASK ปัจจุบัน
- คำนวณ SL/TP จากราคาเข้า ไม่ใช่ราคาปัจจุบัน
- BUY: SL อยู่ต่ำกว่าราคาเข้า และ TP อยู่สูงกว่าราคาเข้า
- ใช้ราคาเข้าเป็นจุดอ้างอิงในการคำนวณ pips
- Order จะค้างเป็น pending จนกว่าราคาจะถึงระดับที่กำหนด

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.buy_limit_with_sltp()
    ↓ ดึงข้อมูลเมื่อมีการระบุ pips
MT5Sugar.get_symbol_info()
    ↓ คำนวณ SL/TP จากราคาเข้า
    ↓ สร้าง OrderSendRequest พร้อม SL/TP
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ตรวจสอบพารามิเตอร์ราคาเข้า
2. หากระบุ sl_pips หรือ tp_pips จะดึงข้อมูล Symbol เพื่ออ่านค่า point
3. คำนวณ SL/TP จากราคาเข้า: SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. สร้าง OrderSendRequest ด้วย TMT5_ORDER_TYPE_BUY_LIMIT พร้อม SL/TP
5. ส่ง Order ผ่าน Service → Account → gRPC
6. คืนหมายเลข ticket ของ Order ซึ่งจะอยู่ในสถานะ pending

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `buy_limit_with_sltp()` เมื่อ:**

- ต้องการซื้อในราคาต่ำลงพร้อมจัดการความเสี่ยงอัตโนมัติ
- วางแผนจุดเข้าพร้อมกำหนด SL/TP ไว้ล่วงหน้า
- ใช้กลยุทธ์ buy the dip พร้อมระบบป้องกันความเสี่ยง
- ตั้ง Order ไว้ก่อนที่ตลาดจะเคลื่อนไหว

**ไม่ควรใช้เมื่อ:**

- ต้องการเข้าตลาดทันที (ใช้ `buy_market_with_sltp()`)
- ต้องการแก้ไข SL/TP หลัง Order ถูกจับคู่แล้ว
- ราคาอาจไม่ถึงระดับ Limit

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ซื้อเมื่อราคาย่อตัวพร้อมป้องกันความเสี่ยงด้วย pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ปัจจุบัน: 1.0850
    # วาง BUY LIMIT ที่ราคา 1.0840 พร้อม SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # ต่ำกว่าราคาเปิด 1.0840 อยู่ 50 pips
        tp_pips=100,  # สูงกว่าราคาเปิด 1.0840 อยู่ 100 pips
        comment="Buy dip protected"
    )

    print(f"คำสั่ง BUY LIMIT: #{ticket} ที่ราคา 1.0840")
    print(f"เมื่อจับคู่แล้ว: SL=1.0790, TP=1.0940")
```

### ตัวอย่างที่ 2: เข้าเทรดที่ระดับแนวรับ

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # แนวรับอยู่ที่ 1.0820
    support = 1.0820

    # วาง BUY LIMIT ที่แนวรับ พร้อมกำหนด SL/TP เป็นราคาโดยตรง
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL ต่ำกว่าแนวรับ 30 pips
        tp=support + 0.0100,  # TP สูงกว่า 100 pips
        comment="Support bounce"
    )

    print(f"คำสั่งที่แนวรับ {support}: #{ticket}")
```

### ตัวอย่างที่ 3: Grid Trading พร้อมระบบป้องกันความเสี่ยง

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ปัจจุบัน: 1.0850
    # วาง Grid ของ คำสั่ง BUY LIMIT ไว้ด้านล่าง
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} ที่ราคา {entry_price}"
        )
        tickets.append(ticket)
        print(f"คำสั่ง Grid #{ticket} ที่ราคา {entry_price}")

    print(f"จำนวนคำสั่ง Grid ทั้งหมด: {len(tickets)}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ใช้ราคาปัจจุบันคำนวณ SL/TP
```python
# ผิด: คำนวณ SL/TP จากราคาปัจจุบัน
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ข้อผิดพลาด: SL/TP ต้องอิงราคาเข้า (1.0840) ไม่ใช่ราคาปัจจุบัน (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # ไม่ถูกต้อง: คำนวณจากราคาปัจจุบัน
    tp=ask + 0.0100   # ไม่ถูกต้อง: คำนวณจากราคาปัจจุบัน
)
```

**วิธีแก้:** คำนวณ SL/TP จากราคาเข้า หรือกำหนดเป็น pip
```python
entry_price = 1.0840

# วิธีที่ 1: ใช้ pips (คำนวณจากราคาเข้าอัตโนมัติ)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# วิธีที่ 2: คำนวณจากราคาเข้า price
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # จากราคาเปิด
    tp=entry_price + 0.0100   # จากราคาเปิด
)
```

**ปัญหาที่ 2: ราคาเข้าสูงกว่า ASK ปัจจุบัน
```python
# ข้อผิดพลาด: BUY LIMIT ต้องต่ำกว่าราคาปัจจุบัน
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # สูงกว่า ASK ปัจจุบัน
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**วิธีแก้:** ตั้งราคา Limit ให้ต่ำกว่า ASK ปัจจุบัน
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (ต่ำกว่า)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**ปัญหาที่ 3: ลืมตรวจสอบทิศทางของ SL/TP**
```python
# ข้อผิดพลาด: SL อยู่เหนือราคาเข้าและ TP อยู่ใต้ราคาเข้า (กลับด้าน!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # ไม่ถูกต้อง: สูงกว่าราคาเปิด
    tp=1.0830   # ไม่ถูกต้อง: ต่ำกว่าราคาเปิด
)
```

**วิธีแก้:** สำหรับ BUY ให้ตั้ง SL ต่ำกว่าและ TP สูงกว่าราคาเข้า
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # ต่ำกว่าราคาเปิด
    tp=entry + 0.0100   # สูงกว่าราคาเปิด
)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ pips เพื่อกำหนด Order ได้สะดวก**
```python
# ระบบคำนวณ SL/TP ที่ถูกต้องจากราคาเข้าให้อัตโนมัติเมื่อใช้ pips
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # จะเป็น 1.0790
    tp_pips=100,  # จะเป็น 1.0940
    comment="Clean setup"
)
```

**เคล็ดลับที่ 2: วาง Order ล่วงหน้าที่ระดับราคาสำคัญ**
```python
# ปฏิทินเศรษฐกิจ: แนวรับอยู่ที่ 1.0820
# วางคำสั่ง ก่อนที่ตลาดจะถึงระดับนี้
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# คำสั่งจะรอจนกว่าราคาจะลดลงถึง 1.0820
```

**เคล็ดลับที่ 3: ตรวจสอบสถานะ Order ภายหลัง**
```python
# วางคำสั่ง
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# ภายหลัง: ตรวจสอบว่า คำสั่งถูกจับคู่แล้วหรือยัง
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"คำสั่ง #{ticket} ถูกจับคู่และกลายเป็น Position แล้ว")
        break

if not filled:
    print(f"คำสั่ง #{ticket} ยังอยู่ในสถานะ pending")
```

---

## 📚 ดูเพิ่มเติม

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT พร้อม SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) — เปิด BUY ที่ราคาตลาดพร้อม SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — BUY LIMIT โดยไม่มี SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — แก้ไข SL/TP หลัง Order ถูกจับคู่
