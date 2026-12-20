## order_send — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_send()` để **thực sự gửi lệnh giao dịch** tới máy chủ, xử lý kết quả và thử gửi lại khi cần.

Phương thức `order_send()` là bước then chốt trong toàn bộ quy trình giao dịch:

* các phép tính và bước kiểm tra được thực hiện trước đó
* trạng thái tài khoản có thể thay đổi sau khi gọi phương thức

Đây là lúc quyết định giao dịch được chuyển thành hành động.

---

## Chữ ký phương thức

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Điểm chính:

* phương thức bất đồng bộ
* thực hiện thao tác giao dịch thực tế
* gửi lệnh tới máy chủ
* trả về kết quả thực thi

---

## 🧩 Ví dụ mã — Gửi lệnh và thử lại khi cần

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order gửi lại khi cần",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Lệnh được thực thi ở lần thử thứ {attempt}")
        print(f"Mã giao dịch: #{result.deal}, Giá: {result.price}")
        break
    else:
        print(f"[FAILED] Mã: {result.returned_code}")
        print(f"Lý do: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Tạo request giao dịch

```python
request = OrderSendRequest(...)
```

Ở bước này:

* tạo một lệnh giao dịch hoàn chỉnh
* chỉ định mọi tham số bắt buộc
* request mô tả đầy đủ giao dịch dự kiến

Đây cũng là object được dùng khi giao dịch thực tế.

---

### 2️⃣ Gửi lệnh tới máy chủ

```python
result = await account.order_send(request)
```

Trong mỗi lần gọi:

* request được gửi tới trading máy chủ
* máy chủ thử thực thi lệnh
* phương thức trả về kết quả thực thi

Lưu ý: không phát sinh exception **không có nghĩa là giao dịch thành công**.

---

### 3️⃣ Kiểm tra kết quả thực thi

```python
result.returned_code
```

Mã trả về xác định kết quả thao tác:

* `10009` — lệnh được thực thi thành công
* mọi giá trị khác — lệnh bị từ chối

Ngoài ra, máy chủ trả về:

* số giao dịch (`deal`)
* giá thực thi (`price`)
* mô tả bằng văn bản về lý do từ chối

---

### 4️⃣ Logic thử lại

```python
for attempt in range(...)
```

Logic thử lại được triển khai **hoàn toàn trong mã ứng dụng**:

* API không tự động thử lại
* người dùng quyết định số lần thử
* có khoảng dừng giữa các lần thử

Nhờ đó, có thể điều chỉnh cách xử lý theo điều kiện thị trường thay đổi.

---

### 5️⃣ Kết thúc vòng lặp

Vòng lặp kết thúc:

* khi lệnh được thực thi thành công
* hoặc sau khi đã dùng hết số lần thử

Trong cả hai trường hợp, mã ứng dụng đều biết chính xác kết quả thao tác.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_send()`**:

* gửi lệnh giao dịch
* thử thực thi lệnh trên máy chủ
* trả về kết quả kỹ thuật
* không bảo đảm giao dịch thành công
* không tự thử lại

**User code**:

* đưa ra quyết định giao dịch
* xác định chiến lược thử lại
* phân tích kết quả
* quản lý rủi ro khi gửi request nhiều lần

---

## Tóm tắt

Phương thức `order_send()` là bước cuối của quy trình giao dịch:

> **tính toán → kiểm tra → gửi → nhận kết quả**

Sử dụng đúng cách luôn bao gồm:

* kiểm tra `returned_code`
* xử lý trường hợp bị từ chối
* quản lý số lần thử lại một cách có chủ đích

Cách làm này giúp hệ thống giao dịch ổn định và dễ dự đoán hơn trong điều kiện thị trường thực tế.
