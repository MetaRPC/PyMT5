# MT5Account - ข้อมูล Symbol - ภาพรวม

> ราคา Property พารามิเตอร์ และเงื่อนไขการเทรดของ Symbol เรียกดู Property ทีละรายการหรือดึงข้อมูล Symbol ทั้งหมดได้

## 📁 เนื้อหาในหมวดนี้

* **[symbols_total](./symbols_total.md)** - **นับจำนวน** Symbol ที่มีอยู่
* **[symbol_exist](./symbol_exist.md)** - **ตรวจสอบว่ามี Symbol หรือไม่** บนแพลตฟอร์ม
* **[symbol_name](./symbol_name.md)** - **ดูชื่อ Symbol** ตามตำแหน่ง index
* **[symbol_select](./symbol_select.md)** - **เพิ่มหรือนำ Symbol ออก** จาก Market Watch
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **ตรวจสอบว่าข้อมูล Symbol** sync แล้วหรือไม่
* **[symbol_info_double](./symbol_info_double.md)** - **Property ชนิด double หนึ่งรายการ** (BID, ASK, POINT เป็นต้น)
* **[symbol_info_integer](./symbol_info_integer.md)** - **Property ชนิด integer หนึ่งรายการ** (DIGITS, SPREAD เป็นต้น)
* **[symbol_info_string](./symbol_info_string.md)** - **Property ชนิด string หนึ่งรายการ** (DESCRIPTION, CURRENCY_BASE เป็นต้น)
* **[symbol_info_tick](./symbol_info_tick.md)** - **ข้อมูล tick ปัจจุบัน** (BID, ASK, volume และเวลา)
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **อัตรา margin** ของ Symbol และประเภทคำสั่ง
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **เวลา session ราคาเสนอซื้อขาย** ในแต่ละวัน
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **เวลา session เทรด** ในแต่ละวัน
* **[symbol_params_many](./symbol_params_many.md)** - **พารามิเตอร์ Symbol ทั้งหมดในครั้งเดียว** (แนะนำเมื่อต้องการหลาย Property)

---

## 📚 บทแนะนำทีละขั้นตอน

ต้องการคำอธิบายละเอียดพร้อมอธิบายโค้ดทีละบรรทัดหรือไม่ ดูได้จากคู่มือต่อไปนี้:

* **[symbols_total - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - วิธีการทำงาน](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 สรุปแบบเข้าใจง่าย

* **symbols_total** - ดูจำนวน Symbol ทั้งหมดหรือเฉพาะใน Market Watch
* **symbol_exist** - ตรวจสอบว่าชื่อ Symbol ใช้ได้หรือไม่
* **symbol_name** - ดูชื่อ Symbol ตามตำแหน่ง
* **symbol_select** - แสดงหรือซ่อน Symbol ใน Market Watch
* **symbol_is_synchronized** - ตรวจสอบว่าข้อมูล Symbol เป็นปัจจุบันหรือไม่
* **symbol_info_double** - ดูค่าตัวเลขหนึ่งรายการ เช่น ราคา หรือ Spread
* **symbol_info_integer** - ดูค่าจำนวนเต็มหนึ่งรายการ เช่น จำนวนหลักหรือ Spread ในหน่วย point
* **symbol_info_string** - ดูข้อความหนึ่งรายการ เช่น คำอธิบายหรือสกุลเงิน
* **symbol_info_tick** - ดูภาพรวมราคาปัจจุบัน
* **symbol_info_margin_rate** - ดูข้อกำหนด margin
* **symbol_info_session_quote/trade** - ดูเวลาเปิดทำการสำหรับราคาเสนอซื้อขายและการเทรด
* **symbol_params_many** - ดึง Property ทั้งหมดในครั้งเดียว (มีประสิทธิภาพสูงสุด)

> จำง่าย ๆ: ต้องการ **ทุก Property** ให้ใช้ `symbol_params_many()` (แนะนำ), ต้องการ **Property เดียว** ให้ใช้ `symbol_info_*`, ต้องการ **ราคาปัจจุบัน** ให้ใช้ `symbol_info_tick()`

---

## เลือกเมธอดอย่างรวดเร็ว

| สิ่งที่ต้องการ                                        | เมธอด                         | ค่าที่ส่งกลับ              | ข้อมูลหลักที่ต้องระบุ                 |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| นับจำนวน Symbol                                     | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| ตรวจสอบว่ามี Symbol หรือไม่                         | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| ชื่อ Symbol ตามตำแหน่ง                              | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| เพิ่มหรือนำออกจาก Market Watch                     | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| ตรวจสอบการ sync ข้อมูล                               | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| ค่า double หนึ่งรายการ                              | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| ค่า integer หนึ่งรายการ                             | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| ค่า string หนึ่งรายการ                              | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| tick ปัจจุบัน (BID/ASK/volume)                      | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| อัตรา Margin                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| เวลา session ราคาเสนอซื้อขาย                       | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| เวลา session เทรด                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| พารามิเตอร์ Symbol ทั้งหมด (แนะนำ)                 | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ ข้อมูลอ้างอิงและข้อควรระวัง

* **symbol_params_many** - แนะนำเมื่อต้องการหลาย Property เพราะเรียกครั้งเดียวแทนการเรียกหลายครั้ง
* **BID กับ ASK** - BID คือราคาขาย ส่วน ASK คือราคาซื้อ โดย Spread = ASK - BID
* **DIGITS** - จำนวนหลักทศนิยมของ Symbol (เช่น EURUSD ที่มี 5 หลักจะแสดงเป็น 1.12345)
* **SPREAD** - Spread ปัจจุบันในหน่วย point ไม่ใช่ pip (สำหรับราคา 5 หลัก: 1 pip = 10 points)
* **Market Watch** - ต้องเพิ่ม Symbol ลงใน Market Watch ก่อนจึงจะดูราคาได้
* **การ sync** - ตรวจด้วย `symbol_is_synchronized()` ก่อนเทรด
* **เวลา Session** - ส่งกลับเป็นจำนวนวินาทีนับจากเที่ยงคืน (แปลงเป็นชั่วโมง:นาทีได้)
* **ข้อมูล Tick** - ใช้ `symbol_info_tick()` เพื่อดูภาพรวมราคาแบบ real-time

---

## 🟢 ตัวอย่างโค้ดแบบสั้น

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# ดึงพารามิเตอร์ Symbol ทั้งหมด (แนะนำ)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, จำนวนหลักทศนิยม: {info.digits}")
    print(f"ขนาดสัญญา: {info.trade_contract_size}")
```

```python
# ดึง tick ปัจจุบัน
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# ดึง Property ที่ต้องการ
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# ตรวจสอบว่ามี Symbol หรือไม่
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] พบ EURUSD ({'กำหนดเอง' if data.is_custom else 'มาตรฐาน'})")
```

```python
# ดึง Symbol ทั้งหมดใน Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Symbol ใน Market Watch: {symbols}")
```

```python
# เพิ่ม Symbol ลงใน Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol เพิ่มลงใน Market Watch แล้ว")
```

```python
# คำนวณ Spread เป็น pip
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# ดึง Symbol ทั้งหมดพร้อมพารามิเตอร์
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"จำนวน Symbol ทั้งหมด: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# ดึงอัตรา margin
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margin เริ่มต้น: {rates.initial_margin_rate}")
print(f"Margin รักษาสถานะ: {rates.maintenance_margin_rate}")
```

```python
# ตรวจสอบเวลาเทรด
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Monday เทรด: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 ดูเพิ่มเติม

* **ข้อมูลบัญชี:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - ดูยอดเงิน Equity และ Leverage ของบัญชี
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - จัดการ position และคำสั่งที่เปิดอยู่
* **การดำเนินการเทรด:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - ส่งและจัดการคำสั่งเทรด
