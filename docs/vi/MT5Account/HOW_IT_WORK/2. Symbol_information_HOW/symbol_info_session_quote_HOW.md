## symbol_info_session_quote — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy thông tin **phiên báo giá** của một mã giao dịch bằng phương thức bất đồng bộ cấp thấp `symbol_info_session_quote()`.

Phương thức này giúp xác định **terminal cung cấp báo giá vào những khung giờ nào** cho một mã giao dịch cụ thể trong một ngày nhất định.

Lưu ý:

* Thông tin này liên quan đến *báo giá*, không phải khả năng giao dịch
* Phiên có thể khác nhau tùy ngày trong tuần
* Một ngày có thể có nhiều phiên

---

## Chữ ký phương thức

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `symbol` — tên mã giao dịch (ví dụ: `"EURUSD"`)
* `day_of_week` — ngày cụ thể trong tuần
* `session_index` — chỉ số phiên trong ngày (bắt đầu từ `0`)
* Phương thức trả về object chứa thời điểm bắt đầu và kết thúc phiên

---

## 🧩 Ví dụ mã — Lấy các phiên báo giá trong tuần

```python
days = {
    market_info_pb2.SUNDAY: "Chủ nhật",
    market_info_pb2.MONDAY: "Thứ Hai",
    market_info_pb2.TUESDAY: "Thứ Ba",
    market_info_pb2.WEDNESDAY: "Thứ Tư",
    market_info_pb2.THURSDAY: "Thứ Năm",
    market_info_pb2.FRIDAY: "Thứ Sáu",
    market_info_pb2.SATURDAY: "Thứ Bảy"
}

print("Các phiên báo giá EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Không có phiên")
```

Trong ví dụ này, mỗi ngày trong tuần đều được truy vấn **phiên báo giá đầu tiên (`session_index = 0`)**.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Duyệt qua các ngày trong tuần

```python
for day_enum, day_name in days.items():
```

Đoạn mã lần lượt duyệt qua tất cả các ngày trong tuần.

* `day_enum` được dùng khi gọi API
* `day_name` chỉ dùng để định dạng nội dung hiển thị

Mỗi ngày được xử lý riêng.

---

### 2️⃣ Truy vấn phiên báo giá

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

Phương thức trả lời câu hỏi:

> *Vào ngày này, mã giao dịch có phiên báo giá chỉ số 0 hay không?*

Nếu phiên tồn tại:

* Phương thức trả về object chứa thời điểm bắt đầu và kết thúc

Nếu không có phiên:

* máy chủ trả về error
* Luồng thực thi chuyển tới `except`

---

### 3️⃣ Định dạng thời gian phiên

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Thời điểm bắt đầu và kết thúc phiên được trả về dưới dạng **số giây tính từ đầu ngày**.

Việc chuyển đổi sang định dạng `HH:MM` được thực hiện hoàn toàn ở phía mã ứng dụng.

API chỉ trả về giá trị thời gian thô.

---

### 4️⃣ Hiển thị thông tin phiên

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Nếu phiên tồn tại:

* Hiển thị ngày trong tuần
* Hiển thị khoảng thời gian báo giá

Đây chỉ là cách trình bày dữ liệu.

---

### 5️⃣ Xử lý khi không có phiên

```python
except Exception:
    print(f"  {day_name:10s} Không có phiên")
```

Nếu ngày đã chọn không có phiên báo giá với chỉ số `0`:

* Exception được bắt
* Hiển thị thông báo `Không có phiên`

Không có phiên được xem là tình huống bình thường.

---

## Tóm tắt

Trong ví dụ này, `symbol_info_session_quote()` được dùng để lấy thông tin phiên báo giá của một mã giao dịch.

Phương thức trả về thời điểm bắt đầu và kết thúc của một phiên theo ngày và chỉ số đã chỉ định. Logic duyệt ngày, định dạng thời gian và xử lý trường hợp không có phiên đều do mã ứng dụng đảm nhiệm.
