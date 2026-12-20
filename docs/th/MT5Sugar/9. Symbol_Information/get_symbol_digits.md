# ดูจำนวนหลักทศนิยมของราคา Symbol (`get_symbol_digits`)

> **เมธอด Sugar:** ส่งคืนจำนวนหลักทศนิยมของราคา Symbol

**ข้อมูล API:**

* **เมธอด:** `sugar.get_symbol_digits(symbol)`
* **ค่าที่คืน:** จำนวนหลักหลังจุดทศนิยม (integer)
* **ระดับ API:** สูง (MT5Sugar)

---

## รูปแบบเมธอด

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | จำนวนหลักทศนิยม (เช่น EURUSD ใช้ 5 หลัก, USDJPY ใช้ 3 หลัก และ XAUUSD ใช้ 2 หลัก) |

---

## 🏛️ สิ่งสำคัญ

**การทำงาน:**

- ดูความละเอียดทศนิยมของราคา symbol
- จำเป็นสำหรับการจัดรูปแบบราคา
- ใช้ในการคำนวณราคา
- ค่าจะแตกต่างกันตามโบรกเกอร์

**พฤติกรรมหลัก:**

- คู่ Forex หลักมักใช้ 5 หลัก (EURUSD: 1.08432)
- คู่เงิน JPY มักใช้ 3 หลัก (USDJPY: 149.385)
- โลหะมักใช้ 2 หลัก (XAUUSD: 2043.50)
- จำเป็นสำหรับการแสดงราคาให้ถูกต้อง
- ใช้ในการปัดเศษตัวเลข

---

## ⚡ เบื้องหลังการทำงาน

```
MT5Sugar.get_symbol_digits()
    ↓ เรียกใช้
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ เรียกใช้
MT5Account.symbol_info_integer()
    ↓ ส่งผ่าน gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ ไปยัง MT5 Terminal
    ↓ ส่งคืนจำนวนหลักทศนิยม
```

**ลำดับการเรียก:**

1. Sugar เรียก Service.get_symbol_integer() โดยใช้ property SYMBOL_DIGITS
2. Service ส่งต่อ request ไปยัง Account.symbol_info_integer()
3. Account ส่ง gRPC request พร้อมค่า property enum
4. Terminal ดึงจำนวนหลักทศนิยมของ symbol
5. ส่งคืนค่า integer ซึ่งระบุจำนวนหลักทศนิยม

**ไฟล์ที่เกี่ยวข้อง:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ควรใช้เมื่อใด

**ใช้ `get_symbol_digits()` เมื่อ:**

- จัดรูปแบบราคาสำหรับแสดงผล
- ปัดราคาให้ได้จำนวนหลักที่ถูกต้อง
- คำนวณส่วนต่างของราคา
- บันทึกราคาใน log
- ตรวจสอบค่าราคาที่ป้อนเข้ามา

**ไม่ควรใช้เมื่อ:**

- มี SymbolInfo อยู่แล้ว (ใช้ info.digits)
- ใช้ symbol ที่กำหนดไว้ตายตัวและทราบจำนวนหลักอยู่แล้ว
- ไม่จำเป็นต้องจัดรูปแบบราคาอย่างละเอียด
- กำลังจัดการ volume ไม่ใช่ราคา

---

## 🔗 ตัวอย่าง

### ตัวอย่างที่ 1: จัดรูปแบบราคาให้ถูกต้อง

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # ดูจำนวนหลักทศนิยม
        digits = await sugar.get_symbol_digits(symbol)

        # ดูราคาปัจจุบัน
        bid = await sugar.get_bid(symbol)

        # จัดรูปแบบให้มีความละเอียดถูกต้อง
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} หลัก)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### ตัวอย่างที่ 2: ปัดราคาให้ได้จำนวนหลักที่ถูกต้อง

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ผู้ใช้คำนวณราคาเอง
    calculated_price = 1.084567890123  # มีหลักทศนิยมมากเกินไป

    # ดูจำนวนหลักทศนิยมที่ถูกต้อง
    digits = await sugar.get_symbol_digits(symbol)

    # ปัดให้ได้จำนวนหลักที่ถูกต้อง
    valid_price = round(calculated_price, digits)

    print(f"ราคาที่คำนวณได้: {calculated_price}")
    print(f"หลังปัดเศษ ({digits} หลัก): {valid_price:.{digits}f}")

    # ตอนนี้จึงนำไปใช้ในคำสั่งซื้อขายได้อย่างปลอดภัย
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### ตัวอย่างที่ 3: คำนวณมูลค่า Pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ดูราคาสองค่า
    price1 = 1.08432
    price2 = 1.08567

    # ดูจำนวนหลักทศนิยมเพื่อกำหนดขนาด pip
    digits = await sugar.get_symbol_digits(symbol)

    # คำนวณส่วนต่าง
    diff = abs(price2 - price1)

    # แปลงเป็น pips ตามจำนวนหลักทศนิยม
    if digits == 5 or digits == 3:
        # ราคา 5 หลัก: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # ราคา 4 หลัก: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} หลัก):")
    print(f"ราคา 1: {price1:.{digits}f}")
    print(f"ราคา 2: {price2:.{digits}f}")
    print(f"ส่วนต่าง: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## error ที่พบบ่อย

**error ที่ 1: กำหนดจำนวนหลักทศนิยมตายตัว**
```python
# ข้อผิดพลาด: จำนวนหลักทศนิยมอาจแตกต่างกันตามโบรกเกอร์
price = 1.08432
formatted = f"{price:.5f}"  # สมมติว่ามี 5 หลักทศนิยม

# ใช้ได้กับบางโบรกเกอร์ แต่อาจใช้ไม่ได้กับโบรกเกอร์อื่น
```

**วิธีแก้:** ดึงค่าจากระบบทุกครั้ง
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**error ที่ 2: สับสนระหว่าง digits กับ point**
```python
# ข้อผิดพลาด: digits ไม่ใช่ค่า point
digits = await sugar.get_symbol_digits("EURUSD")  # ส่งคืนค่า 5

# ค่านี้ไม่ใช่ค่าเดียวกับ point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**วิธีแก้:** ใช้ SymbolInfo เพื่อดูค่า point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**error ที่ 3: ใช้ตัวคั่นทศนิยมไม่ถูกต้อง**
```python
# locale ของระบบอาจใช้จุลภาคเป็นตัวคั่นทศนิยม
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # บาง locale อาจแสดงเป็น "1,08432"

# MT5 ต้องใช้จุด ไม่ใช่จุลภาค
```

**วิธีแก้:** บังคับใช้จุดเป็นตัวคั่นทศนิยม
```python
# ใช้จุดสำหรับ MT5 เสมอ
formatted = f"{price:.{digits}f}".replace(',', '.')

# หรือระบุรูปแบบอย่างชัดเจน
formatted = "{:.{}f}".format(price, digits)
```

---

## เคล็ดลับ

**เคล็ดลับที่ 1: ฟังก์ชันช่วยจัดรูปแบบราคา**
```python
async def format_price(sugar, symbol, price):
    """จัดรูปแบบราคาโดยใช้ความละเอียดที่ถูกต้องสำหรับ symbol"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# วิธีใช้
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"ราคา BID: {formatted}")
```

**เคล็ดลับที่ 2: ฟังก์ชันตรวจสอบราคา**
```python
async def validate_price_precision(sugar, symbol, price):
    """ตรวจสอบว่าราคามีจำนวนหลักทศนิยมถูกต้องหรือไม่"""
    digits = await sugar.get_symbol_digits(symbol)

    # ปัดให้ได้จำนวนหลักที่ถูกต้อง
    rounded = round(price, digits)

    # ตรวจสอบว่าค่ามีการเปลี่ยนแปลงหรือไม่
    if rounded != price:
        print(f"คำเตือน: ราคา {price} ถูกปัดเป็น {rounded:.{digits}f}")
        return rounded

    return price

# วิธีใช้
price = 1.084567890  # มีหลักทศนิยมมากเกินไป
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**เคล็ดลับที่ 3: ตารางราคาหลาย symbol**
```python
async def price_table(sugar, symbols):
    """แสดงราคาที่จัดรูปแบบแล้วของหลาย symbol"""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# วิธีใช้
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 ดูเพิ่มเติม

- [get_symbol_info](get_symbol_info.md) - ดูข้อมูล symbol ทั้งหมด รวมถึงจำนวนหลักทศนิยม
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - ดูราคา BID ปัจจุบัน
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - ดูราคา ASK ปัจจุบัน
