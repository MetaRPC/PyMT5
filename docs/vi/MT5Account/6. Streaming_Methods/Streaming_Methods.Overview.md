# MT5Account - Tổng quan về các phương thức streaming

> Các stream theo thời gian thực: tick, giao dịch, cập nhật lợi nhuận và nhật ký giao dịch. Dùng trang này để chọn API phù hợp với từng nhu cầu theo dõi dữ liệu theo thời gian thực.

## 📁 Nội dung trong nhóm này

### Cập nhật giá theo thời gian thực

* **[on_symbol_tick](./on_symbol_tick.md)** - stream tick theo thời gian thực của các mã giao dịch.

### Sự kiện giao dịch

* **[on_trade](./on_trade.md)** - các thay đổi của vị thế/lệnh (mở, đóng, sửa).
* **[on_trade_transaction](./on_trade_transaction.md)** - nhật ký giao dịch chi tiết (đầy đủ lịch sử kiểm tra).

### Theo dõi vị thế

* **[on_position_profit](./on_position_profit.md)** - cập nhật lãi/lỗ định kỳ.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - danh sách ticket được cập nhật định kỳ (nhẹ).

---

## 📚 Hướng dẫn từng bước

**Lưu ý:** Các phương thức streaming là API dựa trên async generator. Xem trang của từng phương thức để biết ví dụ chi tiết về cách dùng asyncio và xử lý sự kiện.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Ví dụ chi tiết về stream tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Cách theo dõi sự kiện giao dịch
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Ví dụ ghi nhật ký giao dịch
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Cách theo dõi P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Ví dụ theo dõi ticket

---

## 🧭 Diễn giải ngắn gọn

* **on_symbol_tick** -> **stream giá trực tiếp** của các mã giao dịch (cập nhật bid, ask, khối lượng).
* **on_trade** -> **theo dõi sự kiện giao dịch** (vị thế được mở/đóng/sửa).
* **on_trade_transaction** -> **nhật ký kiểm tra chi tiết** của mọi thao tác giao dịch.
* **on_position_profit** -> **cập nhật P/L định kỳ** cho các vị thế đang mở.
* **on_positions_and_pending_orders_tickets** -> **danh sách ticket định kỳ** (theo dõi nhẹ).

> Mẹo chọn nhanh: cần **giá trực tiếp** -> `on_symbol_tick`; cần **thông báo giao dịch** -> `on_trade`; cần **nhật ký kiểm tra chi tiết** -> `on_trade_transaction`; cần **theo dõi P/L** -> `on_position_profit`.

---

## Chọn nhanh

| Nhu cầu                                           | Dùng                                        | Giá trị trả về (async stream)       | Đầu vào chính                       |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Tick giá theo thời gian thực                      | `on_symbol_tick`                            | OnSymbolTickData                   | Danh sách tên mã giao dịch                |
| Thông báo sự kiện giao dịch                         | `on_trade`                                  | OnTradeData                        | *(không có)*                        |
| Nhật ký kiểm tra giao dịch chi tiết               | `on_trade_transaction`                      | OnTradeTransactionData             | *(không có)*                        |
| Cập nhật lãi/lỗ theo thời gian thực               | `on_position_profit`                        | OnPositionProfitData               | Khoảng thời gian (ms), cờ ignore_empty |
| Thay đổi danh sách ticket theo thời gian thực     | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Khoảng thời gian (ms)            |

---

## ℹ️ Tham chiếu và lưu ý quan trọng

* **Streaming = async generator** - Các phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **Hủy stream** - Dùng `asyncio.Event` và gọi `event.set()` để dừng stream an toàn.
* **Async generator (không dùng `await`)** - Các phương thức streaming trả về async generator và được tiêu thụ bằng `async for`, không gọi bằng `await` thông thường.
* **on_symbol_tick** - Tần suất cao, có thể tạo nhiều bản cập nhật mỗi giây.
* **on_trade** - Được kích hoạt mỗi khi có sự kiện giao dịch (mở, đóng, sửa, xóa).
* **on_trade_transaction** - Chi tiết nhất, bao gồm mọi loại giao dịch và trạng thái.
* **on_position_profit** - Cập nhật định kỳ theo khoảng thời gian chỉ định (ví dụ: mỗi 500 ms).
* **Quản lý tài nguyên** - Luôn hủy stream khi dùng xong để đóng kết nối và giải phóng tài nguyên.
* **Error-handling** - Lỗi được phát sinh dưới dạng exception; dùng try/except để xử lý.
* **Tự động kết nối lại** - Tất cả stream đều có cơ chế kết nối lại tích hợp thông qua `execute_stream_with_reconnect`.

---

## 🟢 Ví dụ tối giản

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Nhận tick trực tiếp của EURUSD qua stream
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Đang dừng...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Theo dõi sự kiện giao dịch
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Vị thế mới: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Vị thế đã đóng: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Theo dõi lãi/lỗ của vị thế
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Theo dõi ticket của vị thế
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Vị thế đang mở: {len(update.position_tickets)}")
            print(f"Lệnh chờ: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Nhật ký giao dịch chi tiết
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Giao dịch: Lệnh #{tx.order_ticket}, "
                  f"Mã ticket giao dịch #{tx.deal_ticket}, Trạng thái: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Chạy nhiều stream có thể hủy
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Đã nhận sự kiện")

    try:
        # Chạy đồng thời nhiều stream
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Dừng tất cả sau 30 giây
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Dùng sự kiện hủy để dừng an toàn
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """Chờ Ctrl+C rồi kích hoạt hủy stream"""
        try:
            await asyncio.Event().wait()  # Chờ vô thời hạn
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Tạo task để xử lý thao tác ngắt từ bàn phím
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Chạy stream có hỗ trợ hủy
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nĐang dừng stream an toàn...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Xem thêm

* **Thông tin tài khoản:** [account_summary](../1.%20Account_Information/account_summary.md) - lấy trạng thái hiện tại của tài khoản
* **Vị thế:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - lấy bản chụp nhanh các vị thế hiện tại
* **Thông tin mã giao dịch:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - lấy bản chụp nhanh giá hiện tại
