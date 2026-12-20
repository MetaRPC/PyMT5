# ดูจำนวน Symbol ทั้งหมด

> **Request:** ดูจำนวน Symbol ทั้งหมดที่มีบนแพลตฟอร์มเทรด

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbols_total(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolsTotal` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูจำนวน Symbol ทั้งหมดที่มีบนแพลตฟอร์ม
* **ใช้ทำไม** ใช้ตรวจจำนวน Symbol ทั้งหมด หรือเฉพาะ Symbol ใน Market Watch
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการนับ Symbol อย่างรวดเร็ว หากต้องวนดูข้อมูล Symbol ให้เลือก `symbol_params_many()` ซึ่งเรียกครั้งเดียว แทนการเรียก `symbol_name()` หลายครั้ง

---

## 🎯 จุดประสงค์

ใช้ดูจำนวน Symbol เพื่อ:

* ตรวจจำนวน Symbol ทั้งหมดบนแพลตฟอร์ม
* นับ Symbol ใน Market Watch
* ตรวจสอบความพร้อมของ Symbol
* เช็กจำนวนก่อนวนดูรายการ Symbol
* ติดตามการเปลี่ยนแปลงของรายการ Symbol

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbols_total - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**ข้อความ Request:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**การจับคู่พารามิเตอร์:**
- พารามิเตอร์ Python `selected_only` เชื่อมกับฟิลด์ protobuf `mode`

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required)     | `True` = นับเฉพาะ Symbol ใน Market Watch, `False` = นับทั้งหมด |
| `deadline`    | `datetime` (optional)   | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

**วิธีใช้:**

```python
from datetime import datetime, timedelta

# นับ Symbol ทั้งหมด
data = await account.symbols_total(selected_only=False)

# นับเฉพาะ Symbol ใน Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ ข้อมูลขาออก - `SymbolsTotalData`

| ฟิลด์   | ประเภท    | ประเภท Python | คำอธิบาย                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | จำนวน Symbol ทั้งหมด                          |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolsTotalData` ออบเจ็กต์ที่มีฟิลด์ `total`

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

เมธอดนี้ไม่ได้ใช้ enum

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error จาก gRPC ที่เกิดขึ้นชั่วคราวในตัว
* **Market Watch กับทั้งหมด:** `selected_only=True` จะนับเฉพาะ Symbol ที่แสดงใน Market Watch ส่วน `False` จะนับ Symbol ที่มีอยู่ทั้งหมด
* **ต้องเชื่อมต่อก่อน:** เรียก `connect_by_host_port()` หรือ `connect_by_server_name()` ก่อน
* **รองรับการเรียกพร้อมกัน:** เรียกจาก asyncio tasks หลายรายการพร้อมกันได้อย่างปลอดภัย
* **ประสิทธิภาพ:** เมธอดนี้ใช้ resource น้อย เรียกใช้ตรวจสอบก่อนดำเนินการได้
* **ชนิดค่าที่ส่งกลับ:** เมธอดส่งคืนออบเจ็กต์ protobuf `SymbolsTotalData` โดยชนิดข้อมูลใน Python ตรงกับชนิดของฟิลด์

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดูจำนวน Symbol ทั้งหมด

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # นับ Symbol ทั้งหมด
        data_all = await account.symbols_total(selected_only=False)
        print(f"จำนวน Symbol ที่มี: {data_all.total}")

        # นับ Symbol ใน Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Symbol ใน Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) เปรียบเทียบจำนวน Symbol ใน Market Watch กับทั้งหมด

```python
async def compare_symbol_counts(account: MT5Account):
    """เปรียบเทียบ Symbol ใน Market Watch กับ Symbol ทั้งหมด"""
    # ดูจำนวน Symbol
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nสถิติ Symbol:")
    print(f"  ทั้งหมดที่มี: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  อยู่นอก Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# วิธีใช้:
stats = await compare_symbol_counts(account)
```

### 3) ตรวจสอบว่ามี Symbol พร้อมใช้งานหรือไม่

```python
async def has_symbols(account: MT5Account) -> bool:
    """ตรวจสอบว่ามี Symbol พร้อมใช้งานหรือไม่"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} Symbol ที่พร้อมใช้งาน")
        return True
    else:
        print("[WARNING] ไม่มี Symbol พร้อมใช้งาน")
        return False

# วิธีใช้:
if await has_symbols(account):
    print("พร้อมเทรด")
```

### 4) ติดตามจำนวน Symbol ที่เปลี่ยนแปลง

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """ติดตามการเปลี่ยนแปลงของจำนวน Symbol"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] เพิ่ม Symbol ลงใน Market Watch แล้ว รวม {count} รายการ")
                else:
                    print(f"[-] นำ Symbol ออกจาก Market Watch แล้ว เหลือ {count} รายการ")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} รายการ")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# วิธีใช้:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) ตรวจสอบก่อนวนดูรายการ

```python
async def iterate_symbols_safe(account: MT5Account):
    """วนดู Symbol อย่างปลอดภัยพร้อมตรวจสอบความถูกต้อง"""
    # ตรวจสอบจำนวนก่อน
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] ไม่มี Symbol ใน Market Watch")
        return []

    print(f"[OK] พบ {data.total} Symbol")

    # ตอนนี้วนดูรายการได้อย่างปลอดภัย
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# วิธีใช้:
symbols = await iterate_symbols_safe(account)
print(f"รายการ Symbol: {symbols}")
```

### 6) คำนวณสัดส่วนการใช้งาน Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """คำนวณสถิติการใช้งาน Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nวิธีใช้งาน Market Watch:")
    print(f"  ใช้งาน {used} จาก {total} Symbol ({usage_pct:.1f}%)")

    return result

# วิธีใช้:
usage = await calculate_mw_usage(account)
```

### 7) รอให้โหลด Symbol เสร็จ

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """รอจนกว่าจะมี Symbol พร้อมใช้งานครบตามจำนวนขั้นต่ำ"""
    import time
    start_time = time.time()

    print(f"กำลังรอให้มี Symbol อย่างน้อย {min_symbols} รายการ...")

    while True:
        # ตรวจสอบ timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: symbols not loaded after {timeout_seconds}s")

        # ตรวจสอบจำนวน Symbol
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} Symbol โหลดแล้ว")
            return count

        print(f"[INFO] กำลังรอ... ({count} Symbol)")
        await asyncio.sleep(check_interval)

# วิธีใช้:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) บันทึกสถิติ Symbol

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """บันทึกสถิติ Symbol อย่างครบถ้วน"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("SYMBOL STATISTICS")
    logging.info("=" * 60)
    logging.info(f"Total symbols available: {all_data.total}")
    logging.info(f"Market Watch symbols: {mw_data.total}")
    logging.info(f"Hidden symbols: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# วิธีใช้:
await log_symbol_statistics(account)
```

---

## รูปแบบการใช้งานทั่วไป

### ตรวจจำนวนอย่างรวดเร็ว

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """ดูจำนวน Symbol ใน Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### ตรวจสอบว่าโหลด Symbol แล้ว

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """ตรวจสอบว่าโหลด Symbol แล้วหรือไม่"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 ดูเพิ่มเติม

* [symbol_params_many](./symbol_params_many.md) - ดูพารามิเตอร์ของ Symbol ทั้งหมด (แนะนำสำหรับการวนดูรายการ)
* [symbol_name](./symbol_name.md) - ดูชื่อ Symbol ตาม index
* [symbol_exist](./symbol_exist.md) - ตรวจสอบว่ามี Symbol ที่ระบุหรือไม่
* [symbol_select](./symbol_select.md) - เพิ่มหรือนำ Symbol ออกจาก Market Watch
