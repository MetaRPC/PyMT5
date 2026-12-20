# Sửa lệnh hoặc vị thế

> **Yêu cầu:** Sửa SL, TP, giá hoặc thời hạn của lệnh/vị thế.

**Thông tin API:**

* **Python API:** `MT5Account.order_modify(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradingHelper`
* **Định nghĩa proto:** `OrderModify` (được định nghĩa trong `mt5-term-api-trading-helper.proto`)
* **Enum trong phương thức này:** 1 enum với 4 hằng số (1 đầu vào)

### RPC

* **Dịch vụ:** `mt5_term_api.TradingHelper`
* **Phương thức:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Client cấp thấp (được tạo tự động):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Tóm tắt nhanh

* **Chức năng.** Sửa SL/TP, giá hoặc thời hạn của lệnh/vị thế hiện có.
* **Vì sao cần dùng.** Điều chỉnh mức quản lý rủi ro hoặc thông số lệnh chờ.
* **Đặt bằng 0.** Dùng giá trị 0 để xóa SL hoặc TP.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Thêm hoặc sửa mức SL
* Thêm hoặc sửa mức TP
* Thay đổi giá lệnh chờ
* Cập nhật thời hạn của lệnh
* Điều chỉnh trailing stop
* Xóa SL/TP (đặt bằng 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Sửa lệnh hoặc vị thế hiện có theo cách bất đồng bộ.

        Returns:
            OrderModifyData: Phản hồi chứa thông tin lệnh/deal đã cập nhật.
        """
```

**Thông điệp request:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Ticket của lệnh/vị thế cần sửa
  double stop_loss = 2;                          // Giá SL mới (0 = xóa)
  double take_profit = 3;                        // Giá TP mới (0 = xóa)
  double price = 4;                              // Giá mới (dành cho lệnh chờ)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // Loại thời hạn mới
  google.protobuf.Timestamp expiration_time = 6;       // Thời điểm hết hạn mới
  double stop_limit = 8;                         // Giá stop limit mới
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Request sửa lệnh (xem các trường ở trên)       |
| `deadline`           | `Optional[datetime]`           | Thời hạn của thao tác (không bắt buộc)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)     |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderModifyData`.

**Các trường của OrderModifyData:**

| Trường                        | Kiểu      | Mô tả                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Mã trả về (10009 = thành công)        |
| `returned_string_code`        | `string`  | Mã trả về dạng chuỗi                  |
| `returned_code_description`   | `string`  | Mô tả mã trả về                       |
| `deal`                        | `uint64`  | Ticket giao dịch (nếu đã thực hiện)        |
| `order`                       | `uint64`  | Ticket lệnh                           |
| `volume`                      | `double`  | Khối lượng                            |
| `price`                       | `double`  | Giá thực hiện                         |
| `bid`                         | `double`  | Giá Bid hiện tại                      |
| `ask`                         | `double`  | Giá Ask hiện tại                      |
| `comment`                     | `string`  | Ghi chú từ nhà môi giới                     |
| `request_id`                  | `uint64`  | ID request                            |
| `ret_code_external`           | `uint32`  | Mã trả về bên ngoài                   |

---

## 🧱 Enum liên quan (trong proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Được dùng trong `OrderModifyRequest` để chỉ định loại thời hạn.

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


## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OrderModify - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức `MT5Account` có cơ chế tích hợp để xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Đặt bằng 0 để xóa:** Đặt `stop_loss=0` hoặc `take_profit=0` để xóa các mức này.
* **Giữ nguyên một mức:** Vì 0 sẽ xóa mức tương ứng, nếu chỉ muốn sửa một mức và giữ mức kia, hãy gửi lại giá trị hiện tại của mức cần giữ (lấy từ `opened_orders().position_infos`).
* **Ticket:** Với vị thế, dùng ticket vị thế; với lệnh chờ, dùng ticket lệnh. Riêng `deal` từ `order_send` không phải ticket vị thế.
* **Lệnh chờ:** Có thể sửa giá và thời hạn của lệnh chờ.
* **Vị thế thị trường:** Chỉ có thể sửa SL/TP của vị thế thị trường.
* **Khoảng cách tối thiểu:** nhà môi giới áp dụng khoảng cách tối thiểu từ giá hiện tại cho SL/TP.
* **Freeze level:** Không thể sửa lệnh nằm quá gần giá thị trường (tùy cài đặt nhà môi giới).

---

## 🔗 Ví dụ sử dụng

### 1) Thêm SL cho vị thế

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Đặt SL thấp hơn giá hiện tại 50 pip
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Sửa vị thế để thêm SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 sẽ xóa TP (muốn giữ thì truyền giá trị hiện tại)
            price=0         # Không dùng cho vị thế thị trường
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Đã đặt SL tại {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Sửa cả SL và TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL cách 30 pip
        new_tp = current_bid + (60 * pip_size)  # TP cách 60 pip (tỷ lệ R:R là 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Đã sửa SL/TP!")
        print(f"  SL mới: {new_sl:.5f}")
        print(f"  TP mới: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Xóa SL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Đặt SL bằng 0 để xóa
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Xóa SL
            take_profit=0,   # 0 sẽ xóa TP (muốn giữ thì truyền giá trị hiện tại)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Đã xóa SL!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Sửa giá lệnh chờ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Giá BUY LIMIT mới (thấp hơn giá hiện tại 15 pip)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket của lệnh chờ
            stop_loss=0,
            take_profit=0,
            price=new_price  # Giá vào lệnh mới
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Đã cập nhật giá lệnh chờ thành {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Triển khai trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Lấy giá hiện tại
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Tính SL mới
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Chỉ cập nhật nếu SL mới cao hơn (đối với BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] Đã cập nhật SL thành {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Kiểm tra mỗi giây

    except KeyboardInterrupt:
        print("\nĐã dừng trailing stop")

    finally:
        await account.channel.close()

# Đặt trailing stop cách giá 30 pip
asyncio.run(trailing_stop(123456, 30))
```

### 6) Đưa SL về điểm hòa vốn

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Lấy thông tin vị thế
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Không tìm thấy vị thế #{ticket}")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Số pip lãi phụ thuộc vào chiều của vị thế
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Đưa SL về điểm hòa vốn
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Đặt SL bằng giá vào lệnh
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] Đã đưa SL về giá vào lệnh {entry_price:.5f}")
            print(f"  Lãi hiện tại: {profit_pips:.1f} pip")
        else:
            print(f"[WAITING] Mức lãi {profit_pips:.1f} pip < ngưỡng kích hoạt {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# Đưa về điểm hòa vốn khi lãi đạt 20 pip
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Xem thêm

* [OrderSend](./order_send.md) - Mở vị thế
* [OrderClose](./order_close.md) - Đóng vị thế
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Lấy thông tin vị thế
