## on_symbol_tick — Cách hoạt động

---

## 📌 Tổng quan

`on_symbol_tick()` là phương thức streaming cấp thấp dùng để nhận **dữ liệu tick thô theo thời gian thực** của một hoặc nhiều mã giao dịch.

Phương thức cung cấp từng tick thị trường (bid / ask) nhưng **không tính toán và không duy trì trạng thái**. Mọi chỉ số phái sinh, phân tích và logic giao dịch đều do ứng dụng triển khai.

Trong ví dụ này, tick stream được dùng để **thu thập thống kê Spread bid-ask** trong một khoảng thời gian cố định.

---

## Chữ ký phương thức

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Đặc điểm chính:

* phương thức streaming bất đồng bộ (`async for`)
* trả về stream các bản cập nhật tick
* không có cơ chế dừng tích hợp sẵn
* ứng dụng kiểm soát hoàn toàn thời gian hoạt động

---

## 🧩 Ví dụ mã — Theo dõi thống kê Spread bid-ask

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Thống kê spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Số tick đã nhận: {len(values)}")
            print(f"  Spread trung bình: {avg_spread * 10000:.1f} pip")
            print(f"  Spread thấp nhất: {min(values) * 10000:.1f} pip")
            print(f"  Spread cao nhất: {max(values) * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Chuẩn bị nơi lưu dữ liệu

```python
spreads = defaultdict(list)
```

Cấu trúc sau được tạo để tích lũy dữ liệu ở phía ứng dụng:

* key — tên mã giao dịch giao dịch
* value — danh sách các giá trị spread đã ghi nhận

Phương thức `on_symbol_tick()` **không tổng hợp và không lưu lịch sử**, vì vậy mọi thống kê đều được thu thập thủ công.

---

### 2️⃣ Quản lý thời gian hoạt động của stream

```python
cancel_event = asyncio.Event()
```

Stream không có cơ chế kết thúc tích hợp sẵn.

Ứng dụng kiểm soát hoàn toàn thời gian hoạt động của stream thông qua `cancellation_event`.

---

### 3️⃣ Dừng bất đồng bộ bằng bộ hẹn giờ

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine hỗ trợ này:

* chạy song song với quá trình xử lý tick
* chờ trong khoảng thời gian chỉ định
* kết thúc stream đúng cách mà không phát sinh exception

---

### 4️⃣ Đăng ký nhận tick stream

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Ở bước này:

* tạo đăng ký theo dõi các mã giao dịch đã chỉ định
* máy chủ bắt đầu gửi bản cập nhật tick
* mỗi lượt lặp tương ứng với một tick thị trường

Phương thức trả về **stream sự kiện**, không phải trạng thái thị trường.

---

### 5️⃣ Xử lý tick ở phía ứng dụng

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Đây là nơi thực hiện toàn bộ logic nghiệp vụ:

* tính các giá trị phái sinh
* tổng hợp dữ liệu
* chuẩn bị dữ liệu phân tích

Trong quy trình này, API chỉ đóng vai trò nguồn dữ liệu.

---

### 6️⃣ Kết thúc stream và xử lý sau đó

Sau khi đặt `cancel_event`:

* data stream kết thúc đúng cách
* mã ứng dụng chuyển sang phân tích
* thực hiện các phép tính cần thiết

---

### 7️⃣ Xử lý sau cùng và xuất thống kê

```python
print("\n=== Thống kê Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Số tick đã nhận: {len(values)}")
    print(f"  Spread trung bình: {avg_spread * 10000:.1f} pip")
    print(f"  Spread thấp nhất: {min(values) * 10000:.1f} pip")
    print(f"  Spread cao nhất: {max(values) * 10000:.1f} pip")
```

Ở bước này, stream đã kết thúc và mã chỉ làm việc **với dữ liệu đã tích lũy**.

Tại đây, mã thực hiện các việc sau:

* duyệt qua tất cả mã giao dịch đã nhận tick
* phân tích các giá trị spread đã thu thập
* tính các chỉ số tổng hợp

---

#### Số tick đã nhận

```python
len(values)
```

Cho biết:

* số sự kiện thị trường đã nhận
* mật độ thực tế của stream
* đánh giá gián tiếp thanh khoản của mã giao dịch trong khoảng thời gian đã chọn

---

#### Spread trung bình

```python
avg_spread = sum(values) / len(values)
```

Giá trị trung bình được tính **sau khi stream kết thúc**:

* API không cung cấp sẵn giá trị tổng hợp
* các phép tính được thực hiện ở phía ứng dụng
* có thể sửa công thức theo nhu cầu

Conversion to pips:

```python
avg_spread * 10000
```

— đây là quy ước của ứng dụng, không thuộc API.

---

#### Spread thấp nhất và cao nhất

```python
min(values)
max(values)
```

Giúp:

* đánh giá biên độ dao động spread
* xác định các giá trị cực trị
* so sánh biến động giữa các mã giao dịch

---

## Phân định trách nhiệm

**`on_symbol_tick()`**:

* cung cấp sự kiện thị trường thô
* không diễn giải dữ liệu
* không quản lý thời gian hoạt động
* không lưu lịch sử

**User code**:

* quản lý đăng ký theo dõi
* xác định thời gian xử lý
* tính các chỉ số
* xây dựng phân tích hoặc chiến lược

---

## Tóm tắt

Ví dụ này minh họa quy trình streaming dữ liệu thô:

**đăng ký nhận dữ liệu → nhận tick thô → tích lũy dữ liệu → tính thống kê**

Điểm chính:

* `on_symbol_tick()` cung cấp tick thị trường thô (bid/ask), không phải các chỉ số phái sinh
* mỗi tick là một sự kiện thị trường đơn lẻ
* mã ứng dụng chịu trách nhiệm:
  * lưu lịch sử tick
  * tính các giá trị phái sinh (spread, trung bình, thấp nhất/cao nhất)
  * xác định thời gian hoạt động của stream
  * xử lý dữ liệu đã tích lũy sau khi stream kết thúc

API chỉ đóng vai trò nguồn dữ liệu; mọi phân tích, tổng hợp và diễn giải đều do ứng dụng đảm nhiệm.
