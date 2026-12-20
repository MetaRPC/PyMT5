# Lấy tỷ lệ ký quỹ của mã giao dịch

> **Yêu cầu:** lấy tỷ lệ ký quỹ của mã giao dịch theo loại lệnh.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_margin_rate(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoMarginRate` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy tỷ lệ ký quỹ ban đầu và ký quỹ duy trì cho một mã giao dịch và loại lệnh cụ thể.
* **Dùng để làm gì.** Tính mức ký quỹ cần thiết trước khi đặt lệnh và hiểu rõ các điều kiện đòn bẩy.
* **Khi nào nên dùng.** Dùng trước khi giao dịch để ước tính ký quỹ cần có, đặc biệt khi so sánh các loại lệnh khác nhau (BUY/SELL).

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn yêu cầu ký quỹ:

* Tính ký quỹ cần thiết trước khi mở vị thế
* Hiểu sự khác nhau về ký quỹ giữa lệnh BUY và SELL
* Ước tính ảnh hưởng của đòn bẩy đến ký quỹ
* Xác minh ký quỹ khả dụng trước khi giao dịch
* So sánh yêu cầu ký quỹ giữa các mã giao dịch
* Lập kế hoạch tính khối lượng vị thế dựa trên ký quỹ khả dụng

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_margin_rate - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Thông điệp request:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Loại lệnh (BUY, SELL, v.v.) |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `initial_margin_rate` | `double` | `float` | Tỷ lệ ký quỹ ban đầu |
| `maintenance_margin_rate` | `double` | `float` | Tỷ lệ ký quỹ duy trì |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoMarginRateData` có các trường chứa tỷ lệ ký quỹ.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, hãy dùng đường dẫn enum đầy đủ từ module market_info.

### `ENUM_ORDER_TYPE`

Được định nghĩa trong `mt5-term-api-market-info.proto`.

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `ORDER_TYPE_BUY` | 0 | Market lệnh BUY |
| `ORDER_TYPE_SELL` | 1 | Market lệnh SELL |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Pending lệnh Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Pending lệnh Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Pending lệnh Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Pending lệnh Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Pending lệnh Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Pending lệnh Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Đóng vị thế bằng lệnh ngược chiều |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy tỷ lệ ký quỹ cho lệnh BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Tỷ lệ ký quỹ ban đầu: {rates.initial_margin_rate}")
print(f"Tỷ lệ ký quỹ duy trì: {rates.maintenance_margin_rate}")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Ý nghĩa tỷ lệ ký quỹ:**
  - **Tỷ lệ ký quỹ ban đầu:** tỷ lệ dùng khi mở vị thế (nhân với giá trị hợp đồng)
  - **Tỷ lệ ký quỹ duy trì:** tỷ lệ cần có để duy trì vị thế đang mở
* **Khác biệt về tỷ lệ:** lệnh BUY và SELL có thể có tỷ lệ ký quỹ khác nhau trên cùng một mã giao dịch.
* **Tài khoản phòng hộ:** Trên tài khoản phòng hộ, tỷ lệ ký quỹ cho BUY và SELL thường giống nhau.
* **Tài khoản netting:** Trên tài khoản netting, cách tính ký quỹ có thể khác nhau tùy hướng vị thế.
* **Cách tính:** ký quỹ cần thiết = (Contract Size × khối lượng × giá) × tỷ lệ ký quỹ
* **Xử lý UUID:** UUID của instance terminal sẽ do máy chủ tự tạo nếu không được cung cấp.
  Để kiểm soát rõ ràng (ví dụ trong các tình huống streaming), hãy truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tỷ lệ ký quỹ cho lệnh BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy tỷ lệ ký quỹ cho lệnh BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Tỷ lệ ký quỹ của lệnh BUY:")
print(f"  Ban đầu: {rates.initial_margin_rate}")
print(f"  Duy trì: {rates.maintenance_margin_rate}")
```

### 2) So sánh tỷ lệ ký quỹ của BUY và SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy tỷ lệ ký quỹ BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Lấy tỷ lệ ký quỹ SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Tỷ lệ ký quỹ XAUUSD:")
print(f"  BUY  - Ban đầu: {buy_rates.initial_margin_rate}, Duy trì: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Ban đầu: {sell_rates.initial_margin_rate}, Duy trì: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("Tỷ lệ ký quỹ giống nhau ở cả hai hướng (tài khoản phòng hộ)")
else:
    print("Tỷ lệ ký quỹ khác nhau (hãy kiểm tra loại tài khoản)")
```

### 3) Tính ký quỹ cần thiết trước khi giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Tính ký quỹ cần thiết để mở vị thế"""

    # Lấy tỷ lệ ký quỹ
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Lấy contract size
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Lấy giá hiện tại (ASK cho BUY, BID cho SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Tính ký quỹ
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Cách dùng
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"ký quỹ cần thiết cho 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Kiểm tra có đủ ký quỹ hay không

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Kiểm tra tài khoản có đủ ký quỹ để mở vị thế hay không"""

    # Tính ký quỹ cần thiết (theo ví dụ trước)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Lấy ký quỹ khả dụng
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Kiểm tra có đủ ký quỹ không
    if free_margin >= required_margin:
        print(f"[OK] Đủ ký quỹ:")
        print(f"  Cần thiết: ${required_margin:.2f}")
        print(f"  Khả dụng: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Không đủ ký quỹ:")
        print(f"  Cần thiết: ${required_margin:.2f}")
        print(f"  Khả dụng: ${free_margin:.2f}")
        print(f"  Thiếu: ${required_margin - free_margin:.2f}")
        return False

# Cách dùng
if await can_open_position(account, "EURUSD", 2.0):
    print("Theo ước tính này, tài khoản đủ ký quỹ khả dụng để mở vị thế 2.0 lot")
```

### 5) Lấy tỷ lệ ký quỹ kèm timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Đặt deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Đã lấy tỷ lệ ký quỹ: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

### 6) So sánh yêu cầu ký quỹ giữa các mã giao dịch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """So sánh yêu cầu ký quỹ của nhiều mã giao dịch"""

    print(f"{'Mã GD':<10} {'Tỷ lệ ban đầu':<15} {'Tỷ lệ duy trì':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} LỖI: {e}")

# Cách dùng
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Xem thêm

* [symbol_info_double](./symbol_info_double.md) - Lấy thuộc tính double của mã giao dịch (contract size, giá)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Tính ký quỹ cho thông số lệnh cụ thể
* [account_info_double](../1. Account_Information/account_info_double.md) - Lấy thông tin ký quỹ tài khoản
