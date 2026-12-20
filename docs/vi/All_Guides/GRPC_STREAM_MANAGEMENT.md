# Hướng dẫn quản lý gRPC streaming và subscription

> **Hướng dẫn đầy đủ** về cách làm việc với các subscription thời gian thực trong PyMT5

Tài liệu này trình bày:

- ✅ **Cách đăng ký nhận** market data stream đúng cách
- ✅ **Cách dừng subscription** mà không gây rò rỉ tài nguyên
- ✅ **Các mẫu thường dùng** từ đơn giản đến nâng cao
- ✅ **Kiến trúc** và cơ chế an toàn tích hợp sẵn
- ✅ **Khắc phục sự cố** và các phương pháp hay

---

## Mục lục

1. [Bắt đầu nhanh - subscription đơn giản](#quick-start-simple-subscription)
2. [Các method streaming hiện có](#available-streaming-methods)
3. [Các mẫu hoàn chỉnh (cơ bản → nâng cao)](#complete-patterns-simple-advanced)
4. [Vấn đề: Vì sao cần quản lý stream](#problem-why-streams-need-management)
5. [Giải pháp và cách thực hành tốt](#solutions-and-best-practices)
6. [Ví dụ nâng cao với enum](#advanced-examples-with-enums)
7. [Nhiều stream chạy đồng thời](#multiple-concurrent-streams)
8. [Kiến trúc và tính an toàn](#architecture-notes)
9. [Khắc phục sự cố và rò rỉ async task](#troubleshooting-and-async-task-leaks)

---

## Bắt đầu nhanh - Subscription đơn giản {#quick-start-simple-subscription}

### 1️⃣ Mẫu đơn giản nhất (tự động timeout)

**Dùng asyncio.wait_for** - tự động dừng khi hết thời gian:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Thiết lập kết nối
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream chạy 10 giây rồi tự dừng!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream đã kết thúc")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(main())
```

**Khi nào nên dùng:** Ví dụ nhanh, kiểm thử hoặc giám sát trong thời gian ngắn

---

### 2️⃣ Mẫu điều khiển thủ công

**Khi cần toàn quyền kiểm soát** - bạn tự quyết định thời điểm dừng:

```python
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

    # ✅ Tạo cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Giá: {tick.bid:.5f}")

    # Bắt đầu giám sát ở chế độ nền
    monitor_task = asyncio.create_task(monitor_prices())

    # ... thực hiện các công việc khác ...

    # Dừng khi cần
    await asyncio.sleep(5)
    cancel_event.set()  # Gửi tín hiệu để dừng stream
    await asyncio.sleep(0.5)  # Chờ stream cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(main())
```

**Khi nào nên dùng:** Giám sát dài hạn, dịch vụ chạy nền và ứng dụng production

---

## Các method streaming hiện có {#available-streaming-methods}

### MT5Account (stream cấp thấp)

Tất cả method streaming đều trả về **async generator**, lần lượt tạo ra các object dữ liệu.

| Method | Mô tả | Giá trị trả về (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Tick giá theo thời gian thực của các symbol | `OnSymbolTickData` |
| `on_trade()` | Sự kiện giao dịch (order được thực hiện, sửa đổi, v.v.) | `OnTradeData` |
| `on_position_profit()` | Cập nhật P&L của position | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Ticket của order/position | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Sự kiện giao dịch ở low-level | `OnTradeTransactionData` |

**Tất cả đều hỗ trợ tham số `cancellation_event` để dừng một cách an toàn!**

**Tài liệu:**

- [Tổng quan các method streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Ví dụ:**

- `examples/1_lowlevel/03_streaming_methods.py` - Ví dụ streaming cấp thấp

- `examples/2_service/05_service_streaming.py` - Ví dụ streaming cấp trung

---

## Các mẫu hoàn chỉnh (từ đơn giản đến nâng cao) {#complete-patterns-simple-advanced}

### Mẫu 1: Ví dụ nhanh (5-10 giây)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Tự timeout, rất phù hợp để kiểm thử
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(quick_stream_example())
# Tự dừng sau 5 tick hoặc 10 giây ✅
```

---

### Mẫu 2: Streaming giới hạn theo số event

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Đã đạt số event tối đa ({max_events}) — đang dừng")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Chờ cleanup hoàn tất an toàn
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(event_limited_streaming())
```

---

### Mẫu 3: Dừng theo điều kiện

```python
async def condition_based_stop():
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

    try:
        # ✅ Dừng khi đạt điều kiện cụ thể
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Giá: {tick.bid:.5f}")

            # Dừng nếu giá vượt ngưỡng
            if tick.bid > 1.10000:
                print("Đã chạm mức giá mục tiêu!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(condition_based_stop())
```

---

### Mẫu 4: Dịch vụ chạy nền có điều khiển thủ công

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Bắt đầu theo dõi ở background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Vòng lặp theo dõi bên trong"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Xử lý từng tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Logic của bạn đặt ở đây...

    async def stop(self):
        """Dừng theo dõi một cách an toàn"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Chờ cleanup hoàn tất
            await self.task

# Cách dùng:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Đang theo dõi... Nhấn Ctrl+C để dừng")
    await asyncio.sleep(30)  # Theo dõi trong 30 giây

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(main())
```

---

## Vấn đề: Vì sao cần quản lý stream {#problem-why-streams-need-management}

Khi dùng gRPC streaming trong PyMT5, việc hiểu vòng đời của stream là rất quan trọng:

**Subscription của stream** (`on_symbol_tick`, `on_trade`, v.v.) là **async task đang hoạt động và duy trì kết nối mạng** cho đến khi được dừng rõ ràng.

---

## Giải thích vấn đề {#problem-explanation}

### Điều gì xảy ra nếu không dọn dẹp đúng cách

```python
# ❌ KHÔNG NÊN: Stream tiếp tục chạy vô thời hạn
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ VẤN ĐỀ: Stream vẫn chạy ở background!
                   # ❌ VẤN ĐỀ: Kết nối gRPC chưa được đóng!

    # ❌ Stream tiếp tục tiêu tốn resource
    # ❌ Kết nối mạng vẫn mở
    # ❌ Bộ nhớ tăng dần theo thời gian
```

**Kết quả:**

- Async task chạy nền tiếp tục tiêu thụ tài nguyên
- MT5 terminal tiếp tục gửi dữ liệu cập nhật
- **Rò rỉ async task** - task tích tụ trong event loop
- Kết nối mạng vẫn mở
- Nhiều stream bị bỏ dở sẽ gây **rò rỉ tài nguyên nghiêm trọng**

---

## Giải pháp và cách thực hành tốt {#solutions-and-best-practices}

## Giải pháp 1: Luôn dùng cancellation_event ✅

### Mẫu 1: Tạo cancellation_event từ đầu

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ QUAN TRỌNG: Tạo cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Truyền vào stream
        ):
            tick = tick_data.symbol_tick
            print(f"Giá: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ ĐÚNG: Gửi tín hiệu dừng
                break

    finally:
        # ✅ QUAN TRỌNG: Chờ stream cleanup
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(proper_cancellation())
```

### Mẫu 2: Đặt timeout bằng asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Giá: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Tự dừng sau 30 giây
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream đã hết thời gian chờ")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(timeout_pattern())
```

---

## Giải pháp 2: Luôn dọn dẹp trong khối finally ✅

**QUAN TRỌNG:** Luôn ngắt kết nối và chờ stream được dọn dẹp

### ✅ ĐÚNG - Dọn dẹp đúng cách {#correct-proper-cleanup}

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Xử lý dữ liệu...
            pass

    finally:
        # ✅ QUAN TRỌNG: Thực hiện cleanup đúng trình tự
        # Bước 1: Báo cho tất cả stream dừng lại
        cancel_event.set()

        # Bước 2: Chờ dọn dẹp an toàn (0.5-1.0 giây)
        await asyncio.sleep(0.5)

        # Bước 3: Đóng channel gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(proper_cleanup())
```

---

## Lỗi thường gặp khi dùng streaming {#common-streaming-mistakes}

### ❌ Lỗi 1: Không dùng cancellation_event

```python
# ❌ SAI: Không có cách dừng stream an toàn
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Nếu muốn dừng thì bạn KHÔNG THỂ dừng một cách an toàn!
```

**Cách khắc phục:**
```python
# ✅ ĐÚNG: Có thể dừng an toàn bất cứ lúc nào
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Bây giờ có thể gọi cancel_event.set() để dừng
```

---

### ❌ Lỗi 2: Thoát vòng lặp mà không dọn dẹp

```python
# ❌ SAI: break không cleanup resource
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream vẫn đang chạy!

    # ❌ Không cleanup — resource bị rò rỉ!
```

**Cách khắc phục:**
```python
# ✅ ĐÚNG: Cleanup đúng cách trong finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Cleanup time
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")
```

---

### ❌ Lỗi 3: Không disconnect

```python
# ❌ SAI: Channel không bao giờ được đóng
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Đang xử lý...
        pass

    # ❌ Quên disconnect — kết nối bị rò rỉ!
```

**Cách khắc phục:**
```python
# ✅ ĐÚNG: Luôn disconnect trong finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Đang xử lý...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ QUAN TRỌNG: đóng channel gRPC
```

---

## Ví dụ nâng cao với enum {#advanced-examples-with-enums}

### Ví dụ 1: Lọc event giao dịch theo type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Theo dõi các sự kiện giao dịch và lọc theo type bằng enum protobuf.
    Minh họa cách sử dụng SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Dùng protobuf enum để lọc
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Đang theo dõi giao dịch (đã lọc theo loại)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Lọc theo loại transaction bằng enum
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Mã lệnh={tx.order_ticket}, symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Mã lệnh={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Mã giao dịch={tx.deal_ticket}, lệnh={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(filter_trade_events())
```

---

### Ví dụ 2: Sắp xếp và lọc position theo lợi nhuận

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Theo dõi lợi nhuận của các position và sắp xếp theo P&L.
    Minh họa cách xử lý dữ liệu nâng cao bằng streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Đang theo dõi các vị thế (sắp xếp theo lợi nhuận)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Thu thập tất cả position đã cập nhật
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sắp xếp theo profit giảm dần (lệnh lời trước)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Tổng số vị thế: {len(positions_sorted)}")
            print(f"{'Mã giao dịch':<12} {'Ticket':<10} {'Lợi nhuận':<12} {'Trạng thái':<12}")
            print("-" * 60)

            # ✅ Hiển thị 5 lệnh lời cao nhất và 5 lệnh lỗ nhiều nhất
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... đã ẩn các vị thế ở giữa ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Tính toán thống kê
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Tổng P&L: {total_profit:+.2f} | Có lãi: {winners} | Thua lỗ: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Ví dụ 3: Lọc lệnh theo state và type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Theo dõi các sự kiện giao dịch và lọc order theo state và type.
    Minh họa cách lọc phức tạp bằng nhiều enum.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Khai báo các giá trị enum để lọc
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Đang theo dõi các lệnh chờ (đã lọc theo state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Xử lý order mới — chỉ lọc pending limit order
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Xử lý order đã đổi state — chỉ hiển thị order đã khớp hoặc bị hủy
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Lệnh #{current.ticket} đã được khớp: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Lệnh #{current.ticket} đã bị hủy: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Ví dụ 4: Tổng hợp tick của nhiều symbol và sắp xếp kết quả

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Tổng hợp tick từ nhiều symbol và sắp xếp theo spread.
    Minh họa cách xử lý dữ liệu nâng cao trên nhiều symbol.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Theo dõi tick mới nhất của từng symbol
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Đang theo dõi {len(symbols)} symbol, sắp xếp theo spread...")
        print("-" * 80)

        update_interval = 5  # In kết quả đã sắp xếp sau mỗi 5 tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Cập nhật tick mới nhất của symbol
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Cứ mỗi N tick, hiển thị bản tổng hợp đã sắp xếp
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tóm tắt tick (sắp xếp theo spread):")
                print("-" * 80)
                print(f"{'Hạng':<6} {'Mã giao dịch':<12} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Số tick':<8}")
                print("-" * 80)

                # ✅ Tính spread và sắp xếp
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sắp xếp theo spread tăng dần (spread nhỏ nhất trước)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Hiển thị kết quả đã sắp xếp
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Với cặp tiền có 4 chữ số
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Tổng số tick đã nhận: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Nhiều stream chạy đồng thời {#multiple-concurrent-streams}

### Ví dụ: Chạy nhiều stream đồng thời

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Chạy đồng thời nhiều phương thức streaming.
    Minh họa cách quản lý nhiều stream đúng cách.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Dùng chung một cancellation event cho TẤT CẢ stream
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Theo dõi dữ liệu tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Theo dõi sự kiện giao dịch"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Đã nhận sự kiện: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Theo dõi profit của position"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} vị thế đã được cập nhật")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Tự dừng sau khoảng thời gian đã đặt"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Tự động dừng sau {duration} giây...")
        cancel_event.set()

    try:
        print("Đang khởi chạy nhiều stream đồng thời...")
        print("-" * 60)

        # ✅ Chạy tất cả stream đồng thời
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Dừng tất cả sau 30 giây
        )

    finally:
        # ✅ Đảm bảo cancellation event đã được set
        cancel_event.set()

        # ✅ Chờ tất cả stream cleanup xong
        await asyncio.sleep(0.5)

        # ✅ Disconnect (đóng channel)
        try:
            await account.disconnect()
            print("[DONE] Tất cả stream đã dừng đúng cách")
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Ghi chú về kiến trúc {#architecture-notes}

### Cơ chế streaming của Python trong MT5Account

**🔑 Điều quan trọng cần hiểu:**

**TẤT CẢ method streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) đều dùng cùng một cơ chế nội bộ: `execute_stream_with_reconnect`.

This is why:
- Vòng lặp while hoạt động theo cùng cách với **TẤT CẢ** thao tác streaming
- Cơ chế `cancellation_event` cần thiết cho **TẤT CẢ** method streaming
- Quy tắc dọn dẹp tài nguyên **giống nhau** với mọi thao tác streaming

**Người dùng không thấy trực tiếp cơ chế này** - khi gọi `account.on_symbol_tick()`, hệ thống sẽ gọi `execute_stream_with_reconnect`, bên trong có vòng lặp kết nối lại vô hạn.

**Luồng dữ liệu:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**Lan truyền cancellation:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**Khi bạn đặt cancellation_event:**

1. Người dùng gọi `cancel_event.set()` trong code
2. Vòng lặp while kiểm tra điều kiện ở lần lặp tiếp theo:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Sau khi gọi .set() → cả hai điều kiện đều False → vòng lặp DỪNG
   ```
3. Lần lặp hiện tại hoàn tất (`async for` trả về dữ liệu cuối cùng)
4. Khối `finally` chạy → `stream.cancel()` đóng stream gRPC ✅
5. Vòng lặp dừng (không tạo stream mới)
6. Kết nối mạng được đóng
7. Resource được giải phóng ✅

**Điểm cần nhớ:** Vòng lặp while kiểm tra `cancellation_event.is_set()` ở **mỗi lần lặp**. Gọi `.set()` sẽ khiến vòng lặp thoát sau khi stream hiện tại hoàn tất.

### Cơ chế dọn dẹp của MT5Account

⚠️ **Lưu ý:** Cơ chế này được dùng **bên trong TẤT CẢ method streaming**. Khi gọi bất kỳ method streaming nào (`on_symbol_tick`, `on_trade`, v.v.), phía sau hệ thống sẽ dùng `execute_stream_with_reconnect`.

Method `execute_stream_with_reconnect` có sẵn logic kết nối lại và tự động dọn dẹp stream:

```python
# Trong MT5Account (cấu trúc thực tế)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ QUAN TRỌNG: Vòng lặp reconnect vô hạn
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Trả dữ liệu cho người dùng
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Lỗi mạng → thử reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Luôn đóng gRPC stream hiện tại

        # Logic kết nối lại
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Vòng lặp tiếp tục → tạo stream MỚI
        else:
            break  # Exit only here
```

**Điều này có nghĩa là:**

✅ **Cơ chế này CÓ thực hiện:**
- Tự động đóng stream gRPC hiện tại (trong khối `finally`)
- Xử lý lỗi mạng bằng cách tự động kết nối lại
- Dọn dẹp tài nguyên của từng stream

⚠️ **Cơ chế này KHÔNG thực hiện:**
- **Dừng vòng lặp kết nối lại** nếu không có `cancellation_event`
- **Ngăn tạo stream mới**

**Điều quan trọng cần hiểu:**

```python
# ❌ KHÔNG CÓ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Không có cancellation_event!
    if count >= 10:
        break  # Người dùng dừng vòng lặp → stream hiện tại đóng ✅
                # NHƯNG vòng lặp while vẫn tiếp tục → tạo stream MỚI ❌
                # → RÒ RỈ: stream mồ côi vẫn tiếp tục chạy

# ✅ CÓ cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Dừng vòng lặp while ✅
        break               # Stream hiện tại đóng ✅
                            # → ĐÃ DỌN DẸP: không tạo stream mới
```

**Tóm lại:**

- ✅ `stream.cancel()` dọn dẹp stream **hiện tại**
- ❌ **Chỉ** `cancellation_event.set()` mới dừng được **vòng lặp while kết nối lại**
- 🔑 **Cách hoạt động**: `while cancellation_event is None or not cancellation_event.is_set()` được kiểm tra ở mỗi lần lặp
- 🔴 **Không có cancellation_event** → điều kiện while luôn True → vòng lặp chạy mãi → **RÒ RỈ**
- 🔴 **Có cancellation_event nhưng không gọi .set()** → điều kiện while vẫn True → vòng lặp chạy mãi → **RÒ RỈ**
- ✅ **Khi gọi cancellation_event.set()** → điều kiện while thành False → vòng lặp dừng → **ĐÃ DỌN DẸP**
- ✅ **BẮT BUỘC gọi `disconnect()`** để giải phóng kết nối gRPC (method này đóng channel)

---

## Khuyến nghị {#recommendations}

### ✅ NÊN LÀM:

1. **Luôn dùng `cancellation_event`** với các method streaming
2. **Luôn gọi `cancel_event.set()`** trước khi thoát
3. **Luôn dùng khối `try/finally`** để dọn dẹp
4. **Luôn chờ 0.5-1.0 giây** sau khi đặt cancellation_event
5. **Luôn ngắt kết nối** trong khối finally: `await account.disconnect()`
6. **Dùng `asyncio.wait_for()`** để tự động áp dụng timeout
7. **Dùng `asyncio.gather()`** để chạy nhiều stream đồng thời

### ❌ KHÔNG NÊN LÀM:

1. **Không bao giờ bắt đầu streaming nếu thiếu cancellation_event**
2. **Không bao giờ thoát vòng lặp khi chưa đặt cancellation_event**
3. **Không bao giờ quên khối finally** chứa code dọn dẹp
4. **Không bao giờ bỏ qua thời gian chờ** sau khi hủy
5. **Không bao giờ để channel mở** sau khi streaming
6. **Không bao giờ bỏ qua exception** từ stream

---

## Khắc phục sự cố và rò rỉ async task {#troubleshooting-and-async-task-leaks}

### Kiểm tra rò rỉ task

```python
import asyncio

async def check_task_leaks():
    # Trước khi streaming
    before = len(asyncio.all_tasks())
    print(f"Số task trước đó: {before}")

    # Code streaming của bạn đặt ở đây...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Cảnh báo mất kết nối: {e}")

    # Sau khi streaming xong (chờ một chút để dọn dẹp)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Số task sau đó: {after}")
    print(f"Task chưa được dọn dẹp: {after - before}")
    # Nếu đã dọn dẹp đúng cách thì kết quả phải là 0-1

asyncio.run(check_task_leaks())
```

### Debug các task đang chờ

```python
import asyncio

async def debug_pending_tasks():
    # Lấy tất cả task
    tasks = asyncio.all_tasks()

    print(f"Tổng số task đang chờ: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coroutine: {task.get_coro()}")
        print(f"  Đã hoàn tất: {task.done()}")
        if not task.done():
            print(f"  ⚠️  VẪN ĐANG CHẠY!")
        print()
```

### Các mẫu rò rỉ thường gặp

1. **Không dùng cancellation_event:**
   ```python
   # ❌ Rò rỉ: stream không bao giờ dừng
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Quên tham số cancellation_event
       pass
   ```

2. **Không đặt cancellation_event:**
   ```python
   # ❌ Rò rỉ: stream vẫn chạy sau break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Quên gọi cancel_event.set()
   ```

3. **Không đóng channel:**
   ```python
   # ❌ Rò rỉ: kết nối vẫn mở
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Quên gọi await account.disconnect()
   ```

---

## Xem thêm {#see-also}

* **[Tổng quan các method streaming](../MT5Account/MT5Account.Master.Overview.md)** - Tài liệu đầy đủ về các method streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tài liệu tham khảo về streaming tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Tài liệu tham khảo về sự kiện giao dịch
* **[Tài liệu Python asyncio](https://docs.python.org/3/library/asyncio.html)** - Hướng dẫn chính thức về asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Hướng dẫn chính thức về gRPC Python

---

**Hãy nhớ:** Stream là công cụ mạnh để nhận dữ liệu thị trường theo thời gian thực, nhưng cần được quản lý vòng đời đúng cách. Hãy nắm vững cancellation_event, luôn dọn dẹp trong khối finally để code streaming ổn định và không rò rỉ tài nguyên. Chúc bạn streaming hiệu quả! 🚀
