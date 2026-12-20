# Lấy tên mã giao dịch theo chỉ số

> **Yêu cầu:** lấy tên mã giao dịch theo vị trí chỉ số.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_name(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolName` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy tên mã giao dịch theo vị trí số của nó trong danh sách mã giao dịch.
* **Dùng để làm gì.** Liệt kê lần lượt các mã giao dịch và duyệt danh sách mã giao dịch khả dụng bằng code.
* **Khi nào nên dùng.** Dùng cùng `symbols_total()` để duyệt tất cả mã giao dịch hoặc các mã giao dịch trong Market Watch.

---

## 🎯 Mục đích

Dùng phương thức này để liệt kê mã giao dịch:

* Duyệt tất cả mã giao dịch khả dụng
* Lấy mã giao dịch trong Market Watch theo vị trí
* Tạo danh sách mã giao dịch bằng code
* Xây dựng giao diện chọn mã giao dịch
* Tìm các công cụ giao dịch khả dụng
* Ánh xạ vị trí chỉ số sang tên mã giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_name - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Thông điệp request:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `index` | `int` (required) | chỉ số của mã giao dịch (bắt đầu từ 0) |
| `selected` | `bool` (required) | True = chỉ Market Watch, False = tất cả mã giao dịch khả dụng |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `name` | `string` | `str` | Tên mã giao dịch tại chỉ số được chỉ định |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolNameData`; trường `name` chứa tên mã giao dịch.

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Truy cập giá trị:** Đối tượng trả về có trường `.name` chứa tên mã giao dịch dạng string.
* **Phạm vi chỉ số:** chỉ số hợp lệ từ 0 đến `symbols_total() - 1`. chỉ số ngoài phạm vi sẽ gây lỗi.
* **Đã chọn hay tất cả:** Dùng `selected=True` cho mã giao dịch trong Market Watch, `selected=False` cho tất cả mã giao dịch của nhà môi giới.
* **Thứ tự phụ thuộc:** Thứ tự mã giao dịch có thể thay đổi giữa các lần gọi nếu Market Watch được chỉnh sửa.
* **chỉ số bắt đầu từ 0:** mã giao dịch đầu tiên có chỉ số 0, không phải 1.
* **Kết hợp với symbols_total:** Luôn gọi `symbols_total()` trước để lấy phạm vi chỉ số hợp lệ.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tất cả mã giao dịch trong Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Lấy danh sách tất cả mã giao dịch trong Market Watch"""

    # Lấy tổng số mã giao dịch trong Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Tìm thấy {total} mã giao dịch trong Market Watch")

    # Duyệt và thu thập tên của tất cả mã giao dịch
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Cách dùng
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Các mã giao dịch trong Market Watch: {mw_symbols}")
```

### 2) Lấy tất cả mã giao dịch khả dụng từ nhà môi giới

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Lấy danh sách TẤT CẢ mã giao dịch nhà môi giới cung cấp"""

    # Lấy tổng số mã giao dịch
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Tìm thấy tổng cộng {total} mã giao dịch từ nhà môi giới")

    # Duyệt và thu thập tên của tất cả mã giao dịch
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Cách dùng
all_symbols = await get_all_broker_symbols(account)
print(f"Tổng số mã giao dịch khả dụng: {len(all_symbols)}")
```

### 3) In 10 mã giao dịch đầu tiên trong Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Hiển thị N mã giao dịch đầu tiên trong Market Watch"""

    print(f"{count} mã giao dịch đầu tiên trong Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Chỉ số {i}: {e}")
            break

# Cách dùng
await print_first_symbols(account, count=10)
```

### 4) Tìm mã giao dịch khớp với mẫu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Tìm mã giao dịch khớp với một mẫu văn bản"""

    # Lấy tổng số mã giao dịch
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Tìm các mã giao dịch khớp
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Cách dùng
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Tìm thấy {len(usd_symbols)} mã giao dịch có chứa 'USD': {usd_symbols}")
```

### 5) So sánh Market Watch với tất cả mã giao dịch khả dụng

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """So sánh mã giao dịch trong Market Watch với tất cả mã giao dịch khả dụng"""

    # Lấy số mã giao dịch trong Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Lấy tất cả mã giao dịch của nhà môi giới
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Thống kê mã giao dịch:")
    print(f"  Market Watch: {mw_total} mã giao dịch")
    print(f"  nhà môi giới cung cấp: {all_total} mã giao dịch")
    print(f"  Không có trong Market Watch: {all_total - mw_total} mã giao dịch")

# Cách dùng
await compare_symbol_lists(account)
```

### 6) Lấy mã giao dịch kèm xử lý lỗi

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Lấy danh sách mã giao dịch với cơ chế xử lý lỗi chặt chẽ"""

    symbols = []

    try:
        # Lấy tổng số mã giao dịch
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Duyệt danh sách và xử lý lỗi
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Lỗi khi lấy mã giao dịch tại chỉ số {i}: {e}")
                # Tiếp tục với mã giao dịch kế tiếp
                continue

        print(f"Đã lấy thành công {len(symbols)} trong tổng số {total} mã giao dịch")

    except Exception as e:
        print(f"Lỗi khi lấy số lượng mã giao dịch: {e}")

    return symbols

# Cách dùng
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Lấy tên mã giao dịch kèm timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Đặt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"mã giao dịch đầu tiên: {symbol_data.name}")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

### 8) Tạo dictionary mã giao dịch kèm siêu dữ liệu

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Tạo dictionary ánh xạ chỉ số sang thông tin mã giao dịch"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Lấy thêm thông tin
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Cách dùng
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (số chữ số={info['digits']})")
```

---

## 📚 Xem thêm

* [symbols_total](./symbols_total.md) - Lấy tổng số mã giao dịch (dùng trước khi gọi symbol_name)
* [symbol_exist](./symbol_exist.md) - Kiểm tra một mã giao dịch có tồn tại hay không
* [symbol_select](./symbol_select.md) - Thêm/bỏ mã giao dịch khỏi Market Watch
