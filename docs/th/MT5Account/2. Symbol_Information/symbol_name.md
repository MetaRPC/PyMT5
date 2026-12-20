# ดูชื่อ Symbol ตาม Index

> **Request:** ดึงชื่อ Symbol ตามตำแหน่ง index

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_name(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolName` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงชื่อ Symbol จากตำแหน่งตัวเลขของ Symbol นั้นในรายการ
* **ใช้ทำไม** ใช้ไล่ดู Symbol ตามลำดับและวนผ่าน Symbol ที่มีอยู่ในโค้ด
* **ควรใช้เมื่อใด** ใช้ร่วมกับ `symbols_total()` เพื่อวนดู Symbol ทั้งหมดหรือเฉพาะ Symbol ใน Market Watch

---

## 🎯 จุดประสงค์

ใช้ไล่ดูรายการ Symbol เพื่อ:

* วนผ่าน Symbol ที่มีอยู่ทั้งหมด
* ดู Symbol ใน Market Watch ตามตำแหน่ง
* สร้างรายการ Symbol ด้วยโค้ด
* ทำ UI สำหรับเลือก Symbol
* ดูว่ามีสินทรัพย์ใดให้เทรดบ้าง
* จับคู่ตำแหน่ง index กับชื่อ Symbol

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_name - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**ข้อความ Request:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (required)        | index ของ Symbol (เริ่มนับจาก 0)                |
| `selected`    | `bool` (required)       | `True` = เฉพาะ Market Watch, `False` = Symbol ที่มีอยู่ทั้งหมด |
| `deadline`    | `datetime` (optional)   | deadline สำหรับ gRPC call (datetime ตามเวลา UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์  | ประเภท     | ประเภท Python | คำอธิบาย                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | ชื่อ Symbol ที่ตำแหน่ง index ที่ระบุ |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolNameData` ออบเจ็กต์ที่มีฟิลด์ `name` ซึ่งเก็บชื่อ Symbol

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **การอ่านค่า:** ออบเจ็กต์ที่ส่งกลับมามีฟิลด์ `.name` ซึ่งเก็บชื่อ Symbol
* **ช่วง index:** index ที่ใช้ได้คือตั้งแต่ 0 ถึง `symbols_total() - 1` หากอยู่นอกช่วงจะเกิด error
* **เฉพาะที่เลือกหรือทั้งหมด:** ใช้ `selected=True` เพื่อดู Symbol ใน Market Watch และ `selected=False` เพื่อดู Symbol ทั้งหมดของ broker
* **ลำดับรายการ:** ลำดับ Symbol อาจเปลี่ยนได้ระหว่างการเรียก หากมีการแก้ไข Market Watch
* **Index เริ่มจากศูนย์:** Symbol แรกอยู่ที่ index 0 ไม่ใช่ 1
* **ใช้คู่กับ symbols_total:** เรียก `symbols_total()` ก่อนเสมอเพื่อดูช่วง index ที่ใช้ได้

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู Symbol ทั้งหมดใน Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """ดึงรายชื่อ Symbol ทั้งหมดใน Market Watch"""

    # ดูจำนวน Symbol ใน Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"พบ Symbol ใน Market Watch ทั้งหมด {total} รายการ")

    # วนดูและรวบรวมชื่อ Symbol ทั้งหมด
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# วิธีใช้
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Symbol ใน Market Watch: {mw_symbols}")
```

### 2) ดู Symbol ทั้งหมดที่ broker มีให้

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """ดึงรายชื่อ Symbol ทั้งหมดที่ broker มีให้"""

    # ดูจำนวน Symbol ทั้งหมด
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"พบ Symbol จาก broker ทั้งหมด {total} รายการ")

    # วนดูและรวบรวมชื่อ Symbol ทั้งหมด
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# วิธีใช้
all_symbols = await get_all_broker_symbols(account)
print(f"จำนวน Symbol ที่มี: {len(all_symbols)}")
```

### 3) แสดง Symbol 10 รายการแรกใน Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """แสดง Symbol N รายการแรกจาก Market Watch"""

    print(f"Symbol {count} รายการแรกใน Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] index {i}: {e}")
            break

# วิธีใช้
await print_first_symbols(account, count=10)
```

### 4) ค้นหา Symbol ที่ตรงกับรูปแบบที่กำหนด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """ค้นหา Symbol ที่ตรงกับข้อความที่กำหนด"""

    # ดูจำนวนทั้งหมด
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # ค้นหา Symbol ที่ตรงกัน
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# วิธีใช้
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"พบ Symbol ที่มี 'USD' อยู่ในชื่อ {len(usd_symbols)} รายการ: {usd_symbols}")
```

### 5) เปรียบเทียบ Symbol ใน Market Watch กับ Symbol ทั้งหมด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """เปรียบเทียบ Symbol ใน Market Watch กับ Symbol ทั้งหมด"""

    # ดึง Symbol ใน Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # ดึง Symbol ทั้งหมดจาก broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"สถิติ Symbol:")
    print(f"  Market Watch: {mw_total} Symbol")
    print(f"  Symbol ทั้งหมดที่ broker มี: {all_total} รายการ")
    print(f"  อยู่นอก Market Watch: {all_total - mw_total} Symbol")

# วิธีใช้
await compare_symbol_lists(account)
```

### 6) ดึงรายชื่อ Symbol พร้อมจัดการ error

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """ดึง Symbol พร้อมจัดการ error อย่างรัดกุม"""

    symbols = []

    try:
        # ดูจำนวนทั้งหมด
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # วนดูรายการพร้อมจัดการ error
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"เกิด error ขณะดึง Symbol ที่ index {i}: {e}")
                # ไปยัง Symbol ถัดไป
                continue

        print(f"ดึงข้อมูลสำเร็จ {len(symbols)} จากทั้งหมด {total} Symbol")

    except Exception as e:
        print(f"เกิด error ขณะดูจำนวน Symbol: {e}")

    return symbols

# วิธีใช้
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) ดึงชื่อ Symbol พร้อมกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# กำหนด deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Symbol แรก: {symbol_data.name}")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 8) สร้าง dictionary ของ Symbol พร้อม metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """สร้าง dictionary เพื่อจับคู่ index กับข้อมูล Symbol"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # ดึงข้อมูลเพิ่มเติม
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# วิธีใช้
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (จำนวนหลักทศนิยม={info['digits']})")
```

---

## 📚 ดูเพิ่มเติม

* [symbols_total](./symbols_total.md) - ดูจำนวน Symbol ทั้งหมด (ควรเรียกก่อนใช้ symbol_name)
* [symbol_exist](./symbol_exist.md) - ตรวจสอบว่ามี symbol ที่ระบุหรือไม่
* [symbol_select](./symbol_select.md) - เพิ่มหรือนำ symbol ออกจาก Market Watch
