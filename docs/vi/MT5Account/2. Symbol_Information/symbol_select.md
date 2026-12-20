# Thêm hoặc bỏ mã giao dịch khỏi Market Watch

> **Yêu cầu:** thêm hoặc bỏ mã giao dịch khỏi cửa sổ Market Watch để có thể giao dịch và đăng ký nhận dữ liệu của mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_select(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolSelect` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Thêm hoặc bỏ mã giao dịch khỏi Market Watch (giúp mã giao dịch có hoặc không còn khả dụng để giao dịch và đăng ký nhận dữ liệu).
* **Dùng để làm gì.** Đây là bước cần thiết trước khi giao dịch hoặc đăng ký dữ liệu mã giao dịch — MT5 chỉ cho phép thao tác với mã giao dịch nằm trong Market Watch.
* **Khi nào nên dùng.** Trước mọi thao tác giao dịch hoặc đăng ký dữ liệu mã giao dịch; hoặc khi dọn các mã giao dịch không còn dùng.

---

## 🎯 Mục đích

Dùng phương thức này để quản lý Market Watch:

* Thêm mã giao dịch vào Market Watch trước khi giao dịch
* Bật mã giao dịch để đăng ký nhận báo giá
* Bỏ mã giao dịch không dùng để giảm overhead
* Chuẩn bị môi trường giao dịch bằng code
* Dọn Market Watch sau phiên giao dịch
* Xác minh mã giao dịch có khả dụng cho thao tác hay không

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_select - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Thông điệp request:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch (ví dụ: "EURUSD", "BTCUSD") |
| `select` | `bool` (required) | `True` = thêm vào Market Watch, `False` = bỏ khỏi danh sách |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `success` | `bool` | `bool` | `True` nếu thao tác thành công, `False` nếu thất bại |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolSelectData` có trạng thái thành công.

---

## 🧱 Enum liên quan

phương thức này không dùng enum.

---

## 🧩 Lưu ý và mẹo

* **Cần thực hiện trước khi giao dịch:** mã giao dịch PHẢI nằm trong Market Watch trước khi giao dịch hoặc đăng ký dữ liệu của nó.
* **Thao tác idempotent:** Thêm mã giao dịch đã được chọn hoặc bỏ mã giao dịch đã bị bỏ khỏi danh sách vẫn trả về thành công.
* **mã giao dịch không tồn tại:** Chọn mã giao dịch không tồn tại sẽ trả về `success=False`.
* **Quản lý Market Watch:** Dùng phương thức này để quản lý bằng code các mã giao dịch hiển thị trong MT5.
* **Hiệu năng:** Bỏ mã giao dịch không sử dụng khỏi Market Watch có thể cải thiện hiệu năng và giảm lưu lượng mạng.
* **Nhóm mã giao dịch:** Một số nhà môi giới chia mã giao dịch thành các nhóm — hãy nhập chính xác tên mã giao dịch, bao gồm cả hậu tố.
* **Phân biệt chữ hoa chữ thường:** Tên mã giao dịch có phân biệt chữ hoa và chữ thường (thường viết hoa).
* **Kiểm tra trạng thái thành công:** Luôn kiểm tra `data.success` để xác nhận thao tác đã hoàn tất thành công.

---

## 🔗 Ví dụ sử dụng

### 1) Thêm mã giao dịch vào Market Watch (ĐƯỢC KHUYẾN NGHỊ)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Thêm mã giao dịch vào Market Watch trước khi giao dịch"""

    # Thêm mã giao dịch
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"Đã thêm {symbol} vào Market Watch")
        return True
    else:
        print(f"Không thể thêm {symbol} vào Market Watch")
        return False

# Cách dùng
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Bỏ mã giao dịch khỏi Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Bỏ mã giao dịch khỏi Market Watch để dọn danh sách"""

    # Bỏ mã giao dịch
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"Đã bỏ {symbol} khỏi Market Watch")
        return True
    else:
        print(f"Không thể bỏ {symbol}")
        return False

# Cách dùng
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Thêm nhiều mã giao dịch và xử lý lỗi

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Thêm nhiều mã giao dịch vào Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"Đã thêm: {symbol}")
        else:
            results['failed'].append(symbol)
            print(f"Thêm thất bại: {symbol}")

    print(f"\nĐã thêm: {len(results['added'])}, thất bại: {len(results['failed'])}")
    return results

# Cách dùng
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Thiết lập môi trường giao dịch

```python
async def setup_trading_symbols(account: MT5Account):
    """Thiết lập mã giao dịch trước phiên giao dịch"""

    # Khai báo các mã giao dịch cần dùng
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Đang thiết lập môi trường giao dịch...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} đã sẵn sàng")
        else:
            print(f"  {symbol} THẤT BẠI - hãy kiểm tra tên mã giao dịch")
            return False

    print("Tất cả mã giao dịch đã sẵn sàng giao dịch!")
    return True

# Cách dùng
if await setup_trading_symbols(account):
    print("Bắt đầu chạy chiến lược giao dịch...")
```

### 5) Dọn các mã giao dịch không sử dụng

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Bỏ tất cả mã giao dịch trừ những mã giao dịch được giữ lại"""

    # Lấy tất cả mã giao dịch hiện có trong Market Watch

    # Lấy tổng số mã giao dịch
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Trước tiên thu thập tất cả tên: chỉ số sẽ thay đổi khi bỏ mã giao dịch,
    # vì vậy đừng bỏ mã giao dịch trong lúc duyệt danh sách theo chỉ số.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Sau đó duyệt vòng lặp riêng và bỏ các mã giao dịch không nằm trong danh sách giữ lại
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Đã bỏ: {symbol}")

    print(f"\nĐã bỏ {len(removed)} mã giao dịch khỏi Market Watch")
    return removed

# Cách dùng
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Xác minh việc chọn mã giao dịch với timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Chọn mã giao dịch với giới hạn thời gian"""

    # Tính deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "đã thêm vào" if select else "đã bỏ khỏi"
        verb = "thêm" if select else "bỏ"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Không thể {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout hoặc error xảy ra khi chọn {symbol}: {e}")
        return False

# Cách dùng
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Chuẩn bị mã giao dịch cho chiến lược

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Chuẩn bị Market Watch cho chiến lược giao dịch.

    Args:
        strategy_symbols: Dict dạng {symbol: should_select}
    """

    print("Đang cấu hình Market Watch cho chiến lược...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Đang thêm" if should_select else "Đang bỏ"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "vào" if should_select else "khỏi"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nKết quả: {success_count} thành công, {fail_count} thất bại")

    if fail_count > 0:
        print("[WARNING] Một số mã giao dịch không thành công - hãy kiểm tra tên mã giao dịch")
        return False

    return True

# Cách dùng
strategy_config = {
    "EURUSD": True,   # Thêm
    "GBPUSD": True,   # Thêm
    "USDJPY": True,   # Thêm
    "XAUUSD": False,  # Bỏ
    "BTCUSD": False   # Bỏ
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Đã cấu hình Market Watch thành công!")
```

---

## 📚 Xem thêm

* [symbol_exist](./symbol_exist.md) - Kiểm tra mã giao dịch có tồn tại trên máy chủ hay không
* [symbol_name](./symbol_name.md) - Lấy tên mã giao dịch theo chỉ số
* [symbols_total](./symbols_total.md) - Lấy tổng số mã giao dịch
* [symbol_info_tick](./symbol_info_tick.md) - Lấy dữ liệu tick của mã giao dịch (trước tiên phải chọn mã giao dịch)
