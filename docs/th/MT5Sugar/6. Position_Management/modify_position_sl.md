# แก้ไขเฉพาะ Stop Loss ของ Position (`modify_position_sl`)

> **เมธอด Sugar:** เมธอดที่ช่วยให้แก้ไขเฉพาะ Stop Loss ของ Position ได้สะดวก

**ข้อมูล API:**

* **เมธอด:** `sugar.modify_position_sl(ticket, sl)`
* **ค่าที่คืน:** `True` หากแก้ไขสำเร็จ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position |
| `sl` | `float` | ใช่ | - | ราคา Stop Loss ใหม่ |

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

- แก้ไขเฉพาะราคา Stop Loss
- คงค่า Take Profit เดิมไว้
- เป็น wrapper ที่ช่วยเรียก `modify_position_sltp()` ได้สะดวก
- รูปแบบการเรียกกระชับขึ้นเมื่อต้องการแก้เฉพาะ SL

**พฤติกรรมหลัก:**

- คงค่า Take Profit เดิมไว้
- ต้องเป็นไปตามระยะ Stop ขั้นต่ำของโบรกเกอร์
- SL ต้องอยู่ในทิศทางที่ถูกต้องสำหรับ Position
- ภายในเรียก `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.modify_position_sl()
    ↓ เรียกใช้
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ ดึงข้อมูล Position
MT5Service.get_opened_orders()
    ↓ สร้าง OrderModifyRequest
MT5Service.modify_order()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderModify()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar เรียก modify_position_sltp() โดยกำหนด sl และ tp=None
2. ดูลำดับการทำงานทั้งหมดที่ [modify_position_sltp](modify_position_sltp.md)
3. ใช้ค่า Take Profit ปัจจุบันของ Position ต่อไป

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- การเรียกภายใน: `src/pymt5/mt5_sugar.py:1196`

---

## ควรใช้เมื่อใด

**ใช้ `modify_position_sl()` เมื่อ:**

- ต้องการแก้เฉพาะ Stop Loss
- กำลังใช้ trailing stop
- เลื่อน SL มาที่จุดคุ้มทุน
- ต้องการคง Take Profit เดิมไว้

**ไม่ควรใช้เมื่อ:**

- ต้องการแก้ทั้ง SL และ TP (ใช้ `modify_position_sltp()`)
- ต้องการแก้เฉพาะ TP (ใช้ `modify_position_tp()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เลื่อน SL มาที่จุดคุ้มทุน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # รอให้กำไรถึง 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # เลื่อน SL มาที่จุดคุ้มทุน (คง TP ไว้ที่เป้าหมายเดิม)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"เลื่อน SL มาที่จุดคุ้มทุน: {entry_price}")
                break

        await asyncio.sleep(5)

```

### ตัวอย่างที่ 2: ขยับ Stop Loss ให้แคบลง

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดโดยกำหนด SL 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL เริ่มต้น: {initial_sl}")

    # หลังจากนั้น ขยับ SL ให้เหลือระยะ 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"ขยับ SL ให้แคบลงเป็น: {new_sl}")

```

### ตัวอย่างที่ 3: Trailing Stop แบบง่าย

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL เริ่มต้น
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # เลื่อน Stop ตามราคา
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # เลื่อน SL ขึ้นเท่านั้น
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"เลื่อน SL ตามราคาไปที่: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ลืมว่า TP จะคงค่าเดิม**
```python
# หาก Position มี TP ที่ 1.0950 จะคงไว้ที่ 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP ยังคงอยู่ที่ 1.0950 ไม่ได้ถูกลบ
```

**วิธีแก้:** หากต้องการแก้ไข TP ด้วย ให้ใช้ modify_position_sltp()
```python
# แก้ไขทั้งสองค่า
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**ปัญหาที่ 2: ทิศทาง SL ไม่ถูกต้อง**
```python
# Position BUY ที่ 1.0850
ticket = await sugar.buy_market()

# ข้อผิดพลาด: SL อยู่เหนือราคาเข้า
await sugar.modify_position_sl(ticket, sl=1.0900)  # ทิศทางไม่ถูกต้อง
```

**วิธีแก้:** จำไว้ว่า Position BUY ต้องตั้ง SL ไว้ต่ำกว่าราคาเข้า
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # ถูกต้อง
```

**ปัญหาที่ 3: ไม่ตรวจสอบค่าที่คืน**
```python
# การแก้ไขอาจล้มเหลว (ข้อจำกัดของโบรกเกอร์ เป็นต้น)
await sugar.modify_position_sl(ticket, sl=1.0800)
# หากล้มเหลว ค่า SL อาจไม่เปลี่ยน
```

**วิธีแก้:** ตรวจสอบค่าที่คืนมา
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("แก้ไข SL ไม่สำเร็จ")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ลบ SL โดยกำหนดค่าเป็น 0**
```python
# ลบ Stop Loss (คง TP ไว้)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**เคล็ดลับที่ 2: แก้ไข SL ของทุก Position เป็นชุด**
```python
# เลื่อนทุก Position มาที่จุดคุ้มทุน
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # เลื่อน SL มาที่ราคาเข้า
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"เลื่อน Position หมายเลข #{pos.ticket} มาที่จุดคุ้มทุนแล้ว")
```

**เคล็ดลับที่ 3: ขยับ SL ให้แคบลงทีละขั้น**
```python
# ขยับ SL ให้แคบลงทีละน้อยเมื่อราคาเคลื่อนที่
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # ปรับให้แคบลงทีละขั้น

for new_sl in stops:
    # รอให้ราคาเคลื่อนที่เหมาะสมก่อนขยับ SL ให้แคบลง
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"ขยับ SL ให้แคบลงเป็น {new_sl}")
```

---

## 📚 ดูเพิ่มเติม

- [modify_position_tp](modify_position_tp.md) — แก้ไขเฉพาะ Take Profit
- [modify_position_sltp](modify_position_sltp.md) — แก้ไขทั้ง SL และ TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — เปิดพร้อม SL/TP
- [close_position](close_position.md) — ปิด Position
