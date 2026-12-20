# อภิธานศัพท์ PyMT5

> คำศัพท์และแนวคิดเฉพาะของโปรเจกต์ อภิธานศัพท์นี้รวบรวมคำที่ใช้เรียกสถาปัตยกรรมและองค์ประกอบของ PyMT5 รวมถึงคำศัพท์เกี่ยวกับการทำงานอัตโนมัติด้านการเทรดที่ใช้ตลอด codebase

---

## 🏗️ คำศัพท์ด้านสถาปัตยกรรม

### สถาปัตยกรรมสามชั้น

รูปแบบการออกแบบหลักของ PyMT5 ซึ่งแบ่งเป็นสามระดับ abstraction:

- **Tier 1 (MT5Account):** การสื่อสาร gRPC ระดับ low-level กับ MT5 terminal
- **Tier 2 (MT5Service):** wrapper methods ที่ใช้ dataclasses และชนิดข้อมูลของ Python
- **Tier 3 (MT5Sugar):** convenience methods ระดับ high-level พร้อมรูปแบบที่เตรียมไว้

---

### MT5Account

**🔹 Tier 1 - API ระดับ Low-Level**

ชั้นพื้นฐานที่ให้เข้าถึง MT5 terminal โดยตรงผ่าน gRPC protocol

**ลักษณะสำคัญ:**

- เรียก gRPC ไปยัง MT5 terminal โดยตรง
- มีระบบช่วยให้การเชื่อมต่อกลับมาทำงานได้ พร้อม reconnect อัตโนมัติ
- ทำงานกับ protobuf Request/Response objects
- ควบคุมได้เต็มที่ แต่มีความซับซ้อนสูงสุด
- **43 async methods** ครอบคลุม operations ของ MT5 ทั้งหมด
- คืน protobuf Data objects
- reconnect อัตโนมัติโดยใช้ exponential backoff
- จัดการ session พร้อมติดตาม UUID

**เหมาะใช้เมื่อ:** เป็นผู้ใช้ขั้นสูงที่ต้องควบคุมรายละเอียด ต้องการ custom integrations หรือสร้าง wrappers เอง

**ที่อยู่:** `package/MetaRpcMT5/mt5_account.py` (ประมาณ 1900 บรรทัด) — class ที่ export โดย `MetaRpcMT5`

**เอกสาร:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - Wrappers API**

ชั้นกลางที่มี method signatures แบบเรียบง่าย โดยไม่ต้องจัดการความซับซ้อนของ proto เอง

**ลักษณะสำคัญ:**

- คืนชนิดข้อมูล Python ที่ใช้งานได้โดยตรง (float, int, str, datetime)
- แกะ protobuf .data wrappers ให้อัตโนมัติ
- แปลง Timestamp เป็น datetime objects
- แปลงชนิดข้อมูลจาก proto เป็น Python primitives/dataclasses
- ตั้งชื่อ methods ให้เข้าใจง่ายขึ้น
- ไม่มี auto-normalization (คุณควบคุม precision เอง)
- **37 methods** สำหรับสถานการณ์ทั่วไป
- หน้าที่หลัก: เป็นชั้น middleware ด้านสถาปัตยกรรมให้ MT5Sugar

**ระดับประโยชน์ของ methods:**

- ✅ **11 methods ที่มีประโยชน์สูง/สูงมาก** — รวม RPC calls หลายรายการ แกะ protobuf ที่ซับซ้อน และแปลง datetime

- ⚪ **25 methods ที่มีประโยชน์น้อยหรือไม่มีเพิ่ม** — ส่งค่าผ่านตรง ๆ หรือดึงข้อมูลจากฟิลด์เดียวอย่างง่าย

**เหมาะใช้เมื่อ:** สร้างกลยุทธ์เองและต้องการควบคุมมากกว่า Sugar แต่ไม่ต้องการความซับซ้อนเท่า MT5Account

**ที่อยู่:** `src/pymt5/mt5_service.py` (มากกว่า 1200 บรรทัด)

**เอกสาร:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - Convenience API**

API ระดับ high-level สำหรับ operations การเทรดทั่วไป

**ลักษณะสำคัญ:**

- มี properties สำหรับเข้าถึงข้อมูลทันที (`await sugar.balance`)
- รองรับ context manager (`async with MT5Sugar(service) as sugar`)
- ใช้ Enums แทน magic numbers (`Period.TODAY`, `OrderType.BUY`)
- มี methods แบบรวมพร้อมค่าเริ่มต้นที่เหมาะสม
- เรียก operations ได้ในบรรทัดเดียว
- มี type hints ทั่วทั้ง API
- API ใช้ง่ายที่สุดและจัดการ edge cases ให้
- **เป็นจุดเริ่มต้นที่ดีที่สุด** สำหรับ use cases 95%
- **62 methods + 7 properties = รวม 69 รายการ**

**ฟีเจอร์หลัก:**

- `buy_market(symbol, volume)` — เปิด position ได้ในบรรทัดเดียว
- `calculate_position_size(symbol, risk_percent, sl_pips)` — คำนวณ volume อัตโนมัติตามความเสี่ยง
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — เปิดรายการพร้อม SL/TP ที่กำหนดเป็น pip
- `get_balance()`, `get_equity()` — async methods สำหรับอ่านข้อมูลบัญชี
- `close_all_positions()` — ปิดรายการทั้งหมดฉุกเฉิน

**เหมาะใช้เมื่อ:** ต้องการพัฒนาอย่างรวดเร็ว ทำต้นแบบ ใช้กลยุทธ์ง่าย ๆ หรือเขียนสคริปต์สั้น ๆ

**ที่อยู่:** `src/pymt5/mt5_sugar.py` (มากกว่า 2100 บรรทัด)

**เอกสาร:** [ภาพรวม MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 แนวคิดเฉพาะของ Python

### รูปแบบ Async/Await
รูปแบบ asynchronous programming ที่มีมาให้ใน Python

**ทุก method ใน PyMT5 เป็น async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # สร้าง client และเชื่อมต่อ
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # ต้องใช้ 'await' กับทุก async operation
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# เรียกใช้ async function
asyncio.run(main())
```

**ทำไมต้องใช้ async?**

- ทำ I/O แบบ non-blocking สำหรับ gRPC calls
- ทำงานหลาย operations ได้มีประสิทธิภาพขึ้น
- จัดการ streaming data ได้ดี
- เป็นรูปแบบมาตรฐานของ Python สำหรับ operations ผ่านเครือข่าย

**เอกสาร:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
โครงสร้างข้อมูลแบบมีระเบียบของ Python

**MT5Service ใช้ dataclasses เพื่อจัดโครงสร้างข้อมูลให้อ่านง่าย:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # หมายเลข login ของบัญชี
    balance: float                                  # ยอดเงินในบัญชี
    equity: float                                   # มูลค่า Equity (ยอดเงินคงเหลือ + P&L ลอยตัว)
    user_name: str                                  # ชื่อลูกค้า
    leverage: int                                   # อัตราทด ของบัญชี (เช่น 100)
    trade_mode: Any                                 # โหมดเทรด (demo/real/contest)
    company_name: str                               # ชื่อบริษัท broker
    currency: str                                   # สกุลเงินฝาก
    server_time: Optional[datetime]                 # เวลาของ server
    utc_timezone_shift_minutes: int                 # ส่วนต่าง timezone จาก UTC
    credit: float                                   # วงเงินเครดิต
    margin: float                                   # Margin ที่ใช้ไป
    free_margin: float                              # margin ที่ใช้ได้
    margin_level: float                             # ระดับ margin %
    profit: float                                   # Floating P&L

# วิธีใช้งาน
summary = await service.get_account_summary()
print(f"ยอดเงิน: {summary.balance}")  # เข้าถึง attribute ได้โดยตรง
print(f"เวลา: {summary.server_time}")  # เป็น datetime object อยู่แล้ว
```

**ข้อดี:**

- มี type hints ให้ IDE แสดง autocomplete
- เข้าถึง attribute ได้สะดวก (ไม่ต้องใช้ dict keys)
- สร้าง __repr__ และ __eq__ ให้อัตโนมัติ
- กำหนดให้แก้ไขไม่ได้ด้วย frozen=True

---

### Async Generators
วิธี stream data แบบ asynchronous ของ Python

**Streaming methods จะคืน async generators:**
```python
# Streaming จะคืน async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"เวลา: {tick.time}")

    # หยุดได้ทุกเมื่อ
    if some_condition:
        break

# cleanup ให้อัตโนมัติเมื่อออกจาก loop
```

**หลักสำคัญ:**

- ใช้ `async for` เพื่อรับข้อมูล
- generator จะหยุดเองเมื่อใช้ break
- ไม่ต้อง cleanup ด้วยตัวเอง
- ใช้ `async with` เพื่อกำหนดขอบเขตการ stream ได้

**ตัวอย่างกำหนด timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("หมดเวลาในการประมวลผล")
```

---

### ➕ Properties
computed attributes ของ Python ที่เรียกใช้เหมือน fields ทั่วไป

**MT5Sugar ใช้ properties เพื่อเข้าถึงข้อมูลได้ทันที:**

```python
# เรียก properties โดยไม่ต้องใส่วงเล็บ!
balance = await sugar.balance       # ไม่ใช่ sugar.get_balance()
equity = await sugar.equity         # ไม่ใช่ sugar.get_equity()
margin = await sugar.margin         # ไม่ใช่ sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# ทั้งหมดเป็น async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**ข้อดี:**

- syntax กระชับและอ่านง่ายขึ้น
- เรียกใช้เหมือนการเข้าถึง attribute
- เบื้องหลังยังทำงานแบบ async
- เหมาะกับสคริปต์ที่ต้องการความรวดเร็ว

---

### Context Managers
รูปแบบของ Python สำหรับ cleanup resources โดยอัตโนมัติ

**MT5Sugar รองรับ async with:**
```python
# สร้าง stack ให้ครบ
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# ใช้ sugar ผ่าน context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# cleanup เมื่อทำงานเสร็จ
await account.disconnect()
```

**ทำไมต้องใช้ context managers?**

- โครงสร้างโค้ดอ่านง่ายขึ้น
- เป็นรูปแบบมาตรฐานของ Python
- ใช้ resources ภายในขอบเขตที่กำหนด

**สำคัญ: ต้อง cleanup ด้วยตัวเอง**

เมื่อทำงานเสร็จให้เรียก `await account.disconnect()` เพื่อปิด gRPC connection ที่เปิดค้างไว้ (`account.channel`) และคืน resources:

- ปิด gRPC connection ที่เปิดค้างไว้
- คืน network resources
- ป้องกัน connection leaks
- หลีกเลี่ยง errors แบบ DEADLINE_EXCEEDED ตอนออกจากโปรแกรม

หากไม่เรียก `disconnect()` connection จะยังเปิดอยู่และอาจทำให้ resources รั่วไหลหรือเกิด errors ตอนปิดโปรแกรม

**รูปแบบที่แนะนำเพื่อ cleanup ให้ถูกต้อง:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ทำงานตรงนี้
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # cleanup ทุกครั้ง
```

---

## 📦 แนวคิดทางเทคนิค

### Auto-Normalization
การปรับ trading parameters ให้ตรงตามข้อกำหนดของ broker โดยอัตโนมัติ

**ค่าที่ถูก normalize:**

- **Volumes:** ปัดตาม volume step ของ broker (เช่น 0.01 lot)
- **Prices:** ปัดตาม tick size/digits ของ symbol (เช่นทศนิยม 5 ตำแหน่งสำหรับ EURUSD)
- **Stop Loss / Take Profit:** ปรับตาม precision ของ symbol

**ทำที่ไหน:** MT5 terminal จัดการ normalization เอง (ทั้ง MT5Service และ MT5Sugar ได้ประโยชน์จากขั้นตอนนี้)

**ตัวอย่าง:**
```python
# คุณส่งค่า: volume=0.0234
# Terminal ปรับเป็น: volume=0.02 (หาก step ของ broker คือ 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**ปรับ normalization เองเมื่อจำเป็น:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# อ่าน volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# ปัดค่าให้ตรงกับ step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Result: 0.02

# อ่านจำนวน digits ของ symbol เพื่อ normalize ราคา
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# ปัดราคาให้ได้จำนวน digits ที่กำหนด
price = 1.09876543
normalized_price = round(price, digits)
# Result: 1.09877 (for 5-digit broker)
```

---

### การคำนวณ Volume ตามความเสี่ยง

คำนวณขนาด position ตามจำนวนเงินที่ยอมเสี่ยง แทนการกำหนด lot size ตายตัว

**สูตร:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**พารามิเตอร์:**

- `risk_amount` — จำนวนเงินที่ยอมเสี่ยง (เช่น $50)
- `stop_loss_pips` — ระยะจากราคาไปยัง SL เป็น pip (เช่น 20 pip)
- ผลลัพธ์: lot size ที่เสี่ยง $50 พอดีหากราคาแตะ SL

**Methods (MT5Sugar):**

```python
# คำนวณ volume ตามความเสี่ยงที่กำหนด
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# เสี่ยง 2% เมื่อกำหนด SL 50 pip

# ส่ง Buy โดยคำนวณขนาดตามความเสี่ยง
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**กรณีใช้งาน:** จัดการความเสี่ยงให้สม่ำเสมอในทุกรายการเทรด

---

### Points กับ Pips
**Point:** การเคลื่อนไหวของราคาที่เล็กที่สุดของ symbol (1 tick)

**Pip:** หน่วยวัดราคาแบบดั้งเดิมของ forex (ส่วนใหญ่เท่ากับ 0.0001)

**ความสัมพันธ์:**

- **broker ที่แสดง 5 หลัก:** 1 pip = 10 points (EURUSD: 1.10000 ถึง 1.10010 = 1 pip)
- **broker ที่แสดง 3 หลัก:** 1 pip = 1 point (USDJPY: 110.00 ถึง 110.01 = 1 pip)

**ใน PyMT5:** API ทั้งหมดใช้ **points** เพื่อให้สอดคล้องกัน

**การแปลงหน่วย:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# อ่านขนาด point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 สำหรับ broker ที่แสดง 5 หลัก

# แปลง pips เป็น points
pips = 20
points = pips * 10  # สำหรับคู่เงินที่แสดง 5 หลัก
```

**ทำไมใช้ points?** เป็นหน่วยกลางที่ใช้ได้กับทุก instrument (forex, metals, indices, crypto)

---

### Methods ที่รับค่าเป็น Pip
methods ที่ช่วยให้ผู้เทรด forex กำหนดระยะเป็น pips แทน points ได้สะดวกขึ้น

**Methods (MT5Sugar):**

```python
# market orders ที่กำหนด SL/TP เป็น pip
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# หรือใช้ alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# หรือใช้ alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# pending orders ที่กำหนด SL/TP เป็น pip (ต้องระบุราคาแบบ absolute)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**ข้อดี:**

- ระบุ SL/TP เป็น pips ซึ่งคุ้นเคยสำหรับผู้เทรด forex
- แปลงเป็นราคาให้อัตโนมัติ
- ลด error เมื่อเทียบกับการคำนวณเอง

---

### Trailing Stop

Stop Loss แบบปรับตามราคาไปในทิศทางที่ทำกำไร

**วิธีทำงาน:**

1. เปิด position พร้อม SL เริ่มต้น
2. เมื่อกำไรถึงค่าที่กำหนด (เช่น +40 pips)
3. เลื่อน SL ไปที่ breakeven หรือระดับที่ดีกว่า
4. SL เลื่อนตามราคาโดยรักษาระยะคงที่
5. ล็อกกำไรไว้เมื่อราคาเคลื่อนไหวไปในทิศทางที่เป็นประโยชน์

**ตัวอย่างการใช้งาน:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # อ่าน position เพื่อตรวจสอบกำไร
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # ดอลลาร์
    trailing_distance_pips = 20  # ระยะ 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # สำหรับ broker ที่แสดง 5 หลัก

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # เลื่อน SL ขึ้นเท่านั้น (สำหรับ position แบบ BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**กรณีใช้งาน:** ล็อกกำไรเมื่อตลาดมีแนวโน้มชัดเจน

---

### Hedging
การเปิด position ฝั่งตรงข้ามเพื่อล็อกระดับกำไร/ขาดทุนปัจจุบัน

**วิธีทำงาน:**

1. เปิด position หลัก (เช่น BUY EURUSD 0.1 lot)
2. ราคาเคลื่อนไหวสวนทาง (-50 pips)
3. เปิด hedge: SELL EURUSD 0.1 lot
4. position สุทธิ = 0 (ล็อกขาดทุนไว้ที่ -50 pips)

**จุดประสงค์:**

- ล็อกผลขาดทุนแทนการปิดที่ stop-loss
- ป้องกัน position ระหว่างตลาดผันผวน/มีข่าว
- รอโอกาสที่เหมาะสมกว่าเพื่อออกจาก position

**การใช้งาน:**
```python
# position หลัก
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... เมื่อราคาเคลื่อนไหวสวนทาง ...

# เปิด hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# position สุทธิ = 0 และล็อกผลขาดทุนไว้
```

**คำเตือน:** broker หรือข้อกำกับดูแลบางแห่งไม่อนุญาตให้ทำ hedging โดยทั่วไป broker ในสหรัฐฯ ไม่รองรับ hedging

---

### Pending Order
คำสั่งที่จะทำงานโดยอัตโนมัติเมื่อราคาถึงระดับที่กำหนด

**ประเภท:**

- **BUY LIMIT:** ซื้อที่ราคาต่ำกว่าราคาปัจจุบัน (คาดว่าราคาจะย่อลงแล้วขึ้นต่อ)
- **SELL LIMIT:** ขายที่ราคาสูงกว่าราคาปัจจุบัน (คาดว่าราคาจะขึ้นแล้วปรับลง)
- **BUY STOP:** ซื้อที่ราคาสูงกว่าราคาปัจจุบัน (breakout ขึ้น)
- **SELL STOP:** ขายที่ราคาต่ำกว่าราคาปัจจุบัน (breakout ลง)

**Methods (MT5Sugar):**

```python
# Buy limit โดยไม่กำหนด SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit พร้อม SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop โดยไม่กำหนด SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop พร้อม SL/TP (ไม่มี method เฉพาะ ให้ใช้ sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 คำศัพท์เกี่ยวกับ gRPC และ Protocol

### gRPC

framework RPC (Remote Procedure Call) ประสิทธิภาพสูงที่ใช้ HTTP/2

**ใน PyMT5:**

- MT5Account ส่ง gRPC requests ไปยัง MT5 terminal
- Terminal เปิด gRPC server (ตั้งค่าผ่าน gateway)
- ทุก operation ใช้รูปแบบ Request/Response
- ใช้ async/await เพื่อให้ calls ทำงานแบบ non-blocking

**ตั้งค่าการเชื่อมต่อ:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**เอกสาร:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers คือรูปแบบ serialization ของข้อมูลที่ไม่ผูกกับภาษาใดภาษาหนึ่ง พัฒนาโดย Google

**ใน PyMT5:**

- methods ทั้งหมดของ MT5Account ใช้ protobuf Request/Response
- สร้างจากไฟล์ .proto
- serialization แบบ binary ที่มีประสิทธิภาพ
- โครงสร้าง message ที่ตรวจสอบชนิดข้อมูลได้

**ตัวอย่าง:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ระดับ MT5Account — แกะ protobuf response ภายใน method ให้อยู่แล้ว
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# คืนค่าเป็น float (เช่น 10000.0)
# หมายเหตุ: ก่อนคืนค่า method จะดึง res.data.requested_value ออกมาภายใน

# ระดับ MT5Service — ได้ผลลัพธ์เดียวกัน แต่ใช้ชื่อ method ต่างกัน
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# คืนค่าเป็น float (เช่น 10000.0)
```

**ทั้ง MT5Account และ MT5Service คืนชนิดข้อมูล Python ที่ใช้งานได้โดยตรง (float, int, str) ไม่ใช่ protobuf objects**

---

### ℹ️ Return Codes

return codes จาก protobuf ที่บอกว่า operation สำเร็จหรือล้มเหลว

**codes ที่พบบ่อย:**

- **10009** = สำเร็จ (TRADE_RETCODE_DONE)
- **10008** = วาง pending order แล้ว (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = ปฏิเสธ request
- **10013** = request ไม่ถูกต้อง
- **10014** = volume ไม่ถูกต้อง
- **10015** = ราคาไม่ถูกต้อง
- **10016** = stops ไม่ถูกต้อง
- **10018** = ตลาดปิด
- **10019** = เงินไม่เพียงพอ
- **10031** = ไม่มีการเชื่อมต่อกับ trade server

**ตรวจสอบ returned_code ในทุก trading operation เสมอ**

**ตัวอย่าง:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"เทรดสำเร็จ! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("เงินไม่เพียงพอ")
else:
    print(f"เทรดไม่สำเร็จ: code {result.returned_code}")
```

**เอกสาร:** [คู่มืออ้างอิง Return Codes](RETURN_CODES_REFERENCE.md)

---

### 📡 รูปแบบ Streaming
รับ data streams แบบ real-time โดยใช้ async generators

**ตัวอย่าง streaming methods:**
```python
# stream ข้อมูล tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # cleanup อัตโนมัติ

# stream เหตุการณ์การเทรด
async for trade_data in account.on_trade():
    print(f"ประเภท: {trade_data.type}")
    if trade_data.event_data:
        print(f"คำสั่งใหม่: {len(trade_data.event_data.new_orders)}")

# stream กำไรของ position (poll ทุก 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**หลักสำคัญ:**

- ใช้ `async for` เพื่อรับ stream
- ใช้ break เพื่อหยุด stream (cleanup อัตโนมัติ)
- ไม่ต้อง cleanup ด้วยตัวเอง
- ใช้ asyncio.timeout เพื่อจำกัดเวลาได้ (Python 3.11 ขึ้นไป)

**ตัวอย่างกำหนด timeout:**
```python
import asyncio

# Python 3.11 ขึ้นไป
async with asyncio.timeout(60):  # สูงสุด 60 วินาที
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 หรือต่ำกว่า — ใช้ asyncio.wait_for แทน
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**เอกสาร:** [การจัดการ gRPC Stream](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ คำศัพท์การเทรด

### คำศัพท์การเทรดพื้นฐาน

แนวคิดหลักที่นักเทรดทุกคนควรเข้าใจก่อนใช้งาน MT5

| คำศัพท์ | คำอธิบาย | ตัวอย่าง / รายละเอียด |
|------|-------------|-------------------|
| **Bid** | ราคาที่ broker **ซื้อ** จากคุณ (คุณ **ขาย** ที่ Bid) | EURUSD Bid: 1.10000 |
| **Ask** | ราคาที่ broker **ขาย** ให้คุณ (คุณ **ซื้อ** ที่ Ask) | EURUSD Ask: 1.10002 |
| **Spread** | ส่วนต่างระหว่าง Ask กับ Bid (ค่าบริการของ broker) | Ask 1.10002 - Bid 1.10000 = spread 2 pips |
| **Long / Buy** | เปิด position แบบ BUY (ได้กำไรเมื่อราคาขึ้น) | ซื้อ EURUSD ที่ 1.10000 ปิดที่ 1.10050 = กำไร +50 pips |
| **Short / Sell** | เปิด position แบบ SELL (ได้กำไรเมื่อราคาลง) | ขาย EURUSD ที่ 1.10000 ปิดที่ 1.09950 = กำไร +50 pips |
| **Position** | รายการเทรดที่เปิดอยู่ (BUY หรือ SELL) ซึ่งอาจมีกำไรหรือขาดทุน | BUY 0.1 lot EURUSD ที่ 1.10000 (ขณะนี้กำไร +$50) |
| **Order** | คำสั่งสำหรับเปิด position | Market Order (ทำทันที), Pending Order (ทำเมื่อถึงราคาที่กำหนด) |
| **Market Order** | order ที่ทำงานทันทีที่ราคาปัจจุบัน | BUY EURUSD ที่ราคา Ask ปัจจุบัน |
| **Pending Order** | order ที่ทำงานอัตโนมัติเมื่อราคาถึงระดับที่กำหนด | BUY LIMIT ที่ 1.09950 (เมื่อราคาลงมาถึงระดับนั้น) |
| **Lot / Volume** | ขนาด position (1 lot = 100,000 หน่วยของสกุลเงินหลัก) | 0.01 lot = 1,000 หน่วย (micro lot) |
| **Stop Loss (SL)** | ระดับราคาที่กำหนดให้ออกจากรายการอัตโนมัติเพื่อจำกัดขาดทุน | SL ที่ 1.09950 จำกัดการขาดทุนไว้ที่ 50 pips |
| **Take Profit (TP)** | ระดับราคาที่กำหนดให้ปิดรายการอัตโนมัติเพื่อรับกำไร | TP ที่ 1.10050 ล็อกกำไร 50 pips |
| **Pip** | หน่วยมาตรฐานของการเคลื่อนไหวของราคา (ส่วนใหญ่ใน forex คือ 0.0001) | EURUSD: 1.10000 ถึง 1.10001 = 1 pip |
| **Point** | การเคลื่อนไหวของราคาที่เล็กที่สุด (1 tick) | broker ที่แสดง 5 หลัก: 1 pip = 10 points |
| **Leverage** | เงินทุนที่ broker ให้ยืม (เช่น 1:100) | Leverage 1:100 ช่วยให้ควบคุมเงิน $100,000 ด้วย margin $1,000 |
| **Margin** | เงินที่กันไว้เป็นหลักประกันสำหรับ positions ที่เปิดอยู่ | เปิด EURUSD 1 lot ด้วย leverage 1:100 = margin $1,000 |
| **Free Margin** | เงินที่พร้อมใช้เปิด positions ใหม่ | Balance $10,000 - Margin $1,000 = Free Margin $9,000 |
| **Balance** | เงินในบัญชีโดยไม่รวมผลของ positions ที่ยังเปิดอยู่ | เงินฝากเริ่มต้น + กำไร/ขาดทุนจากรายการที่ปิดแล้ว |
| **Equity** | มูลค่าปัจจุบันของบัญชี (Balance +/- floating profit/loss) | Balance $10,000 + Floating profit $500 = Equity $10,500 |
| **Floating P/L** | กำไร/ขาดทุนที่ยังไม่เกิดขึ้นจริงของ positions ที่เปิดอยู่ | position มีกำไร +$50 ในขณะนี้ (ยังไม่ปิด) |
| **Margin Level** | อัตราส่วน Equity ต่อ Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | การแจ้งเตือนเมื่อ Margin Level ต่ำกว่าระดับที่กำหนด | broker แจ้งเตือนที่ Margin Level 100% |
| **Stop Out** | บังคับปิด positions เมื่อ Margin Level ต่ำถึงขั้นวิกฤต | broker ปิด positions ที่ Margin Level 50% |
| **Drawdown** | การลดลงจากจุดสูงสุดของ balance/equity | จากจุดสูงสุด $11,000 เหลือ $10,000 = drawdown $1,000 (9.09%) |
| **Slippage** | ส่วนต่างระหว่างราคาที่คาดกับราคาที่ทำรายการจริง | ขอราคา 1.10000 แต่ทำได้ที่ 1.10003 = slippage 3 pips |

**คำสำคัญสำหรับการใช้ API:**

```python
# อ่านราคา
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# อ่านสถานะบัญชี
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# เปิด positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# ปิด positions
await sugar.close_position(buy_ticket)

# แก้ไข SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### จำนวนเงินที่ยอมเสี่ยง
จำนวนเงินที่ยอมรับการขาดทุนได้หากราคาแตะ Stop Loss

**ตัวอย่าง:** เสี่ยง $50 ต่อรายการ หมายความว่าหากราคาแตะ SL คุณจะขาดทุน $50 พอดี

**ใช้ใน:**

```python
# คำนวณ volume สำหรับความเสี่ยง 2% และ SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# เปิดรายการโดยคำนวณขนาดตามความเสี่ยง
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# เสี่ยง 2% ของ balance พอดี
```

---

### Breakeven
การเลื่อน Stop Loss มาที่ราคาเข้า เพื่อไม่ให้รายการมีความเสี่ยงขาดทุน

**ตัวอย่าง:**

- ราคาเข้า: BUY ที่ 1.10000
- ราคาขึ้นไปที่ 1.10050 (กำไร +50 pips)
- เลื่อน SL จาก 1.09950 มาที่ 1.10000 (breakeven)
- จากนั้นไม่มีความเสี่ยงขาดทุน: กรณีแย่ที่สุดคือปิดที่ breakeven

**ตัวอย่างการใช้งาน:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
กลยุทธ์ที่วาง pending orders หลายรายการโดยเว้นระยะเท่ากันทั้งเหนือและใต้ราคาปัจจุบัน

**วิธีทำงาน:**

1. วาง Buy Limit orders ไว้ต่ำกว่าราคาปัจจุบัน (เช่น ทุก 20 pips)
2. วาง Sell Limit orders ไว้สูงกว่าราคาปัจจุบัน (เช่น ทุก 20 pips)
3. เมื่อราคาแกว่ง orders จะทำงานและปิดที่ TP
4. เหมาะกับตลาดที่เคลื่อนไหวในกรอบ

**ตัวอย่าง:**
```
ราคา: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**การใช้งาน:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # แปลง pips เป็น points

    # Buy Limit ต่ำกว่า Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit สูงกว่า Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**คำเตือน:** ความผันผวนสูงอาจทำให้ orders จำนวนมากทำงานและเพิ่ม exposure

---

### Scalping
กลยุทธ์เทรดเร็วเพื่อทำกำไรครั้งละน้อย (5–25 pips) และใช้ stop ที่กระชับ (10–20 pips)

**ลักษณะ:**

- ถือ position ช่วงสั้นมาก (ไม่กี่วินาทีถึงไม่กี่นาที)
- อัตราชนะสูง แต่กำไรต่อรายการน้อย
- อัตราส่วน Risk:Reward โดยทั่วไปอยู่ที่ 1:1 ถึง 1:2
- ต้องใช้ spreads ต่ำ

**ตัวอย่างการใช้งาน:**
```python
# ทำ Scalping โดยตั้ง SL 10 pip และ TP 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
การวาง orders ไว้ทั้งสองฝั่งของราคาก่อนประกาศข่าวสำคัญ

**วิธีทำงาน:**

1. ก่อนข่าวออก: วาง Buy Stop ไว้ด้านบน และ Sell Stop ไว้ด้านล่าง
2. เมื่อข่าวออก: ราคา breakout ไปด้านใดด้านหนึ่ง
3. order หนึ่งทำงาน ให้ยกเลิกอีก order
4. จับจังหวะความผันผวนที่พุ่งขึ้น

**ตัวอย่าง:**
```
ปัจจุบัน price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> ราคา spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**ตัวอย่างการใช้งาน:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # ระยะ 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... รอข่าว ...

# หมายเหตุ: MT5Sugar ไม่มี method delete_order
# หากต้องการยกเลิก pending orders ให้ใช้ methods ระดับ MT5Service หรือ MT5Account
```

**คำเตือน:** Slippage ช่วงข่าวอาจทำให้ orders ทั้งสองฝั่งทำงานได้

---

### ขีดจำกัด Volume
ข้อจำกัดของ broker เกี่ยวกับขนาด position

**อ่านค่าได้ด้วย:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**ใช้สำหรับ:** ตรวจสอบ volume

**การตรวจสอบ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # ปัดค่าให้ตรงกับ step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 คำศัพท์เกี่ยวกับ Configuration

### settings.json

ตัวอย่างจะอ่าน configuration จาก **`examples/0_common/settings.json`** ซึ่งเป็น JSON ธรรมดาที่ `load_settings()` โหลดจาก `examples/0_common/demo_helpers.py` โปรเจกต์นี้ไม่มีชั้น `.env` / environment variables

**ฟิลด์:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **จำเป็น** (ตรวจสอบโดย `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`
- **ไม่บังคับ:** `api_key` — หากไม่มีค่าจะใช้ environment variable `MRPC_API_KEY` และหากไม่มีเช่นกันจะใช้ `"TRIAL"`
- เก็บ `host`, `port` และ `test_volume` ไว้เป็นข้อมูลอ้างอิง แต่ **ไม่ได้** อ่านโดย `load_settings()` / `create_and_connect_mt5()`

`grpc_server` คือที่อยู่ MetaRPC gateway ส่วน `mt_cluster` คือชื่อ MT5 server ที่ส่งให้ `connect_by_server_name()`

**วิธีใช้:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # อ่าน settings.json
account = await create_and_connect_mt5(config)  # สร้าง MT5Account แล้วเรียก connect_by_server_name(server_name=config["mt_cluster"])
```

**คำเตือน:** `settings.json` มี credentials จริง — อย่าใส่ไฟล์นี้ใน git (เพิ่มลงใน `.gitignore`)

---

## คำศัพท์ที่ใช้ข้าม Components

### Batch Operations
ดำเนินการกับ positions/orders หลายรายการพร้อมกัน

**Methods (MT5Sugar):**
```python
# ปิด positions ทั้งหมด
count = await sugar.close_all_positions()          # ทุก position
count = await sugar.close_all_positions("EURUSD")  # เฉพาะ symbol ที่ระบุ
```

**หมายเหตุ:** หากต้องการลบ pending orders ให้ใช้ methods ระดับ MT5Service หรือ MT5Account

**กรณีใช้งาน:** ออกจากตลาดฉุกเฉิน cleanup เมื่อจบ session หรือ reset กลยุทธ์

---

### 📝 การค้นหาประวัติ
ดึงข้อมูล orders และ positions ในอดีตมาวิเคราะห์

**Methods (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# อ่านประวัติ order
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# อ่านประวัติ position
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**กรณีใช้งาน:** วิเคราะห์ผลการทำงาน ตรวจสอบ trade logs และประเมินกลยุทธ์

---

### โปรเจกต์เพื่อการศึกษา

ตัวอย่างและ helpers ของ PyMT5 จัดทำเพื่อการเรียนรู้และสาธิต API ไม่ใช่ระบบเทรดสำหรับใช้งานจริง

**สิ่งที่ควรเข้าใจ:**

- ศึกษาโค้ดและรูปแบบการใช้งาน (ได้)
- ปรับให้เหมาะกับความต้องการของคุณ (ได้)
- ทดสอบกับบัญชี demo (ได้)
- ใช้เป็นต้นแบบสำหรับสร้างกลยุทธ์ของคุณ (ได้)
- อย่านำไปใช้กับเงินจริงโดยไม่ปรับแก้ (ไม่ได้)
- อย่าคาดหวังการจัดการความเสี่ยงระดับ production (ไม่ได้)
- อย่าคาดหวังว่าจะจัดการ edge cases และ errors ได้ครบทุกกรณี (ไม่ได้)

**จำไว้:** นี่คือตัวอย่างเพื่อการศึกษา ไม่ใช่ระบบ production ที่ผ่านการทดสอบใช้งานจริงมาอย่างหนัก

---

## รูปแบบการเขียนเฉพาะของ Python

### Exception Handling
กลไกของ Python สำหรับจัดการ API errors

**Custom exceptions:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"เชื่อมต่อไม่สำเร็จ: {e}")
except ApiExceptionMT5 as e:
    print(f"API error: {e}")
```

**Errors จาก trading operations:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"เปิด position แล้ว: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar จะ raise RuntimeError หาก returned_code != 10009
    print(f"เทรดไม่สำเร็จ: {e}")
except Exception as e:
    print(f"เกิด error ที่ไม่คาดคิด: {e}")
```

---

### Type Hints
การระบุชนิดข้อมูลแบบ static ซึ่งเป็น optional ของ Python เพื่อให้ IDE ช่วยได้ดีขึ้น

**โค้ด PyMT5 ทั้งหมดใช้ type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """อ่านยอดเงินในบัญชี"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """เปิด BUY position ที่ราคาตลาด

    Returns:
        int: หมายเลข Ticket
    """
    pass
```

**ข้อดี:**

- IDE autocomplete
- ตรวจสอบชนิดข้อมูลแบบ static (mypy)
- เอกสารประกอบชัดเจนขึ้น
- ตรวจพบ errors ก่อนรันโปรแกรม

---

### 🧱 Enums
ชนิดข้อมูล enumeration ของ Python สำหรับ constants ที่มีชื่อ

**PyMT5 ใช้ enums แทน magic numbers:**
```python
# enums ของ MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# enums ของ Protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ใช้แทน magic numbers
order_type = OrderType.BUY  # แทนค่า 0
period = Period.TODAY       # แทนค่า 0

# properties ของ Symbol
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # แทนค่า 1
)

# properties ของ Account
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # แทนค่า 0
)
```

**เอกสาร:** [คู่มืออ้างอิงการใช้ Enums](ENUMS_USAGE_REFERENCE.md)

---

## ดูเพิ่มเติม

- **[ภาพรวมหลัก MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — คู่มืออ้างอิง API ระดับ low-level ฉบับเต็ม
- **[ภาพรวม MT5Service API](../MT5Service/MT5Service.Overview.md)** — API wrappers ระดับกลาง
- **[คู่มืออ้างอิง MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** — Sugar API ระดับ high-level
- **[การจัดการ gRPC Stream](GRPC_STREAM_MANAGEMENT.md)** — คู่มือ subscriptions แบบ streaming
- **[คู่มืออ้างอิง Return Codes](RETURN_CODES_REFERENCE.md)** — รายการ return codes ฉบับเต็ม
- **[คู่มือ User Code Sandbox](USERCODE_SANDBOX_GUIDE.md)** — วิธีเขียนโค้ดของคุณเอง
- **[โปรเจกต์แรกของคุณ](Your_First_Project.md)** — คู่มือตั้งค่าและเริ่มต้นอย่างรวดเร็ว
- **[คู่มืออ้างอิงการใช้ Enums](ENUMS_USAGE_REFERENCE.md)** — enums ทั้งหมดที่ใช้งานได้
- **[คู่มือ Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** — สำรวจ protobuf types

---

“เทรดอย่างปลอดภัย เขียนโค้ดให้ชัดเจน และขอให้ async functions ของคุณ await ได้อย่างราบรื่นเสมอ”
