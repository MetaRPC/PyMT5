# Stream sự kiện giao dịch

> **Request:** Đăng ký nhận sự kiện giao dịch theo thời gian thực (lịch sử kiểm tra chi tiết).

**Thông tin API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.SubscriptionService`
* **Định nghĩa proto:** `OnTradeTransaction` (được định nghĩa trong `mt5-term-api-subscriptions.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.SubscriptionService`
* **Phương thức:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Client cấp thấp (được tạo tự động):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đăng ký nhận event transaction giao dịch theo thời gian thực.

        Yields:
            OnTradeTransactionData: Dữ liệu transaction giao dịch.
        """
```

**Thông điệp request:**

```protobuf
message OnTradeTransactionRequest {
  // Không có tham số - đăng ký nhận tất cả transaction giao dịch
}
```

## 💬 Tóm tắt nhanh

* **Chức năng.** Stream sự kiện giao dịch chi tiết theo thời gian thực (đầy đủ nhất).
* **Vì sao cần dùng.** Lưu đầy đủ lịch sử kiểm tra, ghi nhật ký giao dịch chi tiết và xác minh giao dịch.
* **Hướng theo sự kiện.** Dữ liệu được cập nhật ngay khi phát sinh sự kiện giao dịch.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Tạo nhật ký kiểm tra giao dịch đầy đủ
* Theo dõi chi tiết vòng đời giao dịch
* Giám sát kỹ các thay đổi state của lệnh
* Xác minh việc thực hiện giao dịch
* Debug thao tác giao dịch
* Triển khai logic dựa trên giao dịch
* Tạo nhật ký giao dịch chi tiết

---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | sự kiện dùng để hủy streaming (không bắt buộc)  |

---

## ⬆️ Đầu ra - Async Generator

Trả về async generator phát ra các đối tượng `OnTradeTransactionData`.

**Các trường của OnTradeTransactionData:**

| Trường                        | Kiểu                      | Mô tả                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Loại giao dịch                     |
| `trade_transaction`           | `MqlTradeTransaction`     | Thông tin giao dịch chi tiết       |
| `trade_request`               | `MqlTradeRequest`         | Request giao dịch ban đầu            |
| `trade_result`                | `MqlTradeResult`          | Kết quả thực hiện giao dịch          |
| `account_info`                | `OnEventAccountInfo`      | State tài khoản hiện tại             |
| `terminal_instance_guid_id`   | `str`                     | ID phiên bản terminal                |

**Enum loại lệnh (SUB_ENUM_ORDER_TYPE):**

| Tên                               | Giá trị | Mô tả                              |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Lệnh thị trường BUY                  |
| `SUB_ORDER_TYPE_SELL`             | 1     | Lệnh thị trường SELL                 |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Lệnh chờ BUY LIMIT                   |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Lệnh chờ SELL LIMIT                  |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Lệnh chờ BUY STOP                    |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Lệnh chờ SELL STOP                   |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Lệnh chờ BUY STOP LIMIT              |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Lệnh chờ SELL STOP LIMIT             |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum state của lệnh (SUB_ENUM_ORDER_STATE):**

| Tên                               | Giá trị | Mô tả                              |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Đã kiểm tra nhưng lệnh chưa được chấp nhận |
| `SUB_ORDER_STATE_PLACED`          | 1     | Lệnh đã được chấp nhận               |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Lệnh bị client hủy                   |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Lệnh được khớp một phần              |
| `SUB_ORDER_STATE_FILLED`          | 4     | Lệnh đã được khớp toàn bộ            |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Lệnh bị từ chối                      |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Lệnh đã hết hạn                      |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Đang đăng ký lệnh                    |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Đang sửa lệnh                        |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Đang xóa lệnh                        |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum loại giao dịch (SUB_ENUM_DEAL_TYPE):**

| Tên                                       | Giá trị | Mô tả                              |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | giao dịch BUY                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | giao dịch SELL                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Thao tác số dư                     |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Ghi có (credit)                      |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Phí bổ sung                          |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Điều chỉnh                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Tiền thưởng                         |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Phí hoa hồng                         |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Phí hoa hồng hàng ngày              |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Phí hoa hồng hàng tháng             |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Phí hoa hồng đại lý hàng ngày        |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Phí hoa hồng đại lý hàng tháng       |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Lãi suất                             |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | giao dịch BUY đã bị hủy                   |
| `SUB_DEAL_TYPE_SELL_CANCELED`              | 14    | giao dịch SELL đã bị hủy                  |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum chiều vào/ra của giao dịch (SUB_ENUM_DEAL_ENTRY):**

| Tên                        | Giá trị | Mô tả                              |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Vào vị thế                           |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Thoát vị thế                         |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Đảo chiều vị thế                     |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum lý do phát sinh giao dịch (SUB_ENUM_DEAL_REASON):**

| Tên                                   | Giá trị | Mô tả                             |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | giao dịch được đặt từ terminal trên máy tính |
| `SUB_DEAL_REASON_MOBILE`              | 1     | giao dịch được đặt từ ứng dụng di động    |
| `SUB_DEAL_REASON_WEB`                 | 2     | giao dịch được đặt từ web terminal        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | giao dịch do Expert Advisor đặt           |
| `SUB_DEAL_REASON_SL`                  | 4     | giao dịch do SL được kích hoạt     |
| `SUB_DEAL_REASON_TP`                  | 5     | giao dịch do TP được kích hoạt   |
| `SUB_DEAL_REASON_SO`                  | 6     | giao dịch do Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | giao dịch do rollover                     |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | giao dịch do variation ký quỹ             |
| `SUB_DEAL_REASON_SPLIT`               | 9     | giao dịch do chia tách                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | giao dịch do corporate action             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**Enum thời hạn lệnh (SUB_ENUM_ORDER_TYPE_TIME):**

| Tên                            | Giá trị | Mô tả                              |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Có hiệu lực đến khi bị hủy            |
| `SUB_ORDER_TIME_DAY`           | 1     | Có hiệu lực đến hết ngày giao dịch hiện tại |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Có hiệu lực đến ngày giờ chỉ định     |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Có hiệu lực đến ngày chỉ định         |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum cách khớp lệnh (SUB_ENUM_ORDER_TYPE_FILLING):**

| Tên                          | Giá trị | Mô tả                              |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Khớp toàn bộ hoặc hủy                |
| `SUB_ORDER_FILLING_IOC`      | 1     | Khớp ngay hoặc hủy                   |
| `SUB_ORDER_FILLING_BOC`      | 2     | Đưa vào sổ lệnh hoặc hủy              |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Giữ lại phần khối lượng chưa khớp     |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum lý do đặt lệnh (SUB_ENUM_ORDER_REASON):**

| Tên                          | Giá trị | Mô tả                              |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Đặt lệnh từ terminal trên máy tính   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Đặt lệnh từ ứng dụng di động         |
| `SUB_ORDER_REASON_WEB`       | 3     | Đặt lệnh từ web terminal             |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Đặt lệnh bằng Expert Advisor         |
| `SUB_ORDER_REASON_SL`        | 5     | Lệnh được kích hoạt bởi SL    |
| `SUB_ORDER_REASON_TP`        | 6     | Lệnh được kích hoạt bởi TP  |
| `SUB_ORDER_REASON_SO`        | 7     | Lệnh được kích hoạt bởi Stop Out     |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum loại vị thế (SUB_ENUM_POSITION_TYPE):**

| Tên                        | Giá trị | Mô tả                              |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Vị thế BUY                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Vị thế SELL                          |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum lý do tạo vị thế (SUB_ENUM_POSITION_REASON):**

| Tên                            | Giá trị | Mô tả                              |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Vị thế từ terminal trên máy tính     |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Vị thế từ ứng dụng di động           |
| `SUB_POSITION_REASON_WEB`       | 3     | Vị thế từ web terminal               |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Vị thế do Expert Advisor tạo         |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Các trường của MqlTradeTransaction (danh sách rút gọn):**

| Trường                     | Kiểu     | Mô tả                                     |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Mã ticket giao dịch                              |
| `order_ticket`             | `uint64` | Mã ticket lệnh                              |
| `symbol`                   | `string` | mã giao dịch                         |
| `type`                     | `enum`   | Loại giao dịch                         |
| `order_type`               | `enum`   | Loại lệnh (market, limit, stop, v.v.)    |
| `order_state`              | `enum`   | State của lệnh (started, placed, v.v.)   |
| `deal_type`                | `enum`   | Loại giao dịch (BUY, SELL)                    |
| `order_time_type`          | `enum`   | Thời hạn lệnh (GTC, DAY, v.v.)           |
| `price`                    | `double` | Giá                                      |
| `price_stop_loss`          | `double` | Giá SL                            |
| `price_take_profit`        | `double` | Giá TP                          |
| `volume`                   | `double` | Khối lượng                               |
| `position_ticket`          | `uint64` | Mã ticket vị thế                            |

**Các trường của MqlTradeRequest:**

| Trường        | Kiểu     | Mô tả                                     |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Loại thao tác giao dịch                   |
| `magic`       | `uint64` | ID Expert Advisor                        |
| `order`       | `uint64` | Mã ticket lệnh                              |
| `symbol`      | `string` | mã giao dịch                         |
| `volume`      | `double` | Khối lượng yêu cầu                       |
| `price`       | `double` | Giá                                      |

**Các trường của MqlTradeResult:**

| Trường                         | Kiểu     | Mô tả                                     |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Mã trả về nội bộ                         |
| `trade_return_code`            | `uint32` | Mã trả về của thao tác                   |
| `deal_ticket`                  | `uint64` | Mã ticket giao dịch                              |
| `order_ticket`                 | `uint64` | Mã ticket lệnh                              |
| `deal_volume`                  | `double` | Khối lượng giao dịch                          |
| `deal_price`                   | `double` | Giá giao dịch                                 |
| `current_bid`                  | `double` | Giá Bid hiện tại                         |
| `current_ask`                  | `double` | Giá Ask hiện tại                         |
| `broker_comment_to_operation`  | `string` | Ghi chú của nhà môi giới                       |
| `terminal_dispatch_request_id` | `uint32` | ID request của terminal                  |
| `return_code_external`         | `int32`  | Mã trả về bên ngoài (từ nhà môi giới)          |

---


## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OnTradeTransaction - Cách hoạt động](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức streaming của `MT5Account` có cơ chế xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_stream_with_reconnect`.
* **Async generator:** Phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **Chi tiết nhất:** Đây là stream giao dịch đầy đủ nhất, bao gồm toàn bộ dữ liệu request/result.
* **Không có tham số:** Tự động đăng ký nhận TẤT CẢ giao dịch.
* **Hướng theo sự kiện:** Bản cập nhật đến ngay khi giao dịch xảy ra, không theo chu kỳ.
* **Đầy đủ vòng đời:** Theo dõi việc đặt, sửa, thực hiện và hủy lệnh.
* **Bao gồm cả lỗi:** Nhận sự kiện cho cả giao dịch thành công lẫn thất bại.
* **Tốn tài nguyên:** Đây là stream chi tiết nhất; nếu không cần mức chi tiết này, hãy dùng `on_trade`.

---

## 🔗 Ví dụ sử dụng

### 1) Theo dõi giao dịch cơ bản

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   Loại: {tx.type}")
            print(f"   mã giao dịch: {tx.symbol}")
            print(f"   Lệnh: #{tx.order_ticket}")
            print(f"   Giao dịch: #{tx.deal_ticket}")
            print(f"   Vị thế: #{tx.position_ticket}")
            print(f"   Giá: {tx.price}")
            print(f"   Khối lượng: {tx.volume}")
            print(f"   State lệnh: {tx.order_state}")

            # Hiển thị request nếu có
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Request:")
                print(f"     mã giao dịch: {req.symbol}")
                print(f"     Khối lượng: {req.volume}")
                print(f"     Giá: {req.price}")

            # Hiển thị kết quả nếu có
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Kết quả:")
                print(f"     Mã trả về: {res.trade_return_code}")
                print(f"     Ghi chú: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nĐang dừng theo dõi giao dịch...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Nhật ký kiểm tra giao dịch đầy đủ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Ghi vào nhật ký kiểm tra
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Đã ghi giao dịch: "
                      f"Lệnh #{tx.order_ticket}, Mã ticket giao dịch #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nĐang dừng nhật ký kiểm tra...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Theo dõi vòng đời lệnh

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> danh sách state

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Theo dõi thay đổi state của lệnh
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Lệnh #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Loại: {state['type']}, "
                          f"Giá: {state['price']}")

    except KeyboardInterrupt:
        print("\nĐang dừng theo dõi vòng đời lệnh...")
        print(f"\nĐã theo dõi {len(order_states)} lệnh")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Theo dõi giao dịch thất bại

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Kiểm tra giao dịch thất bại
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Không phải DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   Mã trả về: {res.trade_return_code}")
                print(f"   Ghi chú: {res.broker_comment_to_operation}")
                print(f"   mã giao dịch: {tx.symbol}")
                print(f"   Lệnh: #{tx.order_ticket}")
                print(f"   Khối lượng yêu cầu: {tx.volume}")
                print(f"   Giá: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Request ban đầu:")
                    print(f"     Action: {req.action}")
                    print(f"     mã giao dịch: {req.symbol}")
                    print(f"     Khối lượng: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nĐang dừng theo dõi. Tổng số thất bại: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Thu thập thống kê giao dịch

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Kiểm tra thành công/thất bại
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # In thống kê
        print("\n" + "=" * 70)
        print("BÁO CÁO THỐNG KÊ giao dịch")
        print("=" * 70)
        print(f"Tổng số giao dịch: {stats['total_transactions']:>6,}")
        print(f"Thành công:          {stats['successful']:>6,}")
        print(f"Thất bại:             {stats['failed']:>6,}")

        print("\nTheo loại:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Loại {tx_type}: {count:>6,}")

        print("\nTheo state:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  State {state}: {count:>6,}")

        print("\nTheo mã giao dịch:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Thu thập thống kê trong 5 phút
asyncio.run(collect_transaction_stats(300))
```

### 6) Nhật ký giao dịch theo thời gian thực

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Tạo mục nhật ký
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Thêm thông tin kết quả nếu có
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Thêm số dư tài khoản
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Hiển thị mục nhật ký
            print(f"\n{'=' * 70}")
            print(f"MỤC NHẬT KÝ #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Thời gian:  {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"mã giao dịch:     {entry['symbol']}")
            print(f"Loại:       {entry['type']}")
            print(f"Lệnh:       #{entry['order_ticket']}")
            print(f"Giao dịch:       #{entry['deal_ticket']}")
            print(f"Vị thế:     #{entry['position_ticket']}")
            print(f"Giá:        {entry['price']}")
            print(f"Khối lượng: {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"State:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"số dư:    ${entry['balance']:.2f}")
                print(f"vốn chủ sở hữu:     ${entry['equity']:.2f}")

            # Lưu nhật ký định kỳ
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] Đã ghi {len(journal_entries)} mục vào nhật ký")

    except KeyboardInterrupt:
        print(f"\n\nĐang dừng nhật ký. Tổng số mục: {len(journal_entries)}")

        # Xuất nhật ký
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  Time: {entry['timestamp']}\n")
                f.write(f"  Symbol: {entry['symbol']}\n")
                f.write(f"  Order: #{entry['order_ticket']}\n")
                f.write(f"  Price: {entry['price']}\n")
                f.write("\n")

        print(f"Đã xuất nhật ký ra trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Xem thêm

* [OnTrade](./on_trade.md) - Stream sự kiện giao dịch đơn giản hơn, ít chi tiết hơn
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Gửi yêu cầu giao dịch
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Kiểm tra lệnh trước khi gửi
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Lấy lịch sử lệnh
