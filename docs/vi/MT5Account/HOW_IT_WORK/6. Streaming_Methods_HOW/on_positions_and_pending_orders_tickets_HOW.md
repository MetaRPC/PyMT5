## on_positions_and_pending_orders_tickets — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa **một kịch bản sử dụng hoàn chỉnh** phương thức streaming cấp thấp `on_positions_and_pending_orders_tickets()` để theo dõi thay đổi trạng thái giao dịch của tài khoản và chuyển các thay đổi đó thành sự kiện do ứng dụng định nghĩa.

Ý tưởng chính của ví dụ:

> máy chủ **không thông báo chính xác điều gì đã xảy ra** — máy chủ chỉ trả về trạng thái hiện tại.
> Mọi diễn giải đều được thực hiện ở phía client.

---

## Chữ ký phương thức

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Ví dụ mã — Ghi thay đổi mã ticket vào file log

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Giải thích chi tiết từng bước

---

### 1️⃣ Khởi tạo trạng thái ở phía ứng dụng

```python
prev_positions = set()
prev_orders = set()
```

Mã ứng dụng tạo trước **trạng thái cục bộ** để dùng khi so sánh.

Phương thức API **không lưu lịch sử** và không biết các lần gọi trước đó.

---

### 2️⃣ Mở file log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Việc này hoàn toàn thuộc trách nhiệm của ứng dụng:

* định dạng file
* cách lưu trữ
* quy tắc ghi dữ liệu

API không tham gia vào việc này.

---

### 3️⃣ Đăng ký nhận cập nhật qua stream

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Ở bước này:

* tạo một stream hoạt động trong thời gian dài
* máy chủ định kỳ gửi **bản chụp nhanh đầy đủ**
* vòng lặp tiếp tục cho đến khi bị hủy

---

### 4️⃣ Nhận bản chụp nhanh hiện tại

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Mỗi bản cập nhật chứa:

* danh sách đầy đủ ID ticket của vị thế
* danh sách đầy đủ ID ticket của lệnh chờ

Đây là **trạng thái**, không phải sự kiện.

---

### 5️⃣ So sánh các danh sách để phát hiện thay đổi

```python
current_positions - prev_positions
prev_positions - current_positions
```

Đây là phần xử lý chính của ứng dụng:

* xác định đối tượng nào vừa xuất hiện
* xác định đối tượng nào đã biến mất

API **cố ý** không thực hiện việc này thay cho ứng dụng.

---

### 6️⃣ Chuyển các thay đổi thành sự kiện

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Ở bước này, ứng dụng:

* xác định ý nghĩa của các thay đổi
* tạo các loại sự kiện tùy chỉnh
* quyết định thay đổi nào quan trọng

---

### 7️⃣ Ghi lại kết quả

```python
logfile.write(...)
logfile.flush()
```

Kết quả xử lý:

* được lưu lại
* có thể chuyển tiếp
* có thể dùng để audit

---

### 8️⃣ Cập nhật trạng thái cơ sở

```python
prev_positions = current_positions
prev_orders = current_orders
```

Thao tác này kết thúc vòng xử lý hiện tại và chuẩn bị mã cho bản chụp nhanh tiếp theo.

---

## Vai trò của phương thức cấp thấp

**`on_positions_and_pending_orders_tickets()`**:

* trả về trạng thái hiện tại của các ID ticket
* không phân tích thay đổi
* không phân loại sự kiện

**User logic**:

* lưu trạng thái
* tìm các thay đổi
* diễn giải sự kiện
* quyết định cách xử lý sự kiện

---

## Tóm tắt

Phương thức này là nền tảng để xây dựng **logic dựa trên trạng thái**, chẳng hạn:

* công cụ ghi log
* audit
* cảnh báo
* đồng bộ với hệ thống bên ngoài

Phương thức được giữ ở cấp thấp một cách có chủ đích và giao toàn bộ việc diễn giải ý nghĩa cho ứng dụng.
