# ดึง Property ชนิด Integer ของ Symbol

> **Request:** ดึงค่าของ Property ชนิด integer ของ Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_integer(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoInteger` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงค่า Property ชนิด integer เพียงรายการเดียวของ Symbol เช่น DIGITS, SPREAD หรือ TRADE_MODE
* **ใช้ทำไม** ใช้ดู Property ชนิด integer ที่ต้องการ โดยไม่ต้องดึงข้อมูล Symbol ทั้งหมด
* **ควรใช้เมื่อใด** หากต้องการหลาย Property ให้ใช้ `symbol_params_many()` แต่หากต้องการเพียงรายการเดียวให้ใช้เมธอดนี้

---

## 🎯 จุดประสงค์

ใช้เรียกดู Property ชนิด integer ของ Symbol ที่ต้องการ:

* ดูจำนวนหลักทศนิยมของราคา Symbol
* ตรวจสอบ Spread ปัจจุบันในหน่วย point
* ดูโหมดการเทรดและโหมดการส่งคำสั่ง
* ดูเวลาเริ่มต้นและวันหมดอายุ
* ตรวจสอบพารามิเตอร์ปริมาณ
* ดูระดับ Stop และ Freeze ของการเทรด
* ดูการตั้งค่าการคิด Swap ข้ามวัน
* ตรวจสอบประเภทคำสั่งและโหมดการจับคู่คำสั่ง

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_integer - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**ข้อความ Request:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์   | ประเภท                              | คำอธิบาย                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | ชื่อ Symbol                              |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Property ที่ต้องการดึง (เช่น DIGITS, SPREAD) |
| `deadline`    | `datetime` (optional)             | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์   | ประเภท    | ประเภท Python | คำอธิบาย                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | ค่าจำนวนเต็มของ Property             |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืนออบเจ็กต์ `SymbolInfoIntegerData` ซึ่งมีฟิลด์ `value` เก็บค่า Property ที่ร้องขอ

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้ระบุเส้นทาง enum แบบเต็มจากโมดูล market_info

### `SymbolInfoIntegerProperty`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

### สถานะและการแสดงผลของ Symbol

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | แฟล็กแสดงว่ามี Symbol อยู่ |
| `SYMBOL_SELECT` | 7 | Symbol ถูกเลือกใน Market Watch |
| `SYMBOL_VISIBLE` | 8 | Symbol แสดงอยู่ใน Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | ความล่าช้าของการสมัครรับข้อมูล |
| `SYMBOL_CUSTOM` | 3 | แฟล็กแสดงว่าเป็น Symbol ที่สร้างขึ้นเอง |
| `SYMBOL_BACKGROUND_COLOR` | 4 | สีพื้นหลัง |
| `SYMBOL_CHART_MODE` | 5 | โหมดกราฟ |

### การจัดหมวดหมู่

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | ภาคธุรกิจ |
| `SYMBOL_INDUSTRY` | 2 | อุตสาหกรรม |

### เวลาและความละเอียดของราคา

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | เวลาของราคาเสนอซื้อขายล่าสุด |
| `SYMBOL_TIME_MSC` | 16 | เวลาของราคาเสนอซื้อขายล่าสุด in milliseconds |
| `SYMBOL_DIGITS` | 17 | จำนวนหลักหลังจุดทศนิยม |
| `SYMBOL_START_TIME` | 23 | เวลาเริ่มต้นของ Symbol |
| `SYMBOL_EXPIRATION_TIME` | 24 | วันหมดอายุของ Symbol |

### Spread และปริมาณ

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | ค่า Spread ในหน่วย point |
| `SYMBOL_SPREAD_FLOAT` | 18 | แฟล็กแสดงว่า Spread เป็นแบบลอยตัว |
| `SYMBOL_VOLUME` | 12 | ปริมาณของดีลล่าสุด |
| `SYMBOL_VOLUMEHIGH` | 13 | ปริมาณสูงสุดของวัน |
| `SYMBOL_VOLUMELOW` | 14 | ปริมาณต่ำสุดของวัน |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | จำนวนรายการสูงสุดที่แสดงใน DOM |

### ข้อมูล Session

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | จำนวนดีลใน session ปัจจุบัน |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | จำนวนคำสั่งซื้อ |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | จำนวนคำสั่งขาย |

### Property ด้านการเทรด

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | โหมดคำนวณราคาสัญญา |
| `SYMBOL_TRADE_MODE` | 22 | โหมดการเทรดที่อนุญาตสำหรับ Symbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | ระยะห่างขั้นต่ำของ Stop |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | ระยะห่างที่ระงับการดำเนินการเทรด |
| `SYMBOL_TRADE_EXEMODE` | 27 | โหมดการดำเนินการดีล |

### โหมดคำสั่งและการหมดอายุ

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | แฟล็กของโหมดหมดอายุที่อนุญาต |
| `SYMBOL_FILLING_MODE` | 32 | แฟล็กของโหมดการจับคู่คำสั่งที่อนุญาต |
| `SYMBOL_ORDER_MODE` | 33 | แฟล็กของประเภทคำสั่งที่อนุญาต |
| `SYMBOL_ORDER_GTC_MODE` | 34 | โหมดหมดอายุของ pending order แบบ GTC |

### Swap และ Margin

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | รูปแบบการคำนวณ Swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | วันที่คิด Swap 3 วัน |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | คำนวณ margin สำหรับ hedge โดยใช้ position ฝั่งที่ใหญ่กว่า |

### Options

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | ประเภท Option |
| `SYMBOL_OPTION_RIGHT` | 36 | สิทธิของ Option (Call/Put) |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดูจำนวนหลักทศนิยมของ Symbol
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"จำนวนหลักทศนิยม: {digits_data.value}")

# ตรวจสอบ Spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **การอ่านค่า:** ออบเจ็กต์ `SymbolInfoIntegerData` ที่ส่งกลับมามีฟิลด์ `.value` ซึ่งเก็บค่าจำนวนเต็ม
* **โหมดการเทรด:** Property นี้ส่งกลับค่า integer flag ดูความหมายของแต่ละ flag ได้ในเอกสาร MT5
* **Timestamp:** Property TIME และ TIME_MSC ส่งกลับค่า Unix timestamp ในหน่วยวินาทีหรือมิลลิวินาที
* **หน่วยของ Spread:** `SYMBOL_SPREAD` ส่งกลับค่า Spread เป็น point ไม่ใช่ pip
* **Boolean flag:** Property เช่น `SYMBOL_EXIST`, `SYMBOL_SELECT` และ `SYMBOL_VISIBLE` จะส่งกลับค่า 0 หรือ 1

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูจำนวนหลักทศนิยมและ Spread ของ Symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดูจำนวนหลักทศนิยม
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"จำนวนหลักทศนิยม: {result.value}")  # Output: Digits: 5

# ดู Spread ในหน่วย point
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) ตรวจสอบว่าเลือก Symbol ไว้ใน Market Watch หรือไม่

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("พบ Symbol ใน Market Watch")
else:
    print("ไม่พบ Symbol ใน Market Watch")
```

### 3) ดูโหมดการเทรด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# แปลงค่าเป็นชื่อโหมดการเทรด
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"เทรด mode: {mode_name} (value: {result.value})")
```

### 4) ดู Timestamp ของราคาเสนอซื้อขายล่าสุด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# ดู timestamp ในหน่วยวินาที
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# แปลงเป็น datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"เวลาราคาเสนอซื้อขายล่าสุด: {quote_time}")

# หรือดู timestamp ในหน่วยมิลลิวินาที
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"เวลาราคาเสนอซื้อขายล่าสุด (ละเอียดระดับ ms): {quote_time_msc}")
```

### 5) ตรวจสอบระดับ Stop ก่อนส่งคำสั่ง

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"ระยะ Stop ขั้นต่ำ: {stops_level} points")
print(f"SL/TP ต้องห่างจากราคาปัจจุบันอย่างน้อย {stops_level} points")
```

### 6) ดูระดับ Freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"ระดับ Freeze: {freeze_level} points")
    print(f"แก้ไขคำสั่งไม่ได้เมื่อราคาอยู่ในระยะ {freeze_level} points")
else:
    print("ไม่ได้กำหนดระดับ Freeze")
```

### 7) ตรวจสอบประเภทคำสั่งที่อนุญาต

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# หรือDER_MODE เป็น bitfield
order_flags = result.value

# ตรวจสอบประเภทคำสั่งที่ระบุ (ตัวอย่างค่า flag)
if order_flags & 1:
    print("อนุญาตคำสั่ง Market")
if order_flags & 2:
    print("อนุญาตคำสั่ง Limit")
if order_flags & 4:
    print("อนุญาตคำสั่ง Stop")
if order_flags & 8:
    print("อนุญาตคำสั่ง Stop Limit")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double
* [symbol_info_string](./symbol_info_string.md) - ดู Property ชนิด string
* [symbol_params_many](./symbol_params_many.md) - ดึงพารามิเตอร์ของ Symbol ทั้งหมดในครั้งเดียว
