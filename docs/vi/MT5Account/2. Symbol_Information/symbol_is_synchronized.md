# Kiểm tra mã giao dịch đã đồng bộ hay chưa

> **Yêu cầu:** kiểm tra dữ liệu mã giao dịch đã được đồng bộ với máy chủ hay chưa.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_is_synchronized(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolIsSynchronized` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Kiểm tra dữ liệu thị trường của mã giao dịch hiện đã đồng bộ với máy chủ của nhà môi giới hay chưa.
* **Dùng để làm gì.** Đảm bảo mã giao dịch có dữ liệu hợp lệ và mới nhất trước khi truy vấn giá hoặc đặt lệnh.
* **Khi nào nên dùng.** Sau khi chọn mã giao dịch, trước khi đọc dữ liệu tick hoặc khi xác minh mã giao dịch có khả dụng hay không.

---

## 🎯 Mục đích

Dùng phương thức này để xác minh dữ liệu mã giao dịch khả dụng:

* Kiểm tra trạng thái đồng bộ mã giao dịch trước khi giao dịch
* Xác minh dữ liệu mã giao dịch sau khi gọi `symbol_select()`
* Đảm bảo dữ liệu tick hiện tại và hợp lệ
* Tìm nguyên nhân thiếu dữ liệu thị trường hoặc dữ liệu đã cũ
* Triển khai cơ chế thử lại khi chọn mã giao dịch
* Xác minh kết nối với mã giao dịch trước khi thao tác

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_is_synchronized - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Thông điệp request:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Thông điệp reply:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch cần kiểm tra |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `synchronized` | `bool` | `bool` | True nếu dữ liệu mã giao dịch đã đồng bộ |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolIsSynchronizedData` có trường Boolean `synchronized`.

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Truy cập giá trị:** Đối tượng trả về có trường `.synchronized` (không phải `.is_synchronized`).
* **Chọn mã giao dịch:** Nếu `synchronized` là `False`, hãy gọi `symbol_select(symbol, True)` để thêm mã giao dịch vào Market Watch.
* **Độ trễ đồng bộ:** Sau khi chọn mã giao dịch, quá trình đồng bộ có thể mất 1-2 giây.
* **Cơ chế thử lại:** Khi chờ đồng bộ, hãy kiểm tra định kỳ và chèn khoảng nghỉ giữa các lần kiểm tra.
* **Phụ thuộc dữ liệu tick:** Nếu chưa đồng bộ, `symbol_info_tick()` có thể trả về giá trị 0 hoặc dữ liệu cũ.
* **Không phải lỗi:** Trả về `False` là trạng thái bình thường, không phải điều kiện lỗi.

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra mã giao dịch đã đồng bộ hay chưa

```python

# Kiểm tra trạng thái đồng bộ
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("mã giao dịch đã đồng bộ")
else:
    print("mã giao dịch CHƯA đồng bộ")
```

### 2) Đảm bảo mã giao dịch đã đồng bộ trước khi lấy tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Chỉ lấy dữ liệu tick khi mã giao dịch đã đồng bộ"""

    # Kiểm tra trạng thái đồng bộ
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"mã giao dịch {symbol} chưa đồng bộ, đang chọn...")

        # Chọn mã giao dịch
        await account.symbol_select(symbol, True)

        # Chờ một chút để mã giao dịch đồng bộ
        import asyncio
        await asyncio.sleep(1)

        # Kiểm tra lại
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Không thể đồng bộ {symbol}")

    # Bây giờ có thể lấy tick an toàn
    tick = await account.symbol_info_tick(symbol)
    return tick

# Cách dùng
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Chờ đồng bộ kèm timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Chờ mã giao dịch đồng bộ, có giới hạn thời gian"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Kiểm tra trạng thái hiện tại
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} đã đồng bộ")
            return True

        # Kiểm tra timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Hết thời gian chờ đồng bộ {symbol}")
            return False

        # Chờ trước lần kiểm tra tiếp theo
        await asyncio.sleep(check_interval)

# Cách dùng
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Sẵn sàng giao dịch")
else:
    print("mã giao dịch không khả dụng")
```

### 4) Kiểm tra đồng bộ hàng loạt mã giao dịch

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Kiểm tra trạng thái đồng bộ của nhiều mã giao dịch"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Lỗi khi kiểm tra {symbol}: {e}")
            results[symbol] = False

    # Hiển thị kết quả
    print(f"{'Mã GD':<10} {'Trạng thái':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Đã đồng bộ" if is_synced else "Chưa đồng bộ"
        print(f"{symbol:<10} {status:<15}")

    return results

# Cách dùng
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Chọn mã giao dịch rồi chờ đồng bộ

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Chọn mã giao dịch và chờ đồng bộ"""

    # Trước tiên kiểm tra mã giao dịch đã đồng bộ chưa
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} đã đồng bộ từ trước")
        return True

    # Chọn mã giao dịch
    print(f"Đang chọn {symbol}...")
    await account.symbol_select(symbol, True)

    # Thử lại với thời gian chờ tăng dần
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} đã đồng bộ sau {attempt + 1} lần thử")
            return True

        print(f"Lần thử {attempt + 1}/{max_retries}: vẫn đang chờ...")

    print(f"Không thể đồng bộ {symbol} sau {max_retries} lần thử")
    return False

# Cách dùng
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Kiểm tra đồng bộ với tham số timeout

```python
from datetime import datetime, timedelta, timezone

# Đặt deadline cho lệnh gọi
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("mã giao dịch đã đồng bộ")
    else:
        print("mã giao dịch cần được đồng bộ")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

### 7) Xác minh trước khi giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Kiểm tra toàn diện symbol đã sẵn sàng giao dịch hay chưa.
    Chỉ trả về True nếu symbol tồn tại, đã được chọn và đồng bộ.
    """

    # Bước 1: Kiểm tra mã giao dịch có tồn tại không
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"mã giao dịch {symbol} không tồn tại")
        return False
    print(f"mã giao dịch tồn tại")

    # Bước 2: Kiểm tra mã giao dịch đã được chọn chưa
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"mã giao dịch chưa được chọn, đang thêm vào Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Bước 3: Kiểm tra đồng bộ
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Đang chờ đồng bộ...")

        # Chờ tối đa 5 giây
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Không thể đồng bộ mã giao dịch {symbol}")
            return False

    print(f"mã giao dịch {symbol} đã sẵn sàng giao dịch")
    return True

# Cách dùng
if await validate_symbol_ready(account, "EURUSD"):
    # Có thể đặt lệnh an toàn
    print("Đang tiến hành giao dịch...")
else:
    print("Không thể giao dịch - mã giao dịch chưa sẵn sàng")
```

---

## 📚 Xem thêm

* [symbol_select](./symbol_select.md) - Chọn/bỏ chọn mã giao dịch trong Market Watch
* [symbol_exist](./symbol_exist.md) - Kiểm tra mã giao dịch có tồn tại hay không
* [symbol_info_tick](./symbol_info_tick.md) - Lấy tick hiện tại (mã giao dịch phải được đồng bộ)
* [symbol_info_integer](./symbol_info_integer.md) - Lấy các thuộc tính integer của mã giao dịch
