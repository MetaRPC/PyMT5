# วางคำสั่ง BUY LIMIT (`buy_limit`)

> **เมธอด Sugar:** วางคำสั่ง BUY LIMIT แบบ pending เพื่อซื้อในราคาที่ต่ำกว่าราคาปัจจุบัน

**ข้อมูล API:**

* **เมธอด:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def buy_limit(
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
| `price` | `float` | ใช่ | `0.0` | ราคา Limit (ต้องต่ำกว่า ASK ปัจจุบัน) |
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

- สร้างคำสั่ง BUY LIMIT แบบ pending
- คำสั่งจะทำงานเมื่อราคา ASK ลดลงถึงระดับที่กำหนด
- เมื่อทำงานแล้วจะเปลี่ยนเป็น สถานะ BUY โดยอัตโนมัติ
- คำสั่งจะอยู่ในสถานะ pending จนกว่าจะทำงานหรือถูกยกเลิก

**พฤติกรรมหลัก:**

- ราคา BUY LIMIT ต้องต่ำกว่า ASK ปัจจุบัน
- คำสั่งจะดำเนินการที่ราคาที่ระบุหรือราคาที่ดีกว่าเท่านั้น
- ใช้ซื้อในราคาที่ต่ำลง (buy the dip)
- ไม่ใช้ slippage (คำสั่ง Limit จะจับคู่ที่ราคาที่กำหนด)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.buy_limit()
    ↓ สร้าง OrderSendRequest
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar เรียก Service.place_order() พร้อม request
3. Service ส่งต่อไปยัง Account.คำสั่ง_send()
4. Account ส่ง gRPC request ไปยัง terminal
5. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
6. คืนหมายเลข ticket ของคำสั่ง จาก result.คำสั่ง
7. คำสั่งจะค้างอยู่ใน terminal จนกว่าราคาจะถึงระดับที่กำหนด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `buy_limit()` เมื่อ:**

- ต้องการซื้อในราคาต่ำลง โดยรอให้ราคาย่อตัว
- ต้องการวางแผนจุดเข้าก่อนราคาจะถึงระดับนั้น
- ต้องการหลีกเลี่ยงการจ่าย Spread จากการส่งคำสั่งทันที
- กำลังใช้กลยุทธ์ buy the dip

**ไม่ควรใช้เมื่อ:**

- ต้องการเปิดสถานะ ทันที (ใช้ `buy_market()`)
- ต้องการซื้อเหนือราคาปัจจุบัน (ใช้ `buy_stop()`)
- ราคาอาจไม่ถึงระดับ Limit (พิจารณาใช้ คำสั่ง Market)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: คำสั่ง BUY LIMIT พื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ASK ปัจจุบัน: 1.0850
    # วาง BUY LIMIT ที่ราคา 1.0840 (ต่ำกว่าราคาปัจจุบัน)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"ส่งคำสั่ง BUY LIMIT แล้ว: #{ticket}")

# Output:
# BUY LIMIT order placed: #123456791
```

### ตัวอย่างที่ 2: วางคำสั่ง Limit หลายรายการ (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ราคาปัจจุบัน: 1.0850
    # วาง BUY LIMIT หลายระดับราคา
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"คำสั่ง #{ticket} ที่ราคา {price}")

    print(f"จำนวนคำสั่งที่ส่งทั้งหมด: {len(tickets)}")
```

### ตัวอย่างที่ 3: คำสั่ง Limit แบบมีเงื่อนไข

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาปัจจุบัน
    ask = await sugar.get_ask()

    # ตั้ง Limit ต่ำกว่าราคาปัจจุบัน 20 pips
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # ต่ำกว่าราคาปัจจุบัน 20 pips

    # ตรวจสอบว่าราคาเหมาะสม
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"กำหนด BUY LIMIT ที่ราคา {limit_price}")
    else:
        print("คำนวณราคา Limit ไม่ถูกต้อง")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ราคาสูงกว่า ASK ปัจจุบัน**
```python
# ข้อผิดพลาด: BUY LIMIT ต้องต่ำกว่าราคาปัจจุบัน
# ASK ปัจจุบัน: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # สูงกว่าราคาปัจจุบัน
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**วิธีแก้:** ตรวจสอบให้ราคา Limit ต่ำกว่า ASK ปัจจุบัน
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (ต่ำกว่าราคาปัจจุบัน)
ticket = await sugar.buy_limit(price=limit_price)
```

**ปัญหาที่ 2: รูปแบบราคาไม่ถูกต้อง**
```python
# ข้อผิดพลาด: ใช้จำนวน pips แทนการระบุราคา
ticket = await sugar.buy_limit(price=20)  # ไม่ถูกต้อง: 20 ไม่ใช่ราคา
```

**วิธีแก้:** ระบุราคาเป็นตัวเลขจริง ไม่ใช่จำนวน pips
```python
# ดึงราคาปัจจุบัน ก่อน
ask = await sugar.get_ask()  # 1.0850

# คำนวณราคาเป้าหมาย
target = ask - 0.0020  # ต่ำกว่าราคา ask 20 pips สำหรับ EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้จำนวนหลักทศนิยมของ Symbol เพื่อกำหนดความแม่นยำของราคา**
```python
# ตรวจสอบจำนวนหลักทศนิยมของราคาให้ถูกต้อง
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# ปัดราคา Limit ตามจำนวนหลักทศนิยมของ Symbol
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**เคล็ดลับที่ 2: ติดตาม คำสั่ง pending**
```python
# วางคำสั่ง Limit
ticket = await sugar.buy_limit(price=1.0840)

# ตรวจสอบว่า คำสั่ง ยังเป็น pending หรือถูกจับคู่แล้ว
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"คำสั่ง {ticket} ยังอยู่ในสถานะ pending")
        break
else:
    print(f"จับคู่ คำสั่ง {ticket} แล้ว (กลายเป็น สถานะ)")
```

**เคล็ดลับที่ 3: ใช้ร่วมกับ Stop Loss**
```python
# วางคำสั่ง Limit แล้วเพิ่ม SL เมื่อ คำสั่งถูกจับคู่
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# รอให้ คำสั่งถูกจับคู่ (กลายเป็น สถานะ)
# จากนั้นเพิ่ม Stop Loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL ที่ระยะ 20 pips
    )
except ValueError:
    print("คำสั่ง ยังไม่ถูกจับคู่")
```

---

## 📚 ดูเพิ่มเติม

- [sell_limit](sell_limit.md) — ส่งคำสั่ง SELL LIMIT แบบ pending
- [buy_stop](buy_stop.md) — ส่งคำสั่ง BUY STOP แบบ pending
- [buy_market](buy_market.md) — เปิดสถานะ BUY ทันที
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — BUY LIMIT พร้อม SL/TP
