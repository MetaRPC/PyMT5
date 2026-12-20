# Lấy các thuộc tính kiểu integer của tài khoản

> **Yêu cầu:** lấy một thuộc tính kiểu integer cụ thể của tài khoản từ nền tảng **MT5** bằng mã định danh thuộc tính.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.account_info_integer(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountInformation`
* **Định nghĩa proto:** `AccountInfoInteger` (được định nghĩa trong `mt5-term-api-account-information.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountInformation`
* **Phương thức:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Client cấp thấp (được tạo tự động):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy một thuộc tính tài khoản kiểu integer cụ thể theo ID (mã đăng nhập, đòn bẩy, chế độ giao dịch, v.v.).
* **Dùng để làm gì.** Lấy từng cài đặt riêng lẻ của tài khoản mà không cần truy xuất toàn bộ dữ liệu. Phù hợp để kiểm tra cấu hình.
* **Khi nào nên dùng.** Dùng `account_summary()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính integer cụ thể của tài khoản:

* Lấy mã đăng nhập tài khoản
* Kiểm tra đòn bẩy của tài khoản
* Xác minh quyền giao dịch (được phép giao dịch, Expert Advisor được phép giao dịch)
* Kiểm tra chế độ giao dịch của tài khoản (demo/real/contest)
* Lấy giới hạn tối đa cho số lệnh chờ
* Xác minh chế độ tính ký quỹ
* Kiểm tra cài đặt đóng FIFO và phòng hộ

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [account_info_integer - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Chữ ký phương thức

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Thông điệp request:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Thông điệp reply:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Mã định danh cho biết cần lấy thuộc tính nào |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

**Các cách thiết lập deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Có deadline (được khuyến nghị)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Dùng cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Không đặt deadline (dùng timeout mặc định nếu đã cấu hình)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `requested_value` | `int64` | `int` | Giá trị của thuộc tính tài khoản được yêu cầu |

**Giá trị trả về:** phương thức trả trực tiếp về `int` (được lấy từ `AccountInfoIntegerData.requested_value`).

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Các bảng dùng tên constant rút gọn để dễ đọc.
> Trong code Python, bạn có thể dùng tên đầy đủ hoặc tên rút gọn:
>
> **Dạng đầy đủ:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Dạng rút gọn:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Cả hai dạng đều hợp lệ với protobuf trong Python. Nên dùng **dạng rút gọn** cho đơn giản.

### `AccountInfoIntegerPropertyType`

Được định nghĩa trong `mt5-term-api-account-information.proto`.

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `ACCOUNT_LOGIN` | 0 | Số tài khoản |
| `ACCOUNT_TRADE_MODE` | 1 | Chế độ giao dịch của tài khoản (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | đòn bẩy của tài khoản |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Số lượng lệnh chờ đang hoạt động tối đa được phép |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Chế độ thiết lập mức ký quỹ tối thiểu được phép |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Tài khoản hiện tại được phép giao dịch |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor được phép giao dịch |
| `ACCOUNT_MARGIN_MODE` | 7 | Chế độ tính ký quỹ |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Số chữ số thập phân của đồng tiền tài khoản |
| `ACCOUNT_FIFO_CLOSE` | 9 | Cờ cho biết vị thế chỉ có thể được đóng theo quy tắc FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Cho phép phòng hộ |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Truy cập trực tiếp các constant
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# hoặc dùng tên enum đầy đủ
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ tích hợp trước các lỗi gRPC tạm thời, với khả năng tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Ưu tiên account_summary:** Nếu cần nhiều thuộc tính, hãy dùng `account_summary()` để tránh phải gọi nhiều lần.
* **Cần kết nối trước:** Phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước khi dùng phương thức này.
* **Giá trị Boolean:** Các thuộc tính như `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` trả về 1 (true) hoặc 0 (false).
* **An toàn khi chạy đồng thời:** Tất cả phương thức async đều có thể được gọi đồng thời an toàn từ nhiều asyncio task.
* **Xử lý UUID:** UUID của instance terminal sẽ do máy chủ tự tạo nếu không được cung cấp.
  Để kiểm soát rõ ràng (ví dụ trong các tình huống streaming), hãy truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy đòn bẩy của tài khoản

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Tạo đối tượng account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Kết nối trước
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Đặt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Lấy đòn bẩy
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Đòn bẩy tài khoản: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Lấy mã đăng nhập tài khoản

```python
async def get_account_login(account: MT5Account) -> int:
    """Lấy số login tài khoản"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Cách dùng:
login = await get_account_login(account)
print(f"Mã tài khoản: {login}")
```

### 3) Kiểm tra có được phép giao dịch hay không

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Kiểm tra tài khoản này có được phép giao dịch hay không.

    Returns:
        True nếu được phép giao dịch, False nếu không
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Trả về 1 (true) hoặc 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Được phép giao dịch")
    else:
        print("[ERROR] Giao dịch bị tắt")

    return is_allowed

# Cách dùng:
if await is_trading_allowed(account):
    # Đặt lệnh
    pass
else:
    print("Tài khoản này không thể giao dịch")
```

### 4) Kiểm tra quyền của Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Kiểm tra Expert Advisor có được phép giao dịch hay không"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Cách dùng:
if await is_ea_allowed(account):
    print("[OK] Expert Advisor có thể giao dịch")
else:
    print("[ERROR] Expert Advisor bị tắt")
```

### 5) Lấy giới hạn số lệnh chờ tối đa

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Lấy số lượng lệnh chờ tối đa được phép"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Cách dùng:
max_orders = await get_max_pending_orders(account)
print(f"Số lệnh chờ tối đa: {max_orders}")

if max_orders == 0:
    print("[WARNING] Không giới hạn số lệnh chờ (hoặc không giới hạn)")
```

### 6) Kiểm tra loại tài khoản (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Lấy chế độ giao dịch của tài khoản.

    Returns:
        "DEMO", "CONTEST" hoặc "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Chuyển sang tên dễ đọc
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Loại tài khoản: {mode_name}")

    return mode_name

# Cách dùng:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Đang chạy trên tài khoản demo")
elif account_type == "REAL":
    print("[CRITICAL] Đang chạy trên tài khoản thật - hãy cẩn thận!")
```

### 7) Kiểm tra cài đặt phòng hộ

```python
async def check_hedging_settings(account: MT5Account):
    """Kiểm tra hedging và đóng FIFO có được bật hay không"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kiểm tra có cho phép phòng hộ không
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Kiểm tra quy tắc đóng FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Cài đặt phòng hộ:")
    print(f"  Cho phép phòng hộ: {'Có' if hedge_allowed else 'Không'}")
    print(f"  Đóng FIFO: {'Đã bật' if fifo_close else 'Đã tắt'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Cách dùng:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Có thể mở các vị thế ngược chiều trên cùng mã giao dịch")
else:
    print("[INFO] Không thể phòng hộ - chỉ dùng chế độ netting")
```

---

## Các mẫu thường dùng

### Kiểm tra trước khi giao dịch

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Xác minh tài khoản đã sẵn sàng giao dịch.

    Returns:
        True nếu tài khoản sẵn sàng giao dịch
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kiểm tra có được phép giao dịch không
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Tài khoản này đã tắt giao dịch")
        return False

    # Kiểm tra đòn bẩy có hợp lệ không
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Cài đặt đòn bẩy không hợp lệ")
        return False

    print(f"[OK] Tài khoản sẵn sàng giao dịch (Đòn bẩy: 1:{leverage})")
    return True
```

### Kiểm tra loại tài khoản

```python
async def require_demo_account(account: MT5Account):
    """Đảm bảo đang chạy trên tài khoản demo (kiểm tra an toàn)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Script này yêu cầu tài khoản DEMO! Chế độ hiện tại: {trade_mode}"
        )

    print("[OK] Đã xác nhận: Đang chạy trên tài khoản DEMO")
```

---

## 📚 Xem thêm

* [account_summary](./account_summary.md) - Lấy tất cả thuộc tính tài khoản trong một lần gọi (**ĐƯỢC KHUYẾN NGHỊ**)
* [account_info_double](./account_info_double.md) - Lấy các thuộc tính tài khoản kiểu double cụ thể
* [account_info_string](./account_info_string.md) - Lấy các thuộc tính tài khoản kiểu string cụ thể
