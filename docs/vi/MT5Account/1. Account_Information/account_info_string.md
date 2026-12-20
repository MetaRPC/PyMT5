# Lấy các thuộc tính kiểu string của tài khoản

> **Yêu cầu:** lấy một thuộc tính kiểu string cụ thể của tài khoản từ nền tảng **MT5** bằng mã định danh thuộc tính.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.account_info_string(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountInformation`
* **Định nghĩa proto:** `AccountInfoString` (được định nghĩa trong `mt5-term-api-account-information.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountInformation`
* **Phương thức:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Client cấp thấp (được tạo tự động):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy một thuộc tính tài khoản kiểu string cụ thể theo ID (tên, máy chủ, tiền tệ, công ty).
* **Dùng để làm gì.** Lấy từng thuộc tính văn bản của tài khoản mà không cần truy xuất toàn bộ dữ liệu. Phù hợp cho ghi log và cấu hình.
* **Khi nào nên dùng.** Dùng `account_summary()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính string cụ thể của tài khoản:

* Lấy tên chủ tài khoản
* Lấy tên máy chủ giao dịch
* Lấy tiền tệ của tài khoản (USD, EUR, v.v.)
* Lấy tên nhà môi giới/công ty
* Xác minh kết nối đến máy chủ
* Ghi log thông tin tài khoản

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [account_info_string - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Chữ ký phương thức

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Thông điệp request:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Thông điệp reply:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Mã định danh cho biết cần lấy thuộc tính nào |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

**Các cách thiết lập deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Có deadline (được khuyến nghị)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Dùng cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Không đặt deadline (dùng timeout mặc định nếu đã cấu hình)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `requested_value` | `string` | `str` | Giá trị của thuộc tính tài khoản được yêu cầu |

**Giá trị trả về:** phương thức trả trực tiếp về `str` (được lấy từ `AccountInfoStringData.requested_value`).

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, nên dùng đường dẫn đầy đủ đến lớp enum để đảm bảo an toàn kiểu và dễ hiểu:
>
> **Khuyến nghị:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Cũng hợp lệ:** `account_info_pb2.ACCOUNT_CURRENCY` (truy cập trực tiếp)
>
> Nên dùng **dạng đầy đủ** để IDE hỗ trợ tốt hơn và tránh nhầm lẫn giữa các kiểu thuộc tính.

### `AccountInfoStringPropertyType`

Được định nghĩa trong `mt5-term-api-account-information.proto`.

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `ACCOUNT_NAME` | 0 | Tên khách hàng |
| `ACCOUNT_SERVER` | 1 | Tên máy chủ giao dịch |
| `ACCOUNT_CURRENCY` | 2 | Tiền tệ của tài khoản (USD, EUR, v.v.) |
| `ACCOUNT_COMPANY` | 3 | Tên công ty cung cấp dịch vụ cho tài khoản |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Khuyến nghị: dùng đường dẫn đầy đủ đến lớp enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Cũng hợp lệ: truy cập trực tiếp (nhưng kém rõ ràng hơn)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Lưu ý và mẹo

* **Ưu tiên account_summary:** Nếu cần nhiều thuộc tính, hãy dùng `account_summary()` để tránh phải gọi nhiều lần.
* **Cần kết nối trước:** Phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước khi dùng phương thức này.
* **Định dạng tiền tệ:** Tiền tệ được trả về dưới dạng mã gồm 3 chữ cái (USD, EUR, GBP, v.v.).

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tiền tệ của tài khoản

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

        # Lấy tiền tệ
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Tiền tệ tài khoản: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Lấy tên chủ tài khoản

```python
async def get_account_name(account: MT5Account) -> str:
    """Lấy tên chủ tài khoản"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Cách dùng:
name = await get_account_name(account)
print(f"Tên tài khoản: {name}")
```

### 3) Lấy tên máy chủ giao dịch

```python
async def get_server_name(account: MT5Account) -> str:
    """Lấy tên máy chủ giao dịch"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Cách dùng:
server = await get_server_name(account)
print(f"Máy chủ giao dịch: {server}")
```

### 4) Lấy tên công ty nhà môi giới

```python
async def get_broker_name(account: MT5Account) -> str:
    """Lấy tên công ty môi giới"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Cách dùng:
broker = await get_broker_name(account)
print(f"Nhà môi giới: {broker}")
```

### 5) Ghi log thông tin tài khoản

```python
async def log_account_details(account: MT5Account):
    """Ghi log tất cả thuộc tính string của tài khoản"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Lấy tất cả thuộc tính string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Ghi log thông tin
    print(f"=" * 50)
    print(f"Thông tin tài khoản:")
    print(f"  Chủ tài khoản: {name}")
    print(f"  Máy chủ: {server}")
    print(f"  Tiền tệ: {currency}")
    print(f"  Nhà môi giới: {company}")
    print(f"=" * 50)

# Cách dùng:
await log_account_details(account)
```

### 6) Xác minh kết nối máy chủ

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Xác minh kết nối đến đúng máy chủ dự kiến.

    Args:
        account: Đối tượng MT5Account
        expected_server: Tên máy chủ dự kiến

    Returns:
        True nếu đã kết nối đúng máy chủ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Đang kết nối tới {server}, nhưng dự kiến là {expected_server}")
        return False

    print(f"[OK] Đã xác nhận: Kết nối tới {server}")
    return True

# Cách dùng:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Sai server!")
```

### 7) Định dạng theo tiền tệ

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Định dạng số dư kèm ký hiệu tiền tệ của tài khoản.

    Args:
        account: Đối tượng MT5Account
        balance: Số tiền trong số dư

    Returns:
        Chuỗi số dư đã định dạng
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Ánh xạ mã tiền tệ sang ký hiệu
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Định dạng theo loại tiền tệ
    if currency == "JPY":
        # JPY không dùng chữ số thập phân
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Cách dùng:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Số dư: {formatted}")  # Output: Số dư: $10000.50
```

### 8) Tạo phần đầu phiên làm việc

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Lấy thông tin phiên đầy đủ để ghi log"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Lấy tất cả thuộc tính string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Cách dùng:
session = await get_session_info(account)
print(f"Bắt đầu phiên: {session.timestamp}")
print(f"Tài khoản: {session.account_name}")
print(f"Nhà môi giới: {session.broker} ({session.server})")
print(f"Tiền tệ: {session.currency}")
```

---

## Các mẫu thường dùng

### Nhận diện tài khoản

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Tạo mã định danh duy nhất cho tài khoản để ghi log.

    Returns:
        Chuỗi định danh: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Cách dùng:
account_id = await get_account_identifier(account)
print(f"Đang giao dịch với tư cách: {account_id}")
# Kết quả: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Kiểm tra tiền tệ

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Xác minh tiền tệ của tài khoản có nằm trong danh sách được phép hay không.

    Args:
        account: Đối tượng MT5Account
        allowed_currencies: Danh sách mã tiền tệ được phép (ví dụ: ["USD", "EUR"])

    Returns:
        True nếu tiền tệ được phép
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Không cho phép tiền tệ {currency}. Các mã được phép: {allowed_currencies}")
        return False

    print(f"[OK] Tiền tệ {currency} hợp lệ")
    return True

# Cách dùng:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Tiền tệ của tài khoản không được hỗ trợ")
```

### Kiểm tra môi trường máy chủ

```python
async def get_environment(account: MT5Account) -> str:
    """
    Xác định môi trường (production/demo) dựa trên tên server.

    Returns:
        "PRODUCTION", "DEMO" hoặc "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Cách dùng:
env = await get_environment(account)
print(f"Môi trường: {env}")

if env == "PRODUCTION":
    print("[WARNING] Đang giao dịch trên máy chủ PRODUCTION!")
```

---

## 📚 Xem thêm

* [account_summary](./account_summary.md) - Lấy tất cả thuộc tính tài khoản trong một lần gọi (**ĐƯỢC KHUYẾN NGHỊ**)
* [account_info_double](./account_info_double.md) - Lấy các thuộc tính tài khoản kiểu double cụ thể
* [account_info_integer](./account_info_integer.md) - Lấy các thuộc tính tài khoản kiểu integer cụ thể
