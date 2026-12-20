# วางคำสั่ง BUY STOP (`buy_stop`)

> **เมธอด Sugar:** วางคำสั่ง BUY STOP แบบ pending เพื่อซื้อเหนือราคาปัจจุบัน (เข้าเทรดเมื่อเกิด breakout)

**ข้อมูล API:**

* **เมธอด:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def buy_stop(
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
| `price` | `float` | ใช่ | `0.0` | ราคา Stop (ต้องสูงกว่า ASK ปัจจุบัน) |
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

- สร้างคำสั่ง BUY STOP แบบ pending
- คำสั่งจะทำงานเมื่อราคา ASK เพิ่มขึ้นถึงระดับที่กำหนด
- เมื่อทำงานแล้วจะเปลี่ยนเป็น สถานะ BUY โดยอัตโนมัติ
- คำสั่งจะอยู่ในสถานะ pending จนกว่าจะทำงานหรือถูกยกเลิก

**พฤติกรรมหลัก:**

- ราคา BUY STOP ต้องสูงกว่า ASK ปัจจุบัน
- ใช้เทรดเมื่อราคา breakout (ซื้อเมื่อราคาทะลุแนวต้าน)
- ส่งคำสั่งที่ราคาตลาดเมื่อถึงราคา Stop (อาจไม่ตรงกับราคาที่กำหนด)
- เหมาะกับกลยุทธ์ตามแนวโน้ม

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.buy_stop()
    ↓ สร้าง OrderSendRequest
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_BUY_STOP
2. Sugar เรียก Service.place_order() พร้อม request
3. Service ส่งต่อไปยัง Account.คำสั่ง_send()
4. Account ส่ง gRPC request ไปยัง terminal
5. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
6. คืนหมายเลข ticket ของคำสั่ง จาก result.คำสั่ง
7. คำสั่งจะค้างอยู่จนกว่าราคาจะถึงระดับ Stop

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `buy_stop()` เมื่อ:**

- เทรดเมื่อราคา breakout เหนือแนวต้าน
- เทรดตามแนวโน้มขาขึ้น (ซื้อเมื่อราคาเป็นขาขึ้น)
- ต้องการเข้าตลาดเมื่อราคายืนยันแนวโน้มแล้วเท่านั้น
- กำลังใช้กลยุทธ์ breakout

**ไม่ควรใช้เมื่อ:**

- ต้องการเปิดสถานะ ทันที (ใช้ `buy_market()`)
- ต้องการซื้อในราคาต่ำลง (ใช้ `buy_limit()`)
- ราคาอาจกลับตัวก่อนถึงระดับ Stop
- ตลาดเคลื่อนไหวในกรอบ (เสี่ยงเกิด false breakout)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: เข้าเทรดเมื่อ Breakout

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ปัจจุบัน: 1.0850
    # แนวต้านอยู่ที่ 1.0870
    # วาง BUY STOP เหนือแนวต้าน
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"ส่งคำสั่ง BUY STOP แล้ว: #{ticket}")

# Output:
# BUY STOP order placed: #123456793
```

### ตัวอย่างที่ 2: ระดับ Breakout หลายระดับ

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ราคาปัจจุบัน: 1.0850
    # ระดับแนวต้านสำคัญ
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # วาง BUY STOP ให้สูงกว่าแต่ละแนวต้านเล็กน้อย
        stop_price = resistance + 0.0005  # สูงกว่าแนวต้าน 5 pips

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP ที่ราคา {stop_price}: #{ticket}")

    print(f"จำนวนคำสั่ง breakout ทั้งหมด: {len(tickets)}")
```

### ตัวอย่างที่ 3: เทรดตามแนวโน้มด้วย BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาสูงสุดปัจจุบัน
    ask = await sugar.get_ask()

    # วาง BUY STOP สูงกว่าราคาปัจจุบัน 20 pips
    # (เข้าเทรดเฉพาะเมื่อแนวโน้มขาขึ้นยังดำเนินต่อ)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # สูงกว่าราคาปัจจุบัน 20 pips

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP ที่ราคา {stop_price} (ยืนยันแนวโน้มขาขึ้น)")
    print(f"หมายเลขคำสั่ง: #{ticket}")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ราคาต่ำกว่า ASK ปัจจุบัน**
```python
# ข้อผิดพลาด: BUY STOP ต้องสูงกว่า ASK ปัจจุบัน
# ASK ปัจจุบัน: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # ต่ำกว่าราคาปัจจุบัน
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**วิธีแก้:** ตรวจสอบให้ราคา Stop สูงกว่า ASK ปัจจุบัน
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (สูงกว่าราคาปัจจุบัน)
ticket = await sugar.buy_stop(price=stop_price)
```

**ปัญหาที่ 2: สับสนระหว่าง BUY STOP กับ BUY LIMIT**
```python
# BUY LIMIT: ซื้อเมื่อราคาต่ำกว่าราคาปัจจุบัน (ได้ราคาดีกว่า)
# BUY STOP: ซื้อเมื่อราคาสูงกว่าราคาปัจจุบัน (breakout)

# ราคาปัจจุบัน: 1.0850

# LIMIT: ซื้อหากราคาลดลงถึง 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: ซื้อหากราคาเพิ่มขึ้นถึง 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**ปัญหาที่ 3: False breakout**
```python
# ราคาแตะระดับ Stop แล้วกลับทิศทาง
# คำสั่งทำงานที่ 1.0870 จากนั้นราคาลดลงไปที่ 1.0850
# Result: Immediate loss

# วางคำสั่ง Stop ที่ 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# ราคาพุ่งไปที่ 1.0871 (ทำให้ คำสั่งทำงาน)
# ราคาลดกลับมาที่ 1.0850 (ขาดทุน)
```

**วิธีแก้:** วาง Stop ให้เลยระดับสำคัญออกไปและเผื่อ buffer
```python
# เผื่อระยะ buffer เหนือแนวต้าน
resistance = 1.0870
buffer = 0.0005  # ระยะเผื่อ 5 pips

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ร่วมกับ Stop Loss**
```python
# วาง BUY STOP โดยวางแผนกำหนด SL ทันที
stop_price = 1.0870
stop_loss = 1.0850  # ต่ำกว่าราคาเปิด 20 pips

# ส่งคำสั่ง
ticket = await sugar.buy_stop(price=stop_price)

# เมื่อ คำสั่งถูกจับคู่และกลายเป็น สถานะแล้ว ให้เพิ่ม SL
# ติดตามและแก้ไขเมื่อ สถานะ เปิดแล้ว
```

**เคล็ดลับที่ 2: ใช้ร่วมกับจุดสูงสุดรายวัน**
```python
# กลยุทธ์ Breakout: ซื้อเมื่อราคาสูงกว่าจุดสูงสุดของเมื่อวาน
yesterday_high = 1.0865

# วาง BUY STOP สูงกว่า 5 pips
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 ดูเพิ่มเติม

- [sell_stop](sell_stop.md) — ส่งคำสั่ง SELL STOP แบบ pending
- [buy_limit](buy_limit.md) — ส่งคำสั่ง BUY LIMIT แบบ pending
- [buy_market](buy_market.md) — เปิดสถานะ BUY ทันที
