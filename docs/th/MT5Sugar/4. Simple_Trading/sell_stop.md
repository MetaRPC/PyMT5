# วางคำสั่ง SELL STOP (`sell_stop`)

> **เมธอด Sugar:** วางคำสั่ง SELL STOP แบบ pending เพื่อขายต่ำกว่าราคาปัจจุบัน (เข้าเทรดเมื่อเกิด breakdown)

**ข้อมูล API:**

* **เมธอด:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def sell_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | Symbol ที่ใช้เทรด (ใช้ค่าเริ่มต้นหากไม่ได้ระบุ) |
| `volume` | `float` | ไม่ | `0.01` | ปริมาณ ของคำสั่ง หน่วยเป็น lot |
| `price` | `float` | ใช่ | `0.0` | ราคา Stop (ต้องต่ำกว่า BID ปัจจุบัน) |
| `comment` | `str` | ไม่ | `""` | ข้อความกำกับของคำสั่ง (แสดงใน terminal) |
| `magic` | `int` | ไม่ | `0` | Magic number สำหรับระบุ คำสั่ง |

---

## ค่าที่คืน

| ชนิด | คำอธิบาย |
|------|-------------|
| `int` | หมายเลข ticket ของคำสั่ง (ตัวระบุเฉพาะ) |

**อาจเกิด exception:**

- `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้น
- `RuntimeError` หากส่งคำสั่งไม่สำเร็จ (returned_code != 10009)

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- สร้างคำสั่ง SELL STOP แบบ pending
- คำสั่งจะทำงานเมื่อราคา BID ลดลงถึงระดับที่กำหนด
- เมื่อทำงานแล้วจะเปลี่ยนเป็น สถานะ SELL โดยอัตโนมัติ
- คำสั่งจะอยู่ในสถานะ pending จนกว่าจะทำงานหรือถูกยกเลิก

**พฤติกรรมหลัก:**

- ราคา SELL STOP ต้องต่ำกว่า BID ปัจจุบัน
- ใช้เทรดเมื่อราคา breakdown (ขายเมื่อราคาหลุดแนวรับ)
- ส่งคำสั่งที่ราคาตลาดเมื่อถึงราคา Stop (อาจไม่ตรงกับราคาที่กำหนด)
- เหมาะกับกลยุทธ์ตามแนวโน้มและเทรดเมื่อราคาหลุดแนวรับ

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.sell_stop()
    ↓ สร้าง OrderSendRequest
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_SELL_STOP
2. Sugar เรียก Service.place_order() พร้อม request
3. Service ส่งต่อไปยัง Account.คำสั่ง_send()
4. Account ส่ง gRPC request ไปยัง terminal
5. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
6. คืนหมายเลข ticket ของคำสั่ง จาก result.คำสั่ง
7. คำสั่งจะค้างอยู่จนกว่าราคาจะถึงระดับ Stop

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `sell_stop()` เมื่อ:**

- เทรดเมื่อราคาหลุดแนวรับ
- เทรดตามแนวโน้มขาลง (ขายเมื่อราคาเป็นขาลง)
- ต้องการเข้าตลาดเมื่อราคายืนยันแนวโน้มแล้วเท่านั้น
- กำลังใช้กลยุทธ์ breakdown

**ไม่ควรใช้เมื่อ:**

- ต้องการเปิดสถานะ ทันที (ใช้ `sell_market()`)
- ต้องการขายในราคาสูงขึ้น (ใช้ `sell_limit()`)
- ราคาอาจกลับตัวก่อนถึงระดับ Stop
- ตลาดเคลื่อนไหวในกรอบ (เสี่ยงเกิด false breakdown)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เข้าเทรดเมื่อ Breakdown

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ปัจจุบัน: 1.0850
    # แนวรับอยู่ที่ 1.0830
    # วาง SELL STOP ใต้แนวรับ
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"ส่งคำสั่ง SELL STOP แล้ว: #{ticket}")

# Output:
# SELL STOP order placed: #123456794
```

### ตัวอย่างที่ 2: ระดับแนวรับหลายระดับ

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ราคาปัจจุบัน: 1.0850
    # ระดับแนวรับสำคัญ
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # วาง SELL STOP ให้ต่ำกว่าแต่ละแนวรับเล็กน้อย
        stop_price = support - 0.0005  # ต่ำกว่าแนวรับ 5 pips

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP ที่ราคา {stop_price}: #{ticket}")

    print(f"จำนวนคำสั่ง breakdown ทั้งหมด: {len(tickets)}")
```

### ตัวอย่างที่ 3: เทรดตามแนวโน้มด้วย SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาต่ำสุดปัจจุบัน
    bid = await sugar.get_bid()

    # วาง SELL STOP ต่ำกว่าราคาปัจจุบัน 20 pips
    # (เข้าเทรดเฉพาะเมื่อแนวโน้มขาลงยังดำเนินต่อ)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # ต่ำกว่าราคาปัจจุบัน 20 pips

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP ที่ราคา {stop_price} (ยืนยันแนวโน้มขาลง)")
    print(f"หมายเลขคำสั่ง: #{ticket}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ราคาสูงกว่า BID ปัจจุบัน**
```python
# ข้อผิดพลาด: SELL STOP ต้องต่ำกว่า BID ปัจจุบัน
# BID ปัจจุบัน: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # สูงกว่าราคาปัจจุบัน
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**วิธีแก้:** ตรวจสอบให้ราคา Stop ต่ำกว่า BID ปัจจุบัน
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (ต่ำกว่าราคาปัจจุบัน)
ticket = await sugar.sell_stop(price=stop_price)
```

**ปัญหาที่ 2: สับสนระหว่าง SELL STOP กับ SELL LIMIT**
```python
# SELL LIMIT: ขายเมื่อราคาสูงกว่าราคาปัจจุบัน (ได้ราคาดีกว่า)
# SELL STOP: ขายเมื่อราคาต่ำกว่าราคาปัจจุบัน (breakdown)

# ราคาปัจจุบัน: 1.0850

# LIMIT: ขายหากราคาเพิ่มขึ้นถึง 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: ขายหากราคาลดลงถึง 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**ปัญหาที่ 3: False breakdown**
```python
# ราคาแตะระดับ Stop แล้วกลับทิศทาง
# คำสั่งทำงานที่ 1.0830 จากนั้นราคาเพิ่มขึ้นไปที่ 1.0850
# Result: Immediate loss

# วางคำสั่ง Stop ที่ 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# ราคาดิ่งไปที่ 1.0829 (ทำให้ คำสั่งทำงาน)
# ราคากลับขึ้นไปที่ 1.0850 (ขาดทุน)
```

**วิธีแก้:** วาง Stop ให้เลยระดับสำคัญออกไปและเผื่อ buffer
```python
# เผื่อระยะ buffer ใต้แนวรับ
support = 1.0830
buffer = 0.0005  # ระยะเผื่อ 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ร่วมกับจุดต่ำสุดรายวัน**
```python
# กลยุทธ์ Breakdown: ขายเมื่อราคาต่ำกว่าจุดต่ำสุดของเมื่อวาน
yesterday_low = 1.0835

# วาง SELL STOP ต่ำกว่า 5 pips
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**เคล็ดลับที่ 2: ใช้ร่วมกับหลาย timeframe**
```python
# วาง SELL STOP ใต้แนวรับในหลาย time frame
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# ใช้แนวรับที่แข็งแกร่งที่สุด (ระดับต่ำสุด)
main_support = min(h4_support, h1_support, m15_support)

# วางคำสั่งต่ำกว่าแนวรับที่แข็งแกร่งที่สุด
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 ดูเพิ่มเติม

- [buy_stop](buy_stop.md) — ส่งคำสั่ง BUY STOP แบบ pending
- [sell_limit](sell_limit.md) — ส่งคำสั่ง SELL LIMIT แบบ pending
- [sell_market](sell_market.md) — เปิดสถานะ SELL ทันที

