# เปิดสถานะ BUY ที่ราคาตลาด (`buy_market`)

> **เมธอด Sugar:** เปิดสถานะ BUY ที่ราคาตลาดปัจจุบันด้วยการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.buy_market(symbol, volume, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของ สถานะ (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def buy_market(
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

- ดึงราคา ASK ปัจจุบันจาก terminal
- สร้าง request สำหรับคำสั่ง BUY แบบ MARKET
- ส่งคำสั่ง โดยยอมให้ slippage ได้ 10 points
- คืนหมายเลข ticket เมื่อสำเร็จ

**พฤติกรรมหลัก:**

- BUY = ได้กำไรเมื่อราคาสูงขึ้น
- ใช้ราคา ASK (ราคาที่สูงกว่า)
- slippage เริ่มต้น: 10 points
- เกิด exception หากส่งคำสั่งไม่สำเร็จ
- เปิดสถานะที่ราคาตลาดทันที

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.buy_market()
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
2. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_BUY
3. Sugar เรียก Service.place_order() พร้อม request
4. Service ส่งต่อไปยัง Account.คำสั่ง_send()
5. Account ส่ง gRPC request ไปยัง terminal
6. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
7. คืนหมายเลข ticket จาก result.คำสั่ง

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `buy_market()` เมื่อ:**

- คาดว่าราคาจะปรับขึ้น
- ต้องการเปิดสถานะ ทันที
- ไม่ต้องกำหนด Stop Loss หรือ Take Profit (เปิดสถานะ แบบง่าย)
- กำลังสร้างกลยุทธ์การเทรดพื้นฐาน

**ไม่ควรใช้เมื่อ:**

- ต้องการกำหนด SL/TP ตั้งแต่ตอนเปิด (ใช้ `buy_market_with_sltp()`)
- ต้องการเข้าที่ราคาเฉพาะ (ใช้ `buy_limit()` หรือ `buy_stop()`)
- ตลาดปิดหรือมีสภาพคล่องต่ำ
- ราคาเคลื่อนไหวเร็วเกินไป (พิจารณาใช้ คำสั่ง pending)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: สถานะ BUY พื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดสถานะ BUY ด้วยปริมาณเริ่มต้น (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"เปิดสถานะแล้ว: #{ticket}")

# Output:
# Position opened: #123456789
```

### ตัวอย่างที่ 2: BUY พร้อมพารามิเตอร์ที่กำหนดเอง

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดสถานะ BUY ขนาด 0.1 lot บน GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: หมายเลข ticket #{ticket}")
```

### ตัวอย่างที่ 3: จัดการ error

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"สำเร็จ! หมายเลข Ticket: {ticket}")

        # ดึงยอดเงินคงเหลือ หลังเทรด
        balance = await sugar.get_balance()
        print(f"ยอดเงินคงเหลือใหม่: ${balance}")

    except RuntimeError as e:
        print(f"ส่งคำสั่งไม่สำเร็จ: {e}")
        # จัดการกรณีล้มเหลว (เช่น Margin ไม่เพียงพอหรือตลาดปิด)
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ไม่ได้ระบุ Symbol**
```python
# ข้อผิดพลาด: ยังไม่ได้ตั้ง Symbol เริ่มต้น
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # อาจเกิด ValueError
```

**วิธีแก้:** กำหนด Symbol เริ่มต้นไว้ หรือส่ง Symbol ในการเรียกใช้ทุกครั้ง
```python
# วิธีที่ 1: ตั้งค่าเริ่มต้น
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# วิธีที่ 2: ระบุค่าโดยตรง
ticket = await sugar.buy_market(symbol="EURUSD")
```

**ปัญหาที่ 2: Margin ไม่เพียงพอ**
```python
# ข้อผิดพลาด: พยายามเปิดสถานะที่ใช้ Margin เกินกว่าบัญชีรองรับ
try:
    ticket = await sugar.buy_market(volume=10.0)  # มากเกินไป
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**วิธีแก้:** ตรวจสอบ Free Margin ก่อนเทรด
```python
free_margin = await sugar.get_free_margin()
# คำนวณ ปริมาณ ที่ปลอดภัยจาก Free Margin ที่เหลือ
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**ปัญหาที่ 3: ตลาดปิด**
```python
# ข้อผิดพลาด: พยายามเทรดในช่วงสุดสัปดาห์หรือวันหยุด
try:
    ticket = await sugar.buy_market()  # ตลาดปิด
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**วิธีแก้:** ตรวจสอบเวลาเปิดทำการของตลาด หรือจัดการกรณีตลาดปิดให้เหมาะสม
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("ตลาดปิด จะลองใหม่ภายหลัง")
    else:
        raise
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: เก็บ ticket ไว้ใช้ใน operation ภายหลัง**
```python
# เปิดสถานะ และบันทึก ticket
ticket = await sugar.buy_market(volume=0.1)

# ภายหลัง: ปิดสถานะนี้โดยเฉพาะ
await sugar.close_position(ticket)
```

**เคล็ดลับที่ 2: ใช้ Magic number จัดกลุ่มการเทรด**
```python
# คำสั่งของ Strategy 1 ใช้ magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# คำสั่งของ Strategy 2 ใช้ magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# ปิดเฉพาะคำสั่งของ Strategy 1 โดยกรองด้วย magic number
```

**เคล็ดลับที่ 3: ตรวจสอบราคาก่อนเปิดสถานะ**
```python
# ตรวจสอบว่าราคาเข้าเหมาะสม
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# เทรดเฉพาะเมื่อ Spread อยู่ในเกณฑ์เหมาะสม
if spread < 0.0005:  # 5 pips สำหรับ EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread กว้างเกินไป: {spread}")
```

---

## 📚 ดูเพิ่มเติม

- [sell_market](sell_market.md) — เปิดสถานะ SELL ที่ราคาตลาด
- [buy_limit](buy_limit.md) — ส่งคำสั่ง BUY LIMIT แบบ pending
- [buy_stop](buy_stop.md) — ส่งคำสั่ง BUY STOP แบบ pending
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — เปิด BUY พร้อม SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — ปิดสถานะ ด้วย ticket
