# Stream ticket vị thế và lệnh chờ

> **Request:** Đăng ký nhận cập nhật định kỳ các ID ticket của vị thế và lệnh chờ.

**Thông tin API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.SubscriptionService`
* **Định nghĩa proto:** `OnPositionsAndPendingOrdersTickets` (được định nghĩa trong `mt5-term-api-subscriptions.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.SubscriptionService`
* **Phương thức:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Client cấp thấp (được tạo tự động):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Tóm tắt nhanh

* **Chức năng.** Stream định kỳ các ID ticket của vị thế đang mở và lệnh chờ.
* **Vì sao cần dùng.** Theo dõi vị thế/lệnh gọn nhẹ và phát hiện thay đổi mà không cần lấy toàn bộ dữ liệu.
* **Cập nhật định kỳ.** bản chụp nhanh được gửi theo khoảng thời gian đã chọn (ví dụ: mỗi 1000 ms).

---

## 🎯 Mục đích

Dùng phương thức này để:

* Theo dõi thay đổi số lượng vị thế và lệnh
* Phát hiện vị thế mới được mở (ticket mới xuất hiện)
* Phát hiện vị thế đã đóng (ticket biến mất)
* Dùng như lựa chọn gọn nhẹ thay cho `on_trade` khi chỉ cần ID ticket
* Theo dõi vòng đời ticket mà không cần lấy toàn bộ dữ liệu vị thế
* Xây dựng hệ thống phát hiện thay đổi hiệu quả


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đăng ký nhận cập nhật ID ticket của vị thế và lệnh chờ.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Bản chụp nhanh danh sách ticket.
        """
```

**Thông điệp request:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Khoảng thời gian polling tính bằng mili giây
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Khoảng thời gian polling, tính bằng mili giây  |
| `cancellation_event` | `Optional[asyncio.Event]`      | sự kiện dùng để hủy streaming (không bắt buộc)  |

---

## ⬆️ Đầu ra - Async Generator

Trả về async generator phát ra các đối tượng `OnPositionsAndPendingOrdersTicketsData`.

**Các trường của OnPositionsAndPendingOrdersTicketsData:**

| Trường                        | Kiểu                          | Mô tả                                 |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Danh sách ID ticket của vị thế đang mở |
| `pending_order_tickets`       | `repeated uint64`             | Danh sách ID ticket của lệnh chờ       |
| `server_time`                 | `google.protobuf.Timestamp`   | Timestamp của máy chủ                 |
| `terminal_instance_guid_id`   | `str`                         | ID phiên bản terminal                 |


---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OnPositionsAndPendingOrdersTickets - Cách hoạt động](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức streaming của `MT5Account` có cơ chế xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_stream_with_reconnect`.
* **Async generator:** Phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **bản chụp nhanh định kỳ:** Mỗi lần cập nhật là bản chụp nhanh đầy đủ, không phải thay đổi tăng dần.
* **Gọn nhẹ:** Chỉ trả về ID ticket; dùng khi không cần toàn bộ dữ liệu vị thế/lệnh.
* **Phát hiện thay đổi:** So sánh danh sách ticket giữa các lần cập nhật để nhận biết vị thế mới/đã đóng.
* **Khoảng thời gian polling:** Chọn theo nhu cầu; khoảng ngắn hơn giúp nhận cập nhật thường xuyên hơn.
* **Tiết kiệm tài nguyên:** Nhẹ hơn nhiều so với `on_trade` hoặc `on_position_profit`.

---

## 🔗 Ví dụ sử dụng

### 1) Theo dõi thay đổi ticket

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Polling mỗi giây
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Phát hiện vị thế mới
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Vị thế: {new_positions}")

            # Phát hiện vị thế đã đóng
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Vị thế: {closed_positions}")

            # Phát hiện lệnh chờ mới
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Lệnh: {new_orders}")

            # Phát hiện lệnh chờ đã bị xóa
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Lệnh: {removed_orders}")

            # Hiển thị trạng thái hiện tại
            print(f"[STATUS] Vị thế: {len(current_positions)}, "
                  f"Lệnh: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Đang dừng theo dõi...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Cảnh báo khi số lượng vị thế thay đổi

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Cảnh báo khi có thay đổi
            if current_count > prev_count:
                print(f"\n[ALERT] Đã MỞ {current_count - prev_count} vị thế")
                print(f"   Tổng số vị thế: {current_count}")
                print(f"   Mã ticket: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] Đã ĐÓNG {prev_count - current_count} vị thế")
                print(f"   Vị thế còn lại: {current_count}")
                print(f"   Mã ticket: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nĐang dừng cảnh báo...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Theo dõi thống kê vị thế/lệnh

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Cập nhật số lượng tối đa
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Đếm số vị thế đã mở/đóng
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # In thống kê
        print("\n" + "=" * 60)
        print("BÁO CÁO THỐNG KÊ MÃ TICKET")
        print("=" * 60)
        print(f"Thời lượng:             {duration_seconds} giây")
        print(f"Số lần cập nhật nhận được: {stats['updates']}")
        print(f"Số vị thế tối đa:        {stats['max_positions']}")
        print(f"Số lệnh tối đa:          {stats['max_orders']}")
        print(f"Tổng số đã mở:           {stats['total_opened']}")
        print(f"Tổng số đã đóng:         {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Theo dõi trong 5 phút
asyncio.run(track_ticket_statistics(300))
```

### 4) Giới hạn số lượng vị thế

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Đã đạt giới hạn vị thế!")
                print(f"   Số vị thế hiện tại: {position_count}/{max_positions}")
                print(f"   Mã ticket: {list(update.position_tickets)}")
                print(f"   [BLOCK] Cần chặn vị thế mới\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Vị thế: {position_count}/{max_positions} "
                      f"(còn {available} chỗ)")

    except KeyboardInterrupt:
        print("\nĐang dừng bộ giới hạn...")

    finally:
        await account.channel.close()

# Cảnh báo khi có từ 5 vị thế đang mở trở lên
asyncio.run(position_count_limiter(5))
```

### 5) Ghi nhật ký thay đổi ticket vào file

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Ghi lại vị thế mới
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Đã mở vị thế: {ticket}")

                # Ghi lại vị thế đã đóng
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Đã đóng vị thế: {ticket}")

                # Ghi lại lệnh mới
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Đã tạo lệnh: {ticket}")

                # Ghi lại lệnh đã xóa
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Đã xóa lệnh: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nĐang dừng logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Dashboard theo dõi vị thế gọn nhẹ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Xóa màn hình
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD THEO DÕI VỊ THẾ")
            print("=" * 70)
            print(f"Thời gian chạy: {runtime}")
            print(f"Giờ máy chủ:    {server_time}")
            print(f"Cập nhật lúc:   {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nVị thế đang mở: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Mã ticket #{ticket}")
            else:
                print("  (không có)")

            print(f"\nLệnh chờ: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Mã ticket #{ticket}")
            else:
                print("  (không có)")

            print("\n" + "=" * 70)
            print("Nhấn Ctrl+C để dừng")

    except KeyboardInterrupt:
        print("\n\nĐang dừng dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Xem thêm

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Lấy bản chụp nhanh ticket một lần
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Lấy toàn bộ dữ liệu vị thế một lần
* [OnTrade](./on_trade.md) - Stream sự kiện giao dịch chi tiết
* [OnPositionProfit](./on_position_profit.md) - Stream cập nhật lãi/lỗ vị thế
