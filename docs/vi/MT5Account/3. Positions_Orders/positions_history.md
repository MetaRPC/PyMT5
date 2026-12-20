# Lấy các vị thế đã đóng trong lịch sử

> **Yêu cầu:** Lấy các vị thế đã đóng trong một khoảng thời gian, có hỗ trợ sắp xếp và phân trang.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.positions_history(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `PositionsHistory` (được định nghĩa trong `mt5-term-api-account-helper.proto`)
* **Enum trong phương thức này:** 2 enum với tổng cộng 13 hằng số (1 đầu vào, 1 đầu ra)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **phương thức:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy các vị thế đã đóng trong lịch sử, lọc theo khoảng thời gian mở vị thế.
* **Dùng để làm gì.** Phân tích hiệu quả giao dịch và tính thống kê cho các vị thế đã đóng.
* **Khi nào nên dùng.** Dùng để truy vấn vị thế đã đóng. Dùng `order_history()` để xem lịch sử lệnh/giao dịch.

---

## 🎯 Mục đích

Dùng phương thức này để truy xuất lịch sử các vị thế đã đóng:

* Lấy các vị thế đã đóng trong khoảng thời gian đã chọn
* Phân tích hiệu quả của các vị thế
* Tính lãi/lỗ theo từng vị thế
* Xem lại các giao dịch đã đóng
* Lọc theo thời điểm mở
* Hỗ trợ phân trang cho bộ dữ liệu lớn

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng kèm ví dụ, hãy tham khảo:
**-> [positions_history - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Chữ ký phương thức

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Thông điệp request:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Thông điệp reply:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Đầu vào

| Tham số         | Kiểu                                        | Mô tả                                               |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, bắt buộc) | Cách sắp xếp vị thế                         |
| `open_from`     | `datetime` (không bắt buộc)                 | Bắt đầu khoảng lọc theo thời điểm mở (UTC)           |
| `open_to`       | `datetime` (không bắt buộc)                 | Kết thúc khoảng lọc theo thời điểm mở (UTC)          |
| `page`          | `int` (không bắt buộc)                      | Số trang (mặc định là 0)                             |
| `size`          | `int` (không bắt buộc)                      | Số mục mỗi trang (mặc định 0 = tất cả)               |
| `deadline`      | `datetime` (không bắt buộc)                 | Thời hạn cho lời gọi gRPC (thời gian UTC)            |
| `cancellation_event` | `asyncio.Event` (không bắt buộc)        | Event dùng để hủy thao tác                           |

**Cách dùng:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy các vị thế được mở trong 7 ngày gần nhất
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Đầu ra - `PositionsHistoryData`

| Trường              | Kiểu                           | Kiểu Python                 | Mô tả                                    |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Danh sách bản ghi vị thế trong lịch sử    |
| `total_count`       | `int32`                        | `int`                        | Tổng số vị thế khớp trên tất cả các trang |
| `next_page_token`   | `string`                       | `str`                        | Con trỏ trang tiếp theo (rỗng nếu là trang cuối) |

**Each PositionHistoryInfo gồm:**

| Trường             | Kiểu               | Mô tả                                               |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Vị trí trong danh sách kết quả                      |
| `position_ticket`  | `uint64`           | ID ticket vị thế                                     |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Loại lệnh (BUY, SELL, v.v.)           |
| `open_time`        | `Timestamp`        | Thời điểm mở vị thế (giờ máy chủ)                    |
| `open_time_utc`    | `Timestamp`        | Thời điểm mở vị thế (UTC)                           |
| `close_time`       | `Timestamp`        | Thời điểm đóng vị thế (giờ máy chủ)                  |
| `close_time_utc`   | `Timestamp`        | Thời điểm đóng vị thế (UTC)                         |
| `volume`           | `double`           | Khối lượng vị thế tính bằng lot                     |
| `open_price`       | `double`           | Giá mở                                              |
| `close_price`      | `double`           | Giá đóng                                            |
| `stop_loss`        | `double`           | Mức Stop Loss                                       |
| `take_profit`      | `double`           | Mức Take lợi nhuận                                     |
| `market_value`     | `double`           | Giá trị thị trường                                  |
| `commission`       | `double`           | Hoa hồng đã tính                                    |
| `fee`              | `double`           | Các khoản phí bổ sung                               |
| `profit`           | `double`           | Lãi/lỗ của vị thế                                   |
| `swap`             | `double`           | Swap (phí qua đêm)                                  |
| `comment`          | `string`           | Ghi chú                                             |
| `symbol`           | `string`           | Tên mã giao dịch                                          |
| `magic`            | `int64`            | Magic number (mã định danh EA)                      |

---

## 🧱 Enum liên quan (trong proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Sắp xếp theo thời điểm mở tăng dần |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Sắp xếp theo thời điểm mở giảm dần |
| `AH_POSITION_TICKET_ASC` | 2 | Sắp xếp theo ID ticket tăng dần |
| `AH_POSITION_TICKET_DESC` | 3 | Sắp xếp theo ID ticket giảm dần |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Được định nghĩa trong `mt5-term-api-account-helper.proto`. Dùng trong `PositionHistoryInfo` để biểu thị loại lệnh.

| Hằng số | Giá trị | Mô tả |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Lệnh BUY thị trường |
| `AH_ORDER_TYPE_SELL` | 1 | Lệnh SELL thị trường |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Lệnh chờ Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Lệnh chờ Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Lệnh chờ Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Lệnh chờ Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Lệnh chờ Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Lệnh chờ Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Đóng vị thế bằng vị thế đối ứng |

**Cách dùng:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Lọc các vị thế BUY
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Vị thế BUY: {pos.position_ticket}")
```

---

## 🧩 Ghi chú và mẹo

* **Lọc theo thời điểm mở:** `open_from` và `open_to` lọc vị thế theo lúc mở, không phải lúc đóng.
* **Phân trang:** Dùng `page` và `size` khi dữ liệu lớn. Đặt `size=0` để lấy toàn bộ kết quả.
* **Tự động kết nối lại:** Có cơ chế tích hợp để xử lý các lỗi gRPC tạm thời.
* **Cần kết nối trước:** Gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước.
* **An toàn khi chạy đồng thời:** Có thể gọi đồng thời từ nhiều asyncio task.
* **Xử lý UUID:** Nếu không cung cấp, máy chủ tự tạo UUID cho phiên terminal. Để chủ động chỉ định (ví dụ khi streaming), truyền `id_=uuid4()` vào constructor.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy các vị thế đã đóng trong 30 ngày gần nhất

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
        # 30 ngày gần nhất
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Số vị thế đã đóng: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tính tổng lợi nhuận từ các vị thế đã đóng

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Tính tổng lợi nhuận từ các vị thế đã đóng"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Get all
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Thống kê vị thế đã đóng:")
    print(f"  Tổng số vị thế: {len(data.history_positions)}")
    print(f"  Lợi nhuận gộp: ${total_profit:+.2f}")
    print(f"  Hoa hồng: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Lợi nhuận ròng: ${net_profit:+.2f}")

    return net_profit

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Phân tích tỷ lệ giao dịch thắng

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Phân tích hiệu quả của các vị thế đã đóng"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nPhân tích vị thế:")
    print(f"  Tổng cộng: {total}")
    print(f"  Có lãi: {wins} ({win_rate:.1f}%)")
    print(f"  Thua lỗ: {losses}")
    print(f"  Lãi trung bình: ${avg_win:.2f}")
    print(f"  Lỗ trung bình: ${avg_loss:.2f}")
    print(f"  Hệ số lợi nhuận: {result['profit_factor']:.2f}")

    return result

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Lấy các vị thế tốt nhất và kém nhất

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Lấy các vị thế có kết quả tốt nhất và kém nhất"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sắp xếp theo lợi nhuận
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n{limit} vị thế tốt nhất:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n{limit} vị thế kém nhất:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Lấy vị thế theo mã giao dịch

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Lấy các vị thế đã đóng của mã giao dịch cụ thể"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nSố vị thế {symbol} đã đóng: {len(symbol_positions)}")
    print(f"Tổng lợi nhuận: ${total_profit:+.2f}")

    return symbol_positions

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Xuất sang CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Xuất các vị thế đã đóng sang CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Đã xuất {len(data.history_positions)} vị thế vào {filename}")

# Cách dùng:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Cách dùng thường gặp

### Tính lợi nhuận theo ngày

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Tính lợi nhuận mỗi ngày từ các vị thế đã đóng"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Lấy vị thế theo từng trang

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Lấy tất cả vị thế bằng cách phân trang"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Xem thêm

* [order_history](./order_history.md) - Lấy lịch sử lệnh và giao dịch
* [opened_orders](./opened_orders.md) - Lấy các vị thế hiện đang mở
* [positions_total](./positions_total.md) - Lấy số lượng vị thế đang mở
