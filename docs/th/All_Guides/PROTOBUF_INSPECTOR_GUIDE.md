# Protobuf Inspector - เครื่องมือสำรวจ Type แบบโต้ตอบ

> **เครื่องมือสำหรับนักพัฒนาเพื่อสำรวจ type, field, enum และโครงสร้างข้อมูลของ MT5 protobuf จาก MT5 gRPC API**

---

## 🏛️ เครื่องมือนี้ทำอะไรได้บ้าง

Protobuf Inspector เป็น **เครื่องมือ command-line แบบโต้ตอบ** ที่ช่วยสำรวจโครงสร้างของ MT5 gRPC API:

- ค้นหา types, fields และ enums แบบโต้ตอบ
- ตรวจสอบโครงสร้าง protobuf messages ได้ทันที
- ค้นหาระดับ field — ตรวจว่า type ใดมี field ที่ระบุ
- ค้นหาตามชนิด field — หา fields ด้วย data type (double, string, enum ฯลฯ)
- สำรวจค่า enum — ดูค่า enum ที่เป็นไปได้ทั้งหมด
- ติดตามการใช้ enum — ตรวจว่า enum ที่ระบุถูกใช้ตรงไหน
- เรียกดู types พร้อม filters — แสดง types แยกตามหมวดหมู่
- ส่งออกเป็น JSON — export โครงสร้าง type เพื่อใช้ในเอกสาร
- วิเคราะห์สถิติ — ชนิด field จำนวน enums และ metrics โดยละเอียด

!!! note "ตัวเลขในคู่มือนี้เป็นข้อมูล ณ เวลาที่บันทึก"
    จำนวนและตัวอย่าง output ด้านล่างมาจาก protobuf package `MetaRpcMT5` รุ่นปัจจุบัน ตัวเลขเหล่านี้ **เพิ่มขึ้นได้เมื่อ API พัฒนา** ดังนั้นผลที่คุณเห็นอาจมีจำนวนต่างกัน — รัน `stats` และคำสั่งต่าง ๆ เพื่อดูข้อมูลล่าสุด ส่วนคำสั่งและขั้นตอนทำงานยังเหมือนเดิม

---

## 🏁 เริ่มต้นใช้งาน

### เรียกใช้ Inspector

```bash
cd examples
python main.py inspect
```

คุณจะเห็น prompt แบบโต้ตอบ:

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 คำสั่งที่ใช้ได้

| คำสั่ง | คำอธิบาย | ตัวอย่าง |
|---------|-------------|---------|
| `list` or `ls` | แสดง protobuf types ทั้งหมดที่มี | `list` |
| `list --request` | แสดงเฉพาะ Request types | `list --request` |
| `list --reply` | แสดงเฉพาะ Reply types | `list --reply` |
| `list --data` | แสดงเฉพาะ Data types | `list --data` |
| `list --info` | แสดงเฉพาะ Info types | `list --info` |
| `<TypeName>` | ตรวจสอบโครงสร้าง type ที่ระบุ | `PositionInfo` |
| `search <text>` or `find <text>` | ค้นหา types ที่มีข้อความนี้ | `search Order` |
| `field <name>` | หา types ทั้งหมดที่มี field ที่ระบุ | `field ticket` |
| `findtype <type>` | หา fields ทั้งหมดที่เป็น type ที่ระบุ | `findtype double` |
| `enum <name>` | แสดงค่า enum ทั้งหมด | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | หาตำแหน่งที่ใช้ enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | export โครงสร้าง type เป็น JSON | `export PositionInfo` |
| `stats` | แสดงสถิติโดยละเอียด | `stats` |
| `help` or `?` | แสดงข้อความช่วยเหลือ | `help` |
| `exit` or `quit` | ออกจาก Inspector | `exit` |

---

## ตัวอย่างการใช้งาน

### ตัวอย่างที่ 1: ดูว่า PositionInfo มี fields อะไรบ้าง

**คำสั่ง:**
```
> PositionInfo
```

**ผลลัพธ์:**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### ตัวอย่างที่ 2: ค้นหา types ที่มี field "ticket"

**คำสั่ง:**
```
> field ticket
```

**ผลลัพธ์:**
```
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### ตัวอย่างที่ 3: ดูค่า enum ORDER_TYPE ทั้งหมด

**คำสั่ง:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ผลลัพธ์:**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### ตัวอย่างที่ 3a: ดู enum ORDER_TYPE ของ streaming events

**คำสั่ง:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**ผลลัพธ์:**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**หมายเหตุ:** ใช้ enums รูปแบบ `SUB_ENUM_*` สำหรับ streaming events (on_trade, on_trade_transaction ฯลฯ) และ enums รูปแบบ `ENUM_*_TF` สำหรับ trading functions (order_send, order_modify ฯลฯ)

---

### ตัวอย่างที่ 4: ค้นหา types ทั้งหมดที่เกี่ยวข้องกับ "Position"

**คำสั่ง:**
```
> search Position
```

**ผลลัพธ์:**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### ตัวอย่างที่ 5: แสดง types ทั้งหมดที่มี

**คำสั่ง:**
```
> list
```

**ผลลัพธ์:**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### ตัวอย่างที่ 6: ค้นหา fields ที่เป็น double ทั้งหมด

**คำสั่ง:**
```
> findtype double
```

**ผลลัพธ์:**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

---

### ตัวอย่างที่ 7: ค้นหาตำแหน่งที่ใช้ enum

**คำสั่ง:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ผลลัพธ์:**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### ตัวอย่างที่ 8: Export type เป็น JSON

**คำสั่ง:**
```
> export PositionInfo
```

**ผลลัพธ์:**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### ตัวอย่างที่ 9: แสดงสถิติ

**คำสั่ง:**
```
> stats
```

**ผลลัพธ์:**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### ตัวอย่างที่ 10: แสดงเฉพาะ Request types

**คำสั่ง:**
```
> list --request
```

**ผลลัพธ์:**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 กรณีใช้งานทั่วไป

### กรณีที่ 1: พบ error "field not found"

**ปัญหา:** โค้ดของคุณอ่าน `position.balance` แต่ใช้งานไม่ได้

**วิธีตรวจสอบ:**
```
> field balance
```

**ผลลัพธ์:** แสดง types ที่มี field balance จริง
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**วิธีแก้:** Balance เป็นข้อมูลของบัญชี ไม่ใช่ position — อ่าน `AccountSummaryData.account_balance` (ผ่าน `MT5Service.get_account_summary()` หรือ `MT5Sugar.balance`)

---

### กรณีที่ 2: "X มี fields อะไรบ้าง?"

**ปัญหา:** ไม่ทราบว่า `PositionInfo` มีข้อมูลอะไรบ้าง

**วิธีตรวจสอบ:**
```
> PositionInfo
```

**ผลลัพธ์:** แสดงทั้ง 20 fields (ticket, type, symbol, profit ฯลฯ)

---

### กรณีที่ 3: "enum มีค่าใดที่ใช้ได้บ้าง?"

**ปัญหา:** ไม่ทราบว่าจะใช้ค่าใดกับ `order_type`

**วิธีตรวจสอบ:**
```
> enum ENUM_ORDER_TYPE_TF
```

**ผลลัพธ์:** แสดงค่าทั้งหมด:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### กรณีที่ 4: "ต้องการหา types ที่เกี่ยวกับ position"

**ปัญหา:** กำลังสำรวจ API และต้องการดู structures ทั้งหมดที่เกี่ยวกับ position

**วิธีตรวจสอบ:**
```
> search Position
```

**ผลลัพธ์:** แสดงทั้ง 16 types ที่มีคำว่า "Position" ในชื่อ

---

### กรณีที่ 5: "ต้องการดูว่ามีอะไรให้ใช้บ้าง"

**ปัญหา:** เพิ่งเริ่มใช้ API และต้องการสำรวจ

**วิธีตรวจสอบ:**
```
> list
```

**ผลลัพธ์:** แสดง types ที่ใช้ได้ทั้งหมดโดยแบ่งตามหมวดหมู่

---

### กรณีที่ 6: "ต้องการหา fields ราคาทั้งหมด"

**ปัญหา:** ต้องการหา fields ทั้งหมดใน API ที่เกี่ยวกับราคา

**วิธีตรวจสอบ:**
```
> findtype double
```

**ผลลัพธ์:** แสดง double fields ทั้งหมด (ราคา, volumes, profits ฯลฯ) โดยแบ่งตาม type

---

### กรณีที่ 7: "enum นี้ถูกใช้ตรงไหน?"

**ปัญหา:** มี enum อยู่และต้องการทราบว่า types ใดใช้ enum นี้

**วิธีตรวจสอบ:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**ผลลัพธ์:** แสดง types และ fields ทั้งหมดที่ใช้ enum นี้

---

### กรณีที่ 8: "สร้างเอกสารประกอบ"

**ปัญหา:** ต้องจัดทำเอกสารโครงสร้าง type ให้ทีมงานหรือเครื่องมือภายนอก

**วิธีตรวจสอบ:**
```
> export PositionInfo
```

**ผลลัพธ์:** ได้ JSON structure ฉบับเต็มที่มีหมายเลข fields, types และ enum values

---

## ℹ️ สถิติ

เมื่อเรียกใช้ Inspector เครื่องมือจะแสดงข้อมูลครอบคลุม protobuf package รุ่นปัจจุบัน:

- **จำนวน Message Types ทั้งหมด:** 216 (protobuf message types ของ MT5 gRPC ทั้งหมด)
- **จำนวน Enums ทั้งหมด:** 60 (มี enum values 644 ค่า)
- **จำนวน Fields ทั้งหมด:** 945 (รวมทุก types)
- **Field Types:** protobuf types ที่แตกต่างกัน 167 ชนิด
- **Coverage:** ครบ 100% ของ MT5 gRPC modules ที่สแกน

---

## Enums สำคัญ (ใช้บ่อย)

| ชื่อ Enum | คำอธิบาย | ค่าที่พบบ่อย |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | ประเภท order (trade functions) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 ค่า) |
| `TMT5_ENUM_ORDER_TYPE` | ประเภท order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT ฯลฯ (9 ค่า) |
| `SUB_ENUM_ORDER_TYPE` | ประเภท order (streaming events) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL ฯลฯ (9 ค่า) |
| `BMT5_ENUM_POSITION_TYPE` | ทิศทาง position | BMT5_POSITION_TYPE_BUY, …_SELL (2 ค่า) |
| `BMT5_ENUM_ORDER_STATE` | สถานะ order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 ค่า) |
| `SUB_ENUM_DEAL_TYPE` | ประเภท deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL ฯลฯ (18 ค่า) |
| `BMT5_ENUM_DEAL_REASON` | เหตุผลที่ deal ทำงาน | Client, Expert, SL, TP, Mobile (11 ค่า) |
| `BMT5_ENUM_POSITION_REASON` | เหตุผลที่เปิด position | Client, Mobile, Web, Expert, SL, TP, SO (7 ค่า) |
| `SymbolInfoDoubleProperty` | properties ราคา Symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 ค่า) |
| `SymbolInfoIntegerProperty` | properties จำนวนเต็มของ Symbol | DIGITS, SPREAD, TRADE_MODE ฯลฯ (37 ค่า) |
| `AccountInfoDoublePropertyType` | properties double ของบัญชี | BALANCE, EQUITY, MARGIN ฯลฯ (14 ค่า) |

**หมายเหตุ:** prefix ของชื่อ enum บอกบริบทการใช้งาน:

- `TMT5_*` / `ENUM_*_TF` — enums ของ trading functions (order_send, order_calc_*)
- `BMT5_*` — enums พื้นฐานของ MT5 (positions, orders, ข้อมูลย้อนหลัง และเหตุผล)
- `SUB_*` — enums ของ subscription/streaming (เหตุการณ์ real-time)

---

## ฟีเจอร์

| ฟีเจอร์ | คำอธิบาย |
|---------|-------------|
| **ค้นหาโดยไม่แยกตัวพิมพ์เล็ก/ใหญ่** | `search Order` = `search order` |
| **ค้นหาชื่อ field บางส่วน** | `field profit` พบทั้ง `profit` และ `take_profit` |
| **จัดหมวดหมู่ Type** | แสดง tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **กรองตามหมวดหมู่** | `list --request`, `list --reply` ฯลฯ |
| **ค้นหาตามชนิด Field** | `findtype double` หา double fields ทั้งหมด |
| **ติดตามการใช้ Enum** | `whereenum <name>` แสดงตำแหน่งที่ใช้ enum |
| **ส่งออก JSON** | `export <TypeName>` ส่งออก JSON ที่มีโครงสร้าง |
| **สถิติโดยละเอียด** | `stats` แสดง metrics อย่างครอบคลุม |
| **ตัวบ่งชี้ Array** | ใช้ suffix `[]` กับ fields แบบ repeated/array |
| **หมายเลข Field ของ Protobuf** | แสดง field `#N` ของแต่ละ field |
| **ข้อความแนะนำเมื่อเกิด error** | เสนอทางเลือกเมื่อไม่พบ type |

---

## ตัวอย่างการใช้งานแบบโต้ตอบ

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search คำสั่ง
FOUND 40 TYPES MATCHING 'คำสั่ง':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## รายละเอียดการทำงาน

Protobuf Inspector ใช้ Python reflection เพื่อ:

1. ลงทะเบียน protobuf types ทั้งหมดเมื่อเริ่มทำงาน
2. สร้าง indexes ในหน่วยความจำสำหรับ:
   - mapping จากชื่อ Field → Types
   - mapping จากชนิด Field → Fields
   - mapping จากชื่อ Enum → ตำแหน่งที่ใช้
3. ค้นหาและเรียกดูข้อมูลได้ทันที
4. จัดรูปแบบ output ให้มีโครงสร้างและอ่านชัดเจน
5. export เป็น JSON พร้อม metadata ครบถ้วน

**ไฟล์ Source:** `examples/0_common/16_protobuf_inspector.py`

**Modules ที่สแกน:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (เหตุการณ์ streaming และ enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (การจัดการ connection)

---

## หมายเหตุทางเทคนิค

- **ไม่ต้องเชื่อมต่อ MT5** — เครื่องมือนี้ทำงาน offline ทั้งหมดและตรวจสอบ type definitions
- **ครอบคลุมครบถ้วน** — types และ enums ทั้งหมดจาก MT5 gRPC modules ที่สแกน
- **ค้นหาได้ทันที** — ใช้ indexes ในหน่วยความจำเพื่อค้นหาอย่างรวดเร็ว
- **ใช้เพื่อพัฒนาเท่านั้น** — ไม่ได้ออกแบบมาสำหรับใช้งานจริง
- **Python reflection** — ใช้ protobuf DESCRIPTOR API เพื่อตรวจสอบรายละเอียด
- **ส่งออก JSON** — ใช้ร่วมกับเครื่องมือจัดทำเอกสารภายนอกได้

---

## ควรใช้เครื่องมือนี้เมื่อใด

**ใช้ Inspector เมื่อคุณต้องการ:**

- เรียนรู้โครงสร้าง MT5 gRPC API
- ตรวจสอบ errors แบบ "field not found"
- สำรวจ protobuf types ที่มี
- ดูค่า enum
- หา request/response types ที่ถูกต้องสำหรับ API calls
- ทำความเข้าใจโครงสร้าง messages ก่อนเขียนโค้ด
- หา fields ทั้งหมดของ type ที่กำหนด (เช่น double fields ทั้งหมด)
- ติดตามการใช้ enum ทั่วทั้ง API
- สร้างเอกสารประกอบ types
- วิเคราะห์สถิติ API

**อย่าใช้สำหรับ:**

- ตรวจสอบ runtime data (ให้ใช้ debugger)
- โค้ด production (เครื่องมือนี้ใช้ระหว่างพัฒนา)
- ทดสอบการเชื่อมต่อ API (ให้ทดสอบด้วย demo connection)

---

## เคล็ดลับ

1. **เริ่มจาก search** — หากรู้หมวดหมู่คร่าว ๆ ให้ใช้ `search <keyword>` ก่อน
2. **ค้นหาด้วย field** — หากเห็นชื่อ field แต่ไม่รู้ว่าอยู่ใน type ใด ให้ใช้ `field <name>`
3. **สำรวจ enums ตั้งแต่แรก** — การเข้าใจค่า enum ช่วยประหยัดเวลา debug
4. **ใช้ list ช่วยค้นหา** — หากไม่แน่ใจ ให้ใช้ `list` ดู types ที่มี
5. **ไม่ต้องสนใจตัวพิมพ์เล็ก/ใหญ่** — พิมพ์คำสั่งเป็นตัวพิมพ์เล็กได้ เร็วกว่า
6. **ใช้ filters** — `list --request` แสดงเฉพาะข้อมูลที่ต้องการ
7. **ค้นหาตาม type** — ใช้ `findtype double` เพื่อดู fields ราคา/volume ทั้งหมด
8. **ติดตามการใช้ enum** — `whereenum` แสดงความเชื่อมโยงระหว่าง types
9. **Export ไปทำเอกสาร** — ใช้ `export` สร้าง JSON สำหรับเอกสารของทีม
10. **ตรวจสอบ stats** — ใช้ `stats` เพื่อดูภาพรวมโครงสร้าง API

---

## ขั้นตอนเริ่มใช้งานอย่างรวดเร็ว

**ขั้นตอนสำหรับผู้เริ่มต้นที่ต้องการสำรวจ API:**

```bash
# 1. เริ่ม Inspector
cd examples
python main.py inspect

# 2. ดูรายการที่มี
> list

# 3. ค้นหาสิ่งที่ต้องการ
> search Position

# 4. ตรวจสอบ type
> PositionInfo

# 5. ดูค่า enum
> enum ENUM_ORDER_TYPE_TF

# 6. หา types ที่เกี่ยวข้อง
> field ticket

# 7. ค้นหา fields ตาม type
> findtype double

# 8. ตรวจสอบตำแหน่งที่ใช้ enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. ดูสถิติโดยละเอียด
> stats

# 10. Export เป็น JSON
> export PositionInfo
```

---

## ตัวอย่างการเรียนรู้จากการใช้งาน

**เป้าหมาย:** "ต้องการปิด position ต้องทำอย่างไร?"

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# ตอนนี้ทราบแล้วว่า:
# - ปิดรายการด้วย OrderCloseRequest (ticket, ระบุ volume ที่ต้องการปิดบางส่วนได้ และ slippage)
# - ระบบจะคืน OrderCloseReply — ตรวจ returned_code == 10009 เพื่อยืนยันความสำเร็จ
#   (ดู RETURN_CODES_REFERENCE.md)
# - ในการใช้งานจริง MT5Sugar.close_position(ticket) จัดการขั้นตอนเหล่านี้ให้
```

---

## การแก้ไขปัญหา

**ถาม: ไม่พบ Type**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**ตอบ:** ใช้ search ด้วยชื่อบางส่วนเพื่อหา types ที่ใกล้เคียง

---

**ถาม: พบ types ที่ตรงกันหลายรายการ**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**ตอบ:** เลือก type ที่ตรงกับสิ่งที่ต้องการ (เช่น `OpenedOrderInfo` สำหรับ order ที่เปิดอยู่หรือ pending order ปัจจุบัน)

---

**ถาม: OpenedOrderInfo กับ OrderSendRequest ต่างกันอย่างไร?**

**ตอบ:** ใช้ Inspector ตรวจสอบ:

- `OpenedOrderInfo` — ข้อมูลของ order ที่มีอยู่แล้ว (24 fields: state, times, type ฯลฯ)
- `OrderSendRequest` — request สำหรับสร้าง order ใหม่ (13 fields ของพารามิเตอร์ order)

หลักการ:

- `*Request` — ข้อมูลนำเข้าของ API method (สิ่งที่คุณส่ง)
- `*Reply` — ผลลัพธ์จาก API method (สิ่งที่คุณได้รับ)
- `*Info` — ข้อมูลแบบมีโครงสร้างของ entities (position, order, deal, symbol)
- `*Data` — โครงสร้าง payload ที่คืนค่าภายใน replies

---

**ถาม: fields ใดเป็น double และ fields ใดเป็น int64?**

**ตอบ:** ใช้การค้นหาตามชนิด field:

```
> findtype double    # ฟิลด์ราคา/volume/profit ทั้งหมด
> findtype int64     # ฟิลด์ ID/magic/ticket ทั้งหมด
> findtype string    # ฟิลด์ข้อความทั้งหมด (symbol, comment ฯลฯ)
```

---

**ถาม: enum X ถูกใช้ที่ไหน?**

**ตอบ:** ใช้การค้นหาตำแหน่งที่ใช้ enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# แสดง types และ fields ทั้งหมดที่ใช้ enum นี้
```

---

## สรุปคำสั่งฉบับย่อ

```
คำสั่งพื้นฐาน:
  list               - แสดง types ทั้งหมด
  list --request     - แสดงเฉพาะ Request types
  <TypeName>         - ตรวจสอบโครงสร้าง type
  search <text>      - ค้นหา types ตามชื่อ
  field <name>       - หา types ที่มี field นี้
  enum <name>        - แสดงค่า enum

คำสั่งเพิ่มเติม:
  findtype <type>    - ค้นหา fields ตาม type
  whereenum <name>   - ค้นหาตำแหน่งที่ใช้ enum
  export <TypeName>  - Export เป็น JSON
  stats              - แสดงสถิติ

การนำทาง:
  help               - แสดงคำแนะนำ
  exit               - ออกจาก Inspector
```

---

**ขั้นต่อไป:**

- รัน `python main.py inspect` แล้วลองสำรวจดู!
- ดู [ภาพรวมหลัก MT5Account](../MT5Account/MT5Account.Master.Overview.md) สำหรับเอกสาร API ฉบับเต็ม
- ทดลองตัวอย่างใน `examples/`
- ดู [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) สำหรับ error codes
- ดู [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) สำหรับตัวอย่างการเขียนโค้ด
