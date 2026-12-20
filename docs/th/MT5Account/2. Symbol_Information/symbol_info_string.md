# ดึง Property ชนิด String ของ Symbol

> **Request:** ดึงค่าของ Property ชนิด string ของ Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_string(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoString` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงค่า Property ชนิด string เพียงรายการเดียวของ Symbol เช่น DESCRIPTION, CURRENCY_BASE หรือ PATH
* **ใช้ทำไม** ใช้ดูข้อมูลข้อความของ Symbol เช่น รหัสสกุลเงิน คำอธิบาย และ metadata
* **ควรใช้เมื่อใด** หากต้องการหลาย Property ให้ใช้ `symbol_params_many()` แต่หากต้องการเพียงรายการเดียวให้ใช้เมธอดนี้

---

## 🎯 จุดประสงค์

ใช้เรียกดู Property ชนิด string ของ Symbol ที่ต้องการ:

* ดูคำอธิบายและชื่อที่ใช้แสดงของ Symbol
* ดูรหัสสกุลเงิน (base, profit และ margin)
* ตรวจสอบตำแหน่งและหมวดหมู่ของ Symbol
* ดูข้อมูลตลาดหลักทรัพย์และ ISIN
* ดูสูตรและ metadata ของ Symbol
* ตรวจสอบข้อมูลธนาคารและประเทศ

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_string - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**ข้อความ Request:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์   | ประเภท                             | คำอธิบาย                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | ชื่อ Symbol                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Property ที่ต้องการดึง (เช่น DESCRIPTION, PATH) |
| `deadline`    | `datetime` (optional)             | deadline สำหรับ gRPC call (datetime ตามเวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | event สำหรับยกเลิกการทำงาน |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์   | ประเภท     | ประเภท Python | คำอธิบาย                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | ค่าข้อความของ property นี้   |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolInfoStringData` ออบเจ็กต์ที่มีฟิลด์ `value` เก็บ Property ที่ร้องขอ

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้ระบุเส้นทาง enum แบบเต็มจากโมดูล market_info

### `SymbolInfoStringProperty`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | สินทรัพย์อ้างอิงของ Symbol |
| `SYMBOL_CATEGORY` | 1 | หมวดหมู่ของ Symbol |
| `SYMBOL_COUNTRY` | 2 | ประเทศของ Symbol |
| `SYMBOL_SECTOR_NAME` | 3 | ชื่อภาคธุรกิจ |
| `SYMBOL_INDUSTRY_NAME` | 4 | ชื่ออุตสาหกรรม |
| `SYMBOL_CURRENCY_BASE` | 5 | สกุลเงินหลัก |
| `SYMBOL_CURRENCY_PROFIT` | 6 | สกุลเงินที่ใช้คำนวณกำไร |
| `SYMBOL_CURRENCY_MARGIN` | 7 | สกุลเงินของ margin |
| `SYMBOL_BANK` | 8 | ธนาคารผู้ให้สภาพคล่อง |
| `SYMBOL_DESCRIPTION` | 9 | คำอธิบาย Symbol |
| `SYMBOL_EXCHANGE` | 10 | ชื่อตลาดหลักทรัพย์ |
| `SYMBOL_FORMULA` | 11 | สูตรสำหรับ Symbol ที่สร้างขึ้นเอง |
| `SYMBOL_ISIN` | 12 | รหัส ISIN |
| `SYMBOL_PAGE` | 13 | URL ของหน้าเว็บ |
| `SYMBOL_PATH` | 14 | ตำแหน่งของ Symbol ในโครงสร้างรายการ |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงคำอธิบาย Symbol
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"คำอธิบาย: {desc.value}")

# ดึงคู่สกุลเงิน
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"คู่สกุลเงิน: {base.value}/{profit.value}")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **การอ่านค่า:** ออบเจ็กต์ `SymbolInfoStringData` ที่ส่งกลับมามีฟิลด์ `.value` ซึ่งเก็บข้อความ
* **Property สกุลเงิน:** `CURRENCY_BASE`, `CURRENCY_PROFIT` และ `CURRENCY_MARGIN` จำเป็นต่อการคำนวณ margin และกำไร
* **รูปแบบตำแหน่ง:** `SYMBOL_PATH` ใช้ backslash คั่นแต่ละระดับ เช่น "Forex\Majors\EURUSD".
* **ค่าว่าง:** Property บางรายการอาจส่งกลับข้อความว่าง หาก broker ไม่ได้กำหนดค่าไว้
* **รหัส ISIN:** มีเฉพาะตราสาร เช่น หุ้นและพันธบัตร

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูคำอธิบายของ Symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงคำอธิบาย Symbol
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"คำอธิบาย: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) ดูสกุลเงินทั้งสามประเภท (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึงรหัสสกุลเงินทั้งสามประเภท
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"สกุลเงินของ XAUUSD:")
print(f"  สกุลเงินหลัก: {base.value}")      # XAU (Gold)
print(f"  สกุลเงินกำไร: {profit.value}")  # USD
print(f"  สกุลเงิน Margin: {margin.value}")  # USD
```

### 3) ดูตำแหน่งของ Symbol และแยกโครงสร้าง

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# แยกโครงสร้างตำแหน่ง
path = result.value
folders = path.split("\\")

print(f"ตำแหน่ง Symbol: {path}")
print(f"ลำดับชั้น: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) ดูรหัส ISIN ของหุ้น

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN ของ AAPL: {result.value}")
else:
    print("ไม่มีข้อมูล ISIN")
```

### 5) ดูชื่อตลาดหลักทรัพย์

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"ตลาดหลักทรัพย์: {result.value}")
```

### 6) แสดง metadata ของ Symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """แสดง metadata ชนิด string ของ Symbol อย่างครบถ้วน"""

    # ดึงคำอธิบาย
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # ดึงตำแหน่ง Symbol
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # ดึงสกุลเงิน
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadata ของ Symbol: {symbol}")
    print(f"  คำอธิบาย: {desc.value}")
    print(f"  เส้นทาง: {path.value}")
    print(f"  สกุลเงินหลัก: {base_curr.value}")
    print(f"  สกุลเงินกำไร: {profit_curr.value}")

# วิธีใช้
await display_symbol_metadata(account, "EURUSD")
```

### 7) ดึงข้อมูล Symbol พร้อมกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"คำอธิบาย: {result.value}")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double
* [symbol_info_integer](./symbol_info_integer.md) - ดู Property ชนิด integer
* [symbol_params_many](./symbol_params_many.md) - ดึงพารามิเตอร์ของ Symbol ทั้งหมดในครั้งเดียว
