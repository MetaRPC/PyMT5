# Stream tick của mã giao dịch theo thời gian thực

> **Request:** Đăng ký nhận dữ liệu tick theo thời gian thực cho các mã giao dịch được chỉ định.

**Thông tin API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.SubscriptionService`
* **Định nghĩa proto:** `OnSymbolTick` (được định nghĩa trong `mt5-term-api-subscriptions.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.SubscriptionService`
* **Phương thức:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Client cấp thấp (được tạo tự động):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Tóm tắt nhanh

* **Chức năng.** Stream tick giá theo thời gian thực cho các mã giao dịch được chỉ định.
* **Vì sao cần dùng.** Theo dõi giá trực tiếp, triển khai chiến lược dựa trên tick và quan sát biến động thị trường.
* **Tần suất cao.** Có thể tạo nhiều bản cập nhật mỗi giây khi thị trường đang giao dịch sôi động.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Theo dõi biến động giá theo thời gian thực của các mã giao dịch
* Triển khai chiến lược giao dịch dựa trên tick
* Theo dõi spread bid/ask theo thời gian thực
* Tạo dashboard giá trực tiếp
* Phát hiện ngay biến động giá
* Thu thập dữ liệu tick để phân tích


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đăng ký nhận dữ liệu tick theo thời gian thực cho các symbol được chỉ định.

        Yields:
            OnSymbolTickData: Async stream chứa các phản hồi dữ liệu tick.
        """
```

**Thông điệp request:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // Danh sách symbol cần đăng ký theo dõi
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Tên các mã giao dịch cần đăng ký theo dõi (ví dụ: ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | sự kiện dùng để hủy streaming (không bắt buộc)  |

---

## ⬆️ Đầu ra - Async Generator

Trả về async generator phát ra các đối tượng `OnSymbolTickData`.

**Các trường của OnSymbolTickData:**

| Trường                        | Kiểu                      | Mô tả                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Dữ liệu tick (xem bên dưới)           |
| `terminal_instance_guid_id`   | `str`                     | ID phiên bản terminal                 |

**Các trường của MrpcSubscriptionMqlTick:**

| Trường        | Kiểu                          | Mô tả                                     |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Tên mã giao dịch                               |
| `time`        | `google.protobuf.Timestamp`   | Thời điểm cập nhật giá gần nhất           |
| `time_msc`    | `int64`                       | Thời điểm cập nhật giá gần nhất (mili giây) |
| `bid`         | `float64`| Giá Bid hiện tại                        |
| `ask`         | `float64`| Giá Ask hiện tại                        |
| `last`        | `float64`| Giá giao dịch gần nhất (Last)                |
| `volume`      | `uint64` | khối lượng tại mức giá Last hiện tại        |
| `volume_real` | `float64`| khối lượng thực tại mức giá Last hiện tại   |
| `flags`       | `uint32` | Cờ tick (cho biết BUY/SELL)             |


---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OnSymbolTick - Cách hoạt động](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức streaming của `MT5Account` có cơ chế xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_stream_with_reconnect`.
* **Async generator:** Phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **Nhiều mã giao dịch:** Có thể đăng ký nhiều mã giao dịch trong cùng một stream.
* **Hủy stream:** Truyền `asyncio.Event` và gọi `event.set()` để dừng stream an toàn.
* **Tần suất cao:** Stream tick có thể phát sinh dữ liệu rất thường xuyên; hãy xử lý dữ liệu hiệu quả.
* **Quản lý tài nguyên:** Luôn hủy stream khi dùng xong để giải phóng tài nguyên.
* **Error-handling:** Lỗi được phát sinh dưới dạng exception; dùng try/except để xử lý.
* **Xử lý UUID:** Nếu không được cung cấp, máy chủ tự tạo UUID cho phiên bản terminal.
  Để chủ động chỉ định (ví dụ: khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Theo dõi tick trực tiếp của EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Đăng ký nhận tick EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Đang dừng stream tick...")

    finally:
        await account.channel.close()

# Chạy ví dụ
asyncio.run(monitor_ticks())
```

### 2) Theo dõi nhiều mã giao dịch và hỗ trợ hủy

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Tạo sự kiện dùng để hủy
    cancel_event = asyncio.Event()

    # Dừng sau 30 giây
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nĐang dừng stream...")

    try:
        # Khởi chạy task tự động hủy
        cancel_task = asyncio.create_task(auto_cancel())

        # Đăng ký theo dõi nhiều mã giao dịch
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # dành cho cặp có 4 chữ số thập phân

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Theo dõi thống kê spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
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
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Dừng sau 60 giây
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # In thống kê
        print("\n=== Thống kê Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Số tick nhận được: {len(spread_list)}")
            print(f"  Spread trung bình: {avg_spread * 10000:.1f} pip")
            print(f"  Spread nhỏ nhất: {min_spread * 10000:.1f} pip")
            print(f"  Spread lớn nhất: {max_spread * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Hệ thống cảnh báo giá

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Đặt ngưỡng cảnh báo giá
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Kiểm tra giá đã vượt ngưỡng trên chưa
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"đã CAO HƠN {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Kiểm tra giá đã thấp hơn ngưỡng dưới chưa
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"đã THẤP HƠN {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Dừng nếu tất cả cảnh báo đã được kích hoạt
            if len(triggered) == len(alerts) * 2:
                print("\nĐã kích hoạt tất cả cảnh báo. Đang dừng...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Ghi tick theo thời gian thực vào CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Dừng sau 5 phút
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Mở file CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Ghi vào CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Đã ghi {tick_count} tick...")
                    csvfile.flush()  # Ghi dữ liệu xuống đĩa

        await stop_task
        print(f"\nTổng số tick đã ghi: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Theo dõi tick đồng thời bằng các task

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Xử lý tick EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Giảm tần suất in ra

async def process_gbpusd_ticks(account):
    """Xử lý tick GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Giảm tần suất in ra

async def main():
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
        # Chạy đồng thời nhiều stream
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nĐang dừng các stream...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Xem thêm

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Lấy bản chụp nhanh tick hiện tại một lần
* [OnTrade](./on_trade.md) - Stream sự kiện giao dịch
* [OnPositionProfit](./on_position_profit.md) - Stream cập nhật lãi/lỗ vị thế
