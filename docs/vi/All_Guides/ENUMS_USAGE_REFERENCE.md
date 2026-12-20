# Tham khảo cách dùng ENUM - MT5Account (Python)

> Bảng tra cứu ENUM được dùng trong tất cả các phương thức cấp thấp của MT5Account.

---

## ✅ Thống kê tổng quan

| Nhóm phương thức | Có ENUM | Tổng số | Tỷ lệ |
|--------------|------------|-------|------------|
| **Thông tin tài khoản** | 4 | 4 | 100% |
| **Thông tin symbol** | 7 | 13 | 54% |
| **Vị thế và lệnh** | 3 | 6 | 50% |
| **Độ sâu thị trường/DOM** | 1 | 3 | 33% |
| **Thao tác giao dịch** | 6 | 6 | 100% |
| **Method streaming** | 3 | 5 | 60% |
| **TỔNG** | **24** | **37** | **65%** |

---

## 👤 1. Thông tin tài khoản (4 phương thức)

### 4/4 phương thức dùng ENUM (100%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Tổng: 1 ENUM (3 giá trị) | Lấy toàn bộ dữ liệu tài khoản trong một lần gọi (KHUYẾN NGHỊ) | - | `MrpcEnumAccountTradeMode` (3 giá trị) - Loại tài khoản: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (14 giá trị) | Lấy thuộc tính kiểu double (Balance, Equity, Margin, v.v.) | `AccountInfoDoublePropertyType` (14 giá trị): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (11 giá trị) | Lấy thuộc tính kiểu integer (Login, Leverage, v.v.) | `AccountInfoIntegerPropertyType` (11 giá trị): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (4 giá trị) | Lấy thuộc tính kiểu string (Currency, Company, v.v.) | `AccountInfoStringPropertyType` (4 giá trị): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Thông tin symbol (13 phương thức)

### 7/13 phương thức dùng ENUM (54%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Đếm tổng số symbol hoặc số symbol đã chọn | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Kiểm tra symbol có tồn tại hay không | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Lấy tên symbol theo index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Thêm/xóa symbol khỏi Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Kiểm tra trạng thái đồng bộ với máy chủ | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (60 giá trị) | Lấy thuộc tính kiểu double (Bid, Ask, Point, v.v.) | `SymbolInfoDoubleProperty` (60 giá trị) - Bộ chọn thuộc tính | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (37 giá trị) | Lấy thuộc tính kiểu integer (Digits, Spread, v.v.) | `SymbolInfoIntegerProperty` (37 giá trị) - Bộ chọn thuộc tính | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (15 giá trị) | Lấy thuộc tính kiểu string (Description, v.v.) | `SymbolInfoStringProperty` (15 giá trị) - Bộ chọn thuộc tính | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (9 giá trị) | Lấy yêu cầu margin theo loại lệnh | `ENUM_ORDER_TYPE` (9 giá trị) - Loại lệnh | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Lấy dữ liệu tick mới nhất kèm timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (7 giá trị) | Lấy giờ phiên báo giá | `BMT5_ENUM_DAY_OF_WEEK` (7 giá trị) - Ngày trong tuần | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (7 giá trị) | Lấy giờ phiên giao dịch | `BMT5_ENUM_DAY_OF_WEEK` (7 giá trị) - Ngày trong tuần | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Tổng: 14 ENUM | Lấy thông số chi tiết của nhiều symbol | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 giá trị) - Chế độ sắp xếp | **13 ENUM trong SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Thông tin vị thế và lệnh (6 phương thức)

### 3/6 phương thức dùng ENUM (50%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Đếm số vị thế đang mở | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Tổng: 7 ENUM | Lấy toàn bộ lệnh và vị thế đang mở | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 giá trị) - Chế độ sắp xếp | **6 ENUM:**<br>**Trong PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Trong OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Chỉ lấy số ticket (gọn nhẹ) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Tổng: 8 ENUM | Lấy lịch sử lệnh có phân trang | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 giá trị) - Chế độ sắp xếp | **7 ENUM:**<br>**Trong OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Trong DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Tổng: 2 ENUM | Lấy lịch sử vị thế kèm P/L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 giá trị) - Chế độ sắp xếp | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 giá trị) - Loại lệnh |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Lấy giá trị tick và kích thước tick của symbol | - | - |

---

## 📚 4. Độ sâu thị trường / DOM (3 phương thức)

### 1/3 phương thức dùng ENUM (33%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Đăng ký nhận cập nhật Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Hủy đăng ký DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Tổng: 1 ENUM (4 giá trị) | Lấy snapshot độ sâu thị trường hiện tại | - | `BookType` (4 giá trị) - Loại lệnh trong sổ: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Thao tác giao dịch (6 phương thức)

### 6/6 phương thức dùng ENUM (100%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Tổng: 2 ENUM (13 giá trị) | Gửi lệnh thị trường hoặc lệnh chờ | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 giá trị) - Loại lệnh<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 giá trị) - Thời hạn lệnh | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (4 giá trị) | Sửa thông số lệnh hiện có | `TMT5_ENUM_ORDER_TYPE_TIME` (4 giá trị) - Thời hạn lệnh | - |
| **order_close** | **[In: 0, Out: 1]**<br>Tổng: 1 ENUM (3 giá trị) | Đóng vị thế thị trường hoặc xóa lệnh chờ | - | `MRPC_ORDER_CLOSE_MODE` (3 giá trị): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Tổng: 4 ENUM (23 giá trị) | Xác thực lệnh trước khi gửi | **4 ENUM trong MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 giá trị) - Loại thao tác giao dịch<br>`ENUM_ORDER_TYPE_TF` (9 giá trị) - Loại lệnh<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 giá trị) - Chính sách khớp lệnh<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 giá trị) - Thời hạn lệnh | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (9 giá trị) | Tính margin cần thiết | `ENUM_ORDER_TYPE_TF` (9 giá trị) - Loại lệnh | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Tổng: 1 ENUM (9 giá trị) | Tính lãi/lỗ tiềm năng | `ENUM_ORDER_TYPE_TF` (9 giá trị) - Loại lệnh | - |

---

## 📡 6. Phương thức streaming (5 phương thức)

### 3/5 phương thức dùng ENUM (60%)

| Phương thức | Số ENUM | Mô tả | ENUM đầu vào | ENUM đầu ra |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Stream dữ liệu tick (cập nhật Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Tổng: 11 ENUM (75 giá trị) | Stream event giao dịch | - | **1 ENUM trực tiếp + 10 ENUM trong cấu trúc lồng:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 giá trị) - OnTradeData.type<br>2–11. **Trong cấu trúc lồng event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Tổng: 1 ENUM (2 giá trị) | Stream cập nhật P/L vị thế | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 giá trị) - Loại event trong trường OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Tổng: 0 ENUM | Stream thay đổi ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Tổng: 9 ENUM (107 giá trị) | Stream event transaction giao dịch | - | **11 trường ENUM thuộc 9 kiểu riêng biệt:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 giá trị) - OnTradeTransactionData.type<br>2–6. **Trong MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 giá trị), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4)<br>7–10. **Trong MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 giá trị), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_TYPE_TIME (4)<br>11. **Trong MqlTradeResult:** MqlErrorTradeCode (42 giá trị) |

---

## Lưu ý quan trọng

### Truy cập ENUM trong Python

Trong Python, truy cập ENUM thông qua các module protobuf:

**Đúng:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Dùng ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Sai:**
```python
ACCOUNT_BALANCE  # NameError: chưa định nghĩa 'ACCOUNT_BALANCE'
```

### Trường hợp đặc biệt

**1. AccountInfoInteger và SymbolInfoInteger:**

- Một số thuộc tính trả về giá trị **đại diện cho ENUM**, nhưng kiểu dữ liệu trả về là `int64`.

- Đây **KHÔNG phải ENUM có kiểu**, mà chỉ là các số nguyên.

**2. ReturnedCode:**

- Trường ReturnedCode trong các thao tác giao dịch **KHÔNG phải ENUM**.

- Đây là mã trả về thao tác thông thường kiểu uint32.

---

## Xem thêm

- [Tổng quan chính MT5Account](../MT5Account/MT5Account.Master.Overview.md) — toàn bộ phương thức cấp thấp, phân theo nhóm (tài khoản, symbol, vị thế và lệnh, độ sâu thị trường, giao dịch, streaming).
- [Tham khảo mã trả về](RETURN_CODES_REFERENCE.md) — các mã trả về giao dịch (không phải enum).
- [Bảng thuật ngữ → Enum](GLOSSARY.md) — cách truy cập enum từ các module protobuf.
