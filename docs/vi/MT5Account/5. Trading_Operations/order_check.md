# Kiểm tra tính hợp lệ của lệnh

> **Yêu cầu:** Kiểm tra xem yêu cầu giao dịch có thể được thực hiện trong điều kiện thị trường hiện tại hay không.

**Thông tin API:**

* **Python API:** `MT5Account.order_check(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradeFunctions`
* **Định nghĩa proto:** `OrderCheck` (được định nghĩa trong `mt5-term-api-trade-functions.proto`)
* **Enum trong phương thức này:** 4 enum với 23 hằng số (4 đầu vào)

### RPC

* **Dịch vụ:** `mt5_term_api.TradeFunctions`
* **Phương thức:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Client cấp thấp (được tạo tự động):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Tóm tắt nhanh

* **Chức năng.** Kiểm tra tính hợp lệ của yêu cầu giao dịch trước khi thực hiện.
* **Vì sao cần dùng.** Xác nhận tài khoản có đủ ký quỹ và các thông số lệnh hợp lệ.
* **Dùng trước khi gửi.** Luôn kiểm tra lệnh trước khi gửi để tránh bị từ chối.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Kiểm tra ký quỹ có đủ trước khi mở vị thế
* Xác thực thông số lệnh (giá, khối lượng, SL/TP)
* Kiểm tra các giới hạn của nhà môi giới
* Tính ký quỹ cần thiết
* Ước tính thay đổi của số dư/vốn chủ sở hữu
* Tránh lệnh bị từ chối


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Kiểm tra yêu cầu giao dịch có thể được thực hiện thành công hay không.

        Returns:
            OrderCheckData: Kết quả kiểm tra yêu cầu giao dịch.
        """
```

**Thông điệp request:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Yêu cầu giao dịch cần xác thực
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Loại thao tác giao dịch
  uint64 expert_advisor_magic_number = 2;      // ID của Expert Advisor
  uint64 order = 3;                            // Ticket của lệnh
  string symbol = 4;                           // Tên symbol
  double volume = 5;                           // Khối lượng tính bằng lot
  double price = 6;                            // Giá
  double stop_limit = 7;                       // Giá stop limit
  double stop_loss = 8;                        // Giá SL
  double take_profit = 9;                      // Giá TP
  uint64 deviation = 10;                       // Độ lệch tối đa so với giá
  ENUM_ORDER_TYPE_TF order_type = 11;          // Loại lệnh
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Chế độ khớp lệnh
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Thời hạn hiệu lực của lệnh
  google.protobuf.Timestamp expiration = 14;   // Thời điểm hết hạn
  string comment = 15;                         // Ghi chú
  uint64 position = 16;                        // Ticket của vị thế
  uint64 position_by = 17;                     // Ticket của vị thế đối ứng
  google.protobuf.Timestamp expiration_utc = 18;  // Thời điểm hết hạn (UTC)
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Yêu cầu giao dịch cần xác thực                 |
| `deadline`           | `Optional[datetime]`           | Thời hạn của thao tác (không bắt buộc)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)     |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderCheckData` chứa kết quả xác thực.

**Các trường của OrderCheckData:**

| Trường                   | Kiểu                          | Mô tả                                 |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Cấu trúc chứa kết quả xác thực        |

**Các trường của MrpcMqlTradeCheckResult:**

| Trường               | Kiểu      | Mô tả                                 |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Mã trả về (0 = thành công)            |
| `balance_after_deal` | `double`  | số dư sau khi thực hiện lệnh        |
| `equity_after_deal`  | `double`  | vốn chủ sở hữu sau khi thực hiện lệnh         |
| `profit`             | `double`  | Lãi/lỗ ước tính                       |
| `margin`             | `double`  | ký quỹ cần thiết                      |
| `free_margin`        | `double`  | ký quỹ khả dụng sau lệnh                  |
| `margin_level`       | `double`  | Tỷ lệ mức ký quỹ                    |
| `comment`            | `string`  | Ghi chú hoặc mô tả lỗi                |

---

## 🧱 Enum liên quan (trong proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Được dùng trong `MrpcMqlTradeRequest` để chỉ định loại thao tác giao dịch.

| Tên hằng số             | Giá trị | Mô tả                               |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Đặt lệnh MARKET                      |
| `TRADE_ACTION_PENDING`  | 1     | Đặt lệnh chờ                         |
| `TRADE_ACTION_SLTP`     | 2     | Sửa SL/TP                            |
| `TRADE_ACTION_MODIFY`   | 3     | Sửa lệnh                             |
| `TRADE_ACTION_REMOVE`   | 4     | Xóa lệnh                             |
| `TRADE_ACTION_CLOSE_BY` | 5     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Được dùng trong `MrpcMqlTradeRequest` để chỉ định loại lệnh.

| Tên hằng số                    | Giá trị | Mô tả                              |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Lệnh MARKET BUY                      |
| `ORDER_TYPE_TF_SELL`           | 1     | Lệnh MARKET SELL                     |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Lệnh chờ BUY LIMIT                   |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Lệnh chờ SELL LIMIT                  |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Lệnh chờ BUY STOP                    |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Lệnh chờ SELL STOP                   |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Lệnh chờ BUY STOP LIMIT              |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Lệnh chờ SELL STOP LIMIT             |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Được dùng trong `MrpcMqlTradeRequest` để chỉ định chế độ khớp lệnh.

| Tên hằng số             | Giá trị | Mô tả                               |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Khớp toàn bộ hoặc hủy                |
| `ORDER_FILLING_IOC`     | 1     | Khớp ngay hoặc hủy                   |
| `ORDER_FILLING_RETURN`  | 2     | Khớp khối lượng có sẵn, phần còn lại tiếp tục chờ xử lý |
| `ORDER_FILLING_BOC`     | 3     | Đưa vào sổ lệnh hoặc hủy              |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Được dùng trong `MrpcMqlTradeRequest` để chỉ định thời hạn hiệu lực của lệnh.

| Tên hằng số                | Giá trị | Mô tả                               |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Có hiệu lực đến khi bị hủy            |
| `ORDER_TIME_DAY`           | 1     | Có hiệu lực đến hết ngày giao dịch hiện tại |
| `ORDER_TIME_SPECIFIED`     | 2     | Có hiệu lực đến ngày giờ được chỉ định |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Có hiệu lực đến ngày được chỉ định    |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Truy cập các giá trị enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OrderCheck - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức `MT5Account` có cơ chế tích hợp để xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Không thực hiện lệnh:** Phương thức này chỉ xác thực lệnh, KHÔNG gửi lệnh để thực hiện.
* **Cấu trúc lồng nhau:** Request dùng `OrderCheckRequest`, bên trong có `MrpcMqlTradeRequest`.
* **Kiểm tra ký quỹ:** Trả về ký quỹ cần thiết và ký quỹ khả dụng sau khi đặt lệnh.
* **Mã trả về:** Kiểm tra trường `returned_code` (0 = thành công).
* **Thực hành tốt:** Luôn kiểm tra trước khi gửi, nhất là với khối lượng lớn.
* **Không đảm bảo lệnh sẽ được khớp:** Kết quả kiểm tra thành công không đảm bảo lệnh được khớp; điều kiện thị trường (giá, spread, ký quỹ) có thể thay đổi trước khi gọi `order_send`.

---

## 🔗 Ví dụ sử dụng

### 1) Xác thực lệnh cơ bản

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Tạo request để kiểm tra lệnh
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Kiểm tra lệnh"

        # Kiểm tra tính hợp lệ của lệnh
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = hợp lệ
            print(f"[VALID] Có thể thực hiện lệnh!")
            print(f"  Ký quỹ cần thiết: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Ký quỹ khả dụng sau lệnh: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  số dư sau lệnh: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Không thể thực hiện lệnh!")
            print(f"  Mã: {result.mql_trade_check_result.returned_code}")
            print(f"  Ghi chú: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Quy trình kiểm tra rồi gửi lệnh

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Tạo request để kiểm tra lệnh
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Lệnh đã kiểm tra"

        # Trước tiên, kiểm tra lệnh
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] Lệnh hợp lệ")
            print(f"  Ký quỹ: ${check_result.mql_trade_check_result.margin:.2f}")

            # Bây giờ gửi lệnh dưới dạng lệnh MARKET.
            # OrderSendRequest có cấu trúc phẳng (không có mql_trade_request) và nằm trong trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Đã thực hiện lệnh!")
                print(f"  Mã giao dịch: #{send_result.deal}")
                print(f"  Giá: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] Không thể gửi lệnh")
            print(f"  Lý do: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Kiểm tra nhiều mức khối lượng

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Đang kiểm tra các mức khối lượng cho EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lot - "
                      f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Margin khả dụng: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lot - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Tìm khối lượng tối đa

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Tìm kiếm nhị phân để xác định khối lượng tối đa
        current = 0.01

        while current <= 10.0:  # Kiểm tra tối đa đến 10 lot
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Khối lượng tối đa: {max_volume:.2f} lot")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Tính tỷ lệ sử dụng ký quỹ

> **Lưu ý:** ký quỹ cần thiết không phải là khoản lỗ tối đa của giao dịch. Phép tính này đo **mức sử dụng ký quỹ**, không phải rủi ro; để tính rủi ro thực tế (mức lỗ khi chạm SL), hãy dùng `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Lấy số dư hiện tại
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Kiểm tra lệnh
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  Khối lượng: {volume:.2f} lot")
            print(f"  số dư hiện tại: ${current_balance:,.2f}")
            print(f"  Ký quỹ cần thiết: ${margin_required:,.2f}")
            print(f"  Mức sử dụng ký quỹ: {margin_use_percent:.2f}% số dư")
            print(f"  Ký quỹ khả dụng sau lệnh: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Xác thực lệnh trước khi giao dịch tự động

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Xác thực lệnh trước khi thực hiện"""

        # Kiểm tra lệnh
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Kiểm tra ngưỡng ký quỹ khả dụng (ví dụ: tối thiểu 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Free margin không đủ (< 30%)'
            }

        # Thực hiện lệnh. OrderSendRequest có cấu trúc phẳng (không có mql_trade_request) và nằm
        # trong trading_helper; ánh xạ các trường đã xác thực sang request này (các loại lệnh TF và TMT5
        # có cùng giá trị số, vì vậy ánh xạ order_type -> operation là an toàn).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # Tạo request giao dịch
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Mã giao dịch: #{result['deal']}, Giá: {result['price']}")
        else:
            print(f"[FAILED] Giai đoạn: {result['stage']}, Lỗi: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Xem thêm

* [OrderSend](./order_send.md) - Gửi lệnh sau khi xác thực
* [OrderCalcMargin](./order_calc_margin.md) - Chỉ tính ký quỹ
* [OrderCalcProfit](./order_calc_profit.md) - Tính lãi/lỗ tiềm năng
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Lấy số dư/ký quỹ của tài khoản
