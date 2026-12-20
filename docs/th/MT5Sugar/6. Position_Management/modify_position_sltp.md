# แก้ไข SL/TP ของ Position (`modify_position_sltp`)

> **เมธอด Sugar:** แก้ไข Stop Loss และ/หรือ Take Profit ของ Position ที่เปิดอยู่

**ข้อมูล API:**

* **เมธอด:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **ค่าที่คืน:** `True` หากแก้ไขสำเร็จ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position |
| `sl` | `Optional[float]` | ไม่ | `None` | ราคา Stop Loss ใหม่ (ใช้ None เพื่อคงค่าเดิม) |
| `tp` | `Optional[float]` | ไม่ | `None` | ราคา Take Profit ใหม่ (ใช้ None เพื่อคงค่าเดิม) |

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

- ดึง Position ปัจจุบันด้วย ticket
- แก้ไข Stop Loss และ/หรือ Take Profit
- คงค่าเดิมของค่าที่ไม่ได้แก้ไว้
- ตรวจสอบการแก้ไขกับ terminal

**พฤติกรรมหลัก:**

- ส่ง `None` เพื่อคงค่า SL หรือ TP ปัจจุบันไว้
- ต้องเป็นไปตามระยะ Stop ขั้นต่ำของโบรกเกอร์
- SL/TP ต้องอยู่ในทิศทางที่ถูกต้องสำหรับ Position
- คืนค่า False หากแก้ไขไม่สำเร็จ

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.modify_position_sltp()
    ↓ ดึงข้อมูล Position
MT5Service.get_opened_orders()
    ↓ ค้นหา Position และคงค่า SL/TP ปัจจุบันไว้
    ↓ สร้าง OrderModifyRequest
MT5Service.modify_order()
    ↓ เรียกใช้
MT5Account.order_modify()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ดึง Position ทั้งหมดผ่าน Service.get_opened_orders()
2. Sugar ค้นหา Position ที่มี ticket ตรงกัน
3. หากไม่พบ จะเกิด ValueError
4. Sugar คงค่า SL/TP ปัจจุบันไว้หากค่าใหม่เป็น None
5. Sugar สร้าง OrderModifyRequest พร้อม ticket และค่า SL/TP ใหม่
6. Sugar เรียก Service.modify_order()
7. Service ส่งต่อไปยัง Account.order_modify()
8. คืนค่า `True` หาก returned_code == 10009 มิฉะนั้นคืนค่า `False`

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## ควรใช้เมื่อใด

**ใช้ `modify_position_sltp()` เมื่อ:**

- ปรับ Stop Loss หลัง Position เคลื่อนที่ไปทางกำไร
- กำหนด Take Profit หลังเปิด Position
- ใช้กลยุทธ์ trailing stop
- ปรับการจัดการความเสี่ยง

**ไม่ควรใช้เมื่อ:**

- ต้องการแก้เฉพาะ SL (ใช้ `modify_position_sl()` เพื่อให้ชัดเจน)
- ต้องการแก้เฉพาะ TP (ใช้ `modify_position_tp()` เพื่อให้ชัดเจน)
- Position ถูกปิดไปแล้ว

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เพิ่ม SL/TP ให้ Position ที่เปิดอยู่

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position โดยไม่กำหนด SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"เปิด Position แล้ว: #{ticket}")

    # เพิ่ม SL/TP หลังเปิด Position
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # SL ที่ 1.0800
        tp=1.0950   # TP ที่ 1.0950
    )

    if success:
        print("เพิ่ม SL/TP สำเร็จแล้ว")
    else:
        print("เพิ่ม SL/TP ไม่สำเร็จ")

```

### ตัวอย่างที่ 2: เลื่อน Stop Loss มาที่จุดคุ้มทุน

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position BUY ที่ 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL เริ่มต้น 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # ติดตาม Position
    while True:
        current_price = await sugar.get_bid()

        # เลื่อน SL มาที่จุดคุ้มทุนเมื่อกำไรถึง 30 pips
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # เลื่อน SL มาที่ราคาเปิด (breakeven)
                tp=None          # คง TP ไว้ตามเดิม
            )

            if success:
                print("เลื่อน Stop Loss มาที่จุดคุ้มทุนแล้ว")
                break

        await asyncio.sleep(5)

```

### ตัวอย่างที่ 3: Trailing Stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL เริ่มต้นอยู่ต่ำกว่าราคาเปิด 50 pips

    # กำหนด SL เริ่มต้น
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # เลื่อน Stop ตามราคา
    while True:
        current_price = await sugar.get_bid()

        # อัปเดตราคาที่ดีที่สุด
        if current_price > best_price:
            best_price = current_price

            # คำนวณ SL ใหม่
            new_sl = best_price - trailing_distance

            # เลื่อน SL ขึ้นเท่านั้น ห้ามเลื่อนลง
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"เลื่อน SL ตามราคาไปที่ {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ทิศทาง SL/TP ไม่ถูกต้อง**
```python
# เปิด Position BUY ที่ 1.0850
ticket = await sugar.buy_market()

# ข้อผิดพลาด: SL อยู่เหนือราคาเข้าและ TP อยู่ใต้ราคาเข้า (กลับด้าน!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # ไม่ถูกต้อง: SL อยู่เหนือราคาเปิด
    tp=1.0800   # ไม่ถูกต้อง: TP อยู่ต่ำกว่าราคาเปิด
)
# การแก้ไขมีแนวโน้มจะล้มเหลว
```

**วิธีแก้:** จำไว้ว่า Position BUY ต้องตั้ง SL ต่ำกว่าราคาเข้า และ TP สูงกว่าราคาเข้า
```python
# Position BUY ที่ 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # ถูกต้อง: SL ต่ำกว่าราคาเปิด
    tp=1.0950   # ถูกต้อง: TP สูงกว่าราคาเปิด
)
```

**ปัญหาที่ 2: ไม่จัดการกรณีไม่พบ Position**
```python
# Position ถูกปิดไปแล้ว หรือ ticket ไม่ถูกต้อง
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**วิธีแก้:** ตรวจสอบก่อนว่า Position ยังเปิดอยู่หรือไม่
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"ไม่พบ Position {ticket}")
```

**ปัญหาที่ 3: SL/TP อยู่ใกล้ราคาปัจจุบันเกินไป**
```python
# โบรกเกอร์กำหนดระยะ Stop ขั้นต่ำ 10 pips
bid = await sugar.get_bid()  # 1.0850

# ข้อผิดพลาด: SL ห่างเพียง 2 pips (ขั้นต่ำของโบรกเกอร์คือ 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # ใกล้เกินไป!
)
# คืนค่า False
```

**วิธีแก้:** ตั้งระยะห่างให้ไม่น้อยกว่าระดับ Stop ขั้นต่ำที่โบรกเกอร์กำหนด
```python
bid = await sugar.get_bid()

# ใช้ระยะอย่างน้อยเท่ากับขั้นต่ำของโบรกเกอร์ (เช่น 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # ห่าง 10 pips
)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: แก้เฉพาะค่าที่ต้องการ**
```python
# แก้เฉพาะ SL และคง TP เดิม
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# แก้เฉพาะ TP และคง SL เดิม
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# แก้ไขทั้งสองค่า
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**เคล็ดลับที่ 2: ลบ SL/TP โดยกำหนดค่าเป็น 0**
```python
# ลบ Stop Loss และ Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**เคล็ดลับที่ 3: แก้ไขหลาย Position เป็นชุด**
```python
# แก้ไข SL ของทุก Position
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # เลื่อน SL ของทุก Position ที่มีกำไรมาที่จุดคุ้มทุน
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # ราคาเปิด
            tp=None
        )
        print(f"เลื่อน Position หมายเลข #{pos.ticket} มาที่จุดคุ้มทุนแล้ว")
```

---

## 📚 ดูเพิ่มเติม

- [modify_position_sl](modify_position_sl.md) — แก้ไขเฉพาะ Stop Loss
- [modify_position_tp](modify_position_tp.md) — แก้ไขเฉพาะ Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — เปิดพร้อม SL/TP
- [close_position](close_position.md) — ปิด Position ทั้งหมด
