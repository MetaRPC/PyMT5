# เปิด Position SELL พร้อม SL/TP (`sell_market_with_sltp`)

> **เมธอด Sugar:** เปิด Position SELL ที่ราคาตลาดพร้อม Stop Loss และ Take Profit ด้วยการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของสถานะที่เปิดอยู่ (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def sell_market_with_sltp(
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

- เปิด Position SELL ที่ราคา BID ปัจจุบัน
- กำหนด Stop Loss และ Take Profit ให้อัตโนมัติ
- รองรับทั้งการระบุราคาจริงและระยะเป็น pips
- คำนวณ SL/TP จาก pips โดยใช้ค่า point ของ Symbol

**พฤติกรรมหลัก:**

- SELL: SL อยู่สูงกว่าราคาเข้า และ TP อยู่ต่ำกว่าราคาเข้า
- เลือกใช้ราคาจริง (sl, tp) หรือ pips (sl_pips, tp_pips) ได้
- การคำนวณ pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- ดึงข้อมูล Symbol เมื่อใช้ pips
- slippage เริ่มต้น: 10 points

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.sell_market_with_sltp()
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

1. Sugar ดึง Tick ปัจจุบัน (ราคา BID)
2. หากระบุ sl_pips หรือ tp_pips จะดึงข้อมูล Symbol เพื่ออ่านค่า point
3. คำนวณราคา SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. สร้าง OrderSendRequest พร้อมฟิลด์ stop_loss และ take_profit
5. ส่ง Order ผ่าน Service → Account → gRPC
6. คืนหมายเลข ticket เมื่อสำเร็จ

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `sell_market_with_sltp()` เมื่อ:**

- ต้องการจัดการความเสี่ยงตั้งแต่ตอนเข้า (จำเป็นต้องกำหนด SL/TP)
- ต้องการกำหนด SL/TP เป็น pips ซึ่งง่ายกว่าคำนวณราคาเอง
- กำลังสร้างกลยุทธ์อัตโนมัติที่กำหนดความเสี่ยง/ผลตอบแทนไว้แน่นอน
- คาดว่าราคาจะลดลงและต้องการกำหนดความเสี่ยงไว้ชัดเจน

**ไม่ควรใช้เมื่อ:**

- ต้องการเพิ่ม SL/TP ภายหลัง (ใช้ `sell_market()` แล้วตามด้วย `modify_position_sltp()`)
- ต้องการควบคุมการแก้ไขคำสั่งซื้อขายอย่างละเอียด
- ยังไม่จำเป็นต้องกำหนด SL/TP ตั้งแต่แรก

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ใช้ pips (แนะนำ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด SELL โดยกำหนด SL 50 pips และ TP 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL สูงกว่าราคาเปิด 50 pips
        tp_pips=100,  # TP ต่ำกว่าราคาเปิด 100 pips
        comment="1:2 risk/reward"
    )

    print(f"เปิด Position SELL แล้ว: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (อัตราส่วน 1:2)")

# Output:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### ตัวอย่างที่ 2: ระบุราคาจริง

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาปัจจุบัน
    bid = await sugar.get_bid()  # 1.0850

    # เปิด SELL โดยระบุราคา SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # SL ที่ 1.0900 (สูงกว่าราคาเปิด)
        tp=1.0750,  # TP ที่ 1.0750 (ต่ำกว่าราคาเปิด)
        comment="Resistance/Support levels"
    )

    print(f"เปิด SELL ที่ราคา {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### ตัวอย่างที่ 3: กลยุทธ์แนวโน้มขาลง

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ตรวจสอบว่าเป็นแนวโน้มขาลงหรือไม่ (แบบง่าย)
    bid = await sugar.get_bid()

    # เปิด SELL โดยคาดว่าแนวโน้มจะดำเนินต่อ
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # stop ที่แคบ
        tp_pips=120,  # ผลตอบแทน 3 เท่า
        comment="Downtrend continuation"
    )

    print(f"Position SELL: หมายเลข #{ticket}")
    print(f"ความเสี่ยง/ผลตอบแทน: 1:3")

    # ติดตาม Position
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L ปัจจุบัน: ${floating_profit:.2f}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: กำหนดทิศทาง SL/TP สำหรับ SELL ผิด
```python
# ข้อผิดพลาด: SL อยู่ใต้ราคาเข้าและ TP อยู่เหนือราคาเข้า (กลับด้าน!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ไม่ถูกต้อง: SL อยู่ต่ำกว่าราคาเปิด
    tp=1.0900   # ไม่ถูกต้อง: TP อยู่เหนือราคาเปิด
)
# คำสั่ง อาจล้มเหลวหรือทำงานทันที
```

**วิธีแก้:** สำหรับ SELL ให้ตั้ง SL สูงกว่าและ TP ต่ำกว่าราคาเข้า
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # ถูกต้อง: SL สูงกว่าราคาเปิด 50 pips
    tp=1.0750   # ถูกต้อง: TP ต่ำกว่าราคาเปิด 100 pips
)
```

**ปัญหาที่ 2: สับสนตรรกะ SL/TP ระหว่าง BUY กับ SELL
```python
# BUY: SL อยู่ด้านล่าง และ TP อยู่ด้านบน
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # ต่ำกว่าราคาเปิด 50 pips
    tp_pips=100  # สูงกว่าราคาเปิด 100 pips
)

# SELL: SL อยู่ด้านบน และ TP อยู่ด้านล่าง (ตรงกันข้าม!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # สูงกว่าราคาเปิด 50 pips
    tp_pips=100  # ต่ำกว่าราคาเปิด 100 pips
)
```

**ปัญหาที่ 3: ใช้ราคาจริงชุดเดียวกันกับหลายคำสั่ง
```python
# ข้อผิดพลาด: ตลาดเคลื่อนไหวแล้ว ราคา SL/TP เดิมใช้ไม่ได้
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# หนึ่งชั่วโมงต่อมา ราคาอยู่ที่ 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # ยังใช้ได้ แต่ห่างมาก (100 pips!)
    tp=1.0750   # ราคาถึงแล้ว! คำสั่งจะไม่ผ่าน
)
```

**วิธีแก้:** ระบุระยะเป็น pips เพื่อให้คำนวณได้สม่ำเสมอ
```python
# ใช้ได้โดยไม่ขึ้นกับราคาปัจจุบัน
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# ภายหลังยังคงทำงานได้ถูกต้อง
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: เลื่อน SELL ตามจุดเข้าที่ดีขึ้น**
```python
# หากราคากำลังลดลง ให้รอจุดเข้าที่ดีกว่า
initial_bid = await sugar.get_bid()  # 1.0850

# รอ 60 วินาที
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# ได้จุดเข้าที่ดีขึ้น (ราคาลดลงแล้ว)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**เคล็ดลับที่ 2: ใช้ร่วมกับระดับแนวต้าน**
```python
# ขายที่แนวต้านโดยตั้ง SL ไว้เหนือแนวต้าน
resistance = 1.0900
bid = await sugar.get_bid()

# เทรดเฉพาะเมื่อราคาอยู่ใกล้แนวต้าน
if abs(bid - resistance) < 0.0010:  # ภายในระยะ 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL สูงกว่าแนวต้าน 10 pips
        tp=resistance - 0.0100,  # TP ต่ำกว่าแนวต้าน 100 pips
        comment="Sell at resistance"
    )
```

**เคล็ดลับที่ 3: ทยอยเปิดหลาย Position**
```python
# เปิด Position SELL หลายรายการโดยกำหนดระดับ TP ต่างกัน
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP ที่ 50, 75 และ 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"เปิด Position แบบทยอยเพิ่มแล้ว {len(tickets)} รายการ")
```

---

## 📚 ดูเพิ่มเติม

- [buy_market_with_sltp](buy_market_with_sltp.md) — เปิด BUY พร้อม SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT พร้อม SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) — เปิด SELL โดยไม่มี SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — แก้ไข SL/TP หลังเปิด Position
