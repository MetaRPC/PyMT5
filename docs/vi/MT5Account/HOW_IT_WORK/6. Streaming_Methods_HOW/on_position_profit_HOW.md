## on_position_profit — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức streaming cấp thấp `on_position_profit()` để **phản ứng theo thay đổi lợi nhuận của các vị thế đang mở theo thời gian thực** và tự động thực hiện thao tác giao dịch khi thỏa điều kiện đã đặt.

Trong trường hợp này, ví dụ triển khai TP bằng logic ứng dụng:

> nếu lợi nhuận vị thế đạt đến giá trị chỉ định thì vị thế sẽ tự động được đóng.

Lưu ý: đây **không phải TP được thiết lập trên máy chủ**, mà là logic của ứng dụng xây dựng dựa trên stream cập nhật.

---

## Chữ ký phương thức

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Điểm chính:

* phương thức bất đồng bộ và trả dữ liệu theo stream (`async for`)
* hoạt động liên tục, không phải lời gọi dùng một lần
* trả về **các bản cập nhật**, không phải bản chụp nhanh trạng thái đầy đủ
* không đưa ra quyết định giao dịch

---

## 🧩 Ví dụ mã — Tự động chốt lời khi đạt mục tiêu

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Tự động TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Đã đóng vị thế #{pos.ticket}")
            else:
                print(f"[FAILED] Mã: {result.returned_code}")
                print(f"Mô tả: {result.returned_code_description}")
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Đăng ký nhận stream cập nhật lợi nhuận

```python
async for update in account.on_position_profit(...):
```

Ở bước này:

* tạo đăng ký nhận cập nhật lợi nhuận
* máy chủ gửi dữ liệu định kỳ
* vòng lặp tiếp tục cho đến khi được dừng rõ ràng

Đây là **stream**, không phải request thông thường.

---

### 2️⃣ Khoảng thời gian cập nhật

```python
interval_ms=500
```

Tham số này xác định:

* tần suất polling của máy chủ
* mức cân bằng giữa độ mới của dữ liệu và tải hệ thống

Phương thức không hoạt động "theo sự kiện thị trường" mà cập nhật theo khoảng thời gian chỉ định.

---

### 3️⃣ Lọc bản cập nhật rỗng

```python
ignore_empty=True
```

Khi bật tùy chọn này:

* bỏ qua các frame không có thay đổi
* mã ứng dụng chỉ nhận những sự kiện có ý nghĩa

Nhờ vậy, việc xử lý đơn giản hơn và giảm dữ liệu nhiễu.

---

### 4️⃣ Chỉ xử lý các vị thế đã thay đổi

```python
for pos in update.updated_positions:
```

Lưu ý:

* không phải mọi vị thế đều có mặt trong mỗi bản cập nhật
* chỉ có các vị thế thay đổi lợi nhuận được gửi
* đây là quy trình phổ biến theo hướng sự kiện

---

### 5️⃣ Kiểm tra điều kiện của ứng dụng

```python
if pos.profit >= target_profit:
```

Ở đây thực thi **logic nghiệp vụ của ứng dụng**:

* API không biết mức lợi nhuận mục tiêu là bao nhiêu
* API không so sánh các giá trị
* API chỉ cung cấp dữ liệu thực tế

---

### 6️⃣ Khởi chạy thao tác giao dịch

```python
result = await account.order_close(close_req)
```

Khi điều kiện được thỏa mãn:

* gửi lệnh đóng vị thế
* trạng thái tài khoản có thể thay đổi
* thao tác giao dịch thực tế được thực hiện

---

### 7️⃣ Kiểm tra kết quả đóng vị thế

```python
if result.returned_code == 10009:
```

Ngay cả thao tác đóng tự động cũng:

* không mặc nhiên được xem là thành công
* cần kiểm tra kết quả (mã 10009 = thực thi thành công)
* có thể bị máy chủ từ chối

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`on_position_profit()`**:

* cung cấp stream cập nhật lợi nhuận
* không đưa ra quyết định
* không đóng vị thế

**`order_close()`**:

* thực hiện thao tác giao dịch
* thử đóng vị thế
* trả về kết quả

**User code**:

* đặt mục tiêu lợi nhuận
* quyết định đóng vị thế
* liên kết sự kiện với hành động

---

## Mẫu kiến trúc

Ví dụ này minh họa quy trình nền tảng:

> **stream → điều kiện → hành động**

Diễn đạt theo thuật ngữ chiến lược giao dịch:

> **observation → trigger → execution**

---

## Tóm tắt

Phương thức `on_position_profit()` được thiết kế để **kiểm soát trạng thái vị thế theo hướng phản ứng**.

Phương thức cho phép xây dựng chiến lược quản lý tùy chỉnh, chẳng hạn:

* TP
* trailing logic
* risk-based exits

Tuy vậy, phương thức vẫn chỉ là nguồn dữ liệu cấp thấp, không phải cơ chế ra quyết định.
