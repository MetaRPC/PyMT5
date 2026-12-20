# เปิดสถานะ SELL ที่ราคาตลาด (`sell_market`)

> **เมธอด Sugar:** เปิดสถานะ SELL ที่ราคาตลาดปัจจุบันด้วยการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.sell_market(symbol, volume, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของ สถานะ (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | Symbol ที่ใช้เทรด (ใช้ค่าเริ่มต้นหากไม่ได้ระบุ) |
| `volume` | `float` | ไม่ | `0.01` | ปริมาณ ของ สถานะ หน่วยเป็น lot |
| `comment` | `str` | ไม่ | `""` | ข้อความกำกับของคำสั่ง (แสดงใน terminal) |
| `magic` | `int` | ไม่ | `0` | Magic number สำหรับระบุ คำสั่ง |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | หมายเลข ticket ของ สถานะ (ตัวระบุเฉพาะ) |

**อาจเกิด exception:**

- `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้น
- `RuntimeError` หากดำเนินการ คำสั่งไม่สำเร็จ (returned_code != 10009)

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึงราคา BID ปัจจุบันจาก terminal
- สร้าง request สำหรับคำสั่ง SELL แบบ MARKET
- ส่งคำสั่ง โดยยอมให้ slippage ได้ 10 points
- คืนหมายเลข ticket เมื่อสำเร็จ

**พฤติกรรมหลัก:**

- SELL = ได้กำไรเมื่อราคาลดลง
- ใช้ราคา BID (ราคาที่ต่ำกว่า)
- slippage เริ่มต้น: 10 points
- เกิด exception หากส่งคำสั่งไม่สำเร็จ
- เปิดสถานะที่ราคาตลาดทันที

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.sell_market()
    ↓ ดึงราคาปัจจุบัน
MT5Service.get_symbol_tick()
    ↓ สร้าง OrderSendRequest
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ดึง Tick ปัจจุบันผ่านชั้น Service
2. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_SELL
3. Sugar เรียก Service.place_order() พร้อม request
4. Service ส่งต่อไปยัง Account.คำสั่ง_send()
5. Account ส่ง gRPC request ไปยัง terminal
6. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
7. คืนหมายเลข ticket จาก result.คำสั่ง

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `sell_market()` เมื่อ:**

- คาดว่าราคาจะปรับลง
- ต้องการเปิดสถานะ ทันที
- ไม่ต้องกำหนด Stop Loss หรือ Take Profit (เปิดสถานะ แบบง่าย)
- กำลังสร้างกลยุทธ์การเทรดพื้นฐาน

**ไม่ควรใช้เมื่อ:**

- ต้องการกำหนด SL/TP ตั้งแต่ตอนเปิด (ใช้ `sell_market_with_sltp()`)
- ต้องการเข้าที่ราคาเฉพาะ (ใช้ `sell_limit()` หรือ `sell_stop()`)
- ตลาดปิดหรือมีสภาพคล่องต่ำ
- ราคาเคลื่อนไหวเร็วเกินไป (พิจารณาใช้ คำสั่ง pending)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: สถานะ SELL พื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดสถานะ SELL ด้วยปริมาณเริ่มต้น (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"เปิดสถานะแล้ว: #{ticket}")

# Output:
# Position opened: #123456790
```

### ตัวอย่างที่ 2: SELL พร้อมพารามิเตอร์ที่กำหนดเอง

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดสถานะ SELL ขนาด 0.1 lot บน GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: หมายเลข ticket #{ticket}")
```

### ตัวอย่างที่ 3: กลยุทธ์ Hedging (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # เปิดสถานะฝั่งตรงข้ามเพื่อทำ Hedging
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"เปิด Hedge แล้ว: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # ติดตามและปิดฝั่งที่มีกำไรภายหลัง
        balance = await sugar.get_balance()
        print(f"ยอดเงินคงเหลือ: ${balance}")

    except RuntimeError as e:
        print(f"Hedging ไม่สำเร็จ: {e}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: สับสนระหว่าง BUY กับ SELL**
```python
# ผิด: เข้าใจว่า SELL หมายถึงขายเพื่อปิดสถานะ
# SELL เปิดสถานะ ใหม่ที่ได้กำไรเมื่อราคาลดลง
ticket = await sugar.sell_market()  # เปิด position SELL ใหม่

# หากต้องการปิดสถานะ ให้ใช้ close_position()
await sugar.close_position(ticket)
```

**วิธีแก้:** จำไว้ว่า SELL คือการเปิดสถานะ Short
```python
# เปิดสถานะ Short (SELL)
sell_ticket = await sugar.sell_market()  # ได้กำไรเมื่อราคาลดลง

# ปิดสถานะ นั้น
await sugar.close_position(sell_ticket)
```

**ปัญหาที่ 2: จำสับสนว่า SELL ใช้ ASK แทน BID**
```python
# SELL ใช้ราคา BID ซึ่งต่ำกว่า
# หากราคาปัจจุบันคือ BID=1.08430 และ ASK=1.08445
# SELL จะเปิดที่ 1.08430 (BID)
# ได้กำไรเมื่อราคาต่ำกว่า 1.08430
```

**วิธีแก้:** จำไว้ว่า SELL ใช้ BID ส่วน BUY ใช้ ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL เปิดที่ราคา BID
sell_ticket = await sugar.sell_market()  # เปิดที่ราคา 1.08430
```

**ปัญหาที่ 3: คาดทิศทางกำไรผิด**
```python
# ผิด: คาดว่าจะได้กำไรเมื่อราคาขึ้น
ticket = await sugar.sell_market()
# ราคาขยับจาก 1.0843 → 1.0850
# Result: LOSS (not profit)

# ถูกต้อง: ได้กำไรเมื่อราคาลดลง
ticket = await sugar.sell_market()
# ราคาขยับจาก 1.0843 → 1.0835
# Result: PROFIT
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบแนวโน้มก่อน SELL**
```python
# ใช้จุดตัดของเส้นค่าเฉลี่ยเคลื่อนที่แบบง่ายเพื่อดูแนวโน้ม
current_price = await sugar.get_bid()

# SELL เมื่อราคาอยู่ใต้เส้นค่าเฉลี่ยเคลื่อนที่ (แนวโน้มขาลง)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**เคล็ดลับที่ 2: ใช้ร่วมกับการติดตาม สถานะ**
```python
import asyncio

# เปิด SELL และติดตามกำไร
ticket = await sugar.sell_market(volume=0.1)

# ตรวจสอบกำไรของ สถานะ ซ้ำจนกว่าจะถึงเป้าหมาย
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position ไม่ได้เปิดอยู่แล้ว
    print(f"กำไรปัจจุบัน: ${pos.profit:.2f}")

    # ปิดสถานะ เมื่อถึงเป้าหมายกำไร
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**เคล็ดลับที่ 3: ตรวจสอบ Spread ก่อน SELL**
```python
# ตรวจสอบให้แน่ใจว่า Spread แคบก่อน SELL
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips สำหรับ EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread กว้างเกินไปสำหรับ SELL: {spread}")
```

---

## 📚 ดูเพิ่มเติม

- [buy_market](buy_market.md) — เปิดสถานะ BUY ที่ราคาตลาด
- [sell_limit](sell_limit.md) — ส่งคำสั่ง SELL LIMIT แบบ pending
- [sell_stop](sell_stop.md) — ส่งคำสั่ง SELL STOP แบบ pending
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — เปิด SELL พร้อม SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — ปิดสถานะ ด้วย ticket
