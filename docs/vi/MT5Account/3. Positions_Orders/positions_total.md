# Lấy tổng số vị thế đang mở

> **Yêu cầu:** lấy tổng số vị thế hiện đang mở trên tài khoản giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.positions_total(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradeFunctions`
* **Định nghĩa proto:** `PositionsTotal` (được định nghĩa trong `mt5-term-api-trade-functions.proto`)
* **Enum trong phương thức này:** không có enum (chỉ đếm số lượng)

### RPC

* **Dịch vụ:** `mt5_term_api.TradeFunctions`
* **phương thức:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client cấp thấp (được tạo tự động):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy tổng số vị thế đang mở mà không tải thông tin chi tiết của từng vị thế.
* **Dùng để làm gì.** Kiểm tra nhanh số vị thế đang mở, hữu ích cho quản lý rủi ro và logic giao dịch.
* **Khi nào nên dùng.** Dùng khi chỉ cần số lượng. Nếu cần thông tin chi tiết, hãy dùng `opened_orders()`.

---

## 🎯 Mục đích

Dùng phương thức này để đếm số vị thế đang mở:

* Kiểm tra có vị thế nào đang mở hay không
* Theo dõi số vị thế trước khi đặt lệnh mới
* Áp dụng giới hạn vị thế (số vị thế tối đa được mở đồng thời)
* Kiểm tra trạng thái nhanh mà không tải toàn bộ dữ liệu vị thế
* Hiệu quả, chỉ truyền lượng dữ liệu tối thiểu

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [positions_total - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Chữ ký phương thức

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Thông điệp request:**

```protobuf
message Empty {
  // Không cần tham số
}
```

**Thông điệp reply:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Đầu vào

| Tham số       | Kiểu                    | Mô tả                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (không bắt buộc) | Thời hạn cho lời gọi gRPC (thời gian UTC)             |
| `cancellation_event` | `asyncio.Event` (không bắt buộc) | Event dùng để hủy thao tác                    |

**Không có tham số bổ sung** - phương thức này chỉ trả về tổng số lượng.

**Các cách đặt deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Có deadline (được khuyến nghị)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Có event hủy
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Không đặt deadline (dùng timeout mặc định nếu đã cấu hình)
result = await account.positions_total()
```

---

## ⬆️ Đầu ra - `PositionsTotalData`

| Trường            | Kiểu    | Kiểu Python | Mô tả                                           |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Tổng số vị thế hiện đang mở                      |

**Giá trị trả về:** phương thức trả về đối tượng `PositionsTotalData`; có thể truy cập trường `total_positions` dưới dạng thuộc tính.

**Truy cập số lượng:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Số vị thế đang mở: {count}")
```

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ hết thời gian chờ).
* **Gọn nhẹ:** phương thức này chỉ trả về số lượng; dùng `opened_orders()` nếu cần đầy đủ thông tin vị thế.
* **Cần kết nối trước:** Phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước khi dùng phương thức này.
* **Số lượng tại thời điểm gọi:** Kết quả phản ánh trạng thái hiện tại tại lúc gọi phương thức.
* **An toàn khi chạy đồng thời:** Có thể gọi các phương thức async đồng thời từ nhiều asyncio task.
* **Xử lý UUID:** Nếu không cung cấp, máy chủ tự tạo UUID cho phiên terminal. Để chủ động chỉ định (ví dụ khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tổng số vị thế đang mở

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Tạo đối tượng tài khoản
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Kết nối trước
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Đặt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Lấy tổng số vị thế
        data = await account.positions_total(deadline=deadline)

        print(f"Tổng số vị thế đang mở: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kiểm tra có vị thế nào đang mở hay không

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Kiểm tra có vị thế nào đang mở hay không.

    Trả về:
        True nếu có vị thế đang mở
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] Có {data.total_positions} vị thế đang mở")
    else:
        print("[OK] Không có vị thế nào đang mở")

    return has_positions

# Cách dùng:
if await has_open_positions(account):
    print("Tài khoản đang có vị thế")
else:
    print("Tài khoản không có vị thế đang mở")
```

### 3) Kiểm tra giới hạn vị thế

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Kiểm tra số vị thế hiện tại có thấp hơn giới hạn hay không.

    Args:
        account: đối tượng MT5Account
        max_positions: Số vị thế đang mở tối đa được phép

    Returns:
        True nếu có thể mở thêm vị thế
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Đã đạt giới hạn vị thế: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Có thể mở thêm {remaining} vị thế")
    return True

# Cách dùng:
if await check_position_limit(account, max_positions=5):
    # Đặt lệnh mới
    pass
else:
    print("Không thể mở vị thế mới - đã đạt giới hạn")
```

### 4) Theo dõi số vị thế

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Theo dõi số vị thế sau mỗi N giây.

    Args:
        account: đối tượng MT5Account
        interval: khoảng thời gian giữa các lần cập nhật, tính bằng giây
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Vị thế mới được mở: tổng cộng {count}")
                else:
                    print(f"[-] Vị thế đã đóng: tổng cộng {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Số vị thế: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_positions(account, interval=5.0)  # Cập nhật sau mỗi 5 giây
```

### 5) Kiểm tra trước khi giao dịch

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Xác nhận tài khoản có thể mở thêm vị thế.

    Args:
        account: đối tượng MT5Account
        max_positions: Số vị thế tối đa được phép mở đồng thời

    Returns:
        True nếu được phép giao dịch
    """
    # Lấy số vị thế
    data = await account.positions_total()
    count = data.total_positions

    # Kiểm tra giới hạn vị thế
    if count >= max_positions:
        print(f"[ERROR] Đã vượt giới hạn vị thế: {count}/{max_positions}")
        return False

    print(f"[OK] Số vị thế hiện tại: {count}/{max_positions}")
    return True

# Cách dùng:
if await validate_can_trade(account, max_positions=10):
    # Đặt lệnh
    pass
else:
    print("Giao dịch bị chặn - có quá nhiều vị thế")
```

### 6) Chờ các vị thế đóng

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Chờ đến khi tất cả vị thế được đóng.

    Args:
        account: đối tượng MT5Account
        timeout_seconds: thời gian chờ tối đa
        check_interval: khoảng thời gian giữa các lần kiểm tra

    Raises:
        TimeoutError: nếu các vị thế không đóng trong thời gian chờ
    """
    import time
    start_time = time.time()

    print("Đang chờ tất cả vị thế đóng...")

    while True:
        # Kiểm tra timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} position(s) still open after {timeout_seconds}s"
            )

        # Lấy số vị thế
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Tất cả vị thế đã đóng")
            return

        print(f"[INFO] Đang chờ... vẫn còn {count} vị thế đang mở")
        await asyncio.sleep(check_interval)

# Cách dùng:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Hệ thống cảnh báo số vị thế

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Cảnh báo khi số vị thế chạm các ngưỡng đã đặt.

    Args:
        account: đối tượng MT5Account
        warning_threshold: ngưỡng phát cảnh báo
        critical_threshold: ngưỡng cảnh báo nghiêm trọng
        interval: khoảng thời gian giữa các lần kiểm tra, tính bằng giây
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} vị thế - đã chạm giới hạn!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} vị thế - sắp chạm giới hạn")
            else:
                print(f"[OK] {count} vị thế")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) So sánh số vị thế với mục tiêu

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    So sánh số vị thế hiện tại với mục tiêu.

    Args:
        account: đối tượng MT5Account
        target_positions: số vị thế mục tiêu

    Returns:
        Dictionary chứa dữ liệu so sánh
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Đúng bằng mục tiêu: {current} vị thế")
    elif difference > 0:
        print(f"[INFO] Cao hơn mục tiêu {abs(difference)} vị thế ({current}/{target_positions})")
    else:
        print(f"[INFO] Thấp hơn mục tiêu {abs(difference)} vị thế ({current}/{target_positions})")

    return result

# Cách dùng:
result = await compare_with_target(account, target_positions=5)
print(f"Trạng thái: {result['status']}")
```

---

## Cách dùng thường gặp

### Kiểm tra nhanh vị thế

```python
async def is_flat(account: MT5Account) -> bool:
    """Kiểm tra tài khoản có vị thế nào đang mở hay không"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Chặn khi đạt giới hạn vị thế

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Kiểm tra có thể mở thêm vị thế hay không"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Kiểm tra rủi ro trước khi giao dịch

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Kiểm tra rủi ro toàn diện trước khi giao dịch"""
    data = await account.positions_total()

    # Không mở quá 10 vị thế cùng lúc
    if data.total_positions >= 10:
        print("[ERROR] Có quá nhiều vị thế đang mở")
        return False

    print(f"[OK] Kiểm tra rủi ro đạt ({data.total_positions} vị thế)")
    return True
```

---

## 📚 Xem thêm

* [opened_orders](./opened_orders.md) - Lấy đầy đủ thông tin về lệnh và vị thế đang mở
* [opened_orders_tickets](./opened_orders_tickets.md) - Chỉ lấy ID ticket (gọn nhẹ hơn opened_orders)
* [positions_history](./positions_history.md) - Lấy các vị thế đã đóng trong lịch sử
