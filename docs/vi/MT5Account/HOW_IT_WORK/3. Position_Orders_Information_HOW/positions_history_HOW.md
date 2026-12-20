## positions_history — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `positions_history()` để lấy **lịch sử các vị thế đã đóng trong khoảng thời gian chỉ định** và **xuất dữ liệu sang định dạng bên ngoài (CSV)**.

Trong trường hợp này, phương thức cung cấp dữ liệu lịch sử; mọi thao tác định dạng, tính toán và lưu kết quả đều được triển khai ở phía mã ứng dụng.

---

## Chữ ký phương thức

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ và được gọi bằng `await`
* `open_from` / `open_to` xác định khoảng thời gian mở vị thế
* `size=0` nghĩa là trả về toàn bộ bản ghi trong một response
* phương thức chỉ trả về dữ liệu lịch sử, không tổng hợp

---

## 🧩 Ví dụ mã — Xuất lịch sử vị thế sang CSV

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
            'Mã ticket', 'Mã giao dịch', 'Thời gian mở', 'Thời gian đóng',
            'Khối lượng', 'Giá mở', 'Giá đóng',
            'Lợi nhuận', 'Phí hoa hồng', 'Swap', 'Tổng'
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

    print(f"[OK] Đã xuất {len(data.history_positions)} vị thế sang {filename}")
```

Ví dụ này minh họa quy trình xuất dữ liệu hoàn chỉnh ở phía ứng dụng, được xây dựng dựa trên phương thức cấp thấp.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Gọi phương thức positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Ở bước này:

* một request bất đồng bộ được gửi tới máy chủ
* máy chủ lọc lịch sử vị thế theo thời gian mở
* dữ liệu được trả về dưới dạng danh sách `history_positions`

Phương thức không tính toán hoặc chỉnh sửa dữ liệu.

---

### 2️⃣ Chuẩn bị file CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Đây hoàn toàn là logic của ứng dụng:

* chọn định dạng (CSV)
* chọn encoding
* chọn cách ghi dữ liệu

API không tham gia vào quá trình này.

---

### 3️⃣ Ghi dòng tiêu đề

```python
writer.writerow([
    'Mã ticket', 'Mã giao dịch', 'Thời gian mở', 'Thời gian đóng',
    'Khối lượng', 'Giá mở', 'Giá đóng',
    'Lợi nhuận', 'Phí hoa hồng', 'Swap', 'Tổng'
])
```

Tên các cột:

* do ứng dụng tự đặt
* tương ứng với tập trường đã chọn

---

### 4️⃣ Duyệt lịch sử vị thế

```python
for pos in data.history_positions:
```

Mỗi phần tử `pos` đại diện cho một vị thế đã đóng và chứa:

* các định danh
* giá mở và giá đóng
* các chỉ số tài chính

---

### 5️⃣ Chuyển đổi thời gian

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Các giá trị thời gian:

* được nhận ở định dạng protobuf
* được chuyển sang `datetime` để định dạng thuận tiện hơn

---

### 6️⃣ Phép tính ở phía ứng dụng

```python
total = pos.profit - pos.commission + pos.swap
```

Phép tính kết quả cuối cùng của vị thế:

* được thực hiện ở phía client
* API không tính các giá trị tổng hợp

---

### 7️⃣ Ghi một dòng vào CSV

```python
writer.writerow([...])
```

Ở bước này:

* chọn các trường vị thế cần thiết
* chuyển dữ liệu sang dạng chuỗi
* tạo một dòng trong file CSV

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`positions_history()`**:

* trả về lịch sử vị thế theo bộ lọc đã chỉ định
* thực hiện sắp xếp và lọc theo thời gian
* không phân tích hoặc định dạng dữ liệu

**User code**:

* xác định định dạng xuất
* thực hiện phép tính
* quản lý việc xuất dữ liệu

---

## Tóm tắt

Ví dụ này minh họa quy trình tiêu chuẩn khi làm việc với dữ liệu lịch sử:

> **lấy dữ liệu lịch sử → chuyển đổi dữ liệu → lưu sang định dạng bên ngoài**

Phương thức `positions_history()` cung cấp quyền truy cập vào lịch sử vị thế; toàn bộ logic xuất và xử lý dữ liệu được triển khai ở phía ứng dụng.
