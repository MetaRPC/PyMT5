# Lấy lịch sử lệnh

> **Yêu cầu:** Lấy dữ liệu lệnh trong khoảng thời gian xác định, có hỗ trợ phân trang.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.order_history(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `OrderHistory` (được định nghĩa trong `mt5-term-api-account-helper.proto`)
* **Enum trong phương thức này:** 8 enum với tổng cộng 66 hằng số (1 đầu vào, 7 đầu ra)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **phương thức:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy lệnh và giao dịch trong lịch sử theo khoảng thời gian, có thể sắp xếp và phân trang.
* **Dùng để làm gì.** Phân tích lịch sử giao dịch, tính thống kê và rà soát lệnh.
* **Khi nào nên dùng.** Dùng để truy vấn lịch sử lệnh. Dùng `positions_history()` để lấy các vị thế đã đóng.

---

## 🎯 Mục đích

Dùng phương thức này để truy xuất dữ liệu giao dịch trong quá khứ:

* Lấy lệnh và giao dịch trong một khoảng ngày
* Phân tích hiệu quả giao dịch
* Tính thống kê lãi/lỗ
* Rà soát hoạt động giao dịch
* Xuất lịch sử giao dịch
* Phân trang cho bộ dữ liệu lớn

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [order_history - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Chữ ký phương thức

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Thông điệp request:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Thông điệp reply:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Đầu vào

| Tham số         | Kiểu                                 | Mô tả                                               |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (bắt buộc)                | Thời điểm bắt đầu truy vấn lịch sử (giờ máy chủ)      |
| `to_dt`         | `datetime` (bắt buộc)                | Thời điểm kết thúc truy vấn lịch sử (giờ máy chủ)     |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Cách sắp xếp (theo thời gian hoặc ID ticket)   |
| `page_number`   | `int` (không bắt buộc)               | Số trang (mặc định là 0)                             |
| `items_per_page`| `int` (không bắt buộc)               | Số mục mỗi trang (mặc định 0 = tất cả)               |
| `deadline`      | `datetime` (không bắt buộc)          | Thời hạn cho lời gọi gRPC (thời gian UTC)            |
| `cancellation_event` | `asyncio.Event` (không bắt buộc) | Event dùng để hủy thao tác                           |

**Cách dùng:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy lịch sử trong 7 ngày gần nhất
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Đầu ra - `OrdersHistoryData`

| Trường          | Kiểu                    | Kiểu Python           | Mô tả                                    |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Tổng số bản ghi (tất cả các trang)       |
| `pageNumber`    | `int32`                 | `int`                 | Số trang hiện tại                        |
| `itemsPerPage`  | `int32`                 | `int`                 | Số mục mỗi trang                         |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Danh sách bản ghi lệnh/giao dịch lịch sử |
| `next_page_token` | `string`              | `str`                 | Con trỏ trang tiếp theo (rỗng nếu là trang cuối) |

**Mỗi HistoryData gồm:**

| Trường          | Kiểu               | Mô tả                                               |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Vị trí trong danh sách kết quả                      |
| `history_order` | `OrderHistoryData` | Thông tin lệnh (nếu có)                             |
| `history_deal`  | `DealHistoryData`  | Thông tin giao dịch (nếu có)                        |

**Các trường của OrderHistoryData:**

 - `ticket` (uint64) - Số ticket của lệnh
 - `setup_time` (Timestamp) - Thời điểm tạo lệnh
 - `done_time` (Timestamp) - Thời điểm thực hiện lệnh
 - `state` (BMT5_ENUM_ORDER_STATE) - Trạng thái lệnh
 - `price_current` (double) - Giá hiện tại
 - `price_open` (double) - Giá mở lệnh
 - `stop_limit` (double) - Giá stop-limit
 - `stop_loss` (double) - Mức Stop Loss
 - `take_profit` (double) - Mức Take lợi nhuận
 - `volume_current` (double) - Khối lượng hiện tại
 - `volume_initial` (double) - Khối lượng ban đầu
 - `magic_number` (int64) - ID Expert Advisor
 - `type` (BMT5_ENUM_ORDER_TYPE) - Loại lệnh
 - `time_expiration` (Timestamp) - Thời điểm lệnh hết hạn
 - `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Kiểu khớp lệnh
 - `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Thời hạn hiệu lực của lệnh
 - `position_id` (uint64) - Ticket vị thế
 - `symbol` (string) - Tên mã giao dịch
 - `external_id` (string) - ID bên ngoài
 - `comment` (string) - Ghi chú của lệnh
 - `account_login` (int64) - Login tài khoản
 - `setup_time_utc` (Timestamp) - Thời điểm tạo lệnh (UTC)
 - `done_time_utc` (Timestamp) - Thời điểm thực hiện lệnh (UTC)
 - `time_expiration_utc` (Timestamp) - Thời điểm lệnh hết hạn (UTC)

**Các trường của DealHistoryData:**

- `ticket` (uint64) - Số ticket của giao dịch
- `profit` (double) - Lợi nhuận giao dịch
- `commission` (double) - Hoa hồng
- `fee` (double) - Phí bổ sung
- `price` (double) - Giá giao dịch
- `stop_loss` (double) - Mức Stop Loss tại thời điểm giao dịch
- `take_profit` (double) - Mức Take lợi nhuận tại thời điểm giao dịch
- `swap` (double) - Swap
- `volume` (double) - Khối lượng giao dịch
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Kiểu vào/ra
- `time` (Timestamp) - Thời điểm giao dịch
- `type` (BMT5_ENUM_DEAL_TYPE) - Loại giao dịch
- `reason` (BMT5_ENUM_DEAL_REASON) - Lý do giao dịch
- `position_id` (uint64) - ID vị thế
- `comment` (string) - Ghi chú giao dịch
- `symbol` (string) - Tên mã giao dịch
- `external_id` (string) - ID bên ngoài
- `account_login` (int64) - Login tài khoản
- `time_utc` (Timestamp) - Thời điểm giao dịch (UTC)
- `order` (uint64) - Ticket lệnh tạo ra giao dịch
- `magic` (int64) - Magic number của Expert Advisor

---

## 🧱 Enum liên quan (trong proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Sắp xếp theo thời điểm mở tăng dần |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Sắp xếp theo thời điểm mở giảm dần |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Sắp xếp theo thời điểm đóng tăng dần |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Sắp xếp theo thời điểm đóng giảm dần |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Sắp xếp theo ID ticket tăng dần |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Sắp xếp theo ID ticket giảm dần |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `OrderHistoryData` để biểu thị trạng thái lệnh.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Lệnh đã được kiểm tra nhưng nhà môi giới chưa chấp nhận |
| `BMT5_ORDER_STATE_PLACED` | 1 | Lệnh đã được chấp nhận |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Lệnh đã bị client hủy |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Lệnh đã khớp một phần |
| `BMT5_ORDER_STATE_FILLED` | 4 | Lệnh đã khớp hoàn toàn |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Lệnh bị từ chối |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Lệnh đã hết hạn |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Lệnh đang được đăng ký vào hệ thống giao dịch |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Lệnh đang được sửa đổi tham số |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Lệnh đang bị xóa khỏi hệ thống giao dịch |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra trạng thái lệnh trong lịch sử
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Lệnh {item.history_order.ticket} đã khớp")
```

### `BMT5_ENUM_ORDER_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `OrderHistoryData` để biểu thị loại lệnh.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Lệnh BUY thị trường |
| `BMT5_ORDER_TYPE_SELL` | 1 | Lệnh SELL thị trường |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Lệnh chờ Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Lệnh chờ Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Lệnh chờ Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Lệnh chờ Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Lệnh chờ Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Lệnh chờ Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Đóng vị thế bằng vị thế đối ứng |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Lọc các lệnh BUY
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Lệnh BUY: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `OrderHistoryData` để biểu thị kiểu khớp lệnh.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Khớp toàn bộ hoặc hủy (Fill or Kill) |
| `BMT5_ORDER_FILLING_IOC` | 1 | Khớp ngay phần có thể hoặc hủy (Immediate or Cancel) |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Đưa vào sổ lệnh hoặc hủy (Book or Cancel) |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra kiểu khớp lệnh
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Lệnh FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `OrderHistoryData` để biểu thị thời hạn lệnh.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Có hiệu lực đến khi bị hủy |
| `BMT5_ORDER_TIME_DAY` | 1 | Có hiệu lực đến hết ngày giao dịch hiện tại |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Có hiệu lực đến ngày giờ đã chỉ định |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Có hiệu lực đến hết ngày đã chỉ định |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra kiểu thời hạn
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Lệnh GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `DealHistoryData` để biểu thị kiểu vào/ra giao dịch.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Mở giao dịch |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Đóng giao dịch |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Đảo chiều |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Đóng bằng vị thế đối ứng |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra kiểu vào/ra giao dịch
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Giao dịch mở vị thế: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `DealHistoryData` để biểu thị loại giao dịch.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | BUY |
| `BMT5_DEAL_TYPE_SELL` | 1 | SELL |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Số dư |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Khoản tín dụng |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Phí bổ sung |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Điều chỉnh |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Tiền thưởng |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Hoa hồng bổ sung |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Hoa hồng hằng ngày |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Hoa hồng hằng tháng |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Hoa hồng đại lý hằng ngày |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Hoa hồng đại lý hằng tháng |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Tiền lãi |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Giao dịch BUY đã hủy |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Giao dịch SELL đã hủy |
| `BMT5_DEAL_DIVIDEND` | 15 | Cổ tức |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Cổ tức đã khấu trừ thuế |
| `BMT5_DEAL_TAX` | 17 | Thuế |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Lọc giao dịch BUY/SELL
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Giao dịch BUY: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Bút toán số dư: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `DealHistoryData` để biểu thị lý do giao dịch.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Giao dịch được đặt thủ công |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Giao dịch được đặt qua ứng dụng di động |
| `BMT5_DEAL_REASON_WEB` | 2 | Giao dịch được đặt qua nền tảng web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Giao dịch do Expert Advisor đặt |
| `BMT5_DEAL_REASON_SL` | 4 | Giao dịch phát sinh do Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Giao dịch phát sinh do Take lợi nhuận |
| `BMT5_DEAL_REASON_SO` | 6 | Giao dịch phát sinh do Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Giao dịch phát sinh do rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Giao dịch phát sinh do variation ký quỹ |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Giao dịch phát sinh do chia tách |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Giao dịch phát sinh do sự kiện doanh nghiệp |

**Cách dùng:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kiểm tra lý do giao dịch
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Giao dịch do Mức SL: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Giao dịch do EA thực hiện: {item.history_deal.ticket}")
```

---

## 🧩 Ghi chú và mẹo

* **Giờ máy chủ:** Tham số `from_dt` và `to_dt` dùng giờ máy chủ, không phải UTC.
* **Phân trang:** Dùng `page_number` và `items_per_page` khi dữ liệu lớn. Đặt `items_per_page=0` để lấy toàn bộ kết quả.
* **Tổng số bản ghi:** Trường `arrayTotal` cho biết tổng số bản ghi trên tất cả các trang.
* **Tự động kết nối lại:** Có cơ chế tích hợp để xử lý các lỗi gRPC tạm thời.
* **Cần kết nối trước:** Gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước.
* **An toàn khi chạy đồng thời:** Có thể gọi đồng thời từ nhiều asyncio task.
* **Xử lý UUID:** Nếu không cung cấp, máy chủ tự tạo UUID cho phiên terminal.
  Để chủ động chỉ định (ví dụ khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy lịch sử trong 7 ngày gần nhất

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
        # 7 ngày gần nhất
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Tổng số bản ghi: {data.arrayTotal}")
        print(f"Số bản ghi được trả về: {len(data.history_data)}")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Giao dịch #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Lấy lịch sử theo từng trang

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Lấy toàn bộ bản ghi lịch sử bằng cách phân trang"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Trang {page + 1}: {len(data.history_data)} bản ghi")

        all_records.extend(data.history_data)

        # Kiểm tra đã nhận đủ bản ghi chưa
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Tổng số bản ghi đã lấy: {len(all_records)}")
    return all_records

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Tính tổng lợi nhuận trong một khoảng thời gian

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Tính tổng lợi nhuận trong khoảng thời gian đã chọn"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Lấy tất cả
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Tổng lợi nhuận ({from_dt.date()} đến {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Cách dùng:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Lấy lịch sử giao dịch trong hôm nay

```python
async def get_today_history(account: MT5Account):
    """Lấy tất cả giao dịch trong hôm nay"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nHoạt động giao dịch hôm nay:")
    print(f"Tổng số bản ghi: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Cách dùng:
await get_today_history(account)
```

### 5) Xuất lịch sử sang CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Xuất lịch sử lệnh ra tệp CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Thời gian', 'Symbol', 'Loại', 'Khối lượng',
            'Giá', 'Lợi nhuận', 'Hoa hồng', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Đã xuất {data.arrayTotal} bản ghi vào {filename}")

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Thống kê giao dịch thắng và thua

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Phân tích các giao dịch có lãi và thua lỗ"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nThống kê giao dịch:")
    print(f"  Tổng số giao dịch: {total_trades}")
    print(f"  Giao dịch có lãi: {wins} ({win_rate:.1f}%)")
    print(f"  Giao dịch thua lỗ: {losses}")
    print(f"  Tổng lãi: ${total_win_profit:.2f}")
    print(f"  Tổng lỗ: ${total_loss_profit:.2f}")
    print(f"  Lợi nhuận ròng: ${result['net_profit']:+.2f}")

    return result

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Cách dùng thường gặp

### Lấy lịch sử của một mã giao dịch cụ thể

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Lọc lịch sử theo mã giao dịch"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Tính lợi nhuận theo ngày

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Tính lợi nhuận cho từng ngày"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Xem thêm

* [positions_history](./positions_history.md) - Lấy các vị thế đã đóng trong lịch sử
* [opened_orders](./opened_orders.md) - Lấy lệnh đang mở
* [positions_total](./positions_total.md) - Đếm số vị thế đang mở
