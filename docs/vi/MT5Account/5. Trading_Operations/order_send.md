# Gửi lệnh thị trường hoặc lệnh chờ

> **Yêu cầu:** Gửi lệnh thị trường hoặc lệnh chờ đến máy chủ giao dịch.

**Thông tin API:**

* **Python API:** `MT5Account.order_send(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradingHelper`
* **Định nghĩa proto:** `OrderSend` (được định nghĩa trong `mt5-term-api-trading-helper.proto`)
* **Enum trong phương thức này:** 2 enum với 13 hằng số (2 đầu vào)

### RPC

* **Dịch vụ:** `mt5_term_api.TradingHelper`
* **Phương thức:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Client cấp thấp (được tạo tự động):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Tóm tắt nhanh

* **Chức năng.** Gửi lệnh thị trường hoặc lệnh chờ đến máy chủ giao dịch MT5.
* **Vì sao cần dùng.** Đây là phương thức chính để mở vị thế và đặt lệnh chờ.
* **Mã thành công.** Mã trả về 10009 nghĩa là thao tác thành công.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Mở vị thế thị trường (BUY hoặc SELL)
* Đặt lệnh chờ (LIMIT, STOP, STOP_LIMIT)
* Đặt mức SL và TP
* Chỉ định thời hạn của lệnh
* Thêm ghi chú và magic number cho lệnh

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OrderSend - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Gửi lệnh thị trường hoặc lệnh chờ đến máy chủ giao dịch theo cách bất đồng bộ.

        Returns:
            OrderSendData: Phản hồi chứa dữ liệu xác nhận deal/lệnh.
        """
```

**Thông điệp request:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Symbol giao dịch
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Loại lệnh (BUY, SELL, BUY_LIMIT, v.v.)
  double volume = 3;                             // Khối lượng lệnh tính bằng lot
  double price = 4;                              // Giá lệnh (dành cho lệnh chờ)
  uint64 slippage = 5;                           // Slippage tối đa tính bằng point
  double stop_loss = 6;                          // Giá SL (không bắt buộc)
  double take_profit = 7;                        // Giá TP (không bắt buộc)
  string comment = 8;                            // Ghi chú của lệnh
  uint64 expert_id = 9;                          // ID Expert Advisor (magic number)
  double stop_limit_price = 10;                  // Giá stop limit (dành cho lệnh STOP_LIMIT)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Loại thời hạn (GTC, DAY, v.v.)
  google.protobuf.Timestamp expiration_time = 12;       // Thời điểm hết hạn
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Request đặt lệnh (xem các trường ở trên)       |
| `deadline`           | `Optional[datetime]`           | Thời hạn của thao tác (không bắt buộc)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)     |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderSendData`.

**Các trường của OrderSendData:**

| Trường                        | Kiểu      | Mô tả                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Mã trả về (10009 = thành công)        |
| `deal`                        | `uint32`  | Ticket giao dịch (dành cho lệnh thị trường) |
| `order`                       | `uint32`  | Ticket lệnh (dành cho lệnh chờ)      |
| `volume`                      | `double`  | Khối lượng đã khớp                   |
| `price`                       | `double`  | Giá thực hiện                         |
| `bid`                         | `double`  | Giá Bid hiện tại                      |
| `ask`                         | `double`  | Giá Ask hiện tại                      |
| `comment`                     | `string`  | Ghi chú từ nhà môi giới                     |
| `request_id`                  | `uint32`  | ID request                            |
| `ret_code_external`           | `uint64`  | Mã trả về bên ngoài                   |
| `returned_string_code`        | `string`  | Mã trả về dạng chuỗi                  |
| `returned_code_description`   | `string`  | Mô tả mã trả về                       |

---

## 🧱 Enum liên quan (trong proto)

### `TMT5_ENUM_ORDER_TYPE`

Được dùng trong `OrderSendRequest` để chỉ định loại lệnh.

| Tên hằng số                       | Giá trị | Mô tả                               |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Lệnh thị trường BUY                  |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Lệnh thị trường SELL                 |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Lệnh chờ BUY LIMIT                   |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Lệnh chờ SELL LIMIT                  |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Lệnh chờ BUY STOP                    |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Lệnh chờ SELL STOP                   |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Lệnh chờ BUY STOP LIMIT              |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Lệnh chờ SELL STOP LIMIT             |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Truy cập các giá trị enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Được dùng trong `OrderSendRequest` để chỉ định thời hạn hiệu lực của lệnh.

| Tên hằng số                     | Giá trị | Mô tả                               |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Có hiệu lực đến khi bị hủy            |
| `TMT5_ORDER_TIME_DAY`           | 1     | Có hiệu lực đến hết ngày giao dịch hiện tại |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Có hiệu lực đến ngày được chỉ định    |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Có hiệu lực đến ngày được chỉ định    |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Truy cập các giá trị enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức `MT5Account` có cơ chế tích hợp để xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Mã trả về:** Luôn kiểm tra `returned_code == 10009` để xác nhận thao tác thành công.
* **Lệnh thị trường và lệnh chờ:** Dùng operation 0 (BUY) hoặc 1 (SELL) cho lệnh thị trường; các mã khác dành cho lệnh chờ.
* **Slippage:** Đặt mức slippage phù hợp cho lệnh thị trường để cho phép giá biến động.
* **Khối lượng:** Khối lượng được tính bằng lot (ví dụ: 0.01 = 1 micro lot).
* **SL/TP:** Có thể đặt khi gửi lệnh hoặc sửa sau đó.
* **Magic number:** Dùng `expert_id` để nhận diện lệnh do EA của bạn tạo.
* **Kết quả (giao dịch/lệnh):** `order_send` trả về `deal` (ID giao dịch) và `order` (ticket lệnh chờ). Để sửa hoặc đóng **vị thế** được tạo ra, không dùng `deal` làm ticket vị thế; hãy lấy ticket từ `opened_orders().position_infos`.
* **Xác thực:** Dùng `order_check` trước khi gửi để xác thực lệnh.

---

## 🔗 Ví dụ sử dụng

### 1) Gửi lệnh thị trường BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Tạo request đặt lệnh thị trường BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lot (1 micro lot)
            price=0,      # Lệnh thị trường dùng giá trị 0
            slippage=20,  # Slippage tối đa 20 point
            stop_loss=0,  # Không đặt SL
            take_profit=0,  # Không đặt TP
            comment="Lệnh thị trường BUY",
            expert_id=12345
        )

        # Gửi lệnh
        result = await account.order_send(request)

        # Kiểm tra kết quả
        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã thực hiện lệnh!")
            print(f"  Mã giao dịch: #{result.deal}")
            print(f"  Khối lượng: {result.volume}")
            print(f"  Giá: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Mã: {result.returned_code}")
            print(f"  Mô tả: {result.returned_code_description}")
            print(f"  Ghi chú: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Gửi lệnh thị trường kèm SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Trước tiên, lấy giá hiện tại
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Tính các mức SL/TP (50 pip)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # Thấp hơn 50 pip
        tp_price = current_ask + (50 * pip_size)  # Cao hơn 50 pip

        # Tạo lệnh BUY kèm SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY kèm SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã thực hiện lệnh kèm SL/TP!")
            print(f"  Giá vào lệnh: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Đặt lệnh chờ BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Lấy giá hiện tại
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Đặt BUY LIMIT thấp hơn giá hiện tại 20 pip
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Tạo lệnh BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Không dùng cho lệnh chờ
            stop_loss=0,
            take_profit=0,
            comment="Lệnh BUY LIMIT",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã đặt lệnh BUY LIMIT!")
            print(f"  Lệnh: #{result.order}")
            print(f"  Giá: {limit_price:.5f}")
            print(f"  Giá hiện tại: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Đặt lệnh BUY STOP có thời hạn

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Lấy giá hiện tại
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Đặt BUY STOP cao hơn giá hiện tại 20 pip
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Đặt thời hạn hết hạn sau 1 giờ kể từ bây giờ
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Tạo lệnh BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP hết hạn sau 1 giờ",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã đặt lệnh BUY STOP!")
            print(f"  Lệnh: #{result.order}")
            print(f"  Giá: {stop_price:.5f}")
            print(f"  Hết hạn: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Gửi nhiều lệnh và xử lý lỗi

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "Lệnh EUR"),
        ("GBPUSD", 0.01, "Lệnh GBP"),
        ("USDJPY", 0.01, "Lệnh JPY"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Mã giao dịch #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Thành công: {successful}, Thất bại: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Gửi lệnh với cơ chế thử lại

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # giây

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Lệnh có thử lại",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Đã thực hiện lệnh ở lần thử {attempt}!")
                print(f"  Mã giao dịch: #{result.deal}")
                print(f"  Giá: {result.price}")
                break
            else:
                print(f"[FAILED] Mã: {result.returned_code}")
                print(f"  Mô tả: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Sẽ thử lại sau {retry_delay} giây...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Đã đạt số lần thử tối đa. Dừng lại.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Xem thêm

* [OrderCheck](./order_check.md) - Xác thực lệnh trước khi gửi
* [OrderModify](./order_modify.md) - Sửa lệnh hiện có
* [OrderClose](./order_close.md) - Đóng vị thế
* [OrderCalcMargin](./order_calc_margin.md) - Tính ký quỹ cần thiết
* [OrderCalcProfit](./order_calc_profit.md) - Tính lãi/lỗ tiềm năng
