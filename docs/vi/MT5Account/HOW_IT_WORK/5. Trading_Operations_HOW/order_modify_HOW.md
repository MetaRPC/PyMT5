## order_modify — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_modify()` để **sửa tham số của lệnh đã tồn tại**, cụ thể là **thay đổi giá vào lệnh của lệnh chờ**.

Điều cần hiểu rõ:

* lệnh **đã tồn tại**
* lệnh có `ticket`
* phương thức **không tạo lệnh mới**
* phương thức **không mở vị thế**

Phương thức này được dùng khi cần điều chỉnh lệnh đã đặt cho phù hợp với tình hình thị trường hiện tại.

---

## Chữ ký phương thức

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Điểm chính:

* phương thức bất đồng bộ
* thực hiện thao tác giao dịch thực tế
* làm việc với lệnh hiện có thông qua `ticket`
* chỉ sửa **các tham số được chỉ định rõ ràng**

---

## 🧩 Ví dụ mã — Sửa giá lệnh chờ

```python
# Lấy giá hiện tại của công cụ
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Tính giá mới (thấp hơn giá thị trường 15 pip)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Tạo request sửa lệnh
request = OrderModifyRequest(
    ticket=789012,      # mã ticket của lệnh chờ hiện có
    stop_loss=0,        # giữ nguyên SL
    take_profit=0,      # giữ nguyên TP
    price=new_price     # giá vào lệnh mới
)

result = await account.order_modify(request)
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy giá thị trường hiện tại

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Ở bước này:

* truy vấn tick mới nhất của mã giao dịch
* sử dụng giá Bid hiện tại
* API chỉ trả về dữ liệu thị trường, không có logic giao dịch

Dùng mức giá này làm cơ sở tính giá lệnh mới.

---

### 2️⃣ Tính giá mới cho lệnh chờ

```python
new_price = current_bid - (15 * pip_size)
```

Đây là logic giao dịch của ứng dụng:

* lệnh được chuyển xuống thấp hơn giá hiện tại
* đây là tình huống thường gặp với BUY LIMIT
* chiến lược xác định khoảng dịch chuyển (15 pip)

API không tham gia vào bước này.

---

### 3️⃣ Tạo OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Điểm chính:

* `ticket` — định danh của lệnh cần sửa
* **chỉ thay đổi tham số `price`**
* các tham số SL và TP được chỉ định rõ là giữ nguyên

Phương thức `order_modify()` không tự suy đoán và không thay đổi các tham số không được truyền vào.

---

### 4️⃣ Gửi lệnh sửa đổi

```python
result = await account.order_modify(request)
```

Ở bước này:

* lệnh giao dịch được gửi tới máy chủ
* máy chủ kiểm tra tính hợp lệ của giá mới
* các giới hạn của broker và quy tắc giao dịch được áp dụng

lệnh sẽ được sửa hoặc thao tác bị từ chối.

---

### 5️⃣ Kết quả thao tác

Response chứa:

* mã thực thi thao tác
* mô tả kết quả
* thông tin lệnh đã cập nhật

Mã ứng dụng **phải kiểm tra kết quả**.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_modify()`**:

* nhận request sửa lệnh
* thử áp dụng thay đổi trên máy chủ
* trả về kết quả kỹ thuật
* không tính toán logic giao dịch

**User code**:

* quyết định khi nào và vì sao cần sửa lệnh
* tính giá mới
* chọn tham số cần sửa
* phân tích kết quả thao tác

---

## Tóm tắt

Phương thức `order_modify()` được dùng để **sửa chính xác các tham số của lệnh hiện có**.

Quy trình sử dụng đúng:

> **lấy dữ liệu thị trường → tính thông số mới → gửi yêu cầu điều chỉnh → kiểm tra kết quả**

Đây là công cụ quan trọng để quản lý lệnh chờ linh hoạt trong các chiến lược giao dịch tự động.
