# Lấy ID ticket của lệnh và vị thế đang mở

> **Yêu cầu:** lấy ID ticket của tất cả lệnh và vị thế đang mở (cách nhẹ hơn so với lấy đầy đủ thông tin).

**Thông tin API:**

* **API cấp thấp:** `MT5Account.opened_orders_tickets(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `OpenedOrdersTickets` (được định nghĩa trong `mt5-term-api-account-helper.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **phương thức:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Chỉ lấy ID ticket của lệnh và vị thế đang mở, không lấy toàn bộ thông tin chi tiết.
* **Dùng để làm gì.** Kiểm tra gọn nhẹ những lệnh/vị thế nào đang tồn tại. Hiệu quả hơn `opened_orders()`.
* **Khi nào nên dùng.** Dùng khi chỉ cần ID ticket. Nếu cần đầy đủ thông tin, hãy dùng `opened_orders()`.

---

## 🎯 Mục đích

Dùng phương thức này khi chỉ cần lấy ID ticket:

* Kiểm tra những lệnh/vị thế nào đang mở
* Theo dõi ID ticket để truy vấn sau
* Theo dõi lệnh mới/đã đóng một cách hiệu quả
* Dữ liệu trả về gọn hơn so với `opened_orders()`
* Kiểm tra nhanh trước khi lấy thông tin chi tiết

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [opened_orders_tickets - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Chữ ký phương thức

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Thông điệp request:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Để trống - không cần tham số
}
```

**Thông điệp reply:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Đầu vào

| Tham số       | Kiểu                    | Mô tả                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (không bắt buộc) | Thời hạn cho lời gọi gRPC (thời gian UTC)             |
| `cancellation_event` | `asyncio.Event` (không bắt buộc) | Event dùng để hủy thao tác                    |

**Không có tham số bổ sung** - phương thức này chỉ trả về ID ticket.

**Các cách đặt deadline:**

```python
from datetime import datetime, timedelta, timezone

# Có đặt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Không đặt deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Đầu ra - `OpenedOrdersTicketsData`

| Trường                      | Kiểu                | Kiểu Python   | Mô tả                                           |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Danh sách ID ticket của lệnh chờ                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Danh sách ID ticket của vị thế đang mở           |

**Giá trị trả về:** phương thức trả về đối tượng `OpenedOrdersTicketsData`, trong đó có thể truy cập hai danh sách thông qua các thuộc tính.

---

## 🧱 Enum liên quan (trong proto)

phương thức này không sử dụng enum nào.

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ tích hợp trước các lỗi gRPC tạm thời.
* **Gọn nhẹ:** Chỉ ID ticket được trả về, nên dữ liệu ít hơn nhiều so với `opened_orders()`.
* **Hai danh sách riêng:** Ticket của lệnh và ticket của vị thế nằm trong hai danh sách riêng biệt.
* **Cần kết nối trước:** Trước tiên phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()`.
* **An toàn khi chạy đồng thời:** Có thể gọi đồng thời từ nhiều asyncio task.
* **Xử lý UUID:** Nếu không cung cấp, máy chủ sẽ tự tạo UUID cho phiên terminal. Để chủ động chỉ định (ví dụ khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tất cả ID ticket

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Ticket của lệnh: {data.opened_orders_tickets}")
        print(f"Ticket của vị thế: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kiểm tra ticket có tồn tại hay không

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Kiểm tra ID ticket có thuộc lệnh/vị thế đang mở hay không"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Đã tìm thấy ticket #{ticket}")
    else:
        print(f"[INFO] Không tìm thấy ticket #{ticket}")

    return exists

# Cách dùng:
if await ticket_exists(account, 123456):
    print("Lệnh/vị thế vẫn đang mở")
```

### 3) Theo dõi thay đổi ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Theo dõi các thay đổi về ID ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Ticket mới: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket đã đóng: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_tickets(account, interval=5.0)
```

### 4) Gộp tất cả ticket vào một danh sách

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Gộp ticket của tất cả lệnh và vị thế vào cùng một danh sách"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Tổng số ticket: {len(all_tickets)}")
    return all_tickets

# Cách dùng:
tickets = await get_all_tickets(account)
print(f"Tất cả ticket: {tickets}")
```

### 5) So sánh với ảnh chụp trước đó

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """So sánh ticket hiện tại với ảnh chụp trước đó"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Lệnh mới: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Lệnh đã đóng: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Vị thế mới: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Vị thế đã đóng: {result['closed_positions']}")

    return result

# Cách dùng:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Cách dùng thường gặp

### Đếm nhanh

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Đếm số lệnh và vị thế"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Thao tác với tập hợp ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Lấy ID ticket dưới dạng tập hợp để dễ so sánh"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Xem thêm

* [opened_orders](./opened_orders.md) - Lấy đầy đủ thông tin về lệnh và vị thế
* [positions_total](./positions_total.md) - Chỉ lấy số lượng (nhẹ hơn nữa)
* [positions_history](./positions_history.md) - Lấy các vị thế đã đóng trong lịch sử
