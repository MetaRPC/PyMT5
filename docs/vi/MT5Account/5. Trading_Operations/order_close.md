# Đóng vị thế hoặc lệnh

> **Yêu cầu:** Đóng vị thế thị trường hoặc xóa lệnh chờ.

**Thông tin API:**

* **Python API:** `MT5Account.order_close(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.TradingHelper`
* **Định nghĩa proto:** `OrderClose` (được định nghĩa trong `mt5-term-api-trading-helper.proto`)
* **Enum trong phương thức này:** 1 enum với 3 hằng số (1 đầu ra)

### RPC

* **Dịch vụ:** `mt5_term_api.TradingHelper`
* **Phương thức:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Client cấp thấp (được tạo tự động):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Tóm tắt nhanh

* **Chức năng.** Đóng vị thế thị trường hoặc xóa lệnh chờ.
* **Vì sao cần dùng.** Thoát khỏi vị thế hoặc hủy lệnh chờ.
* **Đóng một phần.** Đặt khối lượng lệnh nhỏ hơn khối lượng vị thế để đóng một phần, hoặc đặt bằng 0 để đóng toàn bộ.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Đóng toàn bộ hoặc một phần vị thế thị trường
* Xóa lệnh chờ
* Nhanh chóng thoát khỏi vị thế đang lỗ
* Chốt lời ở các vị thế có lãi
* Hủy lệnh chờ chưa được khớp


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đóng vị thế thị trường hoặc xóa lệnh chờ theo cách bất đồng bộ.

        Returns:
            OrderCloseData: Kết quả đóng lệnh và các mã trả về.
        """
```

**Thông điệp request:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Ticket của lệnh/vị thế cần đóng
  double volume = 2;      // Khối lượng cần đóng (0 = đóng toàn bộ)
  int32 slippage = 5;     // Slippage tối đa tính bằng point
}
```

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Request đóng lệnh (xem các trường ở trên)      |
| `deadline`           | `Optional[datetime]`           | Thời hạn của thao tác (không bắt buộc)          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event dùng để hủy request (không bắt buộc)     |

---

## ⬆️ Đầu ra

Trả về đối tượng `OrderCloseData`.

**Các trường của OrderCloseData:**

| Trường                        | Kiểu      | Mô tả                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Mã trả về (10009 = thành công)        |
| `returned_string_code`        | `string`  | Mã trả về dạng chuỗi                  |
| `returned_code_description`   | `string`  | Mô tả mã trả về                       |
| `close_mode`                  | `int32`   | Chế độ đóng đã dùng                   |

---

## 🧱 Enum liên quan (trong proto)

### `MRPC_ORDER_CLOSE_MODE`

Được dùng trong `OrderCloseData` để cho biết chế độ đóng.

| Tên hằng số                        | Giá trị | Mô tả                               |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Đóng toàn bộ vị thế                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Đóng một phần vị thế                 |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Xóa lệnh chờ                         |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Truy cập các giá trị enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OrderClose - Cách hoạt động](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức `MT5Account` có cơ chế tích hợp để xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Mã trả về:** Luôn kiểm tra `returned_code == 10009` để xác nhận thao tác thành công.
* **Đóng toàn bộ:** Đặt `volume = 0` để đóng toàn bộ vị thế.
* **Đóng một phần:** Đặt `volume` bằng khối lượng cụ thể để đóng một phần.
* **Slippage:** Đặt mức slippage phù hợp cho vị thế thị trường để cho phép giá biến động.
* **Lệnh chờ:** Slippage không được áp dụng khi xóa lệnh chờ.
* **Ticket:** Để đóng **vị thế**, dùng ticket vị thế (`opened_orders().position_infos`); để xóa **lệnh chờ**, dùng ticket lệnh (`opened_orders().opened_orders`). Không dùng `deal` từ `order_send`.
  
---

## 🔗 Ví dụ sử dụng

### 1) Đóng toàn bộ vị thế

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Đóng vị thế có ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = đóng toàn bộ
            slippage=20  # Slippage tối đa 20 point
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã đóng vị thế!")
            print(f"  Chế độ: {result.close_mode}")
        else:
            print(f"[FAILED] Mã: {result.returned_code}")
            print(f"  Mô tả: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Đóng tất cả vị thế đang mở

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Lấy tất cả vị thế đang mở
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Đóng từng vị thế
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Đóng toàn bộ
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Vị thế #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Vị thế #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Đã đóng: {closed_count}, Thất bại: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Đóng một phần vị thế

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Đóng một nửa vị thế 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Đóng 0.05 lot
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã đóng một phần vị thế!")
            print(f"  Khối lượng đã đóng: 0.05 lot")
            print(f"  Còn lại: 0.05 lot")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Xóa lệnh chờ

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Xóa lệnh chờ
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage không áp dụng cho lệnh chờ
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Đã xóa lệnh chờ!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Đóng vị thế theo mã giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Lấy tất cả vị thế đang mở
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Đóng các vị thế của mã giao dịch được chỉ định
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] Đã đóng vị thế {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Đã đóng: {len(closed)}, Thất bại: {len(failed)}")

    finally:
        await account.channel.close()

# Đóng tất cả vị thế EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Đóng lệnh với cơ chế thử lại và error-handling

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Trước khi gửi lại request đóng, xác nhận vị thế vẫn đang mở
            # (tránh xử lý ticket đã đóng hoặc không còn hợp lệ).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Vị thế #{ticket} không còn mở; không cần đóng.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Cho phép slippage cao hơn khi thử lại
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Đã đóng vị thế ở lần thử {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Mã: {result.returned_code}")
                    print(f"  Mô tả: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Sẽ thử lại sau 1 giây...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Không đóng được vị thế sau {max_retries} lần thử")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Xem thêm

* [OrderSend](./order_send.md) - Mở vị thế
* [OrderModify](./order_modify.md) - Sửa vị thế/lệnh
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Lấy các vị thế đang mở
