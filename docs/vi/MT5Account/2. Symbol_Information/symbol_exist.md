# Kiểm tra mã giao dịch có tồn tại hay không

> **Yêu cầu:** kiểm tra xem trên nền tảng giao dịch có mã giao dịch mang tên được chỉ định hay không.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_exist(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolExist` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Kiểm tra mã giao dịch có tồn tại hay không và đó là mã giao dịch tiêu chuẩn hay mã giao dịch tùy chỉnh.
* **Dùng để làm gì.** Xác thực tên mã giao dịch trước khi giao dịch hoặc truy vấn dữ liệu.
* **Khi nào nên dùng.** Gọi phương thức này trước khi giao dịch hoặc đăng ký nhận dữ liệu mã giao dịch.

---

## 🎯 Mục đích

Dùng phương thức này để xác thực mã giao dịch:

* Kiểm tra mã giao dịch có trên nền tảng hay không
* Xác định mã giao dịch là tiêu chuẩn hay tùy chỉnh
* Xác thực dữ liệu người dùng nhập
* Tránh lỗi khi truy vấn mã giao dịch không tồn tại
* Kiểm tra trước khi giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_exist - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Thông điệp request:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Thông điệp reply:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch cần kiểm tra |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra - `SymbolExistData`

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `exists` | `bool` | `bool` | True nếu mã giao dịch tồn tại |
| `is_custom` | `bool` | `bool` | True nếu đây là mã giao dịch tùy chỉnh (không phải mã giao dịch tiêu chuẩn) |

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời.
* **Phân biệt chữ hoa chữ thường:** Tên mã giao dịch có phân biệt chữ hoa và chữ thường.

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra mã giao dịch có tồn tại hay không

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD tồn tại ({symbol_type})")
    else:
        print("[ERROR] EURUSD không tồn tại")
```

### 2) Xác thực mã giao dịch trước khi giao dịch

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Xác thực mã giao dịch tồn tại trước khi giao dịch"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] mã giao dịch {symbol} không tồn tại")
        return False

    print(f"[OK] Đã xác thực mã giao dịch {symbol}")
    return True

# Cách dùng:
if await validate_symbol(account, "EURUSD"):
    # Đặt lệnh giao dịch
    pass
```

### 3) Kiểm tra nhiều mã giao dịch

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Kiểm tra những mã giao dịch nào tồn tại"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # In kết quả
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'tồn tại' if exists else 'không tìm thấy'}")

    return results

# Cách dùng:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Lọc các mã giao dịch hợp lệ

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Lọc bỏ các mã giao dịch không tồn tại"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] Có {len(valid_symbols)} trong số {len(symbols)} mã giao dịch hợp lệ")
    return valid_symbols

# Cách dùng:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Nhận diện mã giao dịch tùy chỉnh

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Lấy loại mã giao dịch (tiêu chuẩn/tùy chỉnh/không tìm thấy)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Cách dùng:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"Loại EURUSD: {symbol_type}")
```

---

## Các mẫu thường dùng

### Kiểm tra nhanh mã giao dịch có tồn tại

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Kiểm tra nhanh mã giao dịch có tồn tại hay không"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Xem thêm

* [symbols_total](./symbols_total.md) - Lấy tổng số mã giao dịch
* [symbol_name](./symbol_name.md) - Lấy tên mã giao dịch theo chỉ số
* [symbol_select](./symbol_select.md) - Thêm/bỏ mã giao dịch khỏi Market Watch
