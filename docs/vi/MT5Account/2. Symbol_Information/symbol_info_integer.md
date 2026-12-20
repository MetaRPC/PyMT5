# Lấy thuộc tính kiểu integer của mã giao dịch

> **Yêu cầu:** lấy giá trị thuộc tính kiểu integer của một mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_integer(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoInteger` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giá trị của một thuộc tính integer của mã giao dịch (DIGITS, SPREAD, TRADE_MODE, v.v.).
* **Dùng để làm gì.** Lấy các thuộc tính integer cụ thể của mã giao dịch mà không cần truy xuất toàn bộ dữ liệu mã giao dịch.
* **Khi nào nên dùng.** Dùng `symbol_params_many()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính integer cụ thể của mã giao dịch:

* Lấy số chữ số thập phân của mã giao dịch
* Kiểm tra spread hiện tại tính theo point
* Truy vấn chế độ giao dịch và chế độ khớp lệnh
* Lấy dấu thời gian (thời gian bắt đầu, thời điểm hết hạn)
* Kiểm tra thông số khối lượng
* Lấy khoảng cách stop và freeze trong giao dịch
* Truy vấn cài đặt rollover của swap
* Theo dõi chế độ lệnh và filling

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_integer - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Thông điệp request:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `property` | `SymbolInfoIntegerProperty` (enum) | Thuộc tính cần lấy (DIGITS, SPREAD, v.v.) |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `value` | `int64` | `int` | Giá trị integer của thuộc tính |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoIntegerData`; trường `value` chứa thuộc tính được yêu cầu.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, hãy dùng đường dẫn enum đầy đủ từ module market_info.

### `SymbolInfoIntegerProperty`

Được định nghĩa trong `mt5-term-api-market-info.proto`.

### Trạng thái và hiển thị mã giao dịch

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_EXIST` | 6 | Cờ cho biết mã giao dịch có tồn tại |
| `SYMBOL_SELECT` | 7 | mã giao dịch được chọn trong Market Watch |
| `SYMBOL_VISIBLE` | 8 | mã giao dịch hiển thị trong Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Độ trễ subscription |
| `SYMBOL_CUSTOM` | 3 | Cờ xác định mã giao dịch tùy chỉnh |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Màu nền |
| `SYMBOL_CHART_MODE` | 5 | Chế độ biểu đồ |

### Phân loại

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SECTOR` | 1 | Lĩnh vực |
| `SYMBOL_INDUSTRY` | 2 | Ngành |

### Thời gian và độ chính xác

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_TIME` | 15 | Thời điểm có báo giá gần nhất |
| `SYMBOL_TIME_MSC` | 16 | Thời điểm có báo giá gần nhất, tính bằng mili giây |
| `SYMBOL_DIGITS` | 17 | Số chữ số sau dấu thập phân |
| `SYMBOL_START_TIME` | 23 | Thời gian bắt đầu của mã giao dịch |
| `SYMBOL_EXPIRATION_TIME` | 24 | Thời điểm mã giao dịch hết hạn |

### Spread và khối lượng

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SPREAD` | 19 | Giá trị spread tính theo point |
| `SYMBOL_SPREAD_FLOAT` | 18 | Cờ cho biết spread thả nổi |
| `SYMBOL_VOLUME` | 12 | Khối lượng của giao dịch gần nhất |
| `SYMBOL_VOLUMEHIGH` | 13 | Khối lượng tối đa trong ngày |
| `SYMBOL_VOLUMELOW` | 14 | Khối lượng tối thiểu trong ngày |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Số request tối đa được hiển thị trong DOM |

### Dữ liệu phiên

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SESSION_DEALS` | 9 | Số giao dịch trong phiên hiện tại |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Số lệnh BUY |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Số lệnh SELL |

### Thuộc tính giao dịch

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_TRADE_CALC_MODE` | 21 | Chế độ tính giá hợp đồng |
| `SYMBOL_TRADE_MODE` | 22 | Chế độ giao dịch được phép cho mã giao dịch |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Khoảng cách stop tối thiểu |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Khoảng cách áp dụng freeze cho thao tác giao dịch |
| `SYMBOL_TRADE_EXEMODE` | 27 | Chế độ khớp lệnh |

### Chế độ lệnh và thời hạn

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_EXPIRATION_MODE` | 31 | Các cờ chỉ những chế độ hết hạn được phép |
| `SYMBOL_FILLING_MODE` | 32 | Các cờ chỉ những chế độ filling được phép |
| `SYMBOL_ORDER_MODE` | 33 | Các cờ chỉ những loại lệnh được phép |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Chế độ hết hạn GTC của lệnh chờ |

### Swap và ký quỹ

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SWAP_MODE` | 28 | Phương thức tính swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Ngày trong tuần tính swap 3 ngày |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Tính ký quỹ phòng hộ dựa trên vế có giá trị lớn hơn |

### Quyền chọn

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_OPTION_MODE` | 35 | Loại quyền chọn |
| `SYMBOL_OPTION_RIGHT` | 36 | Quyền chọn loại Call/Put |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy số chữ số thập phân của mã giao dịch
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Số chữ số: {digits_data.value}")

# Kiểm tra spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} point")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Truy cập giá trị:** Đối tượng `SymbolInfoIntegerData` được trả về có trường `.value` chứa số nguyên.
* **Chế độ giao dịch:** Các thuộc tính chế độ trả về cờ integer — xem tài liệu MT5 để biết ý nghĩa của từng cờ.
* **Timestamp:** Các thuộc tính TIME và TIME_MSC trả về dấu thời gian Unix (tính bằng giây hoặc mili giây).
* **Đơn vị spread:** `SYMBOL_SPREAD` trả về spread tính theo point, không phải pip.
* **Cờ Boolean:** Các thuộc tính như `SYMBOL_EXIST`, `SYMBOL_SELECT`, `SYMBOL_VISIBLE` trả về 0 hoặc 1.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy số chữ số và spread của mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy số chữ số (sau dấu thập phân)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Số chữ số: {result.value}")  # Output: Digits: 5

# Lấy spread theo point
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} point")  # Output: Spread: 10 points
```

### 2) Kiểm tra mã giao dịch có được chọn trong Market Watch hay không

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("mã giao dịch đang có trong Market Watch")
else:
    print("mã giao dịch KHÔNG có trong Market Watch")
```

### 3) Lấy chế độ giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Ánh xạ sang tên chế độ giao dịch
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Chế độ giao dịch: {mode_name} (giá trị: {result.value})")
```

### 4) Lấy dấu thời gian của báo giá gần nhất

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Lấy dấu thời gian tính bằng giây
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Chuyển sang datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Thời điểm báo giá gần nhất: {quote_time}")

# Hoặc lấy timestamp tính bằng mili giây
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Thời điểm báo giá gần nhất (độ chính xác mili giây): {quote_time_msc}")
```

### 5) Kiểm tra stops level trước khi đặt lệnh

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Stops level tối thiểu: {stops_level} point")
print(f"SL/TP phải cách giá hiện tại ít nhất {stops_level} point")
```

### 6) Lấy freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Mức đóng băng: {freeze_level} point")
    print(f"Không thể sửa lệnh khi giá nằm trong khoảng {freeze_level} point")
else:
    print("Chưa thiết lập freeze level")
```

### 7) Kiểm tra các loại lệnh được phép

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE là một bitfield
order_flags = result.value

# Kiểm tra các loại lệnh cụ thể (giá trị flag ví dụ)
if order_flags & 1:
    print("Cho phép lệnh thị trường")
if order_flags & 2:
    print("Cho phép lệnh LIMIT")
if order_flags & 4:
    print("Cho phép lệnh STOP")
if order_flags & 8:
    print("Cho phép lệnh STOP LIMIT")
```

---

## 📚 Xem thêm

* [symbol_info_double](./symbol_info_double.md) - Lấy thuộc tính double
* [symbol_info_string](./symbol_info_string.md) - Lấy thuộc tính string
* [symbol_params_many](./symbol_params_many.md) - Lấy toàn bộ tham số mã giao dịch trong một lần gọi
