## order_check — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_check()` để **kiểm tra request giao dịch có thể được thực thi hay không** trước khi thực sự gửi tới máy chủ.

Phương thức được dùng ở bước *xác thực trước giao dịch* và trả lời câu hỏi quan trọng:

> "Với điều kiện hiện tại, máy chủ có chấp nhận giao dịch này không?"

Lưu ý: `order_check()` **không mở giao dịch** và **không thay đổi trạng thái tài khoản**. Phương thức chỉ dùng để kiểm tra.

---

## Chữ ký phương thức

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Điểm chính:

* phương thức bất đồng bộ
* nhận request giao dịch gần như đầy đủ
* thực hiện xác thực ở phía máy chủ
* không tạo lệnh và không giữ trước tiền

---

## 🧩 Ví dụ mã — Kiểm tra nhiều mức khối lượng

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Đang kiểm tra các mức khối lượng cho EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lot - "
                f"Ký quỹ: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Khả dụng: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lot - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Duyệt các mức khối lượng tiềm năng

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Ở đây, mã ứng dụng:

* xác định các mức khối lượng vị thế có thể dùng
* chưa biết trước mức nào được chấp nhận
* dùng `order_check()` làm công cụ kiểm tra

---

### 2️⃣ Tạo request giao dịch

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Lưu ý:

* cấu trúc request tương ứng với một lệnh thật
* mọi tham số quan trọng đều được thiết lập
* đây là giao dịch *dự kiến*, không phải giao dịch thực tế

---

### 3️⃣ Xác thực lệnh ở phía máy chủ

```python
result = await account.order_check(request)
```

Ở bước này, máy chủ kiểm tra:

* tính chính xác của tham số
* số tiền khả dụng
* các hạn chế giao dịch của broker
* điều kiện thị trường hiện tại
* khả năng khớp lệnh (filling, deviation)

Trạng thái tài khoản không thay đổi.

---

### 4️⃣ Phân tích kết quả xác thực

```python
result.mql_trade_check_result.returned_code
```

Diễn giải:

* `0` — lệnh có thể được thực thi
* giá trị khác `0` — lệnh sẽ bị từ chối

Ngoài ra, phương thức còn trả về:

* ký quỹ đã tính
* ký quỹ khả dụng sau giao dịch
* comment dạng văn bản giải thích lý do từ chối

---

### 5️⃣ Xác định khoảng khối lượng được chấp nhận

Khi duyệt qua các mức khối lượng, mã ứng dụng:

* tìm khối lượng tối đa được chấp nhận
* xác định từ mức nào lệnh bắt đầu bị từ chối
* nhận được lý do cụ thể của giới hạn

Đây là bước cuối cùng trước khi giao dịch thật.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_check()`**:

* xác thực request giao dịch trên máy chủ
* trả về kết quả xác thực kỹ thuật
* không đưa ra quyết định giao dịch

**User code**:

* thiết lập tham số giao dịch
* duyệt qua các mức khối lượng
* diễn giải kết quả
* quyết định có gửi lệnh hay không

---

## Tóm tắt

Ví dụ này minh họa bước an toàn cuối cùng trước khi giao dịch:

> **kiểm tra khả năng thực hiện → phân tích kết quả → đưa ra quyết định**

Phương thức `order_check()` được thiết kế để xác thực nghiêm ngặt trước giao dịch và nên được dùng **trước `order_send()`**, đặc biệt khi chọn khối lượng linh hoạt và khi giao dịch tự động.
