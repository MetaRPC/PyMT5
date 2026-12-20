# แก้ไขเฉพาะ Take Profit ของ Position (`modify_position_tp`)

> **เมธอด Sugar:** เมธอดที่ช่วยให้แก้ไขเฉพาะ Take Profit ของ Position ได้สะดวก

**ข้อมูล API:**

* **เมธอด:** `sugar.modify_position_tp(ticket, tp)`
* **ค่าที่คืน:** `True` หากแก้ไขสำเร็จ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position |
| `tp` | `float` | ใช่ | - | ราคา Take Profit ใหม่ |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากแก้ไขสำเร็จ (return_code == 10009) มิฉะนั้นเป็น `False` |

**อาจเกิด exception:**
- `ValueError` หากไม่พบ Position ที่มี ticket ตามที่ระบุ

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- แก้ไขเฉพาะราคา Take Profit
- คงค่า Stop Loss เดิมไว้
- เป็น wrapper ที่ช่วยเรียก `modify_position_sltp()` ได้สะดวก
- รูปแบบการเรียกกระชับขึ้นเมื่อต้องการแก้เฉพาะ TP

**พฤติกรรมหลัก:**

- คงค่า Stop Loss เดิมไว้
- ต้องเป็นไปตามระยะ Stop ขั้นต่ำของโบรกเกอร์
- TP ต้องอยู่ในทิศทางที่ถูกต้องสำหรับ Position
- ภายในเรียก `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.modify_position_tp()
    ↓ เรียกใช้
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ ดึงข้อมูล Position
MT5Service.get_opened_orders()
    ↓ สร้าง OrderModifyRequest
MT5Service.modify_order()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar เรียก modify_position_sltp() โดยกำหนด tp และ sl=None
2. ดูลำดับการทำงานทั้งหมดที่ [modify_position_sltp](modify_position_sltp.md)
3. ใช้ค่า Stop Loss ปัจจุบันของ Position ต่อไป

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- การเรียกภายใน: `src/pymt5/mt5_sugar.py:1196`

---

## ควรใช้เมื่อใด

**ใช้ `modify_position_tp()` เมื่อ:**

- ต้องการแก้เฉพาะ Take Profit
- ต้องการขยายเป้าหมายทำกำไร
- ต้องการเพิ่ม TP ให้ Position ที่ยังไม่มี TP
- ต้องการคง Stop Loss เดิมไว้

**ไม่ควรใช้เมื่อ:**

- ต้องการแก้ทั้ง SL และ TP (ใช้ `modify_position_sltp()`)
- ต้องการแก้เฉพาะ SL (ใช้ `modify_position_sl()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เพิ่ม TP ให้ Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position โดยไม่กำหนด TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # เริ่มต้นโดยไม่มี TP
    )

    print(f"เปิด Position แล้ว: #{ticket} โดยกำหนดเฉพาะ SL")

    # เพิ่ม Take Profit ภายหลัง
    entry = 1.0850
    tp_price = entry + 0.0100  # TP ที่ระยะ 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"เพิ่ม TP ที่ราคา {tp_price}")

```

### ตัวอย่างที่ 2: ขยายเป้าหมายทำกำไร

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position โดยตั้ง TP แบบระมัดระวัง
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # อัตราส่วนความเสี่ยงต่อผลตอบแทนแบบระมัดระวัง 1:1
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP เริ่มต้น: {initial_tp} (50 pips)")

    # หากแนวโน้มดำเนินต่อ ให้ขยาย TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # ขยาย TP เป็น 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"ขยาย TP เป็น {new_tp} (100 pips)")

```

### ตัวอย่างที่ 3: ปรับ TP ตามความผันผวน

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # คำนวณ TP จากการเคลื่อนไหวของราคาล่าสุด (แบบง่าย)
    # ในการใช้งานจริง ให้ใช้ ATR หรือตัวชี้วัดความผันผวนอื่น
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # ตั้ง TP ให้ห่าง 3 เท่าของ Spread ปัจจุบัน
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"กำหนด TP แบบ dynamic ที่ราคา {tp_price}")
        print(f"ระยะ TP: {tp_distance:.5f}")

```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ลืมว่า SL จะคงค่าเดิม**
```python
# หาก Position มี SL ที่ 1.0800 จะคงไว้ที่ 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL ยังคงอยู่ที่ 1.0800 ไม่ได้ถูกลบ
```

**วิธีแก้:** หากต้องการแก้ไข SL ด้วย ให้ใช้ modify_position_sltp()
```python
# แก้ไขทั้งสองค่า
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**ปัญหาที่ 2: ทิศทาง TP ไม่ถูกต้อง**
```python
# Position BUY ที่ 1.0850
ticket = await sugar.buy_market()

# ข้อผิดพลาด: TP อยู่ต่ำกว่าราคาเข้า
await sugar.modify_position_tp(ticket, tp=1.0800)  # ทิศทางไม่ถูกต้อง
```

**วิธีแก้:** จำไว้ว่า Position BUY ต้องตั้ง TP ไว้สูงกว่าราคาเข้า
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # ถูกต้อง
```

**ปัญหาที่ 3: ตั้ง TP ใกล้เกินไป**
```python
# โบรกเกอร์กำหนดระยะห่างขั้นต่ำ
bid = await sugar.get_bid()  # 1.0850

# ข้อผิดพลาด: TP ห่างเพียง 2 pips (ขั้นต่ำของโบรกเกอร์คือ 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# คืนค่า False
```

**วิธีแก้:** ตั้งระยะห่างให้ไม่น้อยกว่าระดับ Stop ขั้นต่ำที่โบรกเกอร์กำหนด
```python
bid = await sugar.get_bid()

# ใช้ระยะอย่างน้อยเท่ากับขั้นต่ำของโบรกเกอร์ (เช่น 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ลบ TP โดยกำหนดค่าเป็น 0**
```python
# ลบ Take Profit (คง SL ไว้)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**เคล็ดลับที่ 2: ปรับ TP ตามขนาด Position**
```python
# Position ขนาดใหญ่ = ตั้ง TP ใกล้ขึ้น (ลดความเสี่ยง)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Position ขนาดใหญ่: ตั้ง TP แบบระมัดระวัง (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Position ขนาดเล็ก: ตั้ง TP ให้ไกลขึ้น (100 pips)
        tp = pos.price_open + 0.0100

    # สำหรับ Position BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**เคล็ดลับที่ 3: ปรับ TP เพิ่มขึ้นทีละขั้น**
```python
# ขยาย TP เมื่อ Position เคลื่อนไปทางกำไร
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # เป้าหมายที่เพิ่มขึ้นเป็นขั้น

for new_tp in tps:
    # รอให้ราคาเข้าใกล้ TP ปัจจุบัน
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"ขยาย TP เป็น {new_tp}")
```

---

## 📚 ดูเพิ่มเติม

- [modify_position_sl](modify_position_sl.md) — แก้ไขเฉพาะ Stop Loss
- [modify_position_sltp](modify_position_sltp.md) — แก้ไขทั้ง SL และ TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — เปิดพร้อม SL/TP
- [close_position](close_position.md) — ปิด Position
