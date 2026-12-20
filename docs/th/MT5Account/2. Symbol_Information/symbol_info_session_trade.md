# ดูเวลา Session เทรดของ Symbol

> **Request:** ดึงเวลาเริ่มต้นและสิ้นสุดของ session เทรดของ Symbol

**ข้อมูล API:**

* **API ระดับ Low-level:** `MT5Account.symbol_info_session_trade(...)` (ประกาศไว้ใน `package/MetaRpcMT5/mt5_account.py`)
* **บริการ gRPC:** `mt5_term_api.MarketInfo`
* **ไฟล์ Proto:** `SymbolInfoSessionTrade` (ประกาศไว้ใน `mt5-term-api-market-info.proto`)

### RPC

* **บริการ:** `mt5_term_api.MarketInfo`
* **เมธอด:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **ไคลเอนต์ Low-level (สร้างจากโค้ด):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 สรุปสั้น ๆ

* **คืออะไร** ใช้ดูเวลาเริ่มต้นและสิ้นสุดของ session เทรดของ Symbol ในวันที่ระบุ
* **ใช้ทำไม** เพื่อทราบช่วงเวลาที่ส่งคำสั่งเทรดได้ และเข้าใจความแตกต่างระหว่างเวลาเทรดกับเวลาราคาเสนอซื้อขาย
* **ควรใช้เมื่อใด** ใช้ตรวจสอบช่วงเวลาที่อนุญาตให้เทรด ยืนยันเวลาส่งคำสั่ง และวางตารางเทรดอัตโนมัติ

---

## 🎯 จุดประสงค์

ใช้เรียกดูตาราง session เทรด:

* ดูเวลา session เทรดของ Symbol ในแต่ละวัน
* ตรวจสอบช่วงเวลาที่ส่งคำสั่งได้
* เปรียบเทียบเวลาเทรดกับเวลาราคาเสนอซื้อขาย
* วางตารางเทรดอัตโนมัติ
* ทำความเข้าใจช่วงพักระหว่าง session
* ปรับการทำงานให้ตรงกับเวลาเปิดตลาด

---

## 📚 บทแนะนำ

ดูคำอธิบายโดยละเอียดทีละบรรทัดพร้อมตัวอย่างได้ที่:
**-> [symbol_info_session_trade - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## รูปแบบเมธอด

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**ข้อความ Request:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**ข้อความ Reply:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**ค่าที่ส่งกลับ:** เมธอดจะส่งคืน `SymbolInfoSessionTradeData` ออบเจ็กต์ที่มีฟิลด์ Timestamp `from` และ `to`

---

## 🧱 Enum ที่เกี่ยวข้อง (จาก proto)

> **หมายเหตุ:** ในโค้ด Python ให้เรียกใช้ constant จากโมดูล market_info ได้โดยตรง

### `DayOfWeek`

กำหนดไว้ใน `mt5-term-api-market-info.proto`

| Constant | ค่า | คำอธิบาย |
|----------|-------|-------------|
| `SUNDAY` | 0 | Sunday |
| `MONDAY` | 1 | Monday |
| `TUESDAY` | 2 | Tuesday |
| `WEDNESDAY` | 3 | Wednesday |
| `THURSDAY` | 4 | Thursday |
| `FRIDAY` | 5 | Friday |
| `SATURDAY` | 6 | Saturday |

**ตัวอย่างการใช้ใน Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดู session เทรดวันจันทร์
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"เวลาเทรด: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 หมายเหตุและเคล็ดลับ

* **การเชื่อมต่อใหม่อัตโนมัติ:** มีระบบป้องกัน error gRPC ที่เกิดขึ้นชั่วคราว โดยเชื่อมต่อใหม่ผ่าน `execute_with_reconnect` ให้อัตโนมัติ
* **Timeout เริ่มต้น:** หาก `deadline` เป็น `None` เมธอดจะรอไปเรื่อย ๆ หรือจนกว่า server จะหมดเวลา
* **รูปแบบ Timestamp:** ฟิลด์ `from` และ `to` เป็นออบเจ็กต์ `google.protobuf.Timestamp` ที่มีแอตทริบิวต์ `seconds` และ `nanos`
* **ความหมายของเวลา:** ระบุเป็นจำนวนวินาทีนับจากเที่ยงคืน (00:00) ของวันที่กำหนด
* **index ของ session:** Symbol ส่วนใหญ่มี session หลักหนึ่งช่วง (index 0) แต่อาจมีหลายช่วง เช่น ช่วงพักกลางวัน
* **หลาย session:** หาก Symbol มี session เทรดหลายช่วงในหนึ่งวัน ให้ใช้ค่า `session_index` ต่างกัน (0, 1, 2...)
* **เขตเวลา:** เวลาที่ได้ใช้เขตเวลาของ server broker ไม่ใช่ UTC
* **ไม่มี session:** หากไม่มี session ดังกล่าว เมธอดอาจส่งกลับ error หรือ Timestamp ที่เป็นศูนย์
* **Session เทรดกับ session ราคาเสนอซื้อขาย:** ช่วงที่ส่งคำสั่งได้อาจไม่ตรงกับช่วงที่มีการอัปเดตราคา ควรใช้ทั้งสองเมธอดเพื่อดูตารางตลาดให้ครบถ้วน

---

## 🔗 ตัวอย่างการใช้งาน

### 1) ดู session เทรดของวันจันทร์

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดู session เทรดวันจันทร์
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session เทรดวันจันทร์:")
print(f"  เริ่ม: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  สิ้นสุด: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) ดู session เทรดตลอดทั้งสัปดาห์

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

print("Session เทรดของ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) เปรียบเทียบ session เทรดกับ session ราคาเสนอซื้อขาย

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ดึง session เทรด
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# ดึง session ราคาเสนอซื้อขาย
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Session วันจันทร์ของ XAUUSD:")
print(f"  เทรด: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  ราคาเสนอซื้อขาย: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  เวลา session เทรดกับ session ราคาเสนอซื้อขายไม่ตรงกัน!")
```

### 4) ตรวจสอบว่าเทรดได้ในขณะนี้หรือไม่

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """ตรวจสอบว่าเทรดได้ในขณะนี้หรือไม่"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # วันจันทร์มีค่าเป็น 1 ทั้งใน datetime และ enum
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # ค่า current time คือจำนวนวินาทีนับจากเที่ยงคืน
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # ตรวจสอบว่าอยู่ในช่วง session เทรดหรือไม่
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# วิธีใช้
if await is_trading_allowed(account, "EURUSD"):
    print("อนุญาตให้เทรด")
else:
    print("ตลาดปิด ไม่สามารถเทรดได้")
```

### 5) ดูทุก session ของวัน (กรณีมีหลาย session)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """ดึง session เทรดทั้งหมดของ Symbol ในวันที่ระบุ"""
    sessions = []
    session_index = 0

    while session_index < 10:  # สูงสุด 10 เซสชัน
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"พบ session เทรด {len(sessions)} ช่วง:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  เซสชัน {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) ดึง session โดยกำหนด timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"ดึงข้อมูล session สำเร็จ")
except Exception as e:
    print(f"หมดเวลา หรือเกิด error: {e}")
```

---

## 📚 ดูเพิ่มเติม

* [symbol_info_session_quote](./symbol_info_session_quote.md) - ดูเวลาของช่วงการเสนอราคา
* [symbol_info_integer](./symbol_info_integer.md) - ดู Property ชนิด integer อื่น ๆ ของ Symbol
* [symbol_info_double](./symbol_info_double.md) - ดู Property ชนิด double ของ Symbol
