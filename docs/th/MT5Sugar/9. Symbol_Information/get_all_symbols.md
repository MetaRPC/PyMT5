# ดึงรายชื่อ Symbol ทั้งหมด (`get_all_symbols`)

> **เมธอด Sugar:** ส่งคืนรายชื่อ Symbol ที่พร้อมใช้งานสำหรับการเทรด

**ข้อมูล API:**

* **เมธอด:** `sugar.get_all_symbols()`
* **ค่าที่คืน:** รายชื่อ Symbol ในรูปแบบ string
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 พารามิเตอร์ขาเข้า

ไม่ต้องระบุพารามิเตอร์

---

## ค่าที่ส่งกลับ

| Type | คำอธิบาย |
|------|-------------|
| `List[str]` | รายชื่อ symbol ทั้งหมดที่ใช้งานได้ (เช่น ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ดึงรายชื่อ symbol ทั้งหมดที่โบรกเกอร์มีให้ใช้งาน
- ดึงข้อมูลเป็นชุดพร้อมแบ่งหน้าอย่างมีประสิทธิภาพ
- ส่งคืนครั้งละ 100 symbol ต่อหน้า
- มีประสิทธิภาพกว่าการเรียกดูทีละ symbol

**พฤติกรรมหลัก:**

- จัดการแบ่งหน้าให้อัตโนมัติ
- ส่งคืน symbol ทั้งหมด ไม่ใช่เฉพาะรายการที่มองเห็น
- ดึงข้อมูล 100 symbol ต่อ request
- อาจส่งคืนข้อมูลหลายร้อย symbol
- ส่งคืนเฉพาะชื่อ symbol ไม่รวมรายละเอียดทั้งหมด

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.get_all_symbols()
    ↓ วนดึงข้อมูลแบบแบ่งหน้า หน้าละ 100 รายการ
    ↓ เรียกใช้
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ เรียกใช้
MT5Account.symbol_params_many()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ ไปยัง MT5 Terminal
    ↓ ดึงชื่อ Symbol จาก SymbolParams
```

**ลำดับการเรียก:**

1. Sugar เริ่มวนดึงข้อมูลแบบแบ่งหน้า (page=1, size=100)
2. Sugar เรียก Service.get_symbol_params_many() โดยไม่กำหนดตัวกรอง
3. Service ส่งต่อ request ไปยัง Account.symbol_params_many()
4. Account ส่ง gRPC request ไปยัง terminal
5. Sugar ดึงชื่อออกจาก SymbolParams แต่ละรายการ
6. ทำต่อไปทีละหน้าจนกว่าจะดึง symbol ครบทั้งหมด
7. ส่งคืนรายชื่อ symbol ทั้งหมด

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## ควรใช้เมื่อใด

**ใช้ `get_all_symbols()` เมื่อ:**

- สร้าง UI สำหรับเลือก symbol
- สแกนหาโอกาสจาก symbol ทั้งหมด
- ตรวจสอบรายชื่อ symbol
- ค้นหา instrument ที่มีให้ใช้งาน
- ทำฟีเจอร์เติมชื่อ symbol อัตโนมัติ

**ไม่ควรใช้เมื่อ:**

- ต้องใช้เพียงบาง symbol ที่ระบุไว้แน่นอน
- ต้องการเฉพาะคู่ Forex (ใช้วิธีกรองรายการ)
- ต้องการรายละเอียด symbol ทั้งหมด (ใช้ `get_symbol_info()`)
- ตรวจสอบว่า symbol เดียวมีอยู่หรือไม่ (ใช้ `is_symbol_available()`)

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: แสดงรายชื่อ Symbol ที่ใช้งานได้ทั้งหมด

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงรายชื่อ symbol ทั้งหมด
    symbols = await sugar.get_all_symbols()

    print(f"มี symbol ที่ใช้งานได้ทั้งหมด: {len(symbols)}")
    print(f"10 symbol แรก: {symbols[:10]}")

# Output:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### ตัวอย่างที่ 2: ค้นหาเฉพาะคู่ Forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงรายชื่อ symbol ทั้งหมด
    all_symbols = await sugar.get_all_symbols()

    # รหัสสกุลเงิน Forex ที่ใช้กันทั่วไป
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # กรองคู่ Forex โดยให้ทั้งสองสกุลเงินอยู่ในรายการที่กำหนด
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"จำนวนคู่ Forex: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### ตัวอย่างที่ 3: ค้นหา Symbol ที่ต้องการ

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ดึงรายชื่อ symbol ทั้งหมด
    all_symbols = await sugar.get_all_symbols()

    # ค้นหา symbol ของทองคำ
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"symbol ทองคำ: {gold_symbols}")

    # ค้นหาคู่ที่มี EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"คู่ EUR ({len(eur_pairs)}): {eur_pairs}")

    # ค้นหา Cryptocurrency
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"สินทรัพย์คริปโต: {crypto}")
```

---

## error ที่พบบ่อย

**ข้อควรระวังที่ 1: คาดว่าผลลัพธ์จะเรียงลำดับแล้ว**
```python
# รายชื่อ symbol อาจไม่ได้เรียงตามตัวอักษร
symbols = await sugar.get_all_symbols()
# ลำดับขึ้นอยู่กับผลลัพธ์ที่โบรกเกอร์ส่งกลับมา
```

**วิธีแก้:** หากจำเป็น ให้เรียงลำดับด้วยตนเอง
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**ข้อควรระวังที่ 2: ไม่เก็บผลลัพธ์ไว้ใน cache**
```python
# การดึง symbol ทั้งหมดซ้ำหลายครั้งทำให้ทำงานช้า
for i in range(10):
    symbols = await sugar.get_all_symbols()  # ทำงานช้า!
    # นำ symbol ไปใช้งาน
```

**วิธีแก้:** เก็บรายชื่อไว้ใน cache
```python
# ดึงข้อมูลเพียงครั้งเดียว
symbols_cache = await sugar.get_all_symbols()

# ใช้รายการที่เก็บไว้ใน cache
for i in range(10):
    # ใช้ symbols_cache
    pass
```

**error ที่ 3: คิดว่า symbol ทุกตัวซื้อขายได้**
```python
# ในขณะนั้นอาจมีบาง symbol ที่ซื้อขายไม่ได้
symbols = await sugar.get_all_symbols()

# บางรายการอาจถูกปิดใช้งานหรือมีข้อจำกัด
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # อาจส่งคำสั่งไม่สำเร็จ!
```

**วิธีแก้:** ตรวจสอบก่อนว่า symbol ซื้อขายได้หรือไม่
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # ตรวจสอบความพร้อมใช้งาน
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # ตอนนี้จึงค่อยส่งคำสั่งซื้อขาย
        pass
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: เก็บ symbol ใน cache พร้อม TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """ดึงรายชื่อ symbol โดยใช้ cache อายุ 1 ชั่วโมง"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# วิธีใช้
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**เคล็ดลับที่ 2: จัดกลุ่ม symbol ตามประเภท**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """จัดกลุ่ม symbol ตามหมวดหมู่"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['โลหะ'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # น่าจะเป็นคู่ Forex
            groups['Forex'].append(symbol)
        else:
            groups['อื่น ๆ'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbol")
```

**เคล็ดลับที่ 3: ทำระบบเติมชื่อ symbol อัตโนมัติ
```python
async def autocomplete_symbol(prefix: str):
    """เติมชื่อ symbol ให้สมบูรณ์โดยอัตโนมัติ"""
    all_symbols = await sugar.get_all_symbols()

    # ค้นหารายการที่ตรงกัน
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # ส่งกลับรายการที่ตรงกัน 10 รายการแรก

# วิธีใช้
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 ดูเพิ่มเติม

- [get_symbol_info](get_symbol_info.md) - ดูพารามิเตอร์ symbol ทั้งหมด
- [is_symbol_available](is_symbol_available.md) - ตรวจสอบว่ามี symbol อยู่หรือไม่
- [get_symbol_digits](get_symbol_digits.md) - ดูจำนวนหลักทศนิยมของราคา symbol
