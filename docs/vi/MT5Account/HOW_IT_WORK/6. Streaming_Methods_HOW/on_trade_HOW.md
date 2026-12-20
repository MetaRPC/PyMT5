## on_trade — Cách hoạt động

---

## 📌 Tổng quan

`on_trade()` là phương thức streaming cấp thấp dùng để đăng ký nhận **mọi sự kiện giao dịch của tài khoản** theo thời gian thực.

Phương thức cung cấp một stream tổng hợp các thay đổi liên quan đến:

* vị thế
* lệnh
* giao dịch

Phương thức không tách sự kiện thành các stream riêng và không thực hiện logic nghiệp vụ. Phương thức chỉ **ghi nhận việc trạng thái giao dịch thay đổi**, còn việc diễn giải và phản ứng hoàn toàn do ứng dụng đảm nhiệm.

Trong ví dụ này, `on_trade()` được dùng làm **công cụ ghi log giao dịch tổng quát**, theo dõi và hiển thị mọi loại sự kiện giao dịch.

---

## Chữ ký phương thức

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Đặc điểm chính:

* phương thức streaming bất đồng bộ (`async for`)
* trả về stream sự kiện giao dịch của tài khoản
* gộp sự kiện vị thế, lệnh và giao dịch
* không có timeout tích hợp sẵn
* có thể dừng bằng `cancellation_event` hoặc ngắt từ bên ngoài

---

## 🧩 Ví dụ mã — Ghi log sự kiện giao dịch

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Chỉ số: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Chỉ số: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Chỉ số: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Chỉ số: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Chỉ số: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Chỉ số: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Tổng số sự kiện đã ghi log: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nĐang dừng bộ ghi nhật ký. Tổng số sự kiện: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Đăng ký nhận sự kiện giao dịch

```python
async for trade_data in account.on_trade():
```

Tạo đăng ký nhận stream thay đổi giao dịch:

* máy chủ gửi cập nhật khi có bất kỳ sự kiện giao dịch nào
* stream hoạt động liên tục
* mỗi lượt lặp là **một nhóm thay đổi**, không phải một sự kiện đơn lẻ

---

### 2️⃣ Cấu trúc chứa sự kiện `event_data`

```python
event = trade_data.event_data
```

`event_data` chứa các danh sách thay đổi được nhóm theo loại:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Mỗi danh sách có thể rỗng hoặc chứa nhiều phần tử.

---

### 3️⃣ Xử lý sự kiện dưới dạng danh sách

```python
for pos in event.new_positions:
```

Một bản cập nhật giao dịch có thể chứa **nhiều sự kiện cùng loại**.

Vì vậy:

* luôn xử lý bằng vòng lặp
* không thể giả định mỗi bản cập nhật chỉ có một object
* mã có thể xử lý tốt khi hoạt động giao dịch diễn ra dày đặc

---

### 4️⃣ Ghi log sự kiện

Với mỗi sự kiện được phát hiện:

* ghi lại thời gian địa phương
* tăng bộ đếm sự kiện
* hiển thị loại sự kiện và chỉ số của nó

Ví dụ log:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Bộ đếm sự kiện

```python
event_count += 1
```

Bộ đếm được dùng để:

* theo dõi hoạt động của stream
* thống kê debug
* định kỳ hiển thị trạng thái bộ ghi nhật ký

```python
if event_count % 10 == 0:
```

Cứ mỗi 10 sự kiện, chương trình hiển thị bản tổng kết tạm thời.

---

### 6️⃣ Kết thúc stream

Trong ví dụ này, stream được xem là chạy vô hạn:

* dừng thủ công (`Ctrl+C`)
* bắt rõ exception `KeyboardInterrupt`
* đóng kết nối đúng cách

---

## Phân định trách nhiệm

**`on_trade()`**:

* cung cấp sự kiện giao dịch
* gộp sự kiện vị thế, lệnh và giao dịch
* không diễn giải thay đổi
* không đưa ra quyết định giao dịch

**User code**:

* chọn sự kiện cần xử lý
* triển khai logic phản ứng hoặc ghi log
* quản lý thời gian hoạt động của stream

---

## Tóm tắt

Ví dụ này minh họa quy trình streaming sự kiện giao dịch hợp nhất:

**đăng ký nhận dữ liệu → nhận event giao dịch → phân loại theo type → xử lý từng nhóm**

Điểm chính:

* `on_trade()` cung cấp stream hợp nhất của mọi hoạt động giao dịch (vị thế, lệnh, giao dịch)
* mỗi bản cập nhật có thể đồng thời chứa nhiều loại sự kiện
* mã ứng dụng chịu trách nhiệm:
  * duyệt các danh sách sự kiện (`new_positions`, `disappeared_positions`, v.v.)
  * phân loại loại sự kiện
  * triển khai logic nghiệp vụ cho từng loại sự kiện
  * ghi log hoặc phản ứng với thay đổi

API đóng vai trò nguồn cung cấp sự kiện giao dịch tổng hợp, gộp vị thế, lệnh và giao dịch vào một stream duy nhất; toàn bộ việc xử lý sự kiện và logic nghiệp vụ do ứng dụng đảm nhiệm.
