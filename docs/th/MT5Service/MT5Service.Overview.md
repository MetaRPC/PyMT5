# MT5Service - ภาพรวม API ระดับกลาง

---

## ⚠️ ทำความเข้าใจประเด็นสำคัญ

**MT5Service เป็นชั้น middleware** ที่อยู่ระหว่าง MT5Account (gRPC protobuf) และ MT5Sugar (ตรรกะทางธุรกิจ)

### สถาปัตยกรรมสามชั้น:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  สูง                                        │
│ ตรรกะทางธุรกิจ รูปแบบพร้อมใช้ และการทำงานด้วยคำสั่งบรรทัดเดียว      │
└────────────────────┬─────────────────────────────────────┘
                     │  uses Service methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ Unpacks protobuf into dataclasses                        │
│ (some methods add value, some are pass-through)          │
└────────────────────┬─────────────────────────────────────┘
                     │  calls Account methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ เรียก gRPC โดยตรงและส่งคืน protobuf Data object         │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### ตรวจสอบประโยชน์ที่ได้รับจริง

**เมธอด MT5Service แต่ละตัวเพิ่มประโยชน์ไม่เท่ากัน:**

- ✅ **ประโยชน์สูง/สูงมาก** — แกะ protobuf ที่ซับซ้อนและแปลงเป็น dataclass

- ⚪ **ประโยชน์ปานกลาง/ต่ำ** — ดึงฟิลด์จาก protobuf แบบง่าย

- ⚪ **ไม่มีประโยชน์เพิ่ม** — ส่งค่าต่อโดยตรง (`return await account.method()` หรือ `yield data`)

**ประเด็นสำคัญ:** MT5Service มีไว้เพื่อรองรับ **สถาปัตยกรรมของ MT5Sugar** เป็นหลัก หากเรียกใช้โดยตรง ให้พิจารณาว่าแต่ละเมธอดมีการประมวลผลเพิ่มที่เป็นประโยชน์จริงหรือไม่

---

## ไปยังส่วนต่าง ๆ อย่างรวดเร็ว — ภาพรวมแต่ละหมวด

### [1. ข้อมูลบัญชี](./1.%20Account_Information.md)

**4 เมธอด** — balance/equity/margin/leverage ของบัญชี

- ✅ 1 เมธอดที่มีประโยชน์สูง: `get_account_summary()` — รวม RPC 5 ครั้งและแปลง datetime

- ⚪ 3 เมธอดที่ไม่มีประโยชน์เพิ่ม: wrapper ส่งค่าต่อแบบง่ายเพื่อให้โครงสร้างสถาปัตยกรรมสม่ำเสมอ

### [2. ข้อมูล Symbol](./2.%20Symbol_Information.md)

**13 เมธอด** — properties ของ Symbol, ราคา quote และเงื่อนไขการเทรด

- ✅ 9 เมธอดมีประโยชน์ — MT5Account คืน protobuf Data ที่ต้องแกะข้อมูล (ตั้งแต่สูงมากถึงต่ำ)
- ⚪ 4 เมธอดไม่มีประโยชน์เพิ่ม — ส่งค่าต่อโดยตรงเพื่อให้สถาปัตยกรรมสม่ำเสมอ

### [3. Position และ Order](./3.%20Positions_Orders.md)

**5 เมธอด** — position ที่เปิดอยู่, pending order และประวัติ

- ✅ 1 เมธอดที่มีประโยชน์ปานกลาง: `get_opened_tickets()` — แปลง protobuf repeated เป็น Python list

- ⚪ 1 เมธอดที่มีประโยชน์ต่ำ: แกะข้อมูลอย่างง่าย

- ⚪ 3 เมธอดที่ไม่มีประโยชน์เพิ่ม: ส่งค่าต่อโดยตรง

### [4. Market Depth](./4.%20Market_Depth.md)

**3 เมธอด** — quote ระดับ Level II และ order book (DOM)

- ✅ 1 เมธอดที่มีประโยชน์สูง: `get_market_depth()` — แปลง protobuf repeated เป็น List[BookInfo]

- ⚪ 2 เมธอดที่มีประโยชน์ปานกลาง: แกะค่า bool อย่างง่าย

### [5. การดำเนินการเทรด](./5.%20Trading_Operations.md)

**6 เมธอด** — ส่งคำสั่ง order และคำนวณ margin

- ✅ 1 เมธอดที่มีประโยชน์สูงมาก: `check_order()` — ดึงข้อมูลจากโครงสร้าง protobuf ที่ซ้อนกันหลายชั้น

- ✅ 2 เมธอดที่มีประโยชน์สูง: `place_order()`, `modify_order()` — รวม 10 ฟิลด์ไว้ใน dataclass

- ⚪ 3 เมธอดที่มีประโยชน์ต่ำ: ดึงข้อมูลฟิลด์เดียวแบบง่าย

### [6. เมธอด Streaming](./6.%20Streaming_Methods.md)

**async generator 5 ตัว** — tick, trade และกำไรแบบ real-time

- ✅ 1 เมธอดที่มีประโยชน์สูง: `stream_ticks()` — แปลง datetime และสร้าง dataclass

- ⚪ 4 เมธอดที่ไม่มีประโยชน์เพิ่ม: ส่งค่าต่อโดยตรง (`yield data`)

---

## เมธอดทั้ง 36 ตัว — จัดกลุ่มตามประโยชน์

### ✅ เมธอดที่ควรเรียกใช้โดยตรง

**ประโยชน์สูงมาก** (1 เมธอด):

- `check_order()` — ดึง `mql_trade_check_result` ที่ซ้อนกันหลายชั้นเป็น OrderCheckResult

**ประโยชน์สูง** (7 เมธอด):

- `get_account_summary()` — รวม RPC 5 ครั้งและแปลง datetime
- `get_symbol_params_many()` — รวม 17 ฟิลด์และแกะ protobuf list
- `get_symbol_tick()` — แปลง Unix timestamp เป็น datetime และแกะข้อมูล 8 ฟิลด์
- `get_symbol_session_quote()` — แปลง protobuf Timestamp 2 ค่าเป็น datetime
- `get_symbol_session_trade()` — แปลง protobuf Timestamp 2 ค่าเป็น datetime
- `place_order()` — รวม 10 ฟิลด์ protobuf เป็น OrderResult dataclass
- `modify_order()` — รวม 10 ฟิลด์ protobuf เป็น OrderResult dataclass
- `get_market_depth()` — แปลง protobuf repeated เป็น List[BookInfo] dataclass
- `stream_ticks()` — แปลง protobuf Timestamp เป็น datetime และสร้าง SymbolTick dataclass

**ประโยชน์ปานกลาง** (3 เมธอด):

- `get_symbol_margin_rate()` — แกะ protobuf และสร้าง dataclass
- `get_opened_tickets()` — แปลง protobuf repeated เป็น Python list
- `subscribe_market_depth()` — แกะ `data.opened_successfully` จาก protobuf
- `unsubscribe_market_depth()` — แกะ `data.closed_successfully` จาก protobuf

### ⚪ เมธอดที่มีประโยชน์น้อยหรือไม่มีประโยชน์เพิ่ม

**ประโยชน์ต่ำ** (8 เมธอด) — ดึงข้อมูลฟิลด์เดียวแบบง่าย:

- `get_symbols_total()` — แกะ `data.total`
- `get_symbol_double()` — แกะ `data.value`
- `get_symbol_integer()` — แกะ `data.value`
- `get_symbol_string()` — แกะ `data.value`
- `get_positions_total()` — แกะ `data.total_positions`
- `close_order()` — แกะ `data.returned_code`
- `calculate_margin()` — แกะ `data.margin`
- `calculate_profit()` — แกะ `data.profit`

**ไม่มีประโยชน์เพิ่ม** (18 เมธอด) — ส่งค่าต่อโดยตรง:

- `get_account_double()` — เรียก `account.account_info_double()` เท่านั้น
- `get_account_integer()` — เรียก `account.account_info_integer()` เท่านั้น
- `get_account_string()` — เรียก `account.account_info_string()` เท่านั้น
- `symbol_exist()` — เรียก `account.symbol_exist()` เท่านั้น
- `get_symbol_name()` — เรียก `account.symbol_name()` เท่านั้น
- `symbol_select()` — เรียก `account.symbol_select()` เท่านั้น
- `is_symbol_synchronized()` — เรียก `account.symbol_is_synchronized()` เท่านั้น
- `get_opened_orders()` — เรียก `account.opened_orders()` เท่านั้น
- `get_order_history()` — เรียก `account.order_history()` เท่านั้น
- `get_positions_history()` — เรียก `account.positions_history()` เท่านั้น
- `stream_trade_updates()` — ทำเพียง `yield data`
- `stream_position_profits()` — ทำเพียง `yield data`
- `stream_opened_tickets()` — ทำเพียง `yield data`
- `stream_transactions()` — ทำเพียง `yield data`

---

## ควรใช้ MT5Service หรือ MT5Account เมื่อใด

### ใช้ MT5Service เมื่อ:

- ✅ เมธอดเพิ่มประโยชน์อย่างชัดเจน (ระดับสูง/สูงมากตามรายการด้านบน)
- ✅ ต้องการ API ที่ใช้ง่ายกว่า protobuf (แปลง datetime และใช้ dataclass)
- ✅ ทำงานร่วมกับ MT5Sugar (เป็นข้อกำหนดของสถาปัตยกรรม)

### เรียก MT5Account โดยตรงเมื่อ:

- เมธอดไม่มีประโยชน์เพิ่มหรือมีประโยชน์ต่ำ (ส่งค่าต่อโดยตรงหรือแกะข้อมูลอย่างง่าย)
- ต้องการควบคุมโครงสร้าง protobuf อย่างเต็มที่
- ประสิทธิภาพเป็นเรื่องสำคัญ (หลีกเลี่ยงชั้นเพิ่มเติม)
- ไม่มีเมธอดนั้นใน MT5Service

**เข้าถึง MT5Account จาก MT5Service:**

```python
account = service.get_account()
# จากนั้นเรียกใช้เมธอด low-level ได้โดยตรง
```

---

## รูปแบบการใช้งาน

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # gRPC client ระดับ low-level
from pymt5.mt5_service import MT5Service  # wrapper ระดับ mid-level
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. สร้าง MT5Account (gRPC client ระดับ low-level)
    account = MT5Account(
        user=12345678,  # หมายเลข login ของ MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # ค่าเริ่มต้นคือ "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID สำหรับ instance ของ terminal (ไม่บังคับ)
    )

    # 2. เชื่อมต่อกับ MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # ชื่อ server/cluster ของโบรกเกอร์ MT5
        base_chart_symbol="EURUSD",  # Symbol สำหรับเริ่มต้นกราฟ
        timeout_seconds=120
    )

    # 3. ครอบด้วย MT5Service (ระดับ mid-level)
    service = MT5Service(account)

    # 4. ใช้เมธอดที่เพิ่มประโยชน์สูง
    summary = await service.get_account_summary()
    print(f"ยอดเงินคงเหลือ: ${summary.balance:.2f}, มูลค่า Equity: ${summary.equity:.2f}")

    # 5. สำหรับเมธอดที่ไม่เพิ่มประโยชน์ ให้พิจารณาเรียก Account โดยตรง
    # แทนการเรียก: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # เรียก Account โดยตรง: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. ปิดการเชื่อมต่อเมื่อใช้งานเสร็จ
    await account.disconnect()

asyncio.run(main())
```

---

## ดัชนีเมธอดทั้งหมด

### 1. ข้อมูลบัญชี (4 เมธอด)

**ภาพรวม:** [Account_Information.md](./1.%20Account_Information.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `get_account_summary()` | ✅ สูง | รวม RPC 5 ครั้งและแปลง datetime |
| `get_account_double()` | ⚪ ไม่มี | ส่งค่าต่อ: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ไม่มี | ส่งค่าต่อ: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ไม่มี | ส่งค่าต่อ: `return await account.account_info_string()` |

---

### 2. ข้อมูล Symbol (13 เมธอด)

**ภาพรวม:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ สูงมาก | รวม 17 ฟิลด์และแกะ protobuf list |
| `get_symbol_tick()` | ✅ สูง | แปลง Unix timestamp เป็น datetime และแกะข้อมูล 8 ฟิลด์ |
| `get_symbol_session_quote()` | ✅ สูง | แปลง protobuf Timestamp 2 ค่าเป็น datetime |
| `get_symbol_session_trade()` | ✅ สูง | แปลง protobuf Timestamp 2 ค่าเป็น datetime |
| `get_symbol_margin_rate()` | ⚪ ปานกลาง | แกะ protobuf และสร้าง dataclass |
| `get_symbols_total()` | ⚪ ต่ำ | แกะ `data.total` จาก protobuf |
| `get_symbol_double()` | ⚪ ต่ำ | แกะ `data.value` จาก protobuf |
| `get_symbol_integer()` | ⚪ ต่ำ | แกะ `data.value` จาก protobuf |
| `get_symbol_string()` | ⚪ ต่ำ | แกะ `data.value` จาก protobuf |
| `symbol_exist()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.symbol_is_synchronized()` |

---

### 3. Position และ Order (5 เมธอด)

**ภาพรวม:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ ปานกลาง | แปลง protobuf repeated เป็น Python list |
| `get_positions_total()` | ⚪ ต่ำ | แกะ `data.total_positions` จาก protobuf |
| `get_opened_orders()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `return await account.positions_history()` |

---

### 4. Market Depth (3 เมธอด)

**ภาพรวม:** [Market_Depth.md](./4.%20Market_Depth.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `get_market_depth()` | ✅ สูง | แปลง protobuf repeated เป็น List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ ปานกลาง | แกะ `data.opened_successfully` จาก protobuf |
| `unsubscribe_market_depth()` | ⚪ ปานกลาง | แกะ `data.closed_successfully` จาก protobuf |

---

### 5. การดำเนินการเทรด (6 เมธอด)

**ภาพรวม:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `check_order()` | ✅ สูงมาก | ดึง `mql_trade_check_result` ที่ซ้อนกันหลายชั้นเป็น OrderCheckResult (8 ฟิลด์) |
| `place_order()` | ✅ สูง | รวม 10 ฟิลด์ protobuf เป็น OrderResult dataclass |
| `modify_order()` | ✅ สูง | รวม 10 ฟิลด์ protobuf เป็น OrderResult dataclass |
| `close_order()` | ⚪ ต่ำ | แกะ `data.returned_code` จาก protobuf เป็น int |
| `calculate_margin()` | ⚪ ต่ำ | แกะ `data.margin` จาก protobuf เป็น float |
| `calculate_profit()` | ⚪ ต่ำ | แกะ `data.profit` จาก protobuf เป็น float |

---

### 6. เมธอด Streaming (async generator 5 ตัว)

**ภาพรวม:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| เมธอด | ประโยชน์ | การทำงาน |
|--------|-------|--------------|
| `stream_ticks()` | ✅ สูง | แปลง protobuf Timestamp เป็น datetime และสร้าง SymbolTick dataclass (8 ฟิลด์) |
| `stream_trade_updates()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ไม่มี | ส่งต่อโดยตรง: `async for data in account.on_trade_transaction(): yield data` |

---

## แนวทางปฏิบัติที่แนะนำ

### 1. ใช้เมธอดที่มีประโยชน์สูง

```python
# ดี — ใช้เมธอดที่เพิ่มประโยชน์จริง
summary = await service.get_account_summary()  # รวมการเรียก RPC 5 ครั้ง
symbols, _ = await service.get_symbol_params_many("EURUSD")  # รวมข้อมูล 17 ฟิลด์
result = await service.check_order(request)  # ดึงข้อมูลจาก protobuf ที่ซ้อนกันหลายชั้น

# พิจารณา — สำหรับเมธอดที่ไม่มีประโยชน์เพิ่ม ให้เรียก Account โดยตรง
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# แทนการเรียก: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. ตรวจสอบการดำเนินการเทรด

```python
# ใช้ check_order() ก่อน place_order() เสมอ — เมธอดนี้มีประโยชน์สูงมาก!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"สำเร็จ! คำสั่ง: {result.order}")
```

### 3. จัดการ Error

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"เกิด Error: {e}")
```

### 4. ใช้ Cancellation Event เพื่อยกเลิก Stream

```python
import asyncio

cancel_event = asyncio.Event()

# ใช้ stream_ticks() ซึ่งมีประโยชน์สูง
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time เป็น datetime อยู่แล้ว!
    if should_stop:
        cancel_event.set()
```

---


**เลือกใช้โดยพิจารณาจากประโยชน์ของการประมวลผลจริง ไม่ใช่ดูแค่ระดับ API!**
