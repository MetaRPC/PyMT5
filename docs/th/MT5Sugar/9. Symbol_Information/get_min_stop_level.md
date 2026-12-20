# ดูระยะ Stop Level ขั้นต่ำ (`get_min_stop_level`)

> **เมธอด Sugar:** ส่งคืนระยะห่างขั้นต่ำที่อนุญาตสำหรับ Stop Loss และ Take Profit โดยมีหน่วยเป็น points

**ข้อมูล API:**

* **เมธอด:** `sugar.get_min_stop_level(symbol)`
* **ค่าที่คืน:** ระยะ Stop ขั้นต่ำ หน่วยเป็น points (integer)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ใช้ซื้อขาย (เช่น "EURUSD") |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `int` | ระยะ Stop Level ขั้นต่ำ หน่วยเป็น points (ค่า 0 หมายถึงไม่มีข้อจำกัด) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ดูระยะห่างขั้นต่ำระหว่างราคากับ SL/TP ที่อนุญาต
- ส่งคืนค่าเป็น points ไม่ใช่ pips
- ใช้ตรวจสอบตำแหน่งของ SL/TP
- เป็นข้อจำกัดที่โบรกเกอร์กำหนด

**พฤติกรรมหลัก:**

- ส่งคืนค่า 0 หากไม่มีข้อจำกัดระยะขั้นต่ำ
- ค่าใช้หน่วยเป็น points (EURUSD: 1 point = 0.00001)
- ใช้ระยะขั้นต่ำเดียวกันกับทั้ง SL และ TP
- วัดจากราคาปัจจุบัน ไม่ใช่ราคาเปิดสถานะ
- หากไม่เป็นไปตามข้อกำหนด คำสั่งซื้อขายจะถูกปฏิเสธ

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.get_min_stop_level()
    ↓ เรียกใช้
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ เรียกใช้
MT5Account.symbol_info_integer()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ ไปยัง MT5 Terminal
    ↓ ส่งคืนระดับ Stop ขั้นต่ำ
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_integer() โดยใช้ property SYMBOL_TRADE_STOPS_LEVEL
2. Service ส่งต่อ request ไปยัง Account.symbol_info_integer()
3. Account ส่ง gRPC request พร้อมค่า property enum
4. Terminal ดึงค่า Stop ขั้นต่ำของ Symbol
5. ส่งคืนค่า integer หน่วยเป็น points

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ควรใช้เมื่อใด

**ใช้ `get_min_stop_level()` เมื่อ:**

- ตรวจสอบ SL/TP ก่อนส่งคำสั่ง
- คำนวณระยะ SL/TP ที่ปลอดภัย
- สร้างตรรกะสำหรับตรวจสอบคำสั่งซื้อขาย
- ป้องกัน error ในการซื้อขายอัตโนมัติ
- ปรับ SL/TP ให้ตรงตามข้อกำหนดของโบรกเกอร์

**ไม่ควรใช้เมื่อ:**

- โบรกเกอร์ไม่มีข้อจำกัด (เมธอดจะส่งคืน 0 อยู่แล้ว)
- ทราบระยะขั้นต่ำอยู่แล้ว
- ไม่ได้กำหนด SL/TP ในคำสั่งซื้อขาย
- ส่งเฉพาะ market order โดยไม่กำหนด SL/TP

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบ Stop Level ขั้นต่ำ

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ดู Stop Level ขั้นต่ำ
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: ไม่มีข้อจำกัดระยะ Stop Level ขั้นต่ำ")
    else:
        print(f"{symbol}: Stop Level ขั้นต่ำ = {min_level} points")

        # ดูข้อมูล symbol เพื่อนำ points ไปคำนวณเป็นราคา
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"ระยะ SL/TP ขั้นต่ำ: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### ตัวอย่างที่ 2: ตรวจสอบ SL/TP ก่อนส่งคำสั่ง

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ดูราคาปัจจุบันและค่าระยะขั้นต่ำ
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # กำหนดให้ SL อยู่ห่างจากราคา 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # ตรวจสอบ
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ข้อผิดพลาด: SL อยู่ใกล้ราคามากเกินไป")
        print(f"ระยะที่ต้องการ: {desired_sl_points} points")
        print(f"ระยะขั้นต่ำ: {min_level} points")

        # ปรับระยะให้เท่ากับค่าขั้นต่ำ
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL หลังปรับระยะ: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"ตรวจสอบ SL ผ่าน")

        # สามารถส่งคำสั่งได้อย่างปลอดภัย
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### ตัวอย่างที่ 3: คำนวณ SL/TP อย่างปลอดภัย

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ดูค่าที่จำเป็น
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # ผู้ใช้ต้องการ SL/TP ห่าง 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # ตรวจสอบกับค่าขั้นต่ำ
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"ปรับระยะจาก {desired_pips} เป็น {actual_points/10} pips (ค่าขั้นต่ำของโบรกเกอร์)")

    # คำนวณ SL/TP สำหรับคำสั่ง BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"ราคาเข้า: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # ส่งคำสั่งซื้อขาย
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"ส่งคำสั่งแล้ว: {ticket}")
```

---

## error ที่พบบ่อย

**error ที่ 1: สับสนระหว่าง points กับ pips**
```python
# ข้อผิดพลาด: min_level มีหน่วยเป็น points ไม่ใช่ pips
min_level = await sugar.get_min_stop_level("EURUSD")
# ส่งคืน 20 (points) ไม่ใช่ 2 (pips)

# ตั้ง SL ห่าง 20 pips แทนที่จะเป็น 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! ระยะห่างมากเกินไป
```

**วิธีแก้:** ใช้ค่า points ได้โดยตรง
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# ถูกต้อง: min_level มีหน่วยเป็น points อยู่แล้ว
sl = bid - (min_level * info.point)
```

**error ที่ 2: ไม่ตรวจสอบกรณีค่าเป็นศูนย์**
```python
# สมมติว่ามีระยะขั้นต่ำเสมอ
min_level = await sugar.get_min_stop_level("EURUSD")

# หากส่งคืน 0 แปลว่าไม่มีระยะขั้นต่ำที่กำหนด
# ตรรกะการตรวจสอบของคุณอาจทำงานผิดพลาด
if desired_points < min_level:  # เป็น False เสมอเมื่อ min_level=0
    print("ใกล้เกินไป")
```

**วิธีแก้:** ตรวจสอบค่า 0 ให้ชัดเจน
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"ใกล้เกินไป ระยะขั้นต่ำคือ {min_level} points")
```

**error ที่ 3: ใช้ราคาเปิดแทนราคาปัจจุบัน**
```python
# ข้อผิดพลาด: ระยะขั้นต่ำวัดจากราคาปัจจุบัน ไม่ใช่ราคาเปิดสถานะ
open_price = 1.08500
sl = open_price - (min_level * info.point)

# หากราคาปัจจุบันเปลี่ยน SL นี้อาจผิดเงื่อนไขระยะขั้นต่ำ
```

**วิธีแก้:** ใช้ราคาตลาดปัจจุบันเสมอ
```python
# สำหรับ position BUY (ตรวจสอบเทียบกับ BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# สำหรับ position SELL (ตรวจสอบเทียบกับ ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ฟังก์ชันช่วยตรวจสอบ SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """ตรวจสอบว่า SL/TP อยู่ห่างตามระยะขั้นต่ำที่กำหนด"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # ไม่มีข้อจำกัด

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # ตรวจสอบ SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL ใกล้เกินไป: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # ตรวจสอบ TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP ใกล้เกินไป: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# วิธีใช้
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**เคล็ดลับที่ 2: ปรับระยะให้ถึงค่าขั้นต่ำโดยอัตโนมัติ**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """ตรวจสอบให้แน่ใจว่า SL/TP เป็นไปตามระยะขั้นต่ำ"""
    min_level = await sugar.get_min_stop_level(symbol)

    # เลือกค่าที่มากกว่าระหว่างระยะที่ต้องการกับค่าขั้นต่ำ
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"ปรับระยะจาก {desired_points} เป็น {actual_points} points (ค่าขั้นต่ำของโบรกเกอร์)")

    return actual_points

# วิธีใช้
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**เคล็ดลับที่ 3: ฟังก์ชันช่วยแปลง points เป็นราคา**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """คำนวณราคา SL/TP โดยให้มีระยะห่างไม่น้อยกว่าค่าขั้นต่ำ"""
    # ดูค่าขั้นต่ำและปรับระยะ
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# วิธีใช้
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"ราคาเข้า: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 ดูเพิ่มเติม

- [get_symbol_info](get_symbol_info.md) - ดูพารามิเตอร์ symbol รวมถึงค่า point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - เปิด BUY พร้อมกำหนด SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - แก้ไข SL/TP ของ position
