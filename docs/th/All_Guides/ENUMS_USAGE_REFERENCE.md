# คู่มืออ้างอิงการใช้ ENUM - MT5Account (Python)

> ตารางตรวจสอบ ENUM ที่ใช้ในเมธอดระดับล่างทั้งหมดของ MT5Account

---

## ✅ สถิติสรุป

| กลุ่มเมธอด | มี ENUM | ทั้งหมด | เปอร์เซ็นต์ |
|--------------|------------|-------|------------|
| **ข้อมูลบัญชี** | 4 | 4 | 100% |
| **ข้อมูล Symbol** | 7 | 13 | 54% |
| **ตำแหน่งและคำสั่ง** | 3 | 6 | 50% |
| **ความลึกของตลาด/DOM** | 1 | 3 | 33% |
| **การดำเนินการซื้อขาย** | 6 | 6 | 100% |
| **เมธอด Streaming** | 3 | 5 | 60% |
| **ทั้งหมด** | **24** | **37** | **65%** |

---

## 👤 1. ข้อมูลบัญชี (4 เมธอด)

### 4 จาก 4 เมธอดใช้ ENUM (100%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>รวม: 1 ENUM (3 ค่า) | ดึงข้อมูลบัญชีทั้งหมดในครั้งเดียว (แนะนำ) | - | `MrpcEnumAccountTradeMode` (3 ค่า) - ประเภทบัญชี: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (14 ค่า) | ดึงพร็อพเพอร์ตีชนิด double (Balance, Equity, Margin ฯลฯ) | `AccountInfoDoublePropertyType` (14 ค่า): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (11 ค่า) | ดึงพร็อพเพอร์ตีชนิด integer (Login, Leverage ฯลฯ) | `AccountInfoIntegerPropertyType` (11 ค่า): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (4 ค่า) | ดึงพร็อพเพอร์ตีชนิด string (Currency, Company ฯลฯ) | `AccountInfoStringPropertyType` (4 ค่า): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. ข้อมูล Symbol (13 เมธอด)

### 7 จาก 13 เมธอดใช้ ENUM (54%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | นับจำนวน Symbol ทั้งหมด/ที่เลือกไว้ | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ตรวจสอบว่า Symbol มีอยู่หรือไม่ | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ดึงชื่อ Symbol ตาม index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | เพิ่ม/ลบ Symbol จาก Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ตรวจสอบสถานะการซิงค์กับ server | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (60 ค่า) | ดึงพร็อพเพอร์ตีชนิด double (Bid, Ask, Point ฯลฯ) | `SymbolInfoDoubleProperty` (60 ค่า) - ตัวเลือกพร็อพเพอร์ตี | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (37 ค่า) | ดึงพร็อพเพอร์ตีชนิด integer (Digits, Spread ฯลฯ) | `SymbolInfoIntegerProperty` (37 ค่า) - ตัวเลือกพร็อพเพอร์ตี | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (15 ค่า) | ดึงพร็อพเพอร์ตีชนิด string (Description ฯลฯ) | `SymbolInfoStringProperty` (15 ค่า) - ตัวเลือกพร็อพเพอร์ตี | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (9 ค่า) | ดึงข้อกำหนด margin ของประเภท order | `ENUM_ORDER_TYPE` (9 ค่า) - ประเภท order | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ดึงข้อมูล tick ล่าสุดพร้อม timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (7 ค่า) | ดึงเวลาของเซสชันราคา | `BMT5_ENUM_DAY_OF_WEEK` (7 ค่า) - วันในสัปดาห์ | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (7 ค่า) | ดึงเวลาของเซสชันซื้อขาย | `BMT5_ENUM_DAY_OF_WEEK` (7 ค่า) - วันในสัปดาห์ | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>รวม: 14 ENUM | ดึงพารามิเตอร์โดยละเอียดของหลาย Symbol | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 ค่า) - โหมดเรียงลำดับ | **13 ENUM ใน SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. ข้อมูล Positions & Orders (6 เมธอด)

### 3 จาก 6 เมธอดใช้ ENUM (50%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | นับจำนวน position ที่เปิดอยู่ | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>รวม: 7 ENUM | ดึง order และ position ที่เปิดอยู่ทั้งหมด | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 ค่า) - โหมดเรียงลำดับ | **6 ENUM:**<br>**ใน PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**ใน OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ดึงเฉพาะหมายเลข ticket (ข้อมูลกะทัดรัด) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>รวม: 8 ENUM | ดึง order ในอดีตแบบแบ่งหน้า | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 ค่า) - โหมดเรียงลำดับ | **7 ENUM:**<br>**ใน OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**ใน DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>รวม: 2 ENUM | ดึงประวัติ position พร้อม P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 ค่า) - โหมดเรียงลำดับ | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 ค่า) - ประเภท order |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ดึงค่า tick และขนาด tick ของ Symbol | - | - |

---

## 📚 4. Market Depth / DOM (3 เมธอด)

### 1 จาก 3 เมธอดใช้ ENUM (33%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | สมัครรับการอัปเดต Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ยกเลิกการสมัคร DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>รวม: 1 ENUM (4 ค่า) | ดึง snapshot market depth ปัจจุบัน | - | `BookType` (4 ค่า) - ประเภท order ใน order book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. การดำเนินการซื้อขาย (6 เมธอด)

### 6 จาก 6 เมธอดใช้ ENUM (100%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>รวม: 2 ENUM (13 ค่า) | ส่ง market order หรือ pending order | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 ค่า) - ประเภท order<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 ค่า) - อายุของ order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (4 ค่า) | แก้ไขพารามิเตอร์ของ order ที่มีอยู่ | `TMT5_ENUM_ORDER_TYPE_TIME` (4 ค่า) - อายุของ order | - |
| **order_close** | **[In: 0, Out: 1]**<br>รวม: 1 ENUM (3 ค่า) | ปิด market order หรือ pending order | - | `MRPC_ORDER_CLOSE_MODE` (3 ค่า): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>รวม: 4 ENUM (23 ค่า) | ตรวจสอบ order ก่อนส่ง | **4 ENUM ใน MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 ค่า) - ประเภทการดำเนินการซื้อขาย<br>`ENUM_ORDER_TYPE_TF` (9 ค่า) - ประเภท order<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 ค่า) - นโยบายการจับคู่ order<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 ค่า) - อายุของ order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (9 ค่า) | คำนวณ margin ที่ต้องใช้ | `ENUM_ORDER_TYPE_TF` (9 ค่า) - ประเภท order | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>รวม: 1 ENUM (9 ค่า) | คำนวณกำไร/ขาดทุนที่อาจเกิดขึ้น | `ENUM_ORDER_TYPE_TF` (9 ค่า) - ประเภท order | - |

---

## 📡 6. เมธอด Streaming (5 เมธอด)

### 3 จาก 5 เมธอดใช้ ENUM (60%)

| เมธอด | จำนวน ENUM | คำอธิบาย | ENUM ขาเข้า | ENUM ขาออก |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ส่ง stream ข้อมูล tick (อัปเดต Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>รวม: 11 ENUM (75 ค่า) | ส่ง stream เหตุการณ์ซื้อขาย | - | **1 ENUM โดยตรง + 10 ENUM ในโครงสร้างซ้อน:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ค่า) - OnTradeData.type<br>2-11. **ในโครงสร้างซ้อน event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>รวม: 1 ENUM (2 ค่า) | ส่ง stream อัปเดต P&L ของ position | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ค่า) - ประเภท event ในฟิลด์ OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>รวม: 0 ENUM | ส่ง stream การเปลี่ยนแปลง ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>รวม: 9 ENUM (107 ค่า) | ส่ง stream เหตุการณ์ trade transaction | - | **11 ฟิลด์ ENUM จาก 9 ชนิดที่ไม่ซ้ำกัน:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ค่า) - OnTradeTransactionData.type<br>2-6. **ใน MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 ค่า), SUB_ENUM_ORDER_TYPE (9 ค่า), SUB_ENUM_ORDER_STATE (10 ค่า), SUB_ENUM_DEAL_TYPE (18 ค่า), SUB_ENUM_ORDER_TYPE_TIME (4 ค่า)<br>7-10. **ใน MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 ค่า), SUB_ENUM_ORDER_TYPE (9 ค่า), SUB_ENUM_ORDER_TYPE_FILLING (4 ค่า), SUB_ENUM_ORDER_TYPE_TIME (4 ค่า)<br>11. **ใน MqlTradeResult:** MqlErrorTradeCode (42 ค่า) |

---

## หมายเหตุสำคัญ

### การเข้าถึง ENUM ใน Python

Python เข้าถึง ENUM ผ่านโมดูล protobuf:

**ถูกต้อง:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ใช้ ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**ไม่ถูกต้อง:**
```python
ACCOUNT_BALANCE  # NameError: ไม่ได้กำหนดชื่อ 'ACCOUNT_BALANCE'
```

### กรณีพิเศษ

**1. AccountInfoInteger และ SymbolInfoInteger:**

- พร็อพเพอร์ตีบางรายการคืนค่าที่ **ใช้แทน ENUM** แต่ชนิดค่าที่ได้กลับมาเป็น `int64`

- ค่าเหล่านี้ **ไม่ใช่ ENUM ที่มีชนิดกำกับ** แต่เป็นเพียงตัวเลข!

**2. ReturnedCode:**

- ฟิลด์ ReturnedCode ในการดำเนินการซื้อขาย **ไม่ใช่ ENUM**

- แต่เป็นรหัสผลลัพธ์การดำเนินการชนิด uint32 ทั่วไป

---

## ดูเพิ่มเติม

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — เมธอดระดับล่างทั้งหมด แบ่งตามกลุ่ม (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming)
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — รหัสผลลัพธ์การซื้อขาย (ไม่ใช่ enum)
- [Glossary → Enums](GLOSSARY.md) — วิธีเข้าถึง enum จากโมดูล protobuf
