# ตรวจสอบว่า Symbol Sync แล้วหรือยัง

> **Request:** ตรวจสอบว่าข้อมูลของ Symbol sync กับ server แล้วหรือไม่

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_is_synchronized(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolIsSynchronized` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ตรวจสอบว่าข้อมูลตลาดของ Symbol sync กับ server ของ broker แล้วหรือไม่
* **ใช้ทำไม** เพื่อให้แน่ใจว่าข้อมูลของ Symbol ถูกต้องและเป็นปัจจุบันก่อนดูราคาหรือส่งคำสั่ง
* **ควรใช้เมื่อใด** ใช้หลังเลือก Symbol ก่อนอ่านข้อมูล tick หรือเมื่อต้องการตรวจสอบความพร้อมของ Symbol

---

## 🎯 จุดประสงค์

ใช้ตรวจสอบความพร้อมของข้อมูล Symbol เช่น:

* ตรวจสอบสถานะการ sync ของ Symbol ก่อนเทรด
* ตรวจสอบข้อมูล Symbol หลังเรียก `symbol_select()`
* ตรวจสอบว่าข้อมูล tick เป็นปัจจุบันและถูกต้อง
* หาสาเหตุเมื่อข้อมูลตลาดหายไปหรือล้าสมัย
* ใช้ตรรกะการลองซ้ำ ระหว่างเลือก Symbol
* ตรวจสอบการเชื่อมต่อของ Symbol ก่อนดำเนินการ

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_is_synchronized - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**ข้อความ Request:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์     | ประเภท                    | คำอธิบาย                                                |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | ชื่อ Symbol ที่ต้องการตรวจสอบ                                    |
| `deadline`    | `datetime` (optional)   | deadline สำหรับ gRPC call (datetime ตามเวลา UTC)               |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน                              |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์          | ประเภท   | ประเภท Python | คำอธิบาย                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True หากข้อมูล Symbol ซิงโครไนซ์แล้ว        |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolIsSynchronizedData` ออบเจ็กต์ที่มีฟิลด์ boolean `synchronized`

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **การอ่านค่า:** ออบเจ็กต์ที่ส่งกลับมามีฟิลด์ `.synchronized` (ไม่มีฟิลด์ `.is_synchronized`)
* **การเลือก Symbol:** หาก `synchronized` เป็น `False` ให้เรียก `symbol_select(symbol, True)` เพื่อเพิ่ม Symbol ลงใน Market Watch
* **ระยะเวลา sync:** หลังเลือก Symbol แล้ว อาจต้องรอ 1–2 วินาทีเพื่อให้ sync เสร็จ
* **ตรรกะการลองซ้ำ:** ระหว่างรอให้ sync เสร็จ ให้ตรวจสอบซ้ำเป็นระยะโดยเว้นช่วงเวลา
* **ข้อมูล tick ที่เกี่ยวข้อง:** หากยังไม่ sync `symbol_info_tick()` อาจส่งกลับค่าเป็นศูนย์หรือเป็นข้อมูลเก่า
* **ไม่ใช่ error:** การส่งกลับ `False` เป็นสถานะปกติ ไม่ได้หมายถึงเกิด error

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ตรวจสอบว่า ซิงก์ Symbol แล้วหรือไม่

```python

# ตรวจสอบการ sync status
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("ซิงก์ Symbol แล้ว")
else:
    print("Symbol ยังไม่ sync")
```

### 2) รอให้ Symbol sync ก่อนดึง tick

```python

async def get_synchronized_tick(account, symbol: str):
    """ดึงข้อมูล tick เฉพาะเมื่อ ซิงก์ Symbol แล้ว"""

    # ตรวจสอบการ sync
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Symbol {symbol} ยังไม่ sync กำลังเลือก...")

        # เลือก Symbol
        await account.symbol_select(symbol, True)

        # รอสักครู่ให้ sync เสร็จ
        import asyncio
        await asyncio.sleep(1)

        # ตรวจสอบอีกครั้ง
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Failed to synchronize {symbol}")

    # จากนี้ดึง tick ได้อย่างปลอดภัย
    tick = await account.symbol_info_tick(symbol)
    return tick

# วิธีใช้
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) รอการ sync พร้อมกำหนด timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """รอให้ Symbol sync โดยกำหนด timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # ตรวจสอบสถานะปัจจุบัน
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"Symbol {symbol} sync แล้ว")
            return True

        # ตรวจสอบ timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"หมดเวลารอให้ {symbol} sync")
            return False

        # รอก่อนตรวจสอบครั้งถัดไป
        await asyncio.sleep(check_interval)

# วิธีใช้
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("พร้อมเทรด")
else:
    print("ไม่พบ Symbol")
```

### 4) ตรวจสอบหลาย Symbol เป็นชุด

```python

async def check_symbols_sync(account, symbols: list[str]):
    """ตรวจสอบสถานะ sync ของหลาย Symbol"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"เกิด error ขณะตรวจสอบ {symbol}: {e}")
            results[symbol] = False

    # แสดงผลลัพธ์
    print(f"{'Symbol':<10} {'สถานะ':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "ซิงโครไนซ์แล้ว" if is_synced else "ยังไม่ซิงโครไนซ์"
        print(f"{symbol:<10} {status:<15}")

    return results

# วิธีใช้
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) เลือก Symbol และรอให้ sync

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """เลือก Symbol แล้วรอให้ sync"""

    # ตรวจสอบก่อนว่า sync แล้วหรือยัง
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} sync แล้ว")
        return True

    # เลือก Symbol
    print(f"กำลังเลือก {symbol}...")
    await account.symbol_select(symbol, True)

    # ลองใหม่โดยเพิ่มช่วงเวลารอแบบ exponential
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sync หลังจาก {attempt + 1} ครั้ง")
            return True

        print(f"ครั้งที่ {attempt + 1}/{max_retries}: ยังคงรอ...")

    print(f"ซิงก์ Symbol {symbol} ไม่สำเร็จหลังลอง {max_retries} ครั้ง")
    return False

# วิธีใช้
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) ตรวจสอบการ sync พร้อมกำหนด timeout

```python
from datetime import datetime, timedelta, timezone

# กำหนด deadline สำหรับการเรียก
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("ซิงก์ Symbol แล้ว")
    else:
        print("ต้องซิงก์ Symbol")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 7) ตรวจสอบก่อนดำเนินการเทรด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Comprehensive check that symbol is ready for trading.
    Returns True only if symbol exists, is selected, and synchronized.
    """

    # ขั้นที่ 1: ตรวจสอบว่ามี Symbol หรือไม่
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"ไม่พบ Symbol {symbol}")
        return False
    print(f"พบ Symbol")

    # ขั้นที่ 2: ตรวจสอบว่าเลือก Symbol แล้วหรือยัง
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"ยังไม่ได้เลือก Symbol กำลังเพิ่มลงใน Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Step 3: ตรวจสอบการ sync
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"กำลังรอให้ sync...")

        # รอได้สูงสุด 5 วินาที
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"ซิงก์ Symbol {symbol} ไม่สำเร็จ")
            return False

    print(f"Symbol {symbol} พร้อมเทรดแล้ว")
    return True

# วิธีใช้
if await validate_symbol_ready(account, "EURUSD"):
    # ส่งคำสั่งได้อย่างปลอดภัย
    print("กำลังดำเนินการเทรด...")
else:
    print("เทรดไม่ได้ — Symbol ยังไม่พร้อม")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_select](./symbol_select.md) - เลือกหรือยกเลิกการเลือก symbol ใน Market Watch
* [symbol_exist](./symbol_exist.md) - ตรวจสอบว่ามี Symbol หรือไม่
* [symbol_info_tick](./symbol_info_tick.md) - ดูข้อมูล tick ปัจจุบัน (ต้องซิงก์ Symbol ก่อน)
* [symbol_info_integer](./symbol_info_integer.md) - ดู property ชนิด integer ของ symbol
