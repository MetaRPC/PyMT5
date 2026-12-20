# Protobuf Inspector - Công cụ khám phá kiểu dữ liệu tương tác

> **Tiện ích tương tác dành cho developer để khám phá các kiểu protobuf, field, enum và cấu trúc dữ liệu của MT5 gRPC API**

---

## 🏛️ Công cụ này làm gì

Protobuf Inspector là **công cụ dòng lệnh tương tác** giúp bạn khám phá cấu trúc của MT5 gRPC API:

- Tìm kiếm tương tác các kiểu, field và enum
- Kiểm tra cấu trúc message protobuf theo thời gian thực
- Tìm kiếm theo field - xác định kiểu nào chứa field cụ thể
- Tìm kiếm kiểu field - tìm field theo kiểu dữ liệu (double, string, enum, v.v.)
- Khám phá giá trị enum - xem mọi giá trị enum có thể có
- Theo dõi cách dùng enum - tìm nơi sử dụng enum cụ thể
- Duyệt kiểu với bộ lọc - liệt kê kiểu theo danh mục
- Xuất JSON - xuất cấu trúc kiểu để đưa vào tài liệu
- Phân tích thống kê - kiểu field, số lượng enum và các chỉ số tổng hợp

!!! note "Các con số trong hướng dẫn là ảnh chụp tại thời điểm hiện tại"
    Số lượng và kết quả mẫu bên dưới được lấy từ package protobuf `MetaRpcMT5` hiện tại. Chúng **tăng lên khi API phát triển**, vì vậy lần chạy của bạn có thể cho tổng số khác — hãy tự chạy `stats` và các lệnh để xem số liệu mới nhất. Các lệnh và quy trình vẫn giữ nguyên.

---

## 🏁 Bắt đầu

### Chạy Inspector

```bash
cd examples
python main.py inspect
```

Bạn sẽ thấy lời nhắc tương tác như sau:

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

## 🧰 Các lệnh có sẵn

| Lệnh | Mô tả | Ví dụ |
|---------|-------------|---------|
| `list` hoặc `ls` | Show all available protobuf types | `list` |
| `list --request` | Chỉ hiển thị type Request | `list --request` |
| `list --reply` | Chỉ hiển thị type Reply | `list --reply` |
| `list --data` | Chỉ hiển thị type Data | `list --data` |
| `list --info` | Chỉ hiển thị type Info | `list --info` |
| `<TypeName>` | Xem cấu trúc của type cụ thể | `PositionInfo` |
| `search <text>` hoặc `find <text>` | Search for types containing text | `search Order` |
| `field <name>` | Tìm tất cả type có field cụ thể | `field ticket` |
| `findtype <type>` | Tìm tất cả field thuộc type cụ thể | `findtype double` |
| `enum <name>` | Hiển thị tất cả giá trị enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Tìm nơi enum được sử dụng | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Xuất cấu trúc type sang JSON | `export PositionInfo` |
| `stats` | Hiển thị thống kê chi tiết | `stats` |
| `help` hoặc `?` | Show help message | `help` |
| `exit` hoặc `quit` | Exit the inspector | `exit` |

---

## Ví dụ thực tế

### Ví dụ 1: Tìm các field của PositionInfo

**Lệnh:**
```
> PositionInfo
```

**Kết quả:**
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

### Ví dụ 2: Tìm type có field "ticket"

**Lệnh:**
```
> field ticket
```

**Kết quả:**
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

### Ví dụ 3: Xem tất cả giá trị enum ORDER_TYPE

**Lệnh:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Kết quả:**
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

### Ví dụ 3a: Xem enum ORDER_TYPE của event streaming

**Lệnh:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Kết quả:**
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

**Lưu ý:** Dùng enum `SUB_ENUM_*` cho event streaming (`on_trade`, `on_trade_transaction`, v.v.) và enum `ENUM_*_TF` cho các hàm giao dịch (`order_send`, `order_modify`, v.v.).

---

### Ví dụ 4: Tìm tất cả type liên quan đến "Position"

**Lệnh:**
```
> search Position
```

**Kết quả:**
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

### Ví dụ 5: Hiển thị các type hiện có

**Lệnh:**
```
> list
```

**Kết quả:**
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

### Ví dụ 6: Tìm tất cả field kiểu double

**Lệnh:**
```
> findtype double
```

**Kết quả:**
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

### Ví dụ 7: Tìm nơi sử dụng enum

**Lệnh:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Kết quả:**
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

### Ví dụ 8: Xuất type sang JSON

**Lệnh:**
```
> export PositionInfo
```

**Kết quả:**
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

### Ví dụ 9: Xem thống kê

**Lệnh:**
```
> stats
```

**Kết quả:**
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

### Ví dụ 10: Chỉ liệt kê type Request

**Lệnh:**
```
> list --request
```

**Kết quả:**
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

## 📦 Trường hợp sử dụng phổ biến

### TRƯỜNG HỢP 1: "Gặp lỗi field not found"

**Vấn đề:** Code đọc `position.balance` nhưng không hoạt động

**Cách khắc phục:**
```
> field balance
```

**Kết quả:** Hiển thị type nào thực sự có field balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Cách khắc phục:** Balance thuộc về account chứ không phải position — hãy đọc `AccountSummaryData.account_balance` (thông qua `MT5Service.get_account_summary()` hoặc `MT5Sugar.balance`).

---

### TRƯỜNG HỢP 2: "X có những field nào?"

**Vấn đề:** Chưa biết `PositionInfo` chứa dữ liệu gì

**Cách khắc phục:**
```
> PositionInfo
```

**Kết quả:** Hiển thị cả 20 field (ticket, type, symbol, profit, v.v.)

---

### TRƯỜNG HỢP 3: "Các giá trị enum hợp lệ là gì?"

**Vấn đề:** Chưa biết nên dùng giá trị nào cho `order_type`

**Cách khắc phục:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Kết quả:** Hiển thị tất cả giá trị:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### TRƯỜNG HỢP 4: "Cần tìm các type liên quan đến position"

**Vấn đề:** Khi tìm hiểu API, cần xem tất cả cấu trúc liên quan đến position

**Cách khắc phục:**
```
> search Position
```

**Kết quả:** Hiển thị cả 16 type có "Position" trong tên

---

### TRƯỜNG HỢP 5: "Muốn xem những gì hiện có"

**Vấn đề:** Mới làm quen với API và muốn khám phá

**Cách khắc phục:**
```
> list
```

**Kết quả:** Hiển thị tất cả type hiện có, được nhóm theo danh mục

---

### TRƯỜNG HỢP 6: "Cần tìm tất cả field về giá"

**Vấn đề:** Muốn tìm tất cả field liên quan đến giá trong API

**Cách khắc phục:**
```
> findtype double
```

**Kết quả:** Hiển thị mọi field double (giá, khối lượng, lợi nhuận, v.v.), được nhóm theo type

---

### TRƯỜNG HỢP 7: "Enum này được dùng ở đâu?"

**Vấn đề:** Đã có enum nhưng cần biết type nào sử dụng nó

**Cách khắc phục:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Kết quả:** Hiển thị tất cả type và field sử dụng enum này

---

### TRƯỜNG HỢP 8: "Tạo tài liệu"

**Vấn đề:** Cần mô tả cấu trúc type cho nhóm hoặc công cụ bên ngoài

**Cách khắc phục:**
```
> export PositionInfo
```

**Kết quả:** Nhận cấu trúc JSON đầy đủ gồm số thứ tự field, type và giá trị enum

---

## ℹ️ Thống kê

Khi chạy inspector, công cụ cung cấp thông tin đầy đủ về package protobuf hiện tại:

- **Tổng số message type:** 216 (toàn bộ message type protobuf của MT5 gRPC)
- **Tổng số enum:** 60 (gồm 644 giá trị enum)
- **Tổng số field:** 945 (trên tất cả type)
- **Kiểu field:** 167 kiểu protobuf riêng biệt
- **Phạm vi:** 100% module MT5 gRPC đã quét

---

## Enum quan trọng (được dùng thường xuyên)

| Tên enum | Mô tả | Giá trị thường dùng |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Loại order (hàm giao dịch) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 giá trị) |
| `TMT5_ENUM_ORDER_TYPE` | Loại order (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, v.v. (9 giá trị) |
| `SUB_ENUM_ORDER_TYPE` | Loại order (sự kiện streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, v.v. (9 giá trị) |
| `BMT5_ENUM_POSITION_TYPE` | Hướng position | BMT5_POSITION_TYPE_BUY, …_SELL (2 giá trị) |
| `BMT5_ENUM_ORDER_STATE` | State của order | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 giá trị) |
| `SUB_ENUM_DEAL_TYPE` | Loại deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, v.v. (18 giá trị) |
| `BMT5_ENUM_DEAL_REASON` | Lý do khớp deal | Client, Expert, SL, TP, Mobile (11 giá trị) |
| `BMT5_ENUM_POSITION_REASON` | Lý do mở position | Client, Mobile, Web, Expert, SL, TP, SO (7 giá trị) |
| `SymbolInfoDoubleProperty` | Các property giá của Symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 giá trị) |
| `SymbolInfoIntegerProperty` | Các property dạng integer của Symbol | DIGITS, SPREAD, TRADE_MODE, v.v. (37 giá trị) |
| `AccountInfoDoublePropertyType` | Các property double của tài khoản | BALANCE, EQUITY, MARGIN, v.v. (14 giá trị) |

**Lưu ý:** Tiền tố trong tên enum cho biết ngữ cảnh sử dụng:

- `TMT5_*` / `ENUM_*_TF` - enum cho hàm giao dịch (`order_send`, `order_calc_*`)
- `BMT5_*` - enum cơ bản của MT5 (position, order, dữ liệu lịch sử và lý do)
- `SUB_*` - enum subscription/streaming (event theo thời gian thực)

---

## Tính năng

| Tính năng | Mô tả |
|---------|-------------|
| **Tìm kiếm không phân biệt chữ hoa/thường** | `search Order` = `search order` |
| **Khớp một phần tên field** | `field profit` tìm thấy cả `profit` và `take_profit` |
| **Phân loại type** | Hiển thị các tag `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Lọc theo danh mục** | `list --request`, `list --reply`, etc. |
| **Tìm kiếm theo type của field** | `findtype double` tìm tất cả field có kiểu double |
| **Theo dõi cách dùng enum** | `whereenum <name>` cho biết enum được dùng ở đâu |
| **Xuất JSON** | `export <TypeName>` xuất JSON có cấu trúc |
| **Thống kê chi tiết** | `stats` hiển thị các số liệu thống kê đầy đủ |
| **Dấu hiệu nhận biết array** | `[]` suffix for repeated/array fields |
| **Số thứ tự field trong protobuf** | Hiển thị số `#N` cho từng field |
| **Thông báo error hữu ích** | Đề xuất các lựa chọn thay thế khi không tìm thấy type |

---

## Ví dụ về phiên tương tác

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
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

## Chi tiết triển khai

Protobuf Inspector dùng reflection của Python để:

1. Đăng ký mọi protobuf type khi khởi động
2. Tạo chỉ mục trong bộ nhớ cho:
   - Ánh xạ tên field → type
   - Ánh xạ kiểu field → các field
   - Ánh xạ tên enum → nơi sử dụng
3. Cung cấp khả năng tìm kiếm và tra cứu tức thì
4. Định dạng kết quả rõ ràng, có cấu trúc
5. Xuất JSON kèm metadata đầy đủ

**Tệp nguồn:** `examples/0_common/16_protobuf_inspector.py`

**Các module đã quét:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (event streaming, enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (quản lý kết nối)

---

## Ghi chú kỹ thuật

- **Không cần kết nối MT5** - Đây là công cụ offline, chỉ kiểm tra định nghĩa type
- **Phạm vi đầy đủ** - Bao gồm mọi type và enum trong các module MT5 gRPC đã quét
- **Tìm kiếm tức thì** - Dùng chỉ mục trong bộ nhớ để tra cứu nhanh
- **Chỉ dùng khi phát triển** - Không dành cho production
- **Python reflection** - Dùng API protobuf DESCRIPTOR để kiểm tra cấu trúc
- **Xuất JSON** - Tương thích với công cụ tài liệu bên ngoài

---

## Khi nào nên dùng công cụ này

**Hãy dùng inspector khi cần:**

- Tìm hiểu cấu trúc API MT5 gRPC
- Gỡ lỗi "field not found"
- Khám phá các protobuf type hiện có
- Tra cứu giá trị enum
- Tìm request/response type phù hợp cho lời gọi API
- Hiểu cấu trúc message trước khi viết code
- Xác định mọi field thuộc một kiểu cụ thể (ví dụ: tất cả field double)
- Theo dõi nơi sử dụng enum trong API
- Tạo tài liệu cho các type
- Phân tích thống kê API

**Không nên dùng cho:**

- Kiểm tra dữ liệu khi chương trình đang chạy (hãy dùng debugger)
- Viết code production (đây là công cụ phát triển)
- Kiểm tra kết nối API (hãy dùng kết nối demo)

---

## Mẹo sử dụng

1. **Bắt đầu bằng tìm kiếm** - Nếu biết chủ đề chung, hãy dùng `search <keyword>` trước
2. **Tìm theo field** - Nếu biết tên field nhưng chưa biết type, hãy dùng `field <name>`
3. **Tìm hiểu enum sớm** - Nắm giá trị enum giúp tiết kiệm thời gian gỡ lỗi
4. **Dùng lệnh list** - Khi chưa biết bắt đầu từ đâu, dùng `list` để xem các type hiện có
5. **Không phân biệt chữ hoa/thường** - Nhập lệnh bằng chữ thường sẽ nhanh hơn
6. **Dùng bộ lọc** - `list --request` chỉ hiển thị nội dung cần tìm
7. **Tìm theo kiểu** - Dùng `findtype double` để xem các field về giá/khối lượng
8. **Theo dõi nơi dùng enum** - `whereenum` hiển thị mối liên hệ giữa các type
9. **Xuất tài liệu** - Dùng `export` để tạo JSON phục vụ tài liệu nhóm
10. **Xem thống kê** - Dùng `stats` để nắm tổng quan cấu trúc API

---

## Quy trình bắt đầu nhanh

**Quy trình dành cho người mới để khám phá API:**

```bash
# 1. Khởi chạy inspector
cd examples
python main.py inspect

# 2. Xem các mục hiện có
> list

# 3. Tìm nội dung cần thiết
> search Position

# 4. Kiểm tra một type
> PositionInfo

# 5. Xem các giá trị enum
> enum ENUM_ORDER_TYPE_TF

# 6. Tìm các type liên quan
> field ticket

# 7. Tìm field theo type
> findtype double

# 8. Kiểm tra nơi dùng enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Xem thống kê chi tiết
> stats

# 10. Xuất sang JSON
> export PositionInfo
```

---

## Ví dụ về phiên thực hành

**Mục tiêu:** "Tôi muốn đóng một position, cần những gì?"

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

# Bây giờ bạn đã biết:
# - Đóng lệnh bằng OrderCloseRequest (ticket, volume tùy chọn để đóng một phần, slippage)
# - Nhận OrderCloseReply rồi kiểm tra returned_code == 10009 để xác nhận thành công
#   (xem RETURN_CODES_REFERENCE.md)
# - Trên thực tế, MT5Sugar.close_position(ticket) tự xử lý toàn bộ các bước này cho bạn
```

---

## Khắc phục sự cố

**Hỏi: Không tìm thấy type**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**Trả lời:** Tìm bằng một phần tên để xem các type tương tự

---

**Hỏi: Có nhiều type khớp**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**Trả lời:** Chọn đúng type cần dùng (ví dụ: `OpenedOrderInfo` cho order đang mở hoặc pending).

---

**Hỏi: OpenedOrderInfo và OrderSendRequest khác nhau thế nào?**

**Đáp:** Dùng inspector:

- `OpenedOrderInfo` - Thông tin về order hiện có (24 field: state, thời gian, type, v.v.)
- `OrderSendRequest` - Request tạo order mới (13 field thông số order)

Rule:

- `*Request` - Dữ liệu đầu vào của method API (dữ liệu bạn gửi)
- `*Reply` - Dữ liệu trả về từ method API (dữ liệu bạn nhận)
- `*Info` - Dữ liệu có cấu trúc về các đối tượng (position, order, deal, symbol)
- `*Data` - Cấu trúc payload được trả về bên trong reply

---

**Hỏi: Field nào có kiểu double, field nào có kiểu int64?**

**Trả lời:** Hãy tìm theo kiểu field:

```
> findtype double    # Tất cả field về price/volume/profit
> findtype int64     # Tất cả field về ID/magic/ticket
> findtype string    # Tất cả field dạng text (symbol, comment, v.v.)
```

---

**Hỏi: Enum X được dùng ở đâu?**

**Trả lời:** Hãy tìm nơi sử dụng enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Hiển thị mọi type và field sử dụng enum này
```

---

## Tra cứu nhanh các lệnh

```
BASIC COMMANDS:
  list               - Show all types
  list --request     - Show only Request types
  <TypeName>         - Inspect type structure
  search <text>      - Find types by name
  field <name>       - Find types with field
  enum <name>        - Show enum values

MORE COMMANDS:
  findtype <type>    - Find fields by type
  whereenum <name>   - Find enum usage
  export <TypeName>  - Export to JSON
  stats              - Show statistics

NAVIGATION:
  help               - Show help
  exit               - Exit inspector
```

---

**Các bước tiếp theo:**

- Chạy `python main.py inspect` và khám phá các tính năng!
- Xem [Tổng quan chính MT5Account](../MT5Account/MT5Account.Master.Overview.md) để đọc tài liệu API đầy đủ
- Thử các ví dụ demo trong `examples/`
- Xem [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) để tra mã lỗi
- Xem [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) để tham khảo ví dụ code
