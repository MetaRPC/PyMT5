# วางคำสั่ง SELL LIMIT (`sell_limit`)

> **เมธอด Sugar:** วางคำสั่ง SELL LIMIT แบบ pending เพื่อขายในราคาที่สูงกว่าราคาปัจจุบัน

**ข้อมูล API:**

* **เมธอด:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **ค่าที่คืน:** หมายเลข ticket ของคำสั่ง (`int`)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def sell_limit(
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
| `price` | `float` | ใช่ | `0.0` | ราคา Limit (ต้องสูงกว่า BID ปัจจุบัน) |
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

- สร้างคำสั่ง SELL LIMIT แบบ pending
- คำสั่งจะทำงานเมื่อราคา BID เพิ่มขึ้นถึงระดับที่กำหนด
- เมื่อทำงานแล้วจะเปลี่ยนเป็น สถานะ SELL โดยอัตโนมัติ
- คำสั่งจะอยู่ในสถานะ pending จนกว่าจะทำงานหรือถูกยกเลิก

**พฤติกรรมหลัก:**

- ราคา SELL LIMIT ต้องสูงกว่า BID ปัจจุบัน
- คำสั่งจะดำเนินการที่ราคาที่ระบุหรือราคาที่ดีกว่าเท่านั้น
- ใช้ขายในราคาที่สูงขึ้น (sell the rally)
- ไม่ใช้ slippage (คำสั่ง Limit จะจับคู่ที่ราคาที่กำหนด)

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.sell_limit()
    ↓ สร้าง OrderSendRequest
MT5Service.place_order()
    ↓ เรียกใช้
MT5Account.order_send()
    ↓ ส่งผ่าน gRPC protobuf
TradingHelperService.OrderSend()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar สร้างคำสั่งSendRequest ด้วย TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar เรียก Service.place_order() พร้อม request
3. Service ส่งต่อไปยัง Account.คำสั่ง_send()
4. Account ส่ง gRPC request ไปยัง terminal
5. Sugar ตรวจสอบ returned_code == 10009 (TRADE_RETCODE_DONE)
6. คืนหมายเลข ticket ของคำสั่ง จาก result.คำสั่ง
7. คำสั่งจะค้างอยู่ใน terminal จนกว่าราคาจะถึงระดับที่กำหนด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ควรใช้เมื่อใด

**ใช้ `sell_limit()` เมื่อ:**

- ต้องการขายในราคาสูงขึ้น โดยรอให้ราคาปรับขึ้น
- ต้องการวางแผนจุดเข้าก่อนราคาจะถึงระดับนั้น
- คาดว่าราคาจะขึ้นแล้วปรับลง (ขายใกล้จุดสูงสุด)
- กำลังใช้กลยุทธ์ sell the rally

**ไม่ควรใช้เมื่อ:**

- ต้องการเปิดสถานะ ทันที (ใช้ `sell_market()`)
- ต้องการขายต่ำกว่าราคาปัจจุบัน (ใช้ `sell_stop()`)
- ราคาอาจไม่ถึงระดับ Limit (พิจารณาใช้ คำสั่ง Market)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: คำสั่ง SELL LIMIT พื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID ปัจจุบัน: 1.0850
    # วาง SELL LIMIT ที่ราคา 1.0860 (สูงกว่าราคาปัจจุบัน)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"ส่งคำสั่ง SELL LIMIT แล้ว: #{ticket}")

# Output:
# SELL LIMIT order placed: #123456792
```

### ตัวอย่างที่ 2: เป้าหมาย Take Profit

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # เปิดสถานะ BUY ก่อน
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"สถานะ BUY: หมายเลข #{buy_ticket}")

    # ตั้ง SELL LIMIT เป็นเป้าหมายทำกำไร
    # ราคาปัจจุบัน: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # TP 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # TP 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # TP 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"เป้าหมายทำกำไร #{ticket} at {price}")
```

### ตัวอย่างที่ 3: ขายที่ระดับแนวต้าน

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ระดับแนวต้านที่ทราบ
    resistance = 1.0900

    # ราคาปัจจุบัน
    bid = await sugar.get_bid()

    # ส่งคำสั่ง เฉพาะเมื่อราคายังอยู่ต่ำกว่าแนวต้าน
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT ที่แนวต้าน {resistance}: #{ticket}")

        # ระยะห่างถึงแนวต้าน
        pips_away = (resistance - bid) / 0.0001
        print(f"ระยะถึงแนวต้านคือ {pips_away:.1f} pips")
    else:
        print("ราคาอยู่เหนือระดับแนวต้านแล้ว")
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ราคาต่ำกว่า BID ปัจจุบัน**
```python
# ข้อผิดพลาด: SELL LIMIT ต้องสูงกว่า BID ปัจจุบัน
# BID ปัจจุบัน: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # ต่ำกว่าราคาปัจจุบัน
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**วิธีแก้:** ตรวจสอบให้ราคา Limit สูงกว่า BID ปัจจุบัน
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (สูงกว่าราคาปัจจุบัน)
ticket = await sugar.sell_limit(price=limit_price)
```

**ปัญหาที่ 2: สับสนกับการปิด คำสั่ง BUY**
```python
# ผิด: เข้าใจว่า SELL LIMIT จะปิดสถานะ BUY
buy_ticket = await sugar.buy_market()

# คำสั่งนี้ไม่ได้ปิดสถานะ BUY
# แต่จะสร้างคำสั่ง pending SELL LIMIT รายการใหม่
sell_ticket = await sugar.sell_limit(price=1.0870)

# หากต้องการปิดสถานะ BUY ให้ใช้:
await sugar.close_position(buy_ticket)
```

**ปัญหาที่ 3: ตั้งราคาไว้ห่างจากราคาปัจจุบันมากเกินไป**
```python
# คำสั่ง อาจไม่ถูกจับคู่หากตั้งราคาไว้ห่างเกินไป
bid = await sugar.get_bid()  # 1.0850

# วางราคาไว้สูงกว่า 500 pips (ราคาอาจไปไม่ถึง)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# คำสั่ง อาจค้างเป็น pending ไปเรื่อย ๆ
```

**วิธีแก้:** กำหนดเป้าหมายราคาให้สมเหตุสมผล
```python
bid = await sugar.get_bid()

# ตั้งเป้าหมายที่สมเหตุสมผล: สูงกว่าราคาปัจจุบัน 20–50 pips
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้กลยุทธ์ Grid Selling**
```python
# วาง SELL LIMIT หลายรายการเหนือราคาปัจจุบัน
bid = await sugar.get_bid()

# สร้าง Grid โดยเว้นช่วงทุก 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"ระดับ Grid {i}: {price}")
```

**เคล็ดลับที่ 2: ใช้ร่วมกับแนวรับ/แนวต้าน**
```python
# วิเคราะห์ทางเทคนิค: วางคำสั่งที่แนวต้าน
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# วาง SELL LIMIT เหนือแนวต้านที่ใกล้ที่สุด
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"วางคำสั่งที่แนวต้านแล้ว: {level}")
        break
```

---

## 📚 ดูเพิ่มเติม

- [buy_limit](buy_limit.md) — ส่งคำสั่ง BUY LIMIT แบบ pending
- [sell_stop](sell_stop.md) — ส่งคำสั่ง SELL STOP แบบ pending
- [sell_market](sell_market.md) — เปิดสถานะ SELL ทันที
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SELL LIMIT พร้อม SL/TP
