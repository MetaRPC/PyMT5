## order_close — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_close()` để **thực sự đóng một vị thế giao dịch đang mở**.

Khác với các phương thức tính toán và xác thực, `order_close()` khởi chạy **thao tác giao dịch thực tế**, thao tác này:

* thay đổi trạng thái tài khoản
* đóng vị thế
* chốt kết quả tài chính

Phương thức được dùng khi vị thế đã tồn tại và bạn biết `ticket` của vị thế đó.

---

## Chữ ký phương thức

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Điểm chính:

* phương thức bất đồng bộ
* thực hiện thao tác giao dịch
* làm việc với mã ticket cụ thể
* trả về kết quả thực thi

---

## 🧩 Ví dụ mã — Đóng toàn bộ vị thế

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = đóng toàn bộ vị thế
    slippage=20      # mức trượt giá tối đa chấp nhận được
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Đã đóng vị thế")
else:
    print(f"[FAILED] Mã: {result.returned_code}")
    print(f"Mô tả: {result.returned_code_description}")
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Chỉ định mã ticket của vị thế

```python
ticket=123456
```

mã ticket là định danh duy nhất của vị thế:

* phương thức không tự tìm vị thế
* không kiểm tra trước xem vị thế có tồn tại hay không
* người dùng chịu trách nhiệm bảo đảm mã ticket chính xác

Nếu mã ticket không chính xác, máy chủ sẽ trả về error.

---

### 2️⃣ Đóng toàn bộ vị thế bằng `volume = 0`

```python
volume=0
```

Ý nghĩa của tham số:

* `0` nghĩa là **đóng toàn bộ vị thế**
* máy chủ tự xác định khối lượng hiện tại của vị thế
* không cần biết khối lượng thực tế

Nếu chỉ định `volume > 0`, phương thức sẽ **đóng một phần vị thế**.

---

### 3️⃣ Kiểm soát trượt giá

```python
slippage=20
```

Tham số này thiết lập:

* độ lệch giá tối đa có thể chấp nhận
* mức bảo vệ trước việc khớp lệnh bất lợi
* giới hạn giao dịch, không phải logic API

Nếu giá biến động vượt quá phạm vi chấp nhận được, yêu cầu đóng vị thế có thể bị từ chối.

---

### 4️⃣ Thực hiện thao tác giao dịch

```python
result = await account.order_close(request)
```

Ở bước này:

* lệnh giao dịch được gửi tới máy chủ
* hệ thống thử đóng vị thế theo giá thị trường
* trạng thái tài khoản có thể thay đổi

Đây là thao tác **có rủi ro** vì nó ảnh hưởng đến kết quả giao dịch.

---

### 5️⃣ Kiểm tra kết quả thực thi

```python
result.returned_code
```

Mã trả về xác định kết quả thao tác:

* `10009` — thực thi thành công
* mọi giá trị khác — bị từ chối

Ngoài ra, phương thức trả về mô tả bằng văn bản về lý do từ chối.

Kiểm tra kết quả là bước bắt buộc để sử dụng phương thức đúng cách.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_close()`**:

* gửi lệnh đóng vị thế
* thử thực thi lệnh trên máy chủ
* trả về kết quả kỹ thuật

**User code**:

* chọn vị thế cần đóng
* xác định khối lượng đóng
* đặt mức trượt giá chấp nhận được
* phân tích kết quả
* đưa ra quyết định tiếp theo

---

## Tóm tắt

Phương thức `order_close()` được dùng để **đóng vị thế một cách chủ động và có kiểm soát**.

Quy trình sử dụng đúng:

> **tạo request → gửi → kiểm tra kết quả → thực hiện bước tiếp theo**

Đây là thành phần cơ bản trong hệ thống giao dịch tự động, quản lý rủi ro và chiến lược thoát thị trường.
