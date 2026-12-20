# เพิ่มหรือนำ Symbol ออกจาก Market Watch

> **Request:** เพิ่มหรือนำ Symbol ออกจากหน้าต่าง Market Watch เพื่อให้พร้อมสำหรับการเทรดและสมัครรับข้อมูล

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_select(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolSelect` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้เพิ่มหรือนำ Symbol ออกจากหน้าต่าง Market Watch เพื่อเปิดหรือปิดการใช้งานสำหรับเทรดและสมัครรับข้อมูล
* **ใช้ทำไม** ต้องเพิ่ม Symbol ลงใน Market Watch ก่อนเทรดหรือสมัครรับข้อมูล เพราะ MT5 อนุญาตให้ทำงานกับ Symbol ที่อยู่ใน Market Watch เท่านั้น
* **ควรใช้เมื่อใด** เรียกก่อนส่งคำสั่งเทรดหรือสมัครรับข้อมูลของ Symbol และใช้เมื่อต้องการนำ Symbol ที่ไม่ได้ใช้ออก

---

## 🎯 จุดประสงค์

ใช้จัดการรายการใน Market Watch เช่น:

* เพิ่ม Symbol ลงใน Market Watch ก่อนเทรด
* เปิดใช้ Symbol เพื่อสมัครรับข้อมูลราคา
* นำ Symbol ที่ไม่ได้ใช้ออกเพื่อลดภาระการทำงาน
* เตรียมสภาพแวดล้อมการเทรดด้วยโค้ด
* จัดระเบียบ Market Watch หลังจบ session เทรด
* ตรวจสอบว่า Symbol พร้อมใช้งานหรือไม่

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_select - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**ข้อความ Request:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | ชื่อ Symbol (เช่น "EURUSD", "BTCUSD")                  |
| `select`      | `bool` (required)       | `True` = เพิ่มใน Market Watch, `False` = นำออกจาก Market Watch          |
| `deadline`    | `datetime` (optional)   | deadline สำหรับ gRPC call (datetime ตามเวลา UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์     | ประเภท   | ประเภท Python | คำอธิบาย                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` if operation succeeded, `False` if failed         |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolSelectData` ออบเจ็กต์ที่ระบุสถานะความสำเร็จ

---

## 🧱 enum ที่เกี่ยวข้อง

เมธอดนี้ไม่ได้ใช้ enum

---

## 🧩 หมายเหตุและเคล็ดลับ

* **ต้องทำก่อนเทรด:** เพิ่ม Symbol ลงใน Market Watch ก่อน จึงจะเทรดหรือสมัครรับข้อมูลได้
* **เรียกซ้ำได้:** การเพิ่ม Symbol ที่มีอยู่แล้วหรือนำ Symbol ที่ถูกนำออกไปแล้วออกซ้ำ จะยังถือว่าสำเร็จ
* **ไม่มี Symbol ดังกล่าว:** หากเลือก Symbol ที่ไม่มีอยู่ จะส่งกลับ `success=False`
* **จัดการ Market Watch:** ใช้เมธอดนี้กำหนดด้วยโค้ดว่าจะให้ Symbol ใดแสดงใน MT5
* **ประสิทธิภาพ:** การนำ Symbol ที่ไม่ได้ใช้ออกจาก Market Watch ช่วยเพิ่มประสิทธิภาพและลดปริมาณการรับส่งข้อมูลเครือข่าย
* **กลุ่ม Symbol:** broker บางรายแบ่ง Symbol เป็นกลุ่ม โปรดใช้ชื่อให้ตรงทุกตัว รวมถึง suffix
* **แยกตัวพิมพ์เล็กและใหญ่:** ชื่อ Symbol ต้องตรงตามตัวพิมพ์ (โดยทั่วไปใช้ตัวพิมพ์ใหญ่)
* **ตรวจสอบผลลัพธ์:** ตรวจ `data.success` ทุกครั้งเพื่อยืนยันว่าการทำงานสำเร็จ

---

## 🔗 ตัวอย่างการใช้งาน

### 1) เพิ่ม Symbol ลงใน Market Watch (แนะนำ)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """เพิ่ม Symbol ลงใน Market Watch ก่อนเทรด"""

    # เพิ่ม Symbol
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} เพิ่มลงใน Market Watch แล้ว")
        return True
    else:
        print(f"เพิ่ม {symbol} ลงใน Market Watch ไม่สำเร็จ")
        return False

# วิธีใช้
success = await add_to_market_watch(account, "EURUSD")
```

### 2) นำ Symbol ออกจาก Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """นำ Symbol ที่ไม่ใช้ออกจาก Market Watch"""

    # นำ Symbol ออก
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} นำออกจาก Market Watch แล้ว")
        return True
    else:
        print(f"นำ {symbol} ออกไม่สำเร็จ")
        return False

# วิธีใช้
await remove_from_market_watch(account, "GBPJPY")
```

### 3) เพิ่มหลาย Symbol พร้อมจัดการ error

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """เพิ่มหลาย Symbol ลงใน Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nเพิ่มแล้ว: {len(results['added'])}, ไม่สำเร็จ: {len(results['failed'])}")
    return results

# วิธีใช้
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) เตรียมสภาพแวดล้อมการเทรด

```python
async def setup_trading_symbols(account: MT5Account):
    """เตรียม Symbol ก่อนเริ่ม session เทรด"""

    # กำหนด Symbol ที่ต้องใช้
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("กำลังเตรียมสภาพแวดล้อมการเทรด...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} พร้อมใช้งาน")
        else:
            print(f"  {symbol} ไม่สำเร็จ — โปรดตรวจสอบชื่อ Symbol")
            return False

    print("Symbol ทั้งหมดพร้อมเทรดแล้ว!")
    return True

# วิธีใช้
if await setup_trading_symbols(account):
    print("Starting เทรด strategy...")
```

### 5) นำ Symbol ที่ไม่ได้ใช้ออก

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """นำ Symbol ทั้งหมดออก ยกเว้นรายการที่ระบุ"""

    # ดึง Symbol ทั้งหมดที่อยู่ใน Market Watch

    # ดูจำนวน Symbol ทั้งหมด
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # รวบรวมชื่อทั้งหมดก่อน เพราะ index จะเปลี่ยนเมื่อมีการนำ Symbol ออก,
    # จึงไม่ควรนำ Symbol ออกระหว่างวนดูรายการตาม index
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # จากนั้นวนอีกรอบเพื่อนำ Symbol ที่ไม่อยู่ในรายการเก็บไว้ออก
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"นำออกแล้ว: {symbol}")

    print(f"\nนำ Symbol {len(removed)} รายการออกจาก Market Watch")
    return removed

# วิธีใช้
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) ตรวจสอบการเลือก Symbol พร้อมกำหนด timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """เลือก Symbol พร้อมกำหนด timeout"""

    # กำหนด deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "เพิ่มใน" if select else "นำออกจาก"
        verb = "เพิ่ม" if select else "นำออก"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"ดำเนินการ {verb} กับ {symbol} ไม่สำเร็จ")

        return data.success

    except Exception as e:
        print(f"หมดเวลาหรือเกิด error ขณะเลือก {symbol}: {e}")
        return False

# วิธีใช้
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) เตรียม Symbol สำหรับกลยุทธ์

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    เตรียม Market Watch สำหรับกลยุทธ์การเทรด

    Args:
        strategy_symbols: dict ที่เก็บ {symbol: should_select}
    """

    print("กำลังตั้งค่า Market Watch สำหรับกลยุทธ์...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "กำลังเพิ่ม" if should_select else "กำลังนำออก"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "เข้า" if should_select else "ออกจาก"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nผลลัพธ์: สำเร็จ {success_count} รายการ, ไม่สำเร็จ {fail_count} รายการ")

    if fail_count > 0:
        print("[WARNING] มี Symbol บางรายการดำเนินการไม่สำเร็จ โปรดตรวจสอบชื่อ")
        return False

    return True

# วิธีใช้
strategy_config = {
    "EURUSD": True,   # เพิ่ม
    "GBPUSD": True,   # เพิ่ม
    "USDJPY": True,   # เพิ่ม
    "XAUUSD": False,  # นำออก
    "BTCUSD": False   # Remove
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("ตั้งค่า Market Watch สำเร็จแล้ว!")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_exist](./symbol_exist.md) - ตรวจสอบว่ามี Symbol หรือไม่ on server
* [symbol_name](./symbol_name.md) - ดูชื่อ Symbol ตาม index
* [symbols_total](./symbols_total.md) - ดูจำนวน Symbol ทั้งหมด
* [symbol_info_tick](./symbol_info_tick.md) - ดูข้อมูล tick ของ Symbol (ต้องเลือก Symbol ก่อน)
