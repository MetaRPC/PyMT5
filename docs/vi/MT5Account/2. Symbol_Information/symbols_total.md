# Lấy tổng số mã giao dịch

> **Yêu cầu:** lấy tổng số mã giao dịch khả dụng trên nền tảng giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbols_total(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolsTotal` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy tổng số mã giao dịch khả dụng trên nền tảng.
* **Dùng để làm gì.** Kiểm tra số lượng mã giao dịch, có thể là tất cả mã giao dịch hoặc chỉ các mã giao dịch trong Market Watch.
* **Khi nào nên dùng.** Dùng để đếm mã giao dịch nhanh. Nếu cần duyệt mã giao dịch, nên dùng `symbol_params_many()` (một lần gọi) thay vì gọi `symbol_name()` nhiều lần.

---

## 🎯 Mục đích

Dùng phương thức này để đếm mã giao dịch:

* Kiểm tra tổng số mã giao dịch trên nền tảng
* Đếm mã giao dịch trong Market Watch
* Xác minh mã giao dịch có khả dụng hay không
* Kiểm tra nhanh trước khi duyệt danh sách mã giao dịch
* Theo dõi thay đổi trong danh sách mã giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbols_total - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Thông điệp request:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Thông điệp reply:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Ánh xạ tham số:**
- Tham số Python `selected_only` được ánh xạ sang trường protobuf `mode`

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `selected_only` | `bool` (required) | True = chỉ đếm mã giao dịch trong Market Watch, False = đếm tất cả |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

**Cách dùng:**

```python
from datetime import datetime, timedelta

# Đếm tất cả mã giao dịch
data = await account.symbols_total(selected_only=False)

# Chỉ đếm mã giao dịch trong Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Đầu ra - `SymbolsTotalData`

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `total` | `int32` | `int` | Tổng số mã giao dịch |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolsTotalData` có trường `total`.

---

## 🧱 Enum liên quan (từ proto)

phương thức này không dùng enum.

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời.
* **Market Watch và tất cả mã giao dịch:** `selected_only=True` chỉ đếm mã giao dịch hiển thị trong Market Watch; `False` đếm tất cả mã giao dịch khả dụng.
* **Cần kết nối trước:** Trước tiên hãy gọi `connect_by_host_port()` hoặc `connect_by_server_name()`.
* **An toàn khi chạy đồng thời:** Có thể gọi an toàn từ nhiều asyncio task cùng lúc.
* **Hiệu năng:** Đây là lệnh gọi nhẹ — có thể dùng thoải mái để xác minh trước các thao tác.
* **Kiểu trả về:** phương thức trả về đối tượng protobuf `SymbolsTotalData` (kiểu Python tương ứng với kiểu của các trường).

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tổng số mã giao dịch

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Đếm tất cả mã giao dịch
        data_all = await account.symbols_total(selected_only=False)
        print(f"Tổng số mã giao dịch khả dụng: {data_all.total}")

        # Đếm mã giao dịch trong Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Số mã giao dịch trong Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) So sánh số mã giao dịch trong Market Watch với tổng số

```python
async def compare_symbol_counts(account: MT5Account):
    """So sánh số mã giao dịch trong Market Watch với tất cả mã giao dịch khả dụng"""
    # Lấy số lượng
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nThống kê mã giao dịch:")
    print(f"  Tất cả mã giao dịch khả dụng: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Không có trong Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Cách dùng:
stats = await compare_symbol_counts(account)
```

### 3) Kiểm tra có mã giao dịch khả dụng hay không

```python
async def has_symbols(account: MT5Account) -> bool:
    """Kiểm tra có mã giao dịch nào khả dụng hay không"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] Có {data.total} mã giao dịch khả dụng")
        return True
    else:
        print("[WARNING] Không có mã giao dịch khả dụng")
        return False

# Cách dùng:
if await has_symbols(account):
    print("Sẵn sàng giao dịch")
```

### 4) Theo dõi thay đổi số lượng mã giao dịch

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Theo dõi thay đổi số lượng mã giao dịch"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Đã thêm mã giao dịch vào Market Watch: tổng cộng {count}")
                else:
                    print(f"[-] Đã bỏ mã giao dịch khỏi Market Watch: tổng cộng {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} mã giao dịch")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Xác minh trước khi duyệt danh sách

```python
async def iterate_symbols_safe(account: MT5Account):
    """Duyệt mã giao dịch an toàn sau khi xác minh"""
    # Trước tiên kiểm tra số lượng
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Không có mã giao dịch trong Market Watch")
        return []

    print(f"[OK] Tìm thấy {data.total} mã giao dịch")

    # Bây giờ có thể duyệt an toàn
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Cách dùng:
symbols = await iterate_symbols_safe(account)
print(f"Các mã giao dịch: {symbols}")
```

### 6) Tính mức sử dụng Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Tính thống kê mức sử dụng Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMức sử dụng Market Watch:")
    print(f"  Đang dùng {used} trên tổng số {total} mã giao dịch ({usage_pct:.1f}%)")

    return result

# Cách dùng:
usage = await calculate_mw_usage(account)
```

### 7) Chờ mã giao dịch tải xong

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Chờ đến khi có đủ số mã giao dịch tối thiểu"""
    import time
    start_time = time.time()

    print(f"Đang chờ ít nhất {min_symbols} mã giao dịch...")

    while True:
        # Kiểm tra timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: chưa tải xong symbol sau {timeout_seconds}s")

        # Kiểm tra số lượng mã giao dịch
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] Đã tải {count} mã giao dịch")
            return count

        print(f"[INFO] Đang chờ... ({count} mã giao dịch)")
        await asyncio.sleep(check_interval)

# Cách dùng:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Ghi log thống kê mã giao dịch

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Ghi log thống kê mã giao dịch toàn diện"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("THỐNG KÊ SYMBOL")
    logging.info("=" * 60)
    logging.info(f"Tổng số mã giao dịch khả dụng: {all_data.total}")
    logging.info(f"mã giao dịch trong Market Watch: {mw_data.total}")
    logging.info(f"mã giao dịch bị ẩn: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Cách dùng:
await log_symbol_statistics(account)
```

---

## Các mẫu thường dùng

### Kiểm tra nhanh số lượng

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Lấy số mã giao dịch trong Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Xác minh mã giao dịch đã tải

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Kiểm tra mã giao dịch đã được tải hay chưa"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Xem thêm

* [symbol_params_many](./symbol_params_many.md) - Lấy bộ tham số đầy đủ cho tất cả mã giao dịch (ĐƯỢC KHUYẾN NGHỊ khi duyệt)
* [symbol_name](./symbol_name.md) - Lấy tên mã giao dịch theo chỉ số
* [symbol_exist](./symbol_exist.md) - Kiểm tra một mã giao dịch có tồn tại hay không
* [symbol_select](./symbol_select.md) - Thêm/bỏ mã giao dịch khỏi Market Watch
