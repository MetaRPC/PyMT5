## opened_orders_tickets — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `opened_orders_tickets()` để theo dõi **thay đổi trạng thái tài khoản giao dịch thông qua định danh (ID ticket)**.

Khác với `opened_orders()` trả về thông tin chi tiết, phương thức này được thiết kế để **theo dõi thay đổi với lượng dữ liệu gọn nhẹ**:

* xuất hiện lệnh hoặc vị thế mới
* đóng các lệnh hoặc vị thế hiện có

Phương thức này đặc biệt hữu ích cho việc theo dõi nền và logic phản ứng theo sự kiện.

---

## Chữ ký phương thức

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ và được gọi bằng `await`
* không nhận tham số lọc
* chỉ trả về định danh (mã ticket)
* không chứa thông tin chi tiết về lệnh hoặc vị thế

---

## 🧩 Ví dụ mã — Theo dõi thay đổi qua mã ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Mã ticket mới: #{ticket}")
                for ticket in closed:
                    print(f"[-] Mã ticket đã đóng: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Ví dụ này triển khai vòng lặp đơn giản để theo dõi thay đổi trạng thái giao dịch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lưu trạng thái trước đó

```python
previous_tickets = set()
```

* dùng `set` để so sánh nhanh
* lưu mã ticket từ lượt lặp trước

---

### 2️⃣ Lấy danh sách mã ticket hiện tại

```python
data = await account.opened_orders_tickets()
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* máy chủ trả về:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Đây là hai danh sách định danh dạng số độc lập.

---

### 3️⃣ Gộp mã ticket của lệnh và vị thế

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Ở đây:

* các danh sách được gộp lại
* chuyển thành `set`
* tạo danh sách mã ticket hiện tại của tài khoản

---

### 4️⃣ So sánh trạng thái

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Sử dụng các phép toán `set` thông thường:

* `new` — các mã ticket xuất hiện kể từ lần kiểm tra trước
* `closed` — các mã ticket đã biến mất

---

### 5️⃣ Phản ứng với thay đổi

```python
for ticket in new:
    print(f"[+] Mã ticket mới: #{ticket}")
```

Mã ứng dụng:

* tự quyết định cách phản ứng
* có thể ghi log, cập nhật UI hoặc kích hoạt logic

Phương thức API không diễn giải các thay đổi.

---

### 6️⃣ Cập nhật trạng thái

```python
previous_tickets = current_tickets
```

Trạng thái hiện tại được lưu để dùng ở lượt lặp tiếp theo.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`opened_orders_tickets()`**:

* chỉ trả về định danh lệnh và vị thế
* không chứa giá, khối lượng hoặc lợi nhuận
* không theo dõi thay đổi theo thời gian

**`monitor_tickets()`**:

* triển khai vòng lặp polling
* so sánh trạng thái
* xác định đối tượng nào mới xuất hiện hoặc biến mất
* đưa ra quyết định

---

## Tóm tắt

Ví dụ này minh họa quy trình **theo dõi trạng thái gọn nhẹ**:

> **lấy identifier → so sánh trạng thái → phản hồi thay đổi**

Phương thức `opened_orders_tickets()` cung cấp lượng dữ liệu tối thiểu để theo dõi thay đổi; toàn bộ logic theo dõi và diễn giải được triển khai ở phía mã ứng dụng.
