# Lấy thuộc tính kiểu double của mã giao dịch

> **Yêu cầu:** lấy giá trị thuộc tính kiểu double của một mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_double(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoDouble` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giá trị của một thuộc tính kiểu double của mã giao dịch (BID, ASK, khối lượng, v.v.).
* **Dùng để làm gì.** Lấy các thuộc tính số cụ thể của mã giao dịch mà không cần truy xuất toàn bộ dữ liệu mã giao dịch.
* **Khi nào nên dùng.** Dùng `symbol_params_many()` khi cần nhiều thuộc tính. Dùng phương thức này để truy vấn một thuộc tính duy nhất.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn các thuộc tính kiểu double cụ thể của mã giao dịch:

* Lấy giá BID/ASK hiện tại
* Kiểm tra khối lượng giao dịch
* Lấy yêu cầu ký quỹ
* Lấy swap rate
* Truy vấn giá trị tick và kích thước hợp đồng
* Theo dõi giá và giới hạn trong phiên

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_double - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Thông điệp request:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `property` | `SymbolInfoDoubleProperty` (enum) | Thuộc tính cần lấy (BID, ASK, v.v.) |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra - `SymbolInfoDoubleData`

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `value` | `double` | `float` | Giá trị của thuộc tính được yêu cầu |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoDoubleData`. Truy cập giá trị số qua thuộc tính `.value`.

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, hãy dùng đường dẫn enum đầy đủ từ module market_info.

### `SymbolInfoDoubleProperty`

Được định nghĩa trong `mt5-term-api-market-info.proto`.

### Thuộc tính giá

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_BID` | 0 | Giá Bid hiện tại |
| `SYMBOL_BIDHIGH` | 1 | Giá Bid cao nhất trong ngày |
| `SYMBOL_BIDLOW` | 2 | Giá Bid thấp nhất trong ngày |
| `SYMBOL_ASK` | 3 | Giá Ask hiện tại |
| `SYMBOL_ASKHIGH` | 4 | Giá Ask cao nhất trong ngày |
| `SYMBOL_ASKLOW` | 5 | Giá Ask thấp nhất trong ngày |
| `SYMBOL_LAST` | 6 | Giá của giao dịch gần nhất |
| `SYMBOL_LASTHIGH` | 7 | Giá Last cao nhất trong ngày |
| `SYMBOL_LASTLOW` | 8 | Giá Last thấp nhất trong ngày |

### Thuộc tính khối lượng

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_VOLUME_REAL` | 9 | Khối lượng thực trong ngày |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Khối lượng thực cao nhất trong ngày |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Khối lượng thực thấp nhất trong ngày |
| `SYMBOL_VOLUME_MIN` | 22 | Khối lượng tối thiểu cho một giao dịch |
| `SYMBOL_VOLUME_MAX` | 23 | Khối lượng tối đa cho một giao dịch |
| `SYMBOL_VOLUME_STEP` | 24 | Bước thay đổi khối lượng tối thiểu |
| `SYMBOL_VOLUME_LIMIT` | 25 | Tổng khối lượng tối đa được phép |

### Thuộc tính giao dịch

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_POINT` | 13 | Giá trị point của mã giao dịch |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Giá trị tick được tính cho vị thế |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Giá trị tick được tính khi có lợi nhuận |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Giá trị tick được tính khi bị loss |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Mức thay đổi giá tối thiểu |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Kích thước hợp đồng giao dịch |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Tiền lãi đã tích lũy |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Mệnh giá |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Tỷ lệ thanh khoản |

### Swap rate

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SWAP_LONG` | 26 | Giá trị swap cho lệnh Long |
| `SYMBOL_SWAP_SHORT` | 27 | Giá trị swap cho lệnh Short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Giá trị swap vào Chủ nhật |
| `SYMBOL_SWAP_MONDAY` | 29 | Giá trị swap vào Thứ Hai |
| `SYMBOL_SWAP_TUESDAY` | 30 | Giá trị swap vào Thứ Ba |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Giá trị swap vào Thứ Tư |
| `SYMBOL_SWAP_THURSDAY` | 32 | Giá trị swap vào Thứ Năm |
| `SYMBOL_SWAP_FRIDAY` | 33 | Giá trị swap vào Thứ Sáu |
| `SYMBOL_SWAP_SATURDAY` | 34 | Giá trị swap vào Thứ Bảy |

### Yêu cầu ký quỹ

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_MARGIN_INITIAL` | 35 | Ký quỹ ban đầu |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | ký quỹ duy trì |
| `SYMBOL_MARGIN_HEDGED` | 48 | ký quỹ cho vị thế phòng hộ |

### Thuộc tính phiên giao dịch

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_SESSION_VOLUME` | 37 | Tổng khối lượng của phiên hiện tại |
| `SYMBOL_SESSION_TURNOVER` | 38 | Tổng doanh số của phiên hiện tại |
| `SYMBOL_SESSION_INTEREST` | 39 | Tổng open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Khối lượng lệnh BUY hiện tại |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Khối lượng lệnh SELL hiện tại |
| `SYMBOL_SESSION_OPEN` | 42 | Giá mở cửa của phiên hiện tại |
| `SYMBOL_SESSION_CLOSE` | 43 | Giá đóng cửa của phiên hiện tại |
| `SYMBOL_SESSION_AW` | 44 | Giá trung bình có trọng số |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Giá thanh toán của phiên hiện tại |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Giá tối thiểu của phiên hiện tại |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Giá tối đa của phiên hiện tại |

### Phân tích giá và quyền chọn

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SYMBOL_OPTION_STRIKE` | 12 | Giá thực hiện của quyền chọn |
| `SYMBOL_PRICE_CHANGE` | 49 | Mức thay đổi giá theo % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Độ biến động giá theo % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Giá lý thuyết của quyền chọn |
| `SYMBOL_PRICE_DELTA` | 52 | Delta của quyền chọn/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta của quyền chọn/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma của quyền chọn/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega của quyền chọn/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho của quyền chọn/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega của quyền chọn/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Độ nhạy của quyền chọn/warrant |
| `SYMBOL_COUNT` | 59 | Tổng số thuộc tính |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Truy cập các constant về giá
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Dùng trong lệnh gọi phương thức
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Thuộc tính khả dụng:** Không phải mã giao dịch nào cũng có tất cả thuộc tính. Hãy xem tài liệu của nhà môi giới để biết thuộc tính áp dụng cho từng mã giao dịch.
* **Giá trị tick:** Dùng các thuộc tính `SYMBOL_TRADE_TICK_VALUE` để tính lãi/lỗ chính xác.
* **Giới hạn khối lượng:** Luôn kiểm tra `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` và `SYMBOL_VOLUME_STEP` trước khi đặt lệnh.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy giá BID và ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy giá BID (dạng rút gọn - được khuyến nghị)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Lấy giá ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Tính spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Lấy giới hạn khối lượng giao dịch

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Lấy giới hạn khối lượng của một mã giao dịch"""

    # Lấy khối lượng tối thiểu
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Lấy khối lượng tối đa
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Lấy bước khối lượng
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Giới hạn khối lượng của {symbol}:")
    print(f"  Tối thiểu: {min_vol_data.value:.2f} lot")
    print(f"  Tối đa: {max_vol_data.value:.2f} lot")
    print(f"  Bước: {step_data.value:.2f} lot")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Cách dùng:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Lấy swap rate

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Lấy swap rate cho lệnh Long và Short"""

    # Lấy swap cho lệnh Long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Lấy swap cho lệnh Short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap của {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Cách dùng:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Lấy tick size và contract size

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Lấy tick size và contract size để tính toán chính xác"""

    # Lấy tick size (mức thay đổi giá tối thiểu)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Lấy contract size
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Lấy giá trị point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Thông số giao dịch của {symbol}:")
    print(f"  Kích thước tick: {tick_size_data.value}")
    print(f"  Kích thước hợp đồng: {contract_size_data.value}")
    print(f"  Giá trị point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Cách dùng:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Kiểm tra giá có nằm trong giới hạn phiên hay không

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Kiểm tra giá có nằm trong giới hạn của phiên hiện tại hay không"""

    # Lấy giới hạn giá của phiên
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Giá {price} nằm trong giới hạn [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Giá {price} nằm ngoài giới hạn [{min_price}, {max_price}]")
        return False

# Cách dùng:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Các mẫu thường dùng

### Xác thực khối lượng trước khi đặt lệnh

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Xác minh khối lượng đáp ứng yêu cầu của mã giao dịch"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Kiểm tra khoảng giá trị
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Khối lượng {volume} nằm ngoài khoảng [{min_vol}, {max_vol}]")
        return False

    # Kiểm tra bước khối lượng
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Khối lượng {volume} không khớp với bước {step}")
        return False

    return True
```

### Lấy giá thị trường hiện tại

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Lấy giá thị trường hiện tại để BUY hoặc SELL"""

    if side.upper() == "BUY":
        # Với lệnh BUY, dùng giá ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Với lệnh SELL, dùng giá BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Xem thêm

* [symbol_info_integer](./symbol_info_integer.md) - Lấy các thuộc tính integer
* [symbol_info_string](./symbol_info_string.md) - Lấy các thuộc tính string
* [symbol_params_many](./symbol_params_many.md) - Lấy tất cả tham số mã giao dịch trong một lần gọi
