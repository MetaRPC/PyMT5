# Lấy các thuộc tính kiểu double của tài khoản

> **Yêu cầu:** lấy một thuộc tính kiểu double cụ thể của tài khoản từ nền tảng **MT5** bằng mã định danh thuộc tính.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.account_info_double(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountInformation`
* **Định nghĩa proto:** `AccountInfoDouble` (được định nghĩa trong `mt5-term-api-account-information.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountInformation`
* **Phương thức:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Client cấp thấp (được tạo tự động):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giá trị của một thuộc tính tài khoản kiểu double theo ID (số dư, vốn chủ sở hữu, ký quỹ, v.v.).
* **Dùng để làm gì.** Lấy từng chỉ số riêng lẻ của tài khoản mà không cần truy xuất toàn bộ dữ liệu. Phù hợp cho các bước kiểm tra tập trung.
* **Khi nào nên dùng.** Dùng `account_summary()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính số cụ thể của tài khoản:

* Kiểm tra số dư tài khoản trước khi giao dịch
* Theo dõi ký quỹ đã sử dụng và tỷ lệ ký quỹ
* Kiểm tra mức ký quỹ khả dụng
* Theo dõi lãi/lỗ thả nổi
* Theo dõi các mức margin call và stop out

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [account_info_double - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Chữ ký phương thức

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Thông điệp request:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Thông điệp reply:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Mã định danh cho biết cần lấy thuộc tính nào |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

**Các cách thiết lập deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Có deadline (được khuyến nghị)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Dùng cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Sau đó: cancel_event.set()

# 3. Không đặt deadline (dùng timeout mặc định nếu đã cấu hình)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `requested_value` | `double` | `float` | Giá trị của thuộc tính tài khoản được yêu cầu |

**Giá trị trả về:** phương thức trả trực tiếp về `float` (được lấy từ `AccountInfoDoubleData.requested_value`).

---

## 🧱 Các enum liên quan (từ proto)

> **💡 Lưu ý:** Các bảng dùng tên constant rút gọn để dễ đọc.
> Trong code Python, bạn có thể dùng tên đầy đủ hoặc tên rút gọn:
>
> **Dạng đầy đủ:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Dạng rút gọn:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Cả hai dạng đều hợp lệ với protobuf trong Python. Nên dùng **dạng rút gọn** cho đơn giản.

### `AccountInfoDoublePropertyType`

Được định nghĩa trong `mt5-term-api-account-information.proto`.

| Constant | GiÃ¡ trá» | MÃ´ táº£ |
| --- | --- | --- |
| `ACCOUNT_BALANCE` | 0 | Số dư tài khoản theo đồng tiền nạp |
| `ACCOUNT_CREDIT` | 1 | Khoản khoản tín dụng của tài khoản theo đồng tiền nạp |
| `ACCOUNT_PROFIT` | 2 | Lãi hiện tại của tài khoản theo đồng tiền nạp |
| `ACCOUNT_EQUITY` | 3 | vốn chủ sở hữu của tài khoản theo đồng tiền nạp |
| `ACCOUNT_MARGIN` | 4 | ký quỹ đang sử dụng của tài khoản theo đồng tiền nạp |
| `ACCOUNT_MARGIN_FREE` | 5 | ký quỹ khả dụng của tài khoản theo đồng tiền nạp |
| `ACCOUNT_MARGIN_LEVEL` | 6 | mức ký quỹ của tài khoản tính theo phần trăm |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Mức margin call (tính theo % hoặc đồng tiền nạp) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Mức stop out do ký quỹ (tính theo % hoặc đồng tiền nạp) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initial ký quỹ (được giữ lại cho các lệnh chờ) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Maintenance ký quỹ (mức vốn chủ sở hữu tối thiểu được giữ lại) |
| `ACCOUNT_ASSETS` | 11 | Tổng tài sản hiện tại của tài khoản |
| `ACCOUNT_LIABILITIES` | 12 | Tổng nợ hiện tại của tài khoản |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Khoản commission hiện đang bị phong tỏa |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Truy cập trực tiếp các constant
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# hoặc dùng tên enum đầy đủ
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ tích hợp trước các lỗi gRPC tạm thời, với khả năng tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Kiểu thuộc tính:** Mức margin call và stop out có thể tính theo phần trăm hoặc đồng tiền nạp, tùy thuộc vào cài đặt tài khoản.
* **An toàn khi chạy đồng thời:** Tất cả phương thức async đều có thể được gọi đồng thời an toàn từ nhiều asyncio task.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy số dư tài khoản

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

        # Lấy số dư
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Số dư tài khoản: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Lấy vốn chủ sở hữu hiện tại

```python
async def get_equity(account: MT5Account) -> float:
    """Lấy vốn chủ sở hữu hiện tại của tài khoản"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Cách dùng:
equity = await get_equity(account)
print(f"Vốn chủ sở hữu hiện tại: ${equity:.2f}")
```

### 3) Kiểm tra mức ký quỹ trước khi giao dịch

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Kiểm tra xem mức ký quỹ có vượt ngưỡng tối thiểu hay không.

    Args:
        account: Đối tượng MT5Account
        min_level: Mức ký quỹ tối thiểu cần đạt (%)

    Returns:
        True nếu mức ký quỹ đạt yêu cầu

    Raises:
        ValueError: Nếu mức ký quỹ thấp hơn ngưỡng tối thiểu
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Mức ký quỹ: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% thấp hơn mức tối thiểu {min_level:.2f}%"
        )

    return True

# Cách dùng:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Có thể giao dịch an toàn")
except ValueError as e:
    print(f"[ERROR] Không thể giao dịch: {e}")
```

### 4) Lấy ký quỹ khả dụng

```python
async def get_free_margin(account: MT5Account) -> float:
    """Lấy mức ký quỹ khả dụng hiện tại"""
    # Không đặt deadline — dùng timeout mặc định
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Cách dùng:
free_margin = await get_free_margin(account)
print(f"Ký quỹ khả dụng: ${free_margin:.2f}")
```

### 5) Theo dõi lãi/lỗ thả nổi

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Theo dõi P/L thả nổi sau mỗi N giây"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L thả nổi: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Lỗi: {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_profit(account, interval=5.0)  # Cập nhật sau mỗi 5 giây
```

### 6) Lần lượt lấy nhiều thuộc tính

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Lấy đầy đủ thông tin về ký quỹ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Lấy ký quỹ đã sử dụng
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Lấy ký quỹ khả dụng
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Lấy mức ký quỹ
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Cách dùng:
info = await get_margin_info(account)
print(f"Thông tin ký quỹ:")
print(f"  Đã sử dụng: ${info.used_margin:.2f}")
print(f"  Còn khả dụng: ${info.free_margin:.2f}")
print(f"  Mức: {info.margin_level:.2f}%")

# Lưu ý: Để có hiệu năng tốt hơn, hãy dùng account_summary()
# để lấy tất cả thuộc tính chỉ trong một lần gọi
```

### 7) Dùng cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Lấy số dư và hỗ trợ hủy thao tác"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Thao tác đã bị hủy")
        raise

# Cách dùng:
cancel_event = asyncio.Event()

# Bắt đầu thao tác
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Hủy sau 1 giây
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Đã hủy theo yêu cầu của người dùng")
```

---

## 🔧 Các mẫu thường dùng

### Kiểm tra an toàn trước khi giao dịch

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Kiểm tra xem tài khoản có đủ ký quỹ khả dụng để giao dịch hay không.

    Args:
        account: Đối tượng MT5Account
        required_margin: Mức ký quỹ cần thiết cho giao dịch

    Returns:
        True nếu có đủ ký quỹ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Không đủ ký quỹ: cần ${required_margin:.2f}, hiện có ${free_margin:.2f}")
        return False

    print(f"[OK] Đủ ký quỹ: còn khả dụng ${free_margin:.2f}")
    return True
```

### Hệ thống cảnh báo mức ký quỹ

```python
async def check_margin_warning(account: MT5Account):
    """Kiểm tra mức ký quỹ và cảnh báo khi mức này quá thấp"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Mức ký quỹ {level:.2f}% - Sắp bị stop out!")
    elif level < 200:
        print(f"[WARNING] Mức ký quỹ {level:.2f}% - Đang ở vùng margin call")
    elif level < 500:
        print(f"[CAUTION] Mức ký quỹ {level:.2f}% - Cần theo dõi sát")
    else:
        print(f"[OK] Mức ký quỹ {level:.2f}%")
```

### Kiểm tra tình trạng tài khoản

```python
async def check_account_health(account: MT5Account):
    """Kiểm tra toàn diện tình trạng tài khoản"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Lấy tất cả chỉ số quan trọng
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Báo cáo tình trạng tài khoản:")
    print(f"  Số dư: ${balance:.2f}")
    print(f"  Vốn chủ sở hữu: ${equity:.2f}")
    print(f"  P/L thả nổi: ${profit:+.2f}")
    print(f"  Mức ký quỹ: {margin_level:.2f}%")

    # Điểm tình trạng
    if margin_level > 500 and equity >= balance:
        print("  Trạng thái: [HEALTHY]")
    elif margin_level > 200:
        print("  Trạng thái: [MODERATE]")
    else:
        print("  Trạng thái: [RISKY]")
```

---

## 📚 Xem thêm

* [account_summary](./account_summary.md) - Lấy tất cả thuộc tính tài khoản trong một lần gọi (**ĐƯỢC KHUYẾN NGHỊ**)
* [account_info_integer](./account_info_integer.md) - Lấy các thuộc tính tài khoản kiểu integer cụ thể
* [account_info_string](./account_info_string.md) - Lấy các thuộc tính tài khoản kiểu string cụ thể
