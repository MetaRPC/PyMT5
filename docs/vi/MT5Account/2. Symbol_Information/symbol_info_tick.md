# Lấy tick hiện tại của mã giao dịch

> **Yêu cầu:** lấy dữ liệu tick hiện tại của một mã giao dịch (bid, ask, last, khối lượng, thời gian).

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_tick(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoTick` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy dữ liệu tick mới nhất của mã giao dịch, gồm giá Bid/Ask, khối lượng và dấu thời gian.
* **Dùng để làm gì.** Lấy dữ liệu giá theo thời gian thực để hiển thị báo giá, tính spread và kiểm tra độ mới của dữ liệu trước khi giao dịch.
* **Khi nào nên dùng.** Dùng khi cần truy vấn một tick. Để nhận cập nhật liên tục, hãy dùng phương thức streaming `on_symbol_tick()`.

---

## 🎯 Mục đích

Dùng phương thức này để lấy dữ liệu thị trường hiện tại:

* Hiển thị giá bid/ask trực tiếp trên giao diện
* Tính spread hiện tại
* Kiểm tra độ mới của báo giá (tuổi của tick)
* Lấy giá giao dịch gần nhất và khối lượng
* Xác minh dữ liệu thị trường trước khi đặt lệnh
* Theo dõi dấu thời gian của tick để kiểm tra độ trễ

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_tick - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Thông điệp request:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `time` | `int64` | `int` | Thời gian tick dưới dạng dấu thời gian Unix theo múi giờ máy chủ của nhà môi giới (giây) |
| `time_utc` | `int64` | `int` | `time` biểu thị cùng thời điểm theo UTC |
| `bid` | `double` | `float` | Giá bid tốt nhất hiện tại |
| `ask` | `double` | `float` | Giá ask tốt nhất hiện tại |
| `last` | `double` | `float` | Giá giao dịch gần nhất (nếu có) |
| `volume` | `uint64` | `int` | Tick khối lượng (số lượng tick) |
| `time_msc` | `int64` | `int` | Thời gian tick theo múi giờ máy chủ của nhà môi giới (mili giây) |
| `time_msc_utc` | `int64` | `int` | `time_msc` biểu thị cùng thời điểm theo UTC |
| `flags` | `uint32` | `int` | Bitmask flag của tick (các flag tick MT5) |
| `volume_real` | `double` | `float` | khối lượng thực (nếu nhà môi giới cung cấp) |

**Giá trị trả về:** phương thức trả về đối tượng `MrpcMqlTick` chứa tất cả trường dữ liệu tick.

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Đồng bộ mã giao dịch:** mã giao dịch phải được chọn và đồng bộ để có dữ liệu hợp lệ. Nếu bid/ask bằng 0, trước tiên hãy gọi `symbol_select()` và `symbol_is_synchronized()`.
* **Các trường thời gian:** `time` (giây) và `time_msc` (mili giây) là dấu thời gian Unix theo múi giờ máy chủ của nhà môi giới. Dùng `time_utc` / `time_msc_utc` để lấy cùng thời điểm theo UTC.
* **Tính spread:** Spread = `ask - bid`. Giá mid = `(ask + bid) / 2`.
* **Các trường khối lượng:** `volume` là số lượng tick (`uint64`), còn `volume_real` là khối lượng giao dịch thực (`double`).
* **trường flags:** Bitmask cho biết thuộc tính tick nào thay đổi (bid, ask, last hoặc khối lượng).
* **Kiểm tra độ mới:** So sánh `time` với dấu thời gian hiện tại để phát hiện dữ liệu cũ.
* **Giá trị bằng 0:** Nếu dữ liệu tick toàn số 0, mã giao dịch có thể chưa được đồng bộ hoặc chưa được chọn.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy bid/ask và spread hiện tại

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy tick hiện tại
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Mã giao dịch: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Giá giữa: {(tick.bid + tick.ask) / 2}")
```

### 2) Kiểm tra độ mới của tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Lấy tick và kiểm tra độ tuổi
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tuổi của tick: {age_seconds} giây")

    if age_seconds > 5:
        print("Cảnh báo: Dữ liệu tick có thể đã cũ!")
    else:
        print("Dữ liệu tick còn mới")
else:
    print("Không có thời gian tick")
```

### 3) Đảm bảo mã giao dịch đã đồng bộ trước khi lấy tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Kiểm tra mã giao dịch đã đồng bộ chưa
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"mã giao dịch {symbol} chưa đồng bộ, đang chọn...")

    # Chọn mã giao dịch
    await account.symbol_select(symbol, True)

    # Chờ đồng bộ
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Đã đồng bộ: {sync_status.is_synchronized}")

# Bây giờ lấy tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Hiển thị thông tin khối lượng

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy tick kèm dữ liệu khối lượng
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Thông tin khối lượng:")
print(f"  Tick khối lượng (số lượng): {tick.volume}")
print(f"  khối lượng thực: {tick.volume_real}")
print(f"  Giá giao dịch gần nhất: {tick.last}")
```

### 5) Chuyển dấu thời gian sang định dạng dễ đọc

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Lấy tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Chuyển đổi timestamp
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Thời gian tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Thời gian tick (mili giây): {time_msc_dt.isoformat()}")
    print(f"Độ chính xác mili giây: {tick.time_msc_utc % 1000}ms")
```

### 6) Lấy tick kèm timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Tạo cancellation event
cancel_event = asyncio.Event()

# Đặt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Đã lấy tick: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

### 7) Xác minh dữ liệu tick trước khi giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Xác minh dữ liệu tick còn mới và hợp lệ để giao dịch"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Kiểm tra bid/ask khác 0
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Giá không hợp lệ: bid={tick.bid}, ask={tick.ask}")
            return False

        # Kiểm tra spread hợp lý (không bằng 0 và không quá rộng)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread không hợp lệ: {spread}")
            return False

        # Kiểm tra độ mới của tick (chưa quá 10 giây)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick quá cũ: {age} giây")
                return False

        print(f"Xác minh tick thành công")
        return True

    except Exception as e:
        print(f"Lỗi xác minh: {e}")
        return False

# Cách dùng
if await validate_tick(account, "EURUSD"):
    print("Sẵn sàng đặt lệnh")
else:
    print("Xác minh tick thất bại, không thể giao dịch")
```

---

## 📚 Xem thêm

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Kiểm tra trạng thái đồng bộ mã giao dịch
* [symbol_select](./symbol_select.md) - Chọn/bỏ chọn mã giao dịch trong Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Đăng ký nhận cập nhật tick theo thời gian thực
* [symbol_info_double](./symbol_info_double.md) - Lấy các thuộc tính double của mã giao dịch
