# ดูเวลา Session ราคาเสนอซื้อขายของ Symbol

> **Request:** ดึงเวลาเริ่มต้นและสิ้นสุดของ session ราคาเสนอซื้อขายของ Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_session_quote(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoSessionQuote` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูเวลาเริ่มต้นและสิ้นสุดของ session ราคาเสนอซื้อขายของ Symbol ในวันที่ระบุ
* **ใช้ทำไม** เพื่อทราบช่วงเวลาที่จะได้รับราคาเสนอซื้อขายและทำความเข้าใจเวลาเปิดทำการของตลาด
* **ควรใช้เมื่อใด** ใช้ตรวจสอบช่วงเวลาที่มีราคา วางตารางเทรดอัตโนมัติ และเช็กเวลาเปิดตลาด

---

## 🎯 จุดประสงค์

ใช้เรียกดูตาราง session ราคาเสนอซื้อขาย:

* ดูเวลาของ session ราคาเสนอซื้อขายในแต่ละวัน
* ตรวจสอบช่วงเวลาที่มีการอัปเดตราคา
* ตรวจสอบเวลาเปิดและปิดตลาด
* วางตารางติดตามราคา
* ทำความเข้าใจช่วงพักระหว่าง session
* ประสานเวลาให้ตรงกับ session เทรด

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_session_quote - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**ข้อความ Request:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 ข้อมูลขาเข้า

| พารามิเตอร์       | ประเภท                      | คำอธิบาย                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | ชื่อ Symbol                  |
| `day_of_week`   | `DayOfWeek` (enum)        | วันในสัปดาห์ (SUNDAY, MONDAY เป็นต้น) |
| `session_index` | `int` (required)          | index ของ session (ปกติใช้ 0 สำหรับ session หลัก) |
| `deadline`    | `datetime` (optional)     | กำหนดเวลาสิ้นสุดของการเรียก gRPC (วันเวลา UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event สำหรับยกเลิกการทำงาน |

---

## ⬆️ ข้อมูลขาออก

| ฟิลด์   | ประเภท        | ประเภท Python | คำอธิบาย           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | เวลาเริ่มต้นของ session (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | เวลาสิ้นสุดของ session (google.protobuf.Timestamp)   |

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolInfoSessionQuoteData` ออบเจ็กต์ที่มีฟิลด์ Timestamp `from` และ `to`

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้เรียกใช้ constant จากโมดูล market_info ได้โดยตรง

### `DayOfWeek`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SUNDAY` | 0 | วันอาทิตย์ |
| `MONDAY` | 1 | วันจันทร์ |
| `TUESDAY` | 2 | วันอังคาร |
| `WEDNESDAY` | 3 | วันพุธ |
| `THURSDAY` | 4 | วันพฤหัสบดี |
| `FRIDAY` | 5 | วันศุกร์ |
| `SATURDAY` | 6 | วันเสาร์ |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดู session ราคาเสนอซื้อขายของวันจันทร์
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"เริ่ม: {getattr(session, 'from').seconds}s, สิ้นสุด: {session.to.seconds}s")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **รูปแบบ Timestamp:** ฟิลด์ `from` และ `to` เป็นออบเจ็กต์ `google.protobuf.Timestamp` ที่มีแอตทริบิวต์ `seconds` และ `nanos`
* **การอ่านเวลา:** เวลาระบุเป็นจำนวนวินาทีนับจากเที่ยงคืน (00:00) ของวันที่กำหนด
* **index ของ session:** Symbol ส่วนใหญ่มี session หลักหนึ่งช่วง (index 0) แต่อาจมีหลายช่วง เช่น มีพักกลางวัน
* **หลาย session:** หาก Symbol มี session ราคาเสนอซื้อขายหลายช่วงในหนึ่งวัน ให้ใช้ค่า `session_index` ต่างกัน (0, 1, 2...)
* **เขตเวลา:** เวลาที่ได้เป็นเขตเวลาของ server ของ broker ไม่ใช่ UTC
* **ไม่มี session:** หากไม่มี session ดังกล่าว เมธอดอาจส่งกลับ error หรือ Timestamp ที่เป็นศูนย์

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู session ราคาเสนอซื้อขายของวันจันทร์

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดู session ราคาเสนอซื้อขายของวันจันทร์
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session ราคาเสนอซื้อขายวันจันทร์:")
print(f"  เริ่ม: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  สิ้นสุด: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) ดู session ราคาเสนอซื้อขายตลอดทั้งสัปดาห์

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("Session ราคาเสนอซื้อขายของ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} ไม่มี session")
```

### 3) แปลง Timestamp ให้อ่านเวลาได้

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """แปลง protobuf Timestamp เป็น datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# ดึง session
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# แปลงเป็นออบเจ็กต์เวลา
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Session ราคาเสนอซื้อขาย: {from_time} - {to_time}")
# Output: Quote session: 00:00:00 - 23:59:59
```

### 4) ตรวจสอบว่า Symbol มี session ราคาเสนอซื้อขายในวันที่ระบุหรือไม่

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """ตรวจสอบว่า Symbol มี session ราคาเสนอซื้อขายในวันที่ระบุหรือไม่"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # ตรวจสอบว่าเวลาใน session ใช้ได้ (ไม่เป็นศูนย์)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# วิธีใช้
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD มีราคาเสนอซื้อขายในวันเสาร์")
else:
    print("EURUSD ไม่มีราคาเสนอซื้อขายในวันเสาร์")
```

### 5) ดึง session โดยกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"ดึงข้อมูล session สำเร็จ")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

### 6) ตรวจสอบกรณีมีหลาย session (ช่วงพักกลางวัน)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """ดึง session ราคาเสนอซื้อขายทั้งหมดของ Symbol ในวันที่ระบุ"""
    sessions = []
    session_index = 0

    while session_index < 10:  # สูงสุด 10 เซสชัน
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # ตรวจสอบว่า session ใช้งานได้
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# วิธีใช้
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"พบ session ราคาเสนอซื้อขาย {len(sessions)} ช่วง:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  เซสชัน {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_session_trade](./symbol_info_session_trade.md) - ดูเวลา session สำหรับเทรด
* [symbol_info_integer](./symbol_info_integer.md) - ดู Property ชนิด integer อื่น ๆ ของ Symbol
* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double ของ Symbol
