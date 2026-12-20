# Lấy giá trị tick và kích thước hợp đồng của các mã giao dịch

> **Yêu cầu:** lấy giá trị tick và thông tin kích thước hợp đồng của nhiều mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.tick_value_with_size(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `TickValueWithSize` (được định nghĩa trong `mt5-term-api-account-helper.proto`)
* **Enum trong phương thức này:** không có enum (cấu trúc dữ liệu đơn giản)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **phương thức:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giá trị tick và kích thước hợp đồng của nhiều mã giao dịch chỉ bằng một lần gọi.
* **Dùng để làm gì.** Tính giá trị vị thế, mức ký quỹ cần thiết và lãi/lỗ theo đồng tiền của tài khoản.
* **Khi nào nên dùng.** Dùng trước khi giao dịch để biết giá trị tick và kích thước hợp đồng phục vụ tính rủi ro.

---

## 🎯 Mục đích

Dùng phương thức này để lấy các thông số giao dịch quan trọng:

* Lấy giá trị tick (giá trị của một bước biến động tick)
* Lấy kích thước tick (mức thay đổi giá tối thiểu)
* Lấy kích thước hợp đồng (khối lượng lot)
* Tính lãi/lỗ trên mỗi tick
* Nắm được mức ký quỹ cần thiết
* Tra cứu nhiều mã giao dịch theo lô một cách hiệu quả

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [tick_value_with_size - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Chữ ký phương thức

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Thông điệp request:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Thông điệp reply:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Đầu vào

| Tham số       | Kiểu                    | Mô tả                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (bắt buộc)  | Danh sách tên mã giao dịch cần truy vấn                       |
| `deadline`    | `datetime` (không bắt buộc) | Thời hạn cho lời gọi gRPC (thời gian UTC)             |
| `cancellation_event` | `asyncio.Event` (không bắt buộc) | Event dùng để hủy thao tác                    |

**Cách dùng:**

```python
from datetime import datetime, timedelta, timezone

# Truy vấn nhiều mã giao dịch
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Đầu ra - `TickValueWithSizeData`

| Trường                   | Kiểu                      | Kiểu Python            | Mô tả                                    |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Danh sách thông tin giá trị/kích thước tick của từng mã giao dịch |

**Mỗi TickSizeSymbol gồm:**

| Trường                 | Kiểu     | Kiểu Python | Mô tả                                               |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Vị trí trong danh sách kết quả                       |
| `Name`                 | `string` | `str`       | Tên mã giao dịch                                           |
| `TradeTickValue`       | `double` | `float`     | Giá trị tick (cho cả lãi và lỗ)                      |
| `TradeTickValueProfit` | `double` | `float`     | Giá trị tick dùng để tính lợi nhuận                  |
| `TradeTickValueLoss`   | `double` | `float`     | Giá trị tick dùng để tính khoản lỗ                  |
| `TradeTickSize`        | `double` | `float`     | Mức thay đổi giá tối thiểu (kích thước tick)         |
| `TradeContractSize`    | `double` | `float`     | Kích thước hợp đồng (khối lượng lot, ví dụ EURUSD là 100000) |

---

## 🧩 Ghi chú và mẹo

* **Truy vấn theo lô:** Gửi truy vấn nhiều mã giao dịch trong một lần gọi để tăng hiệu quả.
* **Giá trị tick:** Giá trị theo đồng tiền tài khoản của một bước biến động tick.
* **Kích thước hợp đồng:** Khối lượng của một lot tiêu chuẩn (ví dụ EURUSD là 100000 đơn vị).
* **Tính lãi/lỗ:** Dùng giá trị tick và kích thước tick để tính P/L theo pip/tick.
* **Tự động kết nối lại:** Có cơ chế tích hợp để xử lý các lỗi gRPC tạm thời.
* **Cần kết nối trước:** Gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước.
* **An toàn khi chạy đồng thời:** Có thể gọi đồng thời từ nhiều asyncio task.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy giá trị tick của nhiều mã giao dịch

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Giá trị tick: ${info.TradeTickValue:.2f}")
            print(f"  Kích thước tick: {info.TradeTickSize}")
            print(f"  Kích thước hợp đồng: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tính lợi nhuận trên mỗi pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Tính lợi nhuận trên mỗi pip cho mã giao dịch và khối lượng đã cho"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Tính lợi nhuận trên mỗi pip (giả sử đa số cặp có 10 tick trên mỗi pip)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Khối lượng: {lots} lot")
    print(f"  Lợi nhuận trên mỗi pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Cách dùng:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Tính mức ký quỹ cần thiết

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Tính mức ký quỹ cần thiết cho vị thế"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Ký quỹ = (Kích thước hợp đồng * số lot * giá) / đòn bẩy
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Tính ký quỹ cho {symbol}:")
    print(f"  Khối lượng: {lots} lot")
    print(f"  Giá: {price}")
    print(f"  Đòn bẩy: 1:{leverage}")
    print(f"  Kích thước hợp đồng: {info.TradeContractSize:.0f}")
    print(f"  Mức ký quỹ cần thiết: ${margin:.2f}")

    return margin

# Cách dùng:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Lấy thông tin tick của các cặp tiền chính

```python
async def get_major_pairs_info(account: MT5Account):
    """Lấy thông tin giá trị tick của các cặp tiền tệ chính"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nThông tin tick của các cặp tiền chính:")
    print(f"{'Mã giao dịch':<12} {'Giá trị tick':<12} {'Kích thước tick':<12} {'Kích thước hợp đồng':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Cách dùng:
await get_major_pairs_info(account)
```

### 5) Tính giá trị vị thế

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Tính tổng giá trị vị thế"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Giá trị vị thế = Kích thước hợp đồng * số lot * giá
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nTính giá trị vị thế:")
    print(f"  mã giao dịch: {symbol}")
    print(f"  Khối lượng: {lots} lot")
    print(f"  Giá: {price}")
    print(f"  Kích thước hợp đồng: {info.TradeContractSize:.0f}")
    print(f"  Giá trị vị thế: ${position_value:,.2f}")

    return result

# Cách dùng:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) So sánh giá trị tick giữa các mã giao dịch

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """So sánh giá trị tick của nhiều mã giao dịch"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Sắp xếp theo giá trị tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nCác mã giao dịch được sắp xếp theo giá trị tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} cho mỗi tick")

    return sorted_infos

# Cách dùng:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Tính khoảng cách stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Tính khoảng cách SL tối đa ứng với khoản lỗ tối đa đã cho"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Tính số pip cho phép
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nTính stop loss cho {symbol}:")
    print(f"  Khối lượng: {lots} lot")
    print(f"  Khoản lỗ tối đa: ${max_loss:.2f}")
    print(f"  Lợi nhuận trên mỗi pip: ${profit_per_pip:.2f}")
    print(f"  Khoảng cách SL tối đa: {max_pips:.1f} pip")

    return max_pips

# Cách dùng:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Kiểm tra mã giao dịch có tồn tại hay không

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Kiểm tra mã giao dịch nào hợp lệ và khả dụng"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nKiểm tra mã giao dịch:")
    print(f"  mã giao dịch hợp lệ: {valid}")
    if invalid:
        print(f"  mã giao dịch không hợp lệ: {invalid}")

    return result

# Cách dùng:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Cách dùng thường gặp

### Lấy giá trị tick của một mã giao dịch

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Lấy giá trị tick của một mã giao dịch"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Tính rủi ro cho mỗi vị thế

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Tính mức rủi ro của vị thế có SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Xem thêm

* [opened_orders](./opened_orders.md) - Lấy thông tin các vị thế đang mở
* [positions_total](./positions_total.md) - Lấy số lượng vị thế đang mở
