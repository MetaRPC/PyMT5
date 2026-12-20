# วาง SELL LIMIT พร้อม SL/TP (`sell_limit_with_sltp`)

> **เมธอด Sugar:** วางคำสั่ง SELL LIMIT ล่วงหน้า พร้อมกำหนด Stop Loss และ Take Profit

**ข้อมูล API:**

* **เมธอด:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | ใช่ | `0.0` | ราคา Limit (ต้องสูงกว่า BID ปัจจุบัน) |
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

- วาง Order SELL LIMIT สูงกว่าราคาปัจจุบัน
- กำหนด SL/TP ให้กับ Pending order
- เมื่อ Order ถูกจับคู่ SL/TP จะเริ่มทำงานโดยอัตโนมัติ
- รองรับทั้งการระบุราคาจริงและระยะ pips จากราคาเข้า

**พฤติกรรมหลัก:**

- ราคา SELL LIMIT ต้องสูงกว่า BID ปัจจุบัน
- คำนวณ SL/TP จากราคาเข้า ไม่ใช่ราคาปัจจุบัน
- SELL: SL อยู่สูงกว่าราคาเข้า และ TP อยู่ต่ำกว่าราคาเข้า
- ใช้ราคาเข้าเป็นจุดอ้างอิงในการคำนวณ pips
- Order จะค้างเป็น pending จนกว่าราคาจะถึงระดับที่กำหนด

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.sell_limit_with_sltp()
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
3. คำนวณ SL/TP จากราคาเข้า: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. สร้าง OrderSendRequest ด้วย TMT5_ORDER_TYPE_SELL_LIMIT พร้อม SL/TP
5. ส่ง Order ผ่าน Service → Account → gRPC
6. คืนหมายเลข ticket ของ Order ซึ่งจะอยู่ในสถานะ pending

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `sell_limit_with_sltp()` เมื่อ:**

- ต้องการขายในราคาสูงขึ้นพร้อมจัดการความเสี่ยงอัตโนมัติ
- วางแผนจุดเข้าพร้อมกำหนด SL/TP ไว้ล่วงหน้า
- ใช้กลยุทธ์ sell the rally พร้อมระบบป้องกันความเสี่ยง
- ตั้ง Order ไว้ก่อนที่ตลาดจะเคลื่อนไหว

**ไม่ควรใช้เมื่อ:**

- ต้องการเข้าตลาดทันที (ใช้ `sell_market_with_sltp()`)
- ต้องการแก้ไข SL/TP หลัง Order ถูกจับคู่แล้ว
- ราคาอาจไม่ถึงระดับ Limit

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ขายเมื่อราคาดีดขึ้นพร้อมป้องกันความเสี่ยงด้วย pips

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ปัจจุบัน: 1.0850
    # วาง SELL LIMIT ที่ราคา 1.0870 พร้อม SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # สูงกว่าราคาเปิด 1.0870 อยู่ 50 pips
        tp_pips=100,  # ต่ำกว่าราคาเปิด 1.0870 อยู่ 100 pips
        comment="Sell rally protected"
    )

    print(f"คำสั่ง SELL LIMIT: #{ticket} ที่ราคา 1.0870")
    print(f"เมื่อจับคู่แล้ว: SL=1.0920, TP=1.0770")
```

### ตัวอย่างที่ 2: เข้าเทรดที่ระดับแนวต้าน

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # แนวต้านอยู่ที่ 1.0900
    resistance = 1.0900

    # วาง SELL LIMIT ที่แนวต้าน พร้อมกำหนด SL/TP เป็นราคาโดยตรง
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL สูงกว่าแนวต้าน 30 pips
        tp=resistance - 0.0100,  # TP ต่ำกว่าแนวต้าน 100 pips
        comment="Resistance rejection"
    )

    print(f"คำสั่งที่แนวต้าน {resistance}: #{ticket}")
```

### ตัวอย่างที่ 3: ตั้งเป้าหมายทำกำไรเป็นลำดับ

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position SELL ก่อน
    sell_ticket = await sugar.sell_market(volume=0.3)

    # จากนั้นวางคำสั่ง SELL LIMIT เป็นเป้าหมายทำกำไร
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: ปิด 0.1 lot, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: ปิด 0.1 lot, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: ปิด 0.1 lot, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"เป้าหมายทำกำไร #{ticket} at {entry}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ราคาเข้าต่ำกว่า BID ปัจจุบัน
```python
# ข้อผิดพลาด: SELL LIMIT ต้องสูงกว่าราคาปัจจุบัน
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # ต่ำกว่า BID ปัจจุบัน
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**วิธีแก้:** ตั้งราคา Limit ให้สูงกว่า BID ปัจจุบัน
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (สูงกว่า)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**ปัญหาที่ 2: กำหนดทิศทาง SL/TP สำหรับ SELL ผิด
```python
# ข้อผิดพลาด: SL อยู่ใต้ราคาเข้าและ TP อยู่เหนือราคาเข้า (กลับด้าน!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # ไม่ถูกต้อง: ต่ำกว่าราคาเปิด
    tp=1.0900   # ไม่ถูกต้อง: สูงกว่าราคาเปิด
)
```

**วิธีแก้:** สำหรับ SELL ให้ตั้ง SL สูงกว่าและ TP ต่ำกว่าราคาเข้า
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # สูงกว่าราคาเปิด (1.0920)
    tp=entry - 0.0100   # ต่ำกว่าราคาเปิด (1.0770)
)
```

**ปัญหาที่ 3: คำนวณจากราคาปัจจุบันแทนราคาเข้า
```python
# ผิด: คำนวณ SL/TP เทียบกับราคาปัจจุบัน ไม่ใช่ราคาเข้า
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # ไม่ถูกต้อง: อ้างอิงจากราคาปัจจุบัน (1.0900)
    tp=bid - 0.0100   # ไม่ถูกต้อง: อ้างอิงจากราคาปัจจุบัน (1.0750)
)
# เมื่อ คำสั่งถูกจับคู่ที่ 1.0870, SL จะห่างเพียง 30 pips!
```

**วิธีแก้:** กำหนดเป็น pip หรือคำนวณจากราคาเข้า
```python
entry = 1.0870

# วิธีที่ 1: ใช้ pips (คำนวณอัตโนมัติ)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # ห่างจากราคาเปิด 50 pips
    tp_pips=100   # ห่างจากราคาเปิด 100 pips
)

# วิธีที่ 2: คำนวณจากราคาเข้า
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # จากราคาเปิด
    tp=entry - 0.0100   # จากราคาเปิด
)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: วาง Order ล่วงหน้าที่ระดับราคาสำคัญ**
```python
# วางคำสั่ง ก่อนที่ตลาดจะถึงแนวต้าน
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"วางคำสั่งบริเวณแนวต้านแล้ว: {len(tickets)} รายการ")
```

**เคล็ดลับที่ 2: ปรับ SL ตามระยะห่างจากราคาเข้า**
```python
# กำหนด SL ให้แคบลงสำหรับเป้าหมายที่อยู่ใกล้
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # เป้าปิดใกล้ = SL แคบ
    (1.0880, 40),  # เป้าปานกลาง = SL ปานกลาง
    (1.0900, 50)   # เป้าไกล = SL กว้างขึ้น
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**เคล็ดลับที่ 3: ใช้ร่วมกับการทยอยเพิ่ม Position**
```python
# เปิด Position ขนาดเล็ก แล้วเพิ่มด้วย Limit order
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# เพิ่ม Position หากราคาปรับขึ้นถึงแนวต้าน
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # สูงกว่าราคาปัจจุบัน 20 pips
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"เริ่มต้น: #{initial}, เพิ่ม: #{add_on}")
```

---

## 📚 ดูเพิ่มเติม

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT พร้อม SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) — เปิด SELL ที่ราคาตลาดพร้อม SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — SELL LIMIT โดยไม่มี SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — แก้ไข SL/TP หลัง Order ถูกจับคู่
