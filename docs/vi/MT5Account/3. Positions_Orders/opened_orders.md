# Lấy các lệnh và vị thế hiện đang mở

> **Yêu cầu:** lấy bản tổng hợp đầy đủ thông tin của tất cả lệnh và vị thế hiện đang mở.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.opened_orders(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `OpenedOrders` (được định nghĩa trong `mt5-term-api-account-helper.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **phương thức:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy đầy đủ thông tin về tất cả lệnh chờ và vị thế đang mở.
* **Dùng để làm gì.** Xem toàn bộ trạng thái giao dịch hiện tại cùng thông tin chi tiết của lệnh/vị thế.
* **Khi nào nên dùng.** Dùng khi cần thông tin đầy đủ. Chỉ cần số lượng thì dùng `positions_total()`, chỉ cần ID ticket thì dùng `opened_orders_tickets()`.

---

## 🎯 Mục đích

Dùng phương thức này để lấy thông tin chi tiết về các lệnh và vị thế hiện tại:

* Lấy tất cả lệnh chờ (Buy Limit, Sell Stop, v.v.)
* Lấy tất cả vị thế đang mở (BUY/SELL cùng P/L)
* Theo dõi trạng thái giao dịch hiện tại
* Xây dựng logic quản lý vị thế
* Hiển thị lệnh/vị thế hiện tại trên giao diện
* Tính tổng mức độ tiếp xúc thị trường

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [opened_orders - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Chữ ký phương thức

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Thông điệp request:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Thông điệp reply:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Đầu vào

| Tham số       | Kiểu                              | Mô tả                                                  |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Cách sắp xếp lệnh (theo thời gian hoặc ID ticket) |
| `deadline`    | `datetime` (không bắt buộc)       | Thời hạn cho lời gọi gRPC (thời gian UTC)             |
| `cancellation_event` | `asyncio.Event` (không bắt buộc) | Event dùng để hủy thao tác                    |

**Các tùy chọn deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Có chế độ sắp xếp và deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Sắp xếp mặc định (theo thời điểm mở tăng dần)
data = await account.opened_orders()
```

---

## ⬆️ Đầu ra - `OpenedOrdersData`

| Trường            | Kiểu                        | Kiểu Python              | Mô tả                                    |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Danh sách lệnh chờ                       |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Danh sách vị thế đang mở                 |

**Giá trị trả về:** phương thức trả về đối tượng `OpenedOrdersData`, trong đó có thể truy cập hai danh sách thông qua các thuộc tính.

### `OpenedOrderInfo` (phần tử của `opened_orders`) — lệnh chờ

| Trường                 | Kiểu                          | Mô tả                                                  |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Vị trí bắt đầu từ 0 trong danh sách kết quả            |
| `ticket`               | `uint64`                      | Ticket của lệnh (ID duy nhất)                          |
| `price_current`        | `double`                      | Giá thị trường hiện tại                                |
| `price_open`           | `double`                      | Giá đặt/giá mở của lệnh                                 |
| `stop_limit`           | `double`                      | Giá kích hoạt stop-limit                               |
| `stop_loss`            | `double`                      | Giá Stop Loss                                          |
| `take_profit`          | `double`                      | Giá Take lợi nhuận                                        |
| `volume_current`       | `double`                      | Khối lượng lot còn lại (chưa khớp)                     |
| `volume_initial`       | `double`                      | Khối lượng lot ban đầu                                 |
| `magic_number`         | `int64`                       | Magic number của Expert Advisor                       |
| `reason`               | `int32`                       | Mã lý do tạo lệnh                                      |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Loại lệnh (BUY/SELL/LIMIT/STOP/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Trạng thái lệnh (đã đặt/đã khớp/…)                    |
| `time_expiration`      | `Timestamp`                   | Thời điểm hết hạn (giờ máy chủ)                         |
| `time_setup`           | `Timestamp`                   | Thời điểm đặt lệnh (giờ máy chủ)                        |
| `time_done`            | `Timestamp`                   | Thời điểm khớp/hủy lệnh (giờ máy chủ)                  |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Chính sách khớp lệnh                                   |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Chính sách thời hạn                                    |
| `position_id`          | `int64`                       | ID vị thế mà lệnh này thuộc về                         |
| `position_by_id`       | `int64`                       | ID vị thế đối ứng (dùng cho lệnh đóng vị thế đối ứng)  |
| `symbol`               | `string`                      | mã giao dịch giao dịch                                       |
| `external_id`          | `string`                      | ID bên ngoài do nhà môi giới cung cấp                        |
| `comment`              | `string`                      | Ghi chú của lệnh                                       |
| `account_login`        | `int64`                       | Login tài khoản (chủ sở hữu)                           |
| `time_expiration_utc`  | `Timestamp`                   | Thời điểm hết hạn (UTC)                                |
| `time_setup_utc`       | `Timestamp`                   | Thời điểm đặt lệnh (UTC)                               |
| `time_done_utc`        | `Timestamp`                   | Thời điểm khớp/hủy lệnh (UTC)                          |

### `PositionInfo` (phần tử của `position_infos`) — vị thế đang mở

| Trường                  | Kiểu                        | Mô tả                                      |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Vị trí bắt đầu từ 0 trong danh sách kết quả  |
| `ticket`                | `uint64`                    | Ticket vị thế (ID duy nhất)                  |
| `open_time`             | `Timestamp`                 | Thời điểm mở vị thế (giờ máy chủ)             |
| `volume`                | `double`                    | Khối lượng vị thế tính bằng lot              |
| `price_open`            | `double`                    | Giá mở                                       |
| `stop_loss`             | `double`                    | Giá Stop Loss                                |
| `take_profit`           | `double`                    | Giá Take lợi nhuận                              |
| `price_current`         | `double`                    | Giá thị trường hiện tại                      |
| `swap`                  | `double`                    | Swap đã tích lũy                             |
| `profit`                | `double`                    | Lãi/lỗ thả nổi hiện tại                      |
| `last_update_time`      | `Timestamp`                 | Thời điểm cập nhật gần nhất (giờ máy chủ)     |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Loại vị thế (BUY/SELL)                       |
| `magic_number`          | `int64`                     | Magic number của Expert Advisor             |
| `identifier`            | `int64`                     | Mã định danh vị thế                          |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Lý do mở vị thế                              |
| `symbol`                | `string`                    | mã giao dịch giao dịch                             |
| `comment`               | `string`                    | Ghi chú của vị thế                           |
| `external_id`           | `string`                    | ID bên ngoài do nhà môi giới cung cấp              |
| `position_commission`   | `double`                    | Hoa hồng của vị thế                          |
| `account_login`         | `int64`                      | Login tài khoản (chủ sở hữu)                 |
| `open_time_utc`         | `Timestamp`                 | Thời điểm mở vị thế (UTC)                    |
| `last_update_time_utc`  | `Timestamp`                 | Thời điểm cập nhật gần nhất (UTC)            |

---

## 🧱 Enum liên quan (trong proto)

> **Lưu ý:** Trong code Python, có thể dùng enum từ module account_helper_pb2. phương thức này sử dụng **7 enum** với tổng cộng **40 hằng số**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sắp xếp theo thời điểm mở (cũ nhất trước) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sắp xếp theo thời điểm mở (mới nhất trước) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sắp xếp theo ID ticket (tăng dần) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sắp xếp theo ID ticket (giảm dần) |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (cho trường `OpenedOrderInfo.type`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Lệnh BUY thị trường (vị thế mua) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Lệnh SELL thị trường (vị thế bán) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Lệnh chờ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Lệnh chờ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Lệnh chờ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Lệnh chờ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Lệnh Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Lệnh Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Lệnh đóng vị thế bằng vị thế đối ứng |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra loại lệnh
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Lệnh Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (cho trường `OpenedOrderInfo.state`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Lệnh đã được kiểm tra nhưng nhà môi giới chưa chấp nhận |
| `BMT5_ORDER_STATE_PLACED` | 1 | Lệnh đã được chấp nhận |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Lệnh đã bị client hủy |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Lệnh đã khớp một phần |
| `BMT5_ORDER_STATE_FILLED` | 4 | Lệnh đã khớp hoàn toàn |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Lệnh bị từ chối |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Lệnh đã hết hạn |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Lệnh đang được đăng ký (đưa vào hệ thống giao dịch) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Lệnh đang được sửa (thay đổi tham số) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Lệnh đang bị xóa khỏi hệ thống giao dịch |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra trạng thái lệnh
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Lệnh {order.ticket} đang hoạt động")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (cho trường `OpenedOrderInfo.type_filling`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Khớp toàn bộ hoặc hủy (Fill or Kill) |
| `BMT5_ORDER_FILLING_IOC` | 1 | Khớp ngay phần có thể hoặc hủy (Immediate or Cancel) |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Chế độ khớp Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Đưa vào sổ lệnh hoặc hủy (Book or Cancel) |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra kiểu khớp lệnh
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Lệnh {order.ticket} dùng chế độ Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (cho trường `OpenedOrderInfo.type_time`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Có hiệu lực đến khi bị hủy (Good Till Cancelled) |
| `BMT5_ORDER_TIME_DAY` | 1 | Có hiệu lực đến hết ngày (Good Till Day) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Có hiệu lực đến thời điểm đã chỉ định |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Có hiệu lực đến hết ngày đã chỉ định |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra kiểu thời hạn
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Lệnh {order.ticket} có hiệu lực đến khi bị hủy")
```

### `BMT5_ENUM_POSITION_TYPE` (cho trường `PositionInfo.type`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Vị thế BUY (mua) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Vị thế SELL (bán) |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra loại vị thế
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Vị thế mua: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (cho trường `PositionInfo.reason`)

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Vị thế được client mở thủ công |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Vị thế được mở qua ứng dụng di động |
| `BMT5_POSITION_REASON_WEB` | 2 | Vị thế được mở qua nền tảng web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Vị thế được mở bởi Expert Advisor |
| `ORDER_REASON_SL` | 4 | Vị thế đóng do Stop Loss |
| `ORDER_REASON_TP` | 5 | Vị thế đóng do Take lợi nhuận |
| `ORDER_REASON_SO` | 6 | Vị thế đóng do Stop Out |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra lý do mở vị thế
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Vị thế {pos.ticket} được mở bởi EA")
```

---

## 🧩 Ghi chú và mẹo

* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ trước lỗi gRPC tạm thời và tự kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ hết thời gian chờ).
* **Hai danh sách riêng:** Lệnh và vị thế được trả về trong hai danh sách riêng; hãy kiểm tra cả hai.
* **Cần kết nối trước:** Phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước khi dùng phương thức này.
* **Đầy đủ thông tin:** phương thức này trả về chi tiết lệnh/vị thế; dùng `opened_orders_tickets()` nếu muốn dữ liệu gọn hơn.
* **An toàn khi chạy đồng thời:** Có thể gọi các phương thức async đồng thời từ nhiều asyncio task.
* **Xử lý UUID:** Nếu không cung cấp, máy chủ tự tạo UUID cho phiên terminal. Để chủ động chỉ định (ví dụ khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy tất cả lệnh và vị thế đang mở

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Số lệnh chờ: {len(data.opened_orders)}")
        print(f"Số vị thế đang mở: {len(data.position_infos)}")

        # Hiển thị các vị thế
        for pos in data.position_infos:
            print(f"Vị thế #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lot @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Hiển thị các lệnh
        for order in data.opened_orders:
            print(f"Lệnh #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lot @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Đếm riêng số lệnh và vị thế

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Tóm tắt các lệnh và vị thế đang mở"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Số lệnh chờ: {summary['orders_count']}")
    print(f"[OK] Số vị thế đang mở: {summary['positions_count']}")
    print(f"[OK] Tổng cộng: {summary['total_count']}")

    return summary

# Cách dùng:
summary = await get_opened_summary(account)
```

### 3) Tính tổng P/L thả nổi

```python
async def get_total_profit(account: MT5Account) -> float:
    """Tính tổng lãi/lỗ thả nổi của tất cả vị thế"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Tổng P/L thả nổi: ${total_profit:+.2f}")
    return total_profit

# Cách dùng:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Tài khoản đang lỗ: ${profit:.2f}")
```

### 4) Tìm vị thế theo mã giao dịch

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Lấy tất cả vị thế đang mở của mã giao dịch cụ thể"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Tìm thấy {len(positions)} vị thế của {symbol}")
    return positions

# Cách dùng:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lot, P/L: ${pos.profit:.2f}")
```

### 5) Hiển thị chi tiết vị thế

```python
async def display_positions(account: MT5Account):
    """Hiển thị tất cả vị thế với định dạng dễ đọc"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Không có vị thế nào đang mở")
        return

    print(f"\n{'='*80}")
    print(f"VỊ THẾ ĐANG MỞ ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Mã giao dịch':<12} {'Khối lượng':<8} {'Giá mở':<10} {'Hiện tại':<10} {'Lợi nhuận':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TỔNG:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Cách dùng:
await display_positions(account)
```

### 6) Theo dõi lệnh/vị thế mới

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Theo dõi thay đổi của lệnh/vị thế"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Thu thập tất cả ticket hiện tại
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Phát hiện mục mới
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} mới: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} đã đóng: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_opened(account, interval=5.0)
```

### 7) Lấy vị thế được sắp xếp theo lợi nhuận

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Lấy các vị thế có kết quả kém nhất"""
    data = await account.opened_orders()

    # Sắp xếp theo lợi nhuận (kém nhất trước)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n{limit} vị thế có kết quả kém nhất:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Cách dùng:
worst = await get_worst_positions(account, limit=5)
```

### 8) Kiểm tra mã giao dịch có vị thế đang mở hay không

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Kiểm tra mã giao dịch có vị thế đang mở hay không"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Tìm thấy vị thế của {symbol}")
    else:
        print(f"[INFO] Không có vị thế của {symbol}")

    return has_pos

# Cách dùng:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Có thể mở vị thế EURUSD mới")
```

---

## Cách dùng thường gặp

### Tra cứu nhanh vị thế

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Tìm vị thế cụ thể theo ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Tính mức độ tiếp xúc theo mã giao dịch

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Tính tổng khối lượng của từng mã giao dịch"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Xem thêm

* [positions_total](./positions_total.md) - Chỉ lấy số lượng (nhanh hơn)
* [opened_orders_tickets](./opened_orders_tickets.md) - Chỉ lấy ID ticket
* [positions_history](./positions_history.md) - Lấy các vị thế đã đóng trong lịch sử
* [order_history](./order_history.md) - Lấy lệnh trong lịch sử
