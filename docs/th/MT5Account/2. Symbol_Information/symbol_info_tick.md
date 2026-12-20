# ดึง Tick ปัจจุบันของ Symbol

> **Request:** ดึงข้อมูล tick ปัจจุบันของ Symbol (bid, ask, last, volume และเวลา)

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_tick(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoTick` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดึงภาพข้อมูล tick ล่าสุดของ Symbol ซึ่งประกอบด้วยราคา bid/ask ปริมาณ และ timestamp
* **ใช้ทำไม** ใช้ดูราคาแบบ real-time คำนวณ Spread และตรวจสอบว่าข้อมูลยังเป็นปัจจุบันก่อนเทรด
* **ควรใช้เมื่อใด** ใช้เมื่อต้องการดู tick เพียงครั้งเดียว หากต้องการข้อมูลต่อเนื่องให้ใช้ streaming method `on_symbol_tick()`

---

## 🎯 จุดประสงค์

ใช้ดึงข้อมูลตลาดปัจจุบัน เช่น:

* แสดงราคา bid/ask แบบสดใน UI
* คำนวณ Spread ปัจจุบัน
* ตรวจสอบความใหม่ของราคา (อายุของ tick)
* ดูราคาดีลล่าสุดและปริมาณ
* ตรวจสอบข้อมูลตลาดก่อนส่งคำสั่ง
* ตรวจสอบ timestamp ของ tick เพื่อวัด latency

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_tick - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**ข้อความ Request:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์   | ประเภท                    | คำอธิบาย          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (required)        | ชื่อ Symbol          |
| `deadline`    | `datetime` (optional)             | deadline สำหรับ gRPC call (datetime ตามเวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | event สำหรับยกเลิกการทำงาน |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์         | ประเภท     | ประเภท Python | คำอธิบาย                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | เวลา tick ในรูปแบบ Unix timestamp ตามเขตเวลาของเซิร์ฟเวอร์โบรกเกอร์ (วินาที)           |
| `time_utc`    | `int64`  | `int`       | ค่า `time` ในรูป UTC (เป็นเวลาเดียวกัน)    |
| `bid`         | `double` | `float`     | ราคา Bid ที่ดีที่สุดในขณะนี้                           |
| `ask`         | `double` | `float`     | ราคา Ask ที่ดีที่สุดในขณะนี้                           |
| `last`        | `double` | `float`     | ราคาดีลล่าสุด (ถ้ามี)                  |
| `volume`      | `uint64` | `int`       | ปริมาณ tick (จำนวน tick)                    |
| `time_msc`    | `int64`  | `int`       | เวลา tick ตามเขตเวลาของ server broker (มิลลิวินาที)      |
| `time_msc_utc`| `int64`  | `int`       | ค่า `time_msc` ในรูป UTC (เป็นเวลาเดียวกัน)|
| `flags`       | `uint32` | `int`       | bitmask ของ flag tick (MT5 tick flags)              |
| `volume_real` | `double` | `float`     | ปริมาณจริง (หาก broker ส่งมาให้)              |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `MrpcMqlTick` ออบเจ็กต์ที่มีฟิลด์ข้อมูล tick ทั้งหมด

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **การ sync Symbol:** ต้องเลือกและ sync Symbol ก่อนจึงจะได้ข้อมูลที่ถูกต้อง หาก bid/ask เป็นศูนย์ ให้เรียก `symbol_select()` และ `symbol_is_synchronized()` ก่อน
* **ฟิลด์เวลา:** `time` (วินาที) และ `time_msc` (มิลลิวินาที) เป็น Unix timestamp ตามเขตเวลาของ server broker หากต้องการเวลาเดียวกันในรูป UTC ให้ใช้ `time_utc` หรือ `time_msc_utc`
* **การคำนวณ Spread:** Spread = `ask - bid` ส่วนราคากลาง = `(ask + bid) / 2`
* **ฟิลด์ปริมาณ:** `volume` คือจำนวน tick (uint64) ส่วน `volume_real` คือปริมาณที่ซื้อขายจริง (double)
* **ฟิลด์ flags:** bitmask นี้ระบุคุณสมบัติของ tick เช่น การเปลี่ยนแปลงของ bid, ask, last หรือ volume
* **ตรวจสอบความใหม่:** เปรียบเทียบ `time` กับ timestamp ปัจจุบันเพื่อหาข้อมูลที่ล้าสมัย
* **ค่าเป็นศูนย์:** หากข้อมูล tick เป็นศูนย์ อาจยังไม่ได้เลือกหรือ sync Symbol

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู bid/ask และ Spread ปัจจุบัน

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึง tick ปัจจุบัน
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbol: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  ราคากลาง: {(tick.bid + tick.ask) / 2}")
```

### 2) ตรวจสอบว่า tick ยังเป็นข้อมูลล่าสุด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# ดึง tick และตรวจสอบอายุข้อมูล
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"อายุ tick: {age_seconds} seconds")

    if age_seconds > 5:
        print("คำเตือน: ข้อมูล tick อาจเก่าแล้ว!")
    else:
        print("ข้อมูล tick เป็นปัจจุบัน")
else:
    print("ไม่มีเวลา tick")
```

### 3) sync Symbol ก่อนดึง tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# ตรวจสอบว่า Symbol sync แล้วหรือไม่
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Symbol {symbol} ยังไม่ sync กำลังเลือก...")

    # เลือก Symbol
    await account.symbol_select(symbol, True)

    # รอให้ sync เสร็จ
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"สถานะ sync: {sync_status.is_synchronized}")

# จากนั้นดึง tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) แสดงข้อมูลปริมาณ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึง tick พร้อมข้อมูลปริมาณ
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"ข้อมูลปริมาณ:")
print(f"  ปริมาณ tick (จำนวน): {tick.volume}")
print(f"  ปริมาณจริง: {tick.volume_real}")
print(f"  ราคาดีลล่าสุด: {tick.last}")
```

### 5) แปลง Timestamp ให้อ่านง่าย

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# ดึง tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# แปลง timestamp
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"เวลา tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"เวลา tick (ms): {time_msc_dt.isoformat()}")
    print(f"ความละเอียดระดับมิลลิวินาที: {tick.time_msc_utc % 1000}ms")
```

### 6) ดึง tick พร้อมกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# สร้าง cancellation event
cancel_event = asyncio.Event()

# กำหนด deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"ดึง tick แล้ว: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 7) ตรวจสอบข้อมูล tick ก่อนเทรด

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """ตรวจสอบว่าข้อมูล tick เป็นข้อมูลใหม่และใช้เทรดได้"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # ตรวจสอบว่า bid/ask ไม่เป็นศูนย์
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"ราคาไม่ถูกต้อง: bid={tick.bid}, ask={tick.ask}")
            return False

        # ตรวจสอบว่า Spread อยู่ในช่วงเหมาะสม (ไม่เป็นศูนย์หรือกว้างเกินไป)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread ไม่ถูกต้อง: {spread}")
            return False

        # ตรวจสอบว่า tick เป็นข้อมูลใหม่ (อายุไม่เกิน 10 วินาที)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick เก่าเกินไป: {age} seconds")
                return False

        print(f"ตรวจสอบ tick ผ่านแล้ว")
        return True

    except Exception as e:
        print(f"เกิด error ระหว่างตรวจสอบ: {e}")
        return False

# วิธีใช้
if await validate_tick(account, "EURUSD"):
    print("พร้อมส่งคำสั่ง")
else:
    print("ตรวจสอบ tick ไม่ผ่าน จึงเทรดไม่ได้")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_is_synchronized](./symbol_is_synchronized.md) - ตรวจสอบสถานะการซิงโครไนซ์ของ symbol
* [symbol_select](./symbol_select.md) - เลือกหรือยกเลิกการเลือก symbol ใน Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - สมัครรับข้อมูล tick แบบ real-time
* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double ของ Symbol
