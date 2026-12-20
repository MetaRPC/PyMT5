# ตรวจสอบว่า Symbol ใช้งานได้หรือไม่ (`is_symbol_available`)

> **เมธอด Sugar:** ตรวจสอบว่า Symbol มีอยู่และพร้อมให้เทรดหรือไม่

**ข้อมูล API:**

* **เมธอด:** `sugar.is_symbol_available(symbol)`
* **ค่าที่คืน:** Boolean ระบุว่ามี symbol อยู่หรือไม่
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 พารามิเตอร์ขาเข้า

| พารามิเตอร์ | Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ใช่ | - | symbol ที่ต้องการตรวจสอบ (เช่น "EURUSD") |

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `bool` | `True` หากมี symbol และพร้อมใช้งาน มิฉะนั้นเป็น `False` |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ตรวจสอบว่าโบรกเกอร์มี symbol นี้หรือไม่
- ตรวจสอบว่า symbol พร้อมใช้งานในขณะนั้นหรือไม่
- ตรวจสอบได้รวดเร็วก่อนซื้อขาย
- ส่งคืนค่า boolean (True/False)

**พฤติกรรมหลัก:**

- ส่งคืน False หากไม่มี symbol ดังกล่าว
- ส่งคืน False หากปิดใช้งาน symbol
- ชื่อ symbol แยกตัวพิมพ์เล็กและใหญ่
- ตรวจสอบ request เดียวได้รวดเร็ว (ไม่ใช่การดึงข้อมูลเป็นชุด)
- ไม่ได้ตรวจสอบว่า symbol ซื้อขายได้หรือไม่ ตรวจเพียงว่ามี symbol อยู่หรือไม่

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.is_symbol_available()
    ↓ เรียกใช้
MT5Service.symbol_exist(symbol)
    ↓ เรียกใช้
MT5Account.symbol_exist()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ ไปยัง MT5 Terminal
    ↓ ส่งคืนผลลัพธ์ในรูปแบบ (exists: bool, _)
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.symbol_exist() พร้อมชื่อ symbol
2. Service ส่งต่อ request ไปยัง Account.symbol_exist()
3. Account ส่ง gRPC request ไปยัง terminal
4. Terminal ตรวจสอบว่ามี symbol หรือไม่
5. ส่งคืน tuple (exists: bool, unknown)
6. Sugar ดึงค่า exists แล้วส่งกลับเป็น boolean

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## ควรใช้เมื่อใด

**ใช้ `is_symbol_available()` เมื่อ:**

- ตรวจสอบข้อมูลที่ผู้ใช้ป้อนก่อนซื้อขาย
- ตรวจสอบว่ามี symbol ก่อนดึงข้อมูล
- ป้องกัน error ในลูปซื้อขาย
- ตรวจสอบ symbol ในการตั้งค่า
- สร้างแอปพลิเคชันซื้อขายที่ปลอดภัย

**ไม่ควรใช้เมื่อ:**

- ทราบอยู่แล้วว่ามี symbol (ข้ามการตรวจสอบได้)
- ต้องการข้อมูล symbol ทั้งหมด (ใช้ `get_symbol_info()`)
- ต้องการแสดงรายชื่อ symbol ทั้งหมด (ใช้ `get_all_symbols()`)
- กำหนด symbol ไว้ตายตัวและทราบว่าใช้ได้แน่นอน

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: ตรวจสอบ Symbol ก่อนซื้อขาย

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ตรวจสอบว่ามี symbol หรือไม่
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} พร้อมใช้งาน")

        # สามารถส่งคำสั่งซื้อขายได้อย่างปลอดภัย
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"ส่งคำสั่งแล้ว: {ticket}")
    else:
        print(f"{symbol} ไม่มีให้ใช้งานกับโบรกเกอร์นี้")

# Output:
# EURUSD is available
# Order placed: 123456789
```

### ตัวอย่างที่ 2: ตรวจสอบข้อมูลที่ผู้ใช้ป้อน

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # รับชื่อ symbol จากผู้ใช้
    user_symbol = input("ป้อน symbol: ").upper()

    # ตรวจสอบ
    if not await sugar.is_symbol_available(user_symbol):
        print(f"error: '{user_symbol}' ไม่มีให้ใช้งาน")
        print("โปรดตรวจสอบชื่อ symbol แล้วลองอีกครั้ง")
        return

    # ดำเนินการต่อเมื่อ symbol ใช้ได้
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# ตัวอย่างการโต้ตอบ:
# ป้อน symbol: FAKEUSD
# error: 'FAKEUSD' ไม่มีให้ใช้งาน
# โปรดตรวจสอบชื่อ symbol แล้วลองอีกครั้ง
```

### ตัวอย่างที่ 3: ตรวจสอบรายชื่อ Symbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # รายชื่อ symbol ที่ผู้ใช้ติดตาม
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # ตรวจสอบ symbol ทั้งหมด
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"symbol ที่ใช้ได้ ({len(valid_symbols)}): {valid_symbols}")
    print(f"symbol ที่ใช้ไม่ได้ ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## error ที่พบบ่อย

**error ที่ 1: ไม่คำนึงถึงตัวพิมพ์เล็กและใหญ่**
```python
# ข้อผิดพลาด: ตัวพิมพ์เล็กและใหญ่ในชื่อ symbol มีผล
exists = await sugar.is_symbol_available("eurusd")
# ส่งคืน False หากโบรกเกอร์ใช้ชื่อ "EURUSD"
```

**วิธีแก้:** ใช้ตัวพิมพ์ใหญ่เสมอ
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**error ที่ 2: คิดว่าใช้งานได้หมายถึงซื้อขายได้ด้วย**
```python
# มี symbol อยู่ แต่อาจยังซื้อขายไม่ได้ในขณะนั้น
if await sugar.is_symbol_available("EURUSD"):
    # มี symbol อยู่ แต่อาจเกิดกรณีต่อไปนี้:
    # - ตลาดปิด
    # - ปิดการซื้อขาย
    # - Margin ไม่เพียงพอ
    await sugar.buy_market("EURUSD", volume=0.1)  # คำสั่งอาจยังไม่สำเร็จ
```

**วิธีแก้:** จัดการ error จากการซื้อขายแยกต่างหาก
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"ส่งคำสั่งซื้อขายไม่สำเร็จ: {e}")
```

**error ที่ 3: ตรวจสอบก่อนทุกการทำงาน
```python
# การตรวจสอบซ้ำซ้อน
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # ตรวจสอบให้แล้ว

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # ตรวจสอบให้แล้ว
```

**วิธีแก้:** ตรวจสอบครั้งเดียวแล้วดำเนินการต่อ
```python
# ตรวจสอบเพียงครั้งเดียว
if await sugar.is_symbol_available("EURUSD"):
    # จากนั้นจึงเรียกเมธอดอื่นต่อได้
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ตรวจสอบพร้อมใช้ symbol สำรอง**
```python
async def get_symbol_with_fallback(primary, fallback):
    """ลองใช้ symbol หลัก และเปลี่ยนไปใช้ symbol สำรองหากไม่พร้อมใช้งาน"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} ไม่มีให้ใช้ จึงใช้ {fallback}")
        return fallback
    else:
        raise ValueError(f"ไม่พบทั้ง {primary} และ {fallback} ที่ใช้งานได้")

# วิธีใช้
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**เคล็ดลับที่ 2: ฟังก์ชันช่วยตรวจสอบหลาย symbol**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """ตรวจสอบ symbol หลายรายการอย่างมีประสิทธิภาพ"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# วิธีใช้
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"symbol ที่ใช้ได้: {valid}")
print(f"symbol ที่ใช้ไม่ได้: {invalid}")
```

**เคล็ดลับที่ 3: ฟังก์ชันดึงข้อมูล symbol อย่างปลอดภัย**
```python
async def get_symbol_info_safe(symbol: str):
    """ดึงข้อมูล symbol หลังตรวจสอบว่ามีอยู่"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not ที่ใช้งานได้")

    return await sugar.get_symbol_info(symbol)

# วิธีใช้
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"ได้รับข้อมูล: {info.name}")
except ValueError as e:
    print(f"error: {e}")
```

---

## 📚 ดูเพิ่มเติม

- [get_symbol_info](get_symbol_info.md) - ดูข้อมูล symbol ทั้งหมด
- [get_all_symbols](get_all_symbols.md) - แสดงรายชื่อ symbol ทั้งหมดที่ใช้งานได้
- [get_symbol_digits](get_symbol_digits.md) - ดูจำนวนหลักทศนิยม
