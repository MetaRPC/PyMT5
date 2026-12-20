# ปิด Position บางส่วน (`close_position_partial`)

> **เมธอด Sugar:** ปิด Position บางส่วนตาม Volume ที่ระบุ

**ข้อมูล API:**

* **เมธอด:** `sugar.close_position_partial(ticket, volume)`
* **ค่าที่คืน:** `True` หากปิดบางส่วนสำเร็จ มิฉะนั้นเป็น `False`
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | ใช่ | - | หมายเลข ticket ของ Position |
| `volume` | `float` | ใช่ | - | Volume ที่ต้องการปิด (ต้องน้อยกว่า Volume ของ Position) |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากปิดบางส่วนสำเร็จ (return_code == 10009) มิฉะนั้นเป็น `False` |

**อาจเกิด exception:**

- `ValueError` หากไม่พบ Position
- `ValueError` หาก volume >= volume ของ Position

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ปิด Position ที่เปิดอยู่ตาม Volume ที่ระบุ
- Volume ที่เหลือยังคงอยู่ใน Position เดิม
- สร้าง Market order ฝั่งตรงข้ามตาม Volume ที่ระบุ
- Position เดิมยังใช้ ticket เดิม แต่มี Volume ลดลง

**พฤติกรรมหลัก:**

- Volume ที่ปิดต้องน้อยกว่า Volume ของ Position
- Position BUY: ปิดด้วย SELL ที่ราคา BID
- Position SELL: ปิดด้วย BUY ที่ราคา ASK
- Position ที่เหลือยังใช้หมายเลข ticket เดิม
- ใช้ slippage เริ่มต้น 10 points

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.close_position_partial()
    ↓ ดึงข้อมูล Position
MT5Service.get_opened_orders()
    ↓ ตรวจสอบว่า volume ที่ปิดน้อยกว่า position.volume
    ↓ กำหนดประเภท คำสั่ง ฝั่งตรงข้าม
    ↓ ดึงราคาปัจจุบัน
MT5Service.get_symbol_tick()
    ↓ สร้าง OrderSendRequest สำหรับคำสั่งฝั่งตรงข้าม
MT5Service.place_order()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ดึง Position ทั้งหมดเพื่อค้นหา ticket ที่ตรงกัน
2. หากไม่พบ Position จะเกิด ValueError
3. ตรวจสอบ volume < position.volume (เกิด error หากมากกว่าหรือเท่ากับ)
4. กำหนดชนิด Order ฝั่งตรงข้าม (BUY→SELL, SELL→BUY)
5. ดึงราคา Tick ปัจจุบัน (BID สำหรับ SELL, ASK สำหรับ BUY)
6. สร้าง OrderSendRequest ด้วย operation ฝั่งตรงข้ามและ Volume ที่ต้องการปิด
7. ส่ง Order ผ่าน Service.place_order()
8. คืนค่า True หาก returned_code == 10009

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `close_position_partial()` เมื่อ:**

- ต้องการทยอยทำกำไรเมื่อถึงเป้าหมาย
- ทยอยลดขนาด Position ทีละส่วน
- ลดความเสี่ยงโดยยังคงเปิด Position ไว้
- ใช้กลยุทธ์ทยอยปิดเป็นระดับ

**ไม่ควรใช้เมื่อ:**

- ต้องการปิด Position ทั้งหมด (ใช้ `close_position()`)
- Volume ที่ระบุเท่ากับหรือมากกว่า Volume ของ Position
- Position ถูกปิดไปแล้ว

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ปิดครึ่งหนึ่งเพื่อทำกำไร

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position ขนาด 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"เปิด Position แล้ว: #{ticket}, 0.10 lots")

    # รอให้มีกำไร (ตัวอย่างแบบย่อ)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # ปิด Position ครึ่งหนึ่ง
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("ปิดแล้ว 0.05 lots เหลือ 0.05 lots")
    else:
        print("ปิดบางส่วนไม่สำเร็จ")

```

### ตัวอย่างที่ 2: กลยุทธ์ทยอยปิดเป็นระดับ

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position ขนาด 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Position: #{ticket}, 0.30 lots ที่ราคา {entry_price}")

    # ปิด Position 3 ขั้น
    targets = [
        (entry_price + 0.0030, 0.10, "Target 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "Target 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "Target 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # รอให้ราคาถึงเป้าหมาย
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — ปิดแล้ว {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("ถึงเป้าหมายทั้งหมดแล้ว ปิด Position ทั้งหมด")

```

### ตัวอย่างที่ 3: ลดความเสี่ยงเมื่อตำแหน่งมีกำไร

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิด Position
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # ปิด 75% เมื่อกำไรถึง 50 pips แล้วปล่อยอีก 25% ให้ทำงานต่อ
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # ปิด 0.15 lots (75%) และคงไว้ 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("ปิดแล้ว 75% ปล่อยอีก 25% ทำงานต่อพร้อม trailing stop")

                # เลื่อน 0.05 lots ที่เหลือมาที่จุดคุ้มทุน
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: Volume มากเกินไป**
```python
# Position มี ปริมาณ 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ข้อผิดพลาด: ปิด 0.10 lots หรือมากกว่านั้นไม่ได้
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**วิธีแก้:** ปิด volume ให้น้อยกว่า volume ของ position เสมอ
```python
# ปิดเพียงบางส่วน ไม่ใช่ทั้งหมด
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**ปัญหาที่ 2: ไม่ติดตาม Volume ที่เหลือ**
```python
# เปิด Position ขนาด 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# ปิด 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# ข้อผิดพลาด: ปิด 0.06 lots ไม่ได้ (เหลือเพียง 0.05 lots)
await sugar.close_position_partial(ticket, volume=0.06)
```

**วิธีแก้:** ติดตามหรือตรวจสอบ volume ที่เหลืออยู่
```python
# ตรวจสอบ ปริมาณ ของ Position ก่อนปิด
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"ปริมาณ ที่เหลือ: {remaining}")

        # ปิดเฉพาะ ปริมาณ ที่เหลือ
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**ปัญหาที่ 3: ไม่อัปเดต Volume หลังปิดบางส่วนหลายครั้ง**
```python
# เปิด Position ขนาด 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# ปิดทีละขั้น
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# ข้อผิดพลาด: ปิด Position ทั้งหมดแล้ว ticket นี้ใช้ปิดบางส่วนต่อไม่ได้
await sugar.close_position_partial(ticket, 0.05)
```

**วิธีแก้:** ตรวจสอบก่อนว่า Position ยังเปิดอยู่หรือไม่
```python
# หลังปิดบางส่วนแต่ละครั้ง ตรวจสอบว่า Position ยังอยู่
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # ตรวจสอบว่า Position ยังเปิดอยู่หรือไม่
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("ปิด Position ทั้งหมดแล้ว")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ทยอยปิดตามเปอร์เซ็นต์**
```python
# ดึง ปริมาณ ปัจจุบันของ Position
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # ปิด Position 50%
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"ปิดแล้ว 50%: {close_volume} lots")
```

**เคล็ดลับที่ 2: ใช้ร่วมกับการปรับ SL**
```python
# ปิดบางส่วนและเลื่อน SL มาที่จุดคุ้มทุน
entry_price = 1.0850

# ปิด 50%
await sugar.close_position_partial(ticket, volume=0.05)

# เลื่อน SL ของส่วนที่เหลือมาที่จุดคุ้มทุน
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**เคล็ดลับที่ 3: ใช้กลยุทธ์ทยอยปิดแบบ Pyramid**
```python
# ทยอยปิดแบบ Pyramid โดยปิดจำนวนมากก่อน
total_volume = 0.30

exits = [
    (0.15, "50%"),  # ปิดครึ่งหนึ่ง
    (0.10, "33%"),  # ปิดหนึ่งในสามของส่วนที่เหลือ
    (0.05, "17%")   # ปล่อย volume ส่วนน้อยให้ทำงานต่อ
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"ปิด {label} แล้ว: {volume} lots")

    await asyncio.sleep(60)  # รอระหว่างการปิดแต่ละครั้ง
```

---

## 📚 ดูเพิ่มเติม

- [close_position](close_position.md) — ปิด Position ทั้งหมด
- [close_all_positions](close_all_positions.md) — ปิด Position ทั้งหมด
- [modify_position_sltp](modify_position_sltp.md) — แก้ไข SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — เปิด Position BUY
