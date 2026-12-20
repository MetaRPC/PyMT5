# Lấy thuộc tính kiểu string của mã giao dịch

> **Yêu cầu:** lấy giá trị thuộc tính kiểu string của một mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_string(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoString` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giá trị của một thuộc tính string của mã giao dịch (mô tả, CURRENCY_BASE, PATH, v.v.).
* **Dùng để làm gì.** Lấy các thuộc tính văn bản cụ thể như mã tiền tệ, mô tả và siêu dữ liệu.
* **Khi nào nên dùng.** Dùng `symbol_params_many()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính string cụ thể của mã giao dịch:

* Lấy mô tả và tên hiển thị của mã giao dịch
* Lấy mã tiền tệ (cơ sở, lợi nhuận, ký quỹ)
* Kiểm tra đường dẫn và phân loại mã giao dịch
* Lấy thông tin sàn giao dịch và ISIN
* Truy vấn công thức và siêu dữ liệu của mã giao dịch
* Kiểm tra thông tin ngân hàng và quốc gia

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_string - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Thông điệp request:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `property` | `SymbolInfoStringProperty` (enum) | Thuộc tính cần lấy (mô tả, PATH, v.v.) |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `value` | `string` | `str` | Giá trị string của thuộc tính |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoStringData`; trường `value` chứa thuộc tính được yêu cầu.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, hãy dùng đường dẫn enum đầy đủ từ module market_info.

### `SymbolInfoStringProperty`

Được định nghĩa trong `mt5-term-api-market-info.proto`.

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_BASIS` | 0 | Cơ sở của mã giao dịch |
| `SYMBOL_CATEGORY` | 1 | Nhóm mã giao dịch |
| `SYMBOL_COUNTRY` | 2 | Quốc gia của mã giao dịch |
| `SYMBOL_SECTOR_NAME` | 3 | Tên lĩnh vực |
| `SYMBOL_INDUSTRY_NAME` | 4 | Tên ngành |
| `SYMBOL_CURRENCY_BASE` | 5 | Đồng tiền cơ sở |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Đồng tiền tính lợi nhuận |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Đồng tiền tính ký quỹ |
| `SYMBOL_BANK` | 8 | Ngân hàng cung cấp thanh khoản |
| `SYMBOL_DESCRIPTION` | 9 | Mô tả mã giao dịch |
| `SYMBOL_EXCHANGE` | 10 | Tên sàn giao dịch |
| `SYMBOL_FORMULA` | 11 | Công thức của mã giao dịch tùy chỉnh |
| `SYMBOL_ISIN` | 12 | Mã ISIN |
| `SYMBOL_PAGE` | 13 | URL trang web |
| `SYMBOL_PATH` | 14 | Đường dẫn mã giao dịch trong cây mã giao dịch |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy mô tả mã giao dịch
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Mô tả: {desc.value}")

# Lấy cặp tiền tệ
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Cặp tiền: {base.value}/{profit.value}")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Truy cập giá trị:** Đối tượng `SymbolInfoStringData` được trả về có trường `.value` chứa string.
* **Thuộc tính tiền tệ:** `CURRENCY_BASE`, `CURRENCY_PROFIT` và `CURRENCY_MARGIN` rất quan trọng khi tính ký quỹ và lợi nhuận.
* **Định dạng đường dẫn:** `SYMBOL_PATH` dùng dấu gạch chéo ngược để phân tách (ví dụ: `Forex\Majors\EURUSD`).
* **Giá trị rỗng:** Một số thuộc tính có thể trả về chuỗi rỗng nếu nhà môi giới chưa thiết lập.
* **Mã ISIN:** Chỉ có ở các chứng khoán như cổ phiếu và trái phiếu.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy mô tả mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy mô tả mã giao dịch
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Mô tả: {result.value}")  # Output: mô tả: Euro vs US Dollar
```

### 2) Lấy bộ ba tiền tệ (cơ sở, lợi nhuận, ký quỹ)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy cả ba mã tiền tệ
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Các loại tiền tệ của XAUUSD:")
print(f"  Cơ sở: {base.value}")      # XAU (Vàng)
print(f"  Lợi nhuận: {profit.value}")  # USD
print(f"  Ký quỹ: {margin.value}")  # USD
```

### 3) Lấy đường dẫn mã giao dịch và phân tích cấu trúc phân cấp

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Phân tích cấu trúc đường dẫn
path = result.value
folders = path.split("\\")

print(f"Đường dẫn mã giao dịch: {path}")
print(f"Cấu trúc: {' > '.join(folders)}")
# kết quả: Hierarchy: Forex > Majors > EURUSD
```

### 4) Lấy mã ISIN của cổ phiếu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN của AAPL: {result.value}")
else:
    print("Không có mã ISIN")
```

### 5) Lấy tên sàn giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Sàn giao dịch: {result.value}")
```

### 6) Hiển thị siêu dữ liệu của mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Hiển thị siêu dữ liệu string đầy đủ của mã giao dịch"""

    # Lấy mô tả
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Lấy đường dẫn
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Lấy tiền tệ
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Siêu dữ liệu mã giao dịch: {symbol}")
    print(f"  Mô tả: {desc.value}")
    print(f"  Đường dẫn: {path.value}")
    print(f"  Tiền tệ cơ sở: {base_curr.value}")
    print(f"  Tiền tệ tính lợi nhuận: {profit_curr.value}")

# Cách dùng
await display_symbol_metadata(account, "EURUSD")
```

### 7) Lấy thông tin mã giao dịch kèm timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Mô tả: {result.value}")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

---

## 📚 Xem thêm

* [symbol_info_double](./symbol_info_double.md) - Lấy thuộc tính double
* [symbol_info_integer](./symbol_info_integer.md) - Lấy thuộc tính integer
* [symbol_params_many](./symbol_params_many.md) - Lấy toàn bộ tham số mã giao dịch trong một lần gọi
