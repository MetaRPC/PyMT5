## account_summary — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **bản tóm tắt tài khoản giao dịch** bằng phương thức bất đồng bộ cấp thấp `account_summary()`.

Khác với các phương thức `account_info_*` trả về một giá trị cụ thể, `account_summary()` được dùng khi cần lấy **nhiều tham số tài khoản liên quan trong cùng một lần**.

Phương thức thực hiện **một request** và trả về một object chứa dữ liệu trạng thái tài khoản đã được tổng hợp sẵn.

---

## Chữ ký phương thức

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* Các tham số `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Phương thức không nhận `property_id` vì trả về **một tập hợp giá trị**, không phải một trường đơn lẻ

---

## 🧩 Ví dụ mã — Đánh giá rủi ro giao dịch

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Tính các yếu tố rủi ro
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Mức rủi ro
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Kiểm tra khoản lỗ hiện tại
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Đánh giá rủi ro: {risk}")
    print(f"  Đòn bẩy: 1:{leverage}")
    print(f"  Số dư: ${balance:.2f}")
    print(f"  Vốn chủ sở hữu: ${equity:.2f}")

    return risk
```

Trong ví dụ này, `account_summary()` được dùng để lấy trạng thái tài khoản hiện tại, sau đó đánh giá mức độ rủi ro giao dịch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy dữ liệu tóm tắt tài khoản

```python
summary = await account.account_summary()
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

* Phương thức truy vấn toàn bộ trạng thái tài khoản
* Kết quả là một object `summary`
* Không cần gọi API nhiều lần để đọc từng trường riêng lẻ

Sau dòng này, mọi dữ liệu cần thiết đã có sẵn ở phía ứng dụng.

---

### 2️⃣ Trích xuất giá trị từ bản tóm tắt

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Ở đây không có giao tiếp với server.

* `summary` là một object Python thông thường
* Có thể truy cập các giá trị dưới dạng thuộc tính
* Đọc các trường là thao tác cục bộ

Mỗi dòng chỉ trích xuất tham số cần thiết từ bản chụp trạng thái tài khoản đã lấy trước đó.

---

### 3️⃣ Đánh giá rủi ro ban đầu dựa trên đòn bẩy

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Logic đánh giá rủi ro của ứng dụng bắt đầu tại đây.

* Chỉ sử dụng giá trị đòn bẩy
* Xác định các ngưỡng
* Chọn mức rủi ro cơ sở

Các ngưỡng này thuộc logic của ứng dụng, không liên quan đến hoạt động của API.

---

### 4️⃣ Kiểm tra bổ sung khoản lỗ hiện tại

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Lần kiểm tra thứ hai bổ sung cho đánh giá ban đầu.

* So sánh vốn chủ sở hữu hiện tại với số dư
* Nếu khoản lỗ vượt ngưỡng đã đặt, mức rủi ro sẽ tăng

Ở đây chỉ dùng phép so sánh số học thông thường, không có quy tắc đặc biệt nào.

---

### 5️⃣ In kết quả và trả về

```python
print(f"Đánh giá rủi ro: {risk}")
...
return risk
```

Ở cuối hàm:

* Kết quả đánh giá rủi ro cuối cùng được in ra
* Hàm trả về một chuỗi biểu thị mức rủi ro

Mã gọi phương thức sẽ quyết định cách sử dụng kết quả này.

---

## Tóm tắt

Trong ví dụ này, `account_summary()` cung cấp một **bản chụp trạng thái tài khoản**.

Một lần gọi API trả về tập hợp các tham số liên quan; sau đó toàn bộ logic phân tích và ra quyết định được thực hiện cục bộ, không cần gửi thêm request tới server.
