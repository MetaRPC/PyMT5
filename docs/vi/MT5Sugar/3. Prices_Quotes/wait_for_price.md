# Chờ cập nhật giá (`wait_for_price`)

> **Phương thức Sugar:** Chờ cập nhật giá hợp lệ với thời gian chờ có thể tùy chỉnh.

**Thông tin API:**

* **Phương thức:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Giá trị trả về:** Dataclass `PriceInfo` khi nhận được giá
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Tên mã giao dịch (dùng giá trị mặc định nếu không chỉ định) |
| `timeout` | `float` | Không | `5.0` | Thời gian chờ tối đa, tính bằng giây |

---

## Giá trị trả về

| Trường | Kiểu | Mô tả |
|-------|------|-------------|
| `symbol` | `str` | Tên mã giao dịch |
| `bid` | `float` | Giá BID hiện tại (giá bán) |
| `ask` | `float` | Giá ASK hiện tại (giá mua) |
| `spread` | `float` | Spread hiện tại (Ask - Bid) |
| `time` | `datetime` | Dấu thời gian của giá |

---

## 🏛️ Nội dung chính

**Chức năng:**

- Thử lấy giá trong thời gian chờ
- Dùng asyncio.timeout để giới hạn thời gian thao tác
- Phát sinh TimeoutError nếu không nhận được giá đúng hạn
- Trả về PriceInfo nếu thành công

**Đặc điểm chính:**

- Phát sinh `ValueError` nếu không chỉ định mã giao dịch và chưa đặt mã giao dịch mặc định
- Phát sinh `TimeoutError` nếu hết thời gian chờ trước khi nhận được giá
- Thời gian chờ mặc định là 5 giây
- Bên trong gọi `get_price_info()`

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.wait_for_price()
    ↓ bọc bằng timeout
MT5Sugar.get_price_info()
    ↓ gọi
MT5Service.get_symbol_tick()
    ↓ gọi
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar bọc get_price_info() trong context asyncio.timeout
2. Nếu nhận được giá trong thời gian chờ, trả về PriceInfo
3. Nếu hết thời gian chờ, phát sinh TimeoutError kèm thông báo mô tả
4. Cơ chế thời gian chờ ngăn chương trình chờ vô thời hạn

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Lời gọi nội bộ đến get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Khi nào nên dùng

**Dùng `wait_for_price()` khi:**

- Khởi động và cần xác nhận kết nối đến thị trường
- Xác minh mã giao dịch có báo giá trực tiếp
- Cần lấy giá với giới hạn thời gian chờ rõ ràng
- Xây dựng quy trình khởi động ổn định

**Không nên dùng khi:**

- Đã biết thị trường đang mở (dùng `get_price_info()`)
- Cần cập nhật streaming (dùng stream lợi nhuận vị thế)
- Không cần giới hạn thời gian chờ (dùng `get_price_info()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Khởi động kết nối an toàn

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Chờ tối đa 10 giây để nhận giá hợp lệ
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Đã xác minh kết nối! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Không lấy được giá: {e}")
        await sugar.disconnect()
        return

    # Tiếp tục logic giao dịch
    await sugar.disconnect()
```

### Ví dụ 2: Xác minh nhiều mã giao dịch

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: TỐT (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Không có báo giá")

    await sugar.disconnect()
```

### Ví dụ 3: Thử lại với thời gian chờ tăng dần theo cấp số nhân

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Thành công ở lần thử {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Lần thử {attempt + 1} thất bại, đang thử lại...")
            timeout *= 2  # Tăng thời gian chờ theo cấp số nhân

            if attempt == max_attempts - 1:
                print("Tất cả các lần thử đều thất bại")

    await sugar.disconnect()
```

---

## Lỗi thường gặp

**Lỗi 1: Thời gian chờ quá ngắn**
```python
# LỖI: Thời gian chờ quá ngắn với kết nối chậm
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Thất bại dù kết nối vẫn hợp lệ
    pass
```

**Cách khắc phục:** Đặt thời gian chờ hợp lý (5–10 giây)
```python
# Dành đủ thời gian cho mạng và terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Lỗi 2: Gọi khi thị trường đóng cửa**
```python
# Thị trường đóng cửa nên luôn hết thời gian chờ
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Đây là điều bình thường vào cuối tuần/ngày lễ
    pass
```

**Cách khắc phục:** Kiểm tra giờ giao dịch trước hoặc xử lý thời gian chờ phù hợp
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Có thể thị trường đã đóng cửa hoặc mã giao dịch không khả dụng")
```

**Lỗi 3: Không xử lý TimeoutError**
```python
# LỖI: Exception không được xử lý sẽ làm chương trình dừng
price = await sugar.wait_for_price(timeout=3.0)  # May raise!
```

**Cách khắc phục:** Luôn bọc lời gọi trong try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Xử lý thời gian chờ an toàn
    logger.error(f"Price timeout: {e}")
```

---

## Mẹo hữu ích

**Mẹo 1: Xác minh kết nối sau khi kết nối**
```python
await sugar.quick_connect("YourBroker-Demo")

# Đảm bảo kết nối hoạt động bình thường
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Kết nối đã sẵn sàng")
except TimeoutError:
    print("Đã kết nối nhưng chưa có dữ liệu thị trường")
```

**Mẹo 2: Dùng để phát hiện giờ giao dịch của thị trường**
```python
# Kiểm tra nhanh trạng thái thị trường
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Thị trường {'đang mở' if market_open else 'đã đóng cửa'}")
```

**Mẹo 3: Kết hợp với việc chọn mã giao dịch**
```python
# Đảm bảo mã giao dịch đã được chọn và có báo giá
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Chờ giá để xác nhận việc chọn mã giao dịch đã thành công
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"Đã chọn {symbol} và đang nhận báo giá")
except TimeoutError:
    print(f"Chọn {symbol} thất bại hoặc không có báo giá")
```

---

## 📚 Xem thêm

- [get_price_info](get_price_info.md) - Lấy giá không dùng thời gian chờ
- [get_bid](get_bid.md) - Chỉ lấy giá BID
- [get_ask](get_ask.md) - Chỉ lấy giá ASK
- [get_spread](get_spread.md) - Chỉ lấy Spread
