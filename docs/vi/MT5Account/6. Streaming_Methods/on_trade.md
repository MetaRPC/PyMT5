# Stream sự kiện giao dịch

> **Request:** Đăng ký nhận mọi sự kiện liên quan đến giao dịch: lệnh, giao dịch và vị thế.

**Thông tin API:**

* **Python API:** `MT5Account.on_trade(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.SubscriptionService`
* **Định nghĩa proto:** `OnTrade` (được định nghĩa trong `mt5-term-api-subscriptions.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.SubscriptionService`
* **Phương thức:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Client cấp thấp (được tạo tự động):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Đăng ký nhận mọi event liên quan đến giao dịch: lệnh, deal và vị thế.

        Yields:
            OnTradeData: Dữ liệu event giao dịch.
        """
```

**Thông điệp request:**

```protobuf
message OnTradeRequest {
  // Không có tham số - đăng ký nhận tất cả event giao dịch
}
```

## 💬 Tóm tắt nhanh

* **Chức năng.** Stream theo thời gian thực của mọi hoạt động giao dịch trên tài khoản.
* **Vì sao cần dùng.** Theo dõi giao dịch, phát hiện thay đổi vị thế và giám sát việc khớp lệnh.
* **Hướng theo sự kiện.** Dữ liệu được cập nhật ngay khi có sự kiện giao dịch.

---

## 🎯 Mục đích

Dùng phương thức này để:

* Theo dõi mọi hoạt động giao dịch theo thời gian thực
* Phát hiện khi vị thế được mở hoặc đóng
* Theo dõi vòng đời của lệnh chờ
* Xây dựng hệ thống ghi nhật ký sự kiện giao dịch
* Triển khai thông báo giao dịch
* Đồng bộ state cục bộ với MT5


---

## 🔽 Đầu vào

| Tham số              | Kiểu                           | Mô tả                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | sự kiện dùng để hủy streaming (không bắt buộc)  |

---

## ⬆️ Đầu ra - Async Generator

Trả về async generator phát ra các đối tượng `OnTradeData`.

**Các trường của OnTradeData:**

| Trường                        | Kiểu                      | Mô tả                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Loại sự kiện                           |
| `event_data`                  | `OnTradeEventData`        | Thông tin sự kiện chi tiết             |
| `account_info`                | `OnEventAccountInfo`      | State tài khoản hiện tại             |
| `terminal_instance_guid_id`   | `str`                     | ID phiên bản terminal                |

**Các trường của OnTradeEventData (đều là danh sách):**

| Trường                        | Kiểu                              | Mô tả                                |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Các lệnh chờ mới được tạo             |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Các lệnh chờ đã bị xóa                |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Các lệnh có thay đổi state            |
| `new_positions`               | `repeated OnTradePositionInfo`    | Các vị thế mới được mở                |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Các vị thế đã đóng                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Các vị thế đã được sửa                |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Các lệnh mới trong lịch sử            |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Các lệnh đã bị xóa khỏi lịch sử       |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Các lệnh lịch sử đã cập nhật         |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Các giao dịch mới trong lịch sử            |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Các giao dịch đã bị xóa khỏi lịch sử       |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Các giao dịch lịch sử đã cập nhật         |

**Cấu trúc và cách dùng ENUM:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Loại nhóm event
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Dùng: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Dùng: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Dùng: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Dùng: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Dùng: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Dùng: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Dùng: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Dùng: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum loại nhóm sự kiện (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

Được dùng trong trường `OnTradeData.type`:

| Tên            | Giá trị | Mô tả                               |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | sự kiện lãi/lỗ lệnh                    |
| `OrderUpdate`  | 1     | sự kiện cập nhật lệnh                  |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enum được dùng trong các cấu trúc lồng nhau:**

Các enum sau được dùng trong những kiểu message lồng bên trong `OnTradeEventData`:

| Cấu trúc lồng                 | Các trường sử dụng                               | Enum được dùng                                                                                                  |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum loại vị thế (SUB_ENUM_POSITION_TYPE):**

| Tên                        | Giá trị | Mô tả                               |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Vị thế BUY                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Vị thế SELL                          |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum lý do tạo vị thế (SUB_ENUM_POSITION_REASON):**

| Tên                            | Giá trị | Mô tả                               |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Mở vị thế từ terminal trên máy tính  |
| `SUB_POSITION_REASON_MOBILE`   | 1     | Mở vị thế từ ứng dụng di động        |
| `SUB_POSITION_REASON_WEB`      | 2     | Mở vị thế từ web terminal            |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Mở vị thế bằng Expert Advisor        |
| `SUB_POSITION_REASON_SL`       | 4     | Đóng vị thế do SL             |
| `SUB_POSITION_REASON_TP`       | 5     | Đóng vị thế do TP           |
| `SUB_POSITION_REASON_SO`       | 6     | Đóng vị thế do Stop Out              |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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

**Enum trạng thái lệnh (SUB_ENUM_ORDER_STATE):**

| Tên                               | Giá trị | Mô tả                              |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Đã kiểm tra lệnh nhưng chưa được chấp nhận |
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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum loại giao dịch (SUB_ENUM_DEAL_TYPE):**

| Tên                                   | Giá trị | Mô tả                              |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | giao dịch BUY                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | giao dịch SELL                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Thao tác số dư                     |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Thao tác ghi có (credit)                      |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Phí bổ sung                          |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Điều chỉnh                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Tiền thưởng                         |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Phí hoa hồng                         |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**Enum chiều vào/ra của giao dịch (SUB_ENUM_DEAL_ENTRY):**

| Tên                        | Giá trị | Mô tả                              |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Vào thị trường                       |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Thoát khỏi thị trường                |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Đảo chiều                            |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Đóng bằng vị thế đối ứng             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum lý do phát sinh giao dịch (SUB_ENUM_DEAL_REASON):**

| Tên                                  | Giá trị | Mô tả                             |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | giao dịch từ terminal trên máy tính       |
| `SUB_DEAL_REASON_MOBILE`             | 1     | giao dịch từ ứng dụng di động             |
| `SUB_DEAL_REASON_WEB`                | 2     | giao dịch từ web terminal                 |
| `SUB_DEAL_REASON_EXPERT`             | 3     | giao dịch do Expert Advisor tạo           |
| `SUB_DEAL_REASON_SL`                 | 4     | giao dịch do SL                    |
| `SUB_DEAL_REASON_TP`                 | 5     | giao dịch do TP                  |
| `SUB_DEAL_REASON_SO`                 | 6     | giao dịch do Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | giao dịch do rollover                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | giao dịch do variation ký quỹ             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | giao dịch do chia tách                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | giao dịch do corporate action             |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy xem:
**[OnTrade - Cách hoạt động](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Các phương thức streaming của `MT5Account` có cơ chế xử lý lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_stream_with_reconnect`.
* **Async generator:** Phương thức trả về async generator; dùng `async for` để nhận dữ liệu.
* **Không có tham số:** Stream tự động đăng ký nhận TẤT CẢ sự kiện giao dịch.
* **Bao quát:** Theo dõi lệnh, vị thế và giao dịch, cả hiện tại lẫn trong lịch sử.
* **Hướng theo sự kiện:** Bản cập nhật đến ngay khi sự kiện xảy ra, không theo chu kỳ.
* **Nhiều danh sách:** Mỗi lần cập nhật có thể chứa đồng thời nhiều loại sự kiện.
* **Quản lý tài nguyên:** Luôn hủy stream khi dùng xong để giải phóng tài nguyên.

---

## 🔗 Ví dụ sử dụng

### 1) Theo dõi mọi sự kiện giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Vị thế mới
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] Vị thế mới #{pos.index}")

            # Vị thế đã đóng
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] Vị thế đã đóng #{pos.index}")

            # Vị thế đã cập nhật
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] Vị thế đã cập nhật #{pos.index}")

            # Lệnh chờ mới
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] Lệnh mới #{order.index}")

            # Lệnh chờ đã bị xóa
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] Lệnh đã xóa #{order.index}")

            # Thông tin tài khoản
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] số dư: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Đang dừng theo dõi giao dịch...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Ghi nhật ký sự kiện giao dịch

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Ghi lại vị thế mới
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Chỉ số: {pos.index}")

            # Ghi lại vị thế đã đóng
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Chỉ số: {pos.index}")

            # Ghi lại vị thế đã cập nhật
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Chỉ số: {pos.index}")

            # Ghi lại lệnh chờ mới
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Chỉ số: {order.index}")

            # Ghi lại thay đổi state của lệnh
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Chỉ số: {order.index}")

            # Ghi lại giao dịch mới
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Chỉ số: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Tổng số sự kiện đã ghi: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nĐang dừng logger. Tổng số sự kiện: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Theo dõi vị thế được mở/đóng

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Theo dõi vị thế mới
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] Vị thế #{pos.index}")
                print(f"   Đang hoạt động: {len(active_positions)}, "
                      f"Tổng số đã mở: {total_opened}")

            # Theo dõi vị thế đã đóng
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] Vị thế #{pos.index}")
                print(f"   Đang hoạt động: {len(active_positions)}, "
                      f"Tổng số đã đóng: {total_closed}")

            # Hiển thị state hiện tại
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] State hiện tại:")
                print(f"   Vị thế đang hoạt động: {len(active_positions)}")
                print(f"   Tổng số đã mở: {total_opened}")
                print(f"   Tổng số đã đóng: {total_closed}")
                print(f"   Tỷ lệ thắng: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nĐang dừng theo dõi...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Thông báo giao dịch theo thời gian thực

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Thông báo khi có vị thế mới
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] Đã mở {count} vị thế mới")

                if trade_data.account_info:
                    print(f"   số dư hiện tại: ${trade_data.account_info.balance:.2f}")
                    print(f"   vốn chủ sở hữu hiện tại: ${trade_data.account_info.equity:.2f}")

            # Thông báo khi vị thế đóng
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] Đã đóng {count} vị thế")

                if trade_data.account_info:
                    print(f"   số dư hiện tại: ${trade_data.account_info.balance:.2f}")
                    print(f"   Tổng lãi/lỗ: ${trade_data.account_info.profit:.2f}")

            # Thông báo khi có lệnh chờ
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] Đã tạo {count} lệnh chờ")

            # Thông báo khi lệnh được thực hiện
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} lệnh chờ đã được thực hiện/hủy")

    except KeyboardInterrupt:
        print("\nĐang dừng thông báo...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Thu thập thống kê giao dịch

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # In thống kê cuối cùng
        print("\n" + "=" * 60)
        print("BÁO CÁO THỐNG KÊ GIAO DỊCH")
        print("=" * 60)
        print(f"Vị thế đã mở:          {stats['positions_opened']:>6,}")
        print(f"Vị thế đã đóng:        {stats['positions_closed']:>6,}")
        print(f"Vị thế đã sửa:         {stats['positions_modified']:>6,}")
        print(f"Lệnh đã tạo:           {stats['orders_created']:>6,}")
        print(f"Lệnh đã xóa:           {stats['orders_removed']:>6,}")
        print(f"giao dịch đã thực hiện:     {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Thu thập thống kê trong 5 phút
asyncio.run(collect_trade_statistics(300))
```

### 6) Đồng bộ giao dịch theo thời gian thực

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> dữ liệu vị thế
        self.orders = {}     # index -> dữ liệu lệnh

    async def sync_trades(self, account):
        """Đồng bộ state cục bộ với tài khoản MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Đồng bộ vị thế
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Đã thêm vị thế #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Đã xóa vị thế #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Cập nhật dữ liệu vị thế
                    print(f"[SYNC] Đã cập nhật vị thế #{pos.index}")

            # Đồng bộ lệnh
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Đã thêm lệnh #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Đã xóa lệnh #{order.index}")

            # Hiển thị state hiện tại
            print(f"\n[STATE] State cục bộ: {len(self.positions)} vị thế, "
                  f"{len(self.orders)} lệnh\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nĐang dừng bộ đồng bộ...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Xem thêm

* [OnTradeTransaction](./on_trade_transaction.md) - sự kiện giao dịch chi tiết hơn
* [OnPositionProfit](./on_position_profit.md) - Stream cập nhật lãi/lỗ vị thế
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Lấy bản chụp nhanh vị thế hiện tại
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Lấy lịch sử lệnh
