# Stream lãi/lỗ vị thế theo thời gian thực

> **Request:** Đăng ký nhận cập nhật lãi/lỗ theo thời gian thực của các vị thế đang mở.

**Thông tin API:**

* **Python API:** `MT5Account.on_position_profit(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.SubscriptionService`
* **Định nghĩa proto:** `OnPositionProfit` (được định nghĩa trong `mt5-term-api-subscriptions.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.SubscriptionService`
* **Phương thức:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Client cấp thấp (được tạo tự động):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Tóm tắt nhanh

* **Chức năng.** Stream cập nhật lãi/lỗ của vị thế theo chu kỳ.
* **Vì sao cần dùng.** Theo dõi P/L, triển khai logic SL và giám sát hiệu suất tài khoản.
* **Cập nhật định kỳ.** Dữ liệu được gửi theo khoảng thời gian đã chọn (ví dụ: mỗi 500 ms).

---

## 🎯 Mục đích

Dùng phương thức này để:

* Theo dõi lãi/lỗ theo thời gian thực của các vị thế đang mở
* Triển khai logic SL và TP linh hoạt
* Theo dõi hiệu suất tài khoản theo thời gian thực
* Thiết lập cảnh báo lãi/lỗ
* Tạo dashboard P/L theo thời gian thực
* Phát hiện ngay khi vị thế thay đổi

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OnPositionProfit - Cách hoạt động](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đăng ký nhận cập nhật lãi/lỗ theo thời gian thực cho các vị thế đang mở.

        Yields:
            OnPositionProfitData: Dữ liệu cập nhật lãi/lỗ.
        """
```

**Thông điệp request:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Khoảng thời gian polling tính bằng mili giây
  bool ignore_empty_data = 2;           // Bỏ qua frame không có thay đổi (mặc định: true)
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Khoảng thời gian polling máy chủ, tính bằng mili giây |
| `ignore_empty`       | `bool`                         | Bỏ qua frame không có thay đổi (mặc định: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | sự kiện dùng để hủy streaming (không bắt buộc)  |

---

## ⬆️ Đầu ra - Async Generator

Trả về async generator phát ra các đối tượng `OnPositionProfitData`.

**Các trường của OnPositionProfitData:**

| Trường                        | Kiểu                                   | Mô tả                                |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Loại cập nhật                        |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Các vị thế mới mở                    |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Các vị thế có thay đổi lãi/lỗ         |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Các vị thế đã đóng                   |
| `account_info`                | `OnEventAccountInfo`                   | Thông tin tài khoản hiện tại         |
| `terminal_instance_guid_id`   | `str`                                  | ID phiên bản terminal                |

**Các trường của OnPositionProfitPositionInfo:**

| Trường            | Kiểu     | Mô tả                                     |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Chỉ số vị thế trong danh sách             |
| `ticket`          | `uint64` | Mã ticket của vị thế                         |
| `profit`          | `double` | Lãi/lỗ hiện tại                           |
| `position_symbol` | `string` | mã giao dịch                          |

**Các trường của OnEventAccountInfo:**

| Trường            | Kiểu     | Mô tả                                     |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | số dư tài khoản                        |
| `equity`          | `double` | vốn chủ sở hữu tài khoản                         |
| `profit`          | `double` | Tổng lãi/lỗ                              |
| `margin`          | `double` | ký quỹ đã sử dụng                        |
| `margin_free`     | `double` | ký quỹ khả dụng                          |

**Enum loại vị thế (SUB_ENUM_POSITION_TYPE):**

| Tên                       | Giá trị | Mô tả                               |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Vị thế BUY (long)                    |
| `SUB_POSITION_TYPE_SELL`  | 1     | Vị thế SELL (short)                  |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Truy cập các giá trị enum
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức streaming của `MT5Account` có cơ chế xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_stream_with_reconnect`.
* **Async generator:** Phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **Khoảng thời gian polling:** Chọn khoảng thời gian phù hợp; khoảng ngắn hơn giúp nhận cập nhật thường xuyên hơn nhưng tăng tải.
* **Bỏ qua dữ liệu rỗng:** Đặt `ignore_empty=True` để bỏ qua cập nhật khi không có gì thay đổi (khuyến nghị).
* **Ba danh sách:** Mỗi lần cập nhật có `new_positions`, `updated_positions` và `deleted_positions`.
* **Thông tin tài khoản:** Mỗi lần cập nhật gồm số dư, vốn chủ sở hữu và ký quỹ hiện tại của tài khoản.
* **Quản lý tài nguyên:** Luôn hủy stream khi dùng xong để giải phóng tài nguyên.

---

## 🔗 Ví dụ sử dụng

### 1) Theo dõi P/L của tất cả vị thế

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Polling mỗi 500 ms, bỏ qua cập nhật rỗng
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Các vị thế mới
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Vị thế #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # Các vị thế đã cập nhật (lãi/lỗ thay đổi)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Vị thế #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # Các vị thế đã đóng
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Vị thế #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L cuối cùng={pos.profit:.2f}")

            # Tóm tắt tài khoản
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] số dư={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Lãi/lỗ={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Đang dừng stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Dashboard P/L tổng theo thời gian thực

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Theo dõi tất cả vị thế
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Thêm vị thế mới
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Cập nhật các vị thế hiện có
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Xóa các vị thế đã đóng
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Tính tổng P/L
            total_profit = sum(profit for _, profit in positions.values())

            # Hiển thị dashboard
            print("\033[2J\033[H")  # Xóa màn hình
            print("=" * 60)
            print(f"DASHBOARD P/L THEO THỜI GIAN THỰC")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"số dư:  ${acc.balance:,.2f}")
                print(f"vốn chủ sở hữu:   ${acc.equity:,.2f}")
                print(f"ký quỹ:   ${acc.margin:,.2f}")
                print(f"Khả dụng: ${acc.free_margin:,.2f}")
                print(f"Lãi/lỗ:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nVị thế đang mở: {len(positions)}")
            print(f"Tổng P/L: ${total_profit:,.2f}\n")

            # Hiển thị từng vị thế
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nĐang dừng dashboard...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Tự động chốt lệnh khi đạt mức lãi mục tiêu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Kiểm tra vị thế vừa cập nhật xem đã đạt mức lãi mục tiêu chưa
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Vị thế #{pos.ticket} đã đạt mức lãi mục tiêu: "
                          f"${pos.profit:.2f}")

                    # Đóng vị thế
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Đóng toàn bộ
                        deviation=20,
                        comment="Tự động chốt TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Thành công
                        print(f"[SUCCESS] Đã đóng vị thế #{pos.ticket}")
                    else:
                        print(f"[FAILED] Không thể đóng vị thế #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nĐang dừng chế độ tự động chốt TP...")

    finally:
        await account.channel.close()

# Đóng vị thế khi lãi đạt $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Bảo vệ khi chạm giới hạn lỗ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Kiểm tra xem khoản lỗ có vượt ngưỡng hay không
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Vị thế #{pos.ticket} đã vượt giới hạn lỗ: "
                          f"${pos.profit:.2f}")

                    # Đóng khẩn cấp
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Cho phép slippage cao hơn khi đóng khẩn cấp
                        comment="Dừng khẩn cấp"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Đã đóng vị thế #{pos.ticket}")
                    else:
                        print(f"[FAILED] Không thể đóng vị thế: {result.error.description}")

    except KeyboardInterrupt:
        print("\nĐang dừng cơ chế bảo vệ mức lỗ...")

    finally:
        await account.channel.close()

# Đóng vị thế khi khoản lỗ vượt quá $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Theo dõi thống kê P/L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Nơi lưu thống kê
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Thêm vị thế mới
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Cập nhật thống kê
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Đánh dấu các vị thế đã đóng
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # In thống kê
        print("\n" + "=" * 70)
        print("BÁO CÁO THỐNG KÊ P/L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nVị thế #{ticket} ({s['symbol']}) - {status}")
            print(f"  Lãi tối đa:    ${s['max_profit']:>10,.2f}")
            print(f"  Lỗ tối đa:     ${s['max_loss']:>10,.2f}")
            print(f"  Số cập nhật:   {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P/L cuối cùng: ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P/L hiện tại:  ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Theo dõi thống kê trong 5 phút
asyncio.run(track_pnl_stats(300))
```

### 6) Cảnh báo khi tổng lãi tài khoản đạt mục tiêu

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Kiểm tra đã đạt mục tiêu hay chưa
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"Tổng lãi tài khoản: ${total_profit:.2f}")
                    print(f"số dư: ${update.account_info.balance:.2f}")
                    print(f"vốn chủ sở hữu: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Hiển thị tiến độ
                progress = (total_profit / target) * 100
                print(f"\rLãi: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% mục tiêu)", end="")

    except KeyboardInterrupt:
        print("\nĐang dừng cảnh báo...")

    finally:
        await account.channel.close()

# Cảnh báo khi tổng lãi đạt $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Xem thêm

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Lấy đầy đủ thông tin vị thế (bản chụp nhanh)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Đóng vị thế
* [OnSymbolTick](./on_symbol_tick.md) - Stream cập nhật giá
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Lấy thông tin tài khoản (bản chụp nhanh)
