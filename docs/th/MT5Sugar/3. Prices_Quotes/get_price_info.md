# ดึงข้อมูลราคาครบถ้วน (`get_price_info`)

> **เมธอด Sugar:** คืนข้อมูลราคาครบชุด (BID, ASK, Spread และ timestamp) ด้วยการเรียกครั้งเดียว

**ข้อมูล API:**

* **เมธอด:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **ค่าที่คืน:** `PriceInfo` dataclass ที่มีฟิลด์ bid, ask, spread, time และ symbol
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | ชนิด | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ไม่ | `None` | ชื่อ Symbol (หากไม่ระบุ จะใช้ค่าเริ่มต้น) |

---

## ค่าที่คืน

| ฟิลด์ | ชนิด | คำอธิบาย |
|-------|------|-------------|
| `symbol` | `str` | ชื่อ Symbol |
| `bid` | `float` | ราคา BID ปัจจุบัน (ราคาขาย) |
| `ask` | `float` | ราคา ASK ปัจจุบัน (ราคาซื้อ) |
| `spread` | `float` | Spread ปัจจุบัน (ASK - BID) |
| `time` | `datetime` | เวลาของราคา |

---

## 🏛️ ข้อมูลสำคัญ

**การทำงาน:**

- ดึงข้อมูล Tick ทั้งหมดจาก MT5 terminal
- คำนวณ Spread ให้อัตโนมัติ
- คืนข้อมูลใน dataclass PriceInfo ที่จัดเก็บเป็นหมวดหมู่ชัดเจน
- ใช้ Symbol เริ่มต้นหากไม่ได้ระบุ

**พฤติกรรมหลัก:**

- เกิด `ValueError` หากไม่ได้ระบุ Symbol และไม่ได้ตั้งค่าเริ่มต้นไว้
- คืนข้อมูลตลาดตามเวลาจริง
- คำนวณ Spread ขึ้นเอง ไม่ได้อ่านจากฟิลด์ Spread ของ terminal

---

## ⚡ การทำงานเบื้องหลัง

```
MT5Sugar.get_price_info()
    ↓ เรียกใช้
MT5Service.get_symbol_tick()
    ↓ เรียกใช้
MT5Account.symbol_info_tick()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ ไปยัง MT5 Terminal
```

**ลำดับการเรียก:**

1. Sugar ตรวจสอบ Symbol โดยใช้ค่าเริ่มต้นหรือแจ้ง error
2. Service ดึง Tick ผ่านชั้น Account
3. Account ส่ง gRPC request ไปยัง terminal
4. Sugar บรรจุผลลัพธ์พร้อมค่า Spread ที่คำนวณแล้วไว้ใน dataclass PriceInfo

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## ควรใช้เมื่อใด

**ใช้ `get_price_info()` เมื่อ:**

- ต้องการข้อมูลราคาครบชุดพร้อม timestamp
- กำลังสร้างระบบติดตามราคา
- ต้องการบันทึกราคาพร้อมเวลาที่แน่นอน
- ต้องการข้อมูลแบบมีโครงสร้างแทนการเรียกแยกหลายครั้ง

**ไม่ควรใช้เมื่อ:**

- ต้องการเพียง BID หรือ ASK (ใช้ `get_bid()` หรือ `get_ask()`)
- ต้องการเพียง Spread (ใช้ `get_spread()`)
- ต้องการรับข้อมูลต่อเนื่อง (ให้ใช้ streaming ของกำไร Position)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ข้อมูลราคาพื้นฐาน

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงข้อมูลราคาครบชุด
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"เวลา: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### ตัวอย่างที่ 2: ราคาของ Symbol ที่ระบุ

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # ดึงราคาของหลาย Symbol
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"Spread ของ EURUSD: {eurusd.spread:.5f}")
    print(f"Spread ของ GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### ตัวอย่างที่ 3: ระบบบันทึกราคา

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # บันทึกราคาทุก 5 วินาที
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## ปัญหาที่พบบ่อย

**ปัญหาที่ 1: ยังไม่ได้ตั้ง Symbol เริ่มต้น**
```python
# ข้อผิดพลาด: ไม่ได้ระบุ Symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # อาจเกิด ValueError
```

**วิธีแก้:** ระบุ Symbol หรือกำหนดค่าเริ่มต้นไว้เสมอ
```python
# วิธีที่ 1: ตั้งค่าเริ่มต้น
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# วิธีที่ 2: ระบุค่าโดยตรง
price = await sugar.get_price_info("EURUSD")
```

**ปัญหาที่ 2: ใช้ข้อมูลราคาที่ล้าสมัย**
```python
# ราคาที่ได้เป็น snapshot และจะไม่อัปเดตแบบ live
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # แสดงราคาจาก 60 วินาทีก่อน
```

**วิธีแก้:** ดึงข้อมูลล่าสุดทุกครั้งก่อนนำไปใช้
```python
# ดึง snapshot ใหม่เมื่อต้องการ
price = await sugar.get_price_info()
print(price.bid)  # ราคาปัจจุบัน
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ใช้ข้อมูลแบบมีโครงสร้างเพื่อให้เข้าถึงได้ง่าย**

```python
price = await sugar.get_price_info()

# เข้าถึงทุกฟิลด์ได้สะดวก
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**เคล็ดลับที่ 2: ใช้ตรวจสอบราคา**

```python
price = await sugar.get_price_info()

# ตรวจสอบว่า Spread กว้างเกินไปหรือไม่
if price.spread > 0.0005:  # 5 pips สำหรับ EURUSD
    print(f"Warning: พบ Spread กว้างเกินไป ({price.spread})")
```

**เคล็ดลับที่ 3: ใช้ร่วมกับข้อมูล Symbol**

```python
# ดึงราคาและคำนวณเป็นสกุลเงินของบัญชี
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# ใช้จำนวนหลักทศนิยมของ Symbol เพื่อจัดรูปแบบราคาให้ถูกต้อง
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 ดูเพิ่มเติม

- [get_bid](get_bid.md) — ดึงเฉพาะราคา BID
- [get_ask](get_ask.md) — ดึงเฉพาะราคา ASK
- [get_spread](get_spread.md) — ดึงเฉพาะ Spread
- [wait_for_price](wait_for_price.md) — รอรับการอัปเดตราคา โดยกำหนด timeout
