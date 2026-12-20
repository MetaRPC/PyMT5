# ตรวจสอบว่ามี Symbol อยู่หรือไม่

> **Request:** ตรวจสอบว่ามี Symbol ตามชื่อที่ระบุอยู่บนแพลตฟอร์มเทรดหรือไม่

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_exist(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolExist` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ตรวจสอบว่ามี Symbol อยู่หรือไม่ และเป็น Symbol มาตรฐานหรือ Symbol ที่สร้างขึ้นเอง
* **ใช้ทำไม** ตรวจสอบชื่อ Symbol ก่อนเทรดหรือเรียกดูข้อมูล
* **ควรใช้เมื่อใด** เรียกใช้ก่อนเทรดหรือสมัครรับข้อมูลของ Symbol

---

## 🎯 จุดประสงค์

ใช้ตรวจสอบ Symbol ในกรณีต่อไปนี้:

* ตรวจสอบว่ามี Symbol อยู่บนแพลตฟอร์มหรือไม่
* แยก Symbol มาตรฐานออกจาก Symbol ที่สร้างขึ้นเอง
* ตรวจสอบชื่อ Symbol ที่ผู้ใช้ป้อน
* ป้องกัน error เมื่อเรียกดูข้อมูลของ Symbol ที่ไม่มีอยู่
* ตรวจสอบความถูกต้องก่อนส่งคำสั่งเทรด

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_exist - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**ข้อความ Request:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | ชื่อ Symbol ที่ต้องการตรวจสอบ                           |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

---

## ⬆️ ข้อมูลขาออก - `SymbolExistData`

| ฟิลด์       | ประเภท   | ประเภท Python | คำอธิบาย                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | เป็น `True` หากมี Symbol อยู่                           |
| `is_custom` | `bool` | `bool`      | เป็น `True` หากเป็น Symbol ที่สร้างขึ้นเอง (ไม่ใช่มาตรฐาน) |

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีการป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **แยกตัวพิมพ์เล็กและใหญ่:** ชื่อ Symbol จะต้องตรงกันทั้งตัวพิมพ์เล็กและใหญ่

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบว่ามี Symbol หรือไม่

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] พบ EURUSD ({symbol_type})")
    else:
        print("[ERROR] ไม่พบ EURUSD")
```

### 2) ตรวจสอบ Symbol ก่อนเทรด

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """ตรวจสอบว่ามี Symbol อยู่ก่อนเทรด"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] ไม่พบ Symbol {symbol}")
        return False

    print(f"[OK] ตรวจสอบ Symbol {symbol} แล้ว")
    return True

# วิธีใช้:
if await validate_symbol(account, "EURUSD"):
    # ส่งคำสั่งเทรด
    pass
```

### 3) ตรวจสอบหลาย Symbol

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """ตรวจสอบว่ามี Symbol ใดอยู่บ้าง"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # แสดงผลการตรวจสอบ
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'พบแล้ว' if exists else 'ไม่พบ'}")

    return results

# วิธีใช้:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) กรอง Symbol ที่ใช้งานได้

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """กรอง Symbol ที่ไม่มีอยู่ออก"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] ใช้งานได้ {len(valid_symbols)} จากทั้งหมด {len(symbols)} Symbol")
    return valid_symbols

# วิธีใช้:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) ตรวจสอบประเภทของ Symbol

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """ตรวจสอบประเภทของ Symbol (มาตรฐาน/สร้างเอง/ไม่พบ)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# วิธีใช้:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"ประเภทของ EURUSD: {symbol_type}")
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจสอบว่ามี Symbol อย่างรวดเร็ว

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """ตรวจสอบอย่างรวดเร็วว่ามี Symbol อยู่หรือไม่"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 ดูเพิ่มเติม

* [symbols_total](./symbols_total.md) - ดูจำนวน Symbol ทั้งหมด
* [symbol_name](./symbol_name.md) - ดูชื่อ Symbol ตาม index
* [symbol_select](./symbol_select.md) - เพิ่มหรือนำ Symbol ออกจาก Market Watch
