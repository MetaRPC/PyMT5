## account_info_string — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **thuộc tính dạng chuỗi của tài khoản giao dịch** bằng phương thức bất đồng bộ cấp thấp `account_info_string()`.

Phương thức này dùng để truy vấn các giá trị MetaTrader biểu diễn dưới dạng chuỗi, chẳng hạn tên máy chủ, tên tài khoản, đồng tiền nạp và các tham số dạng văn bản khác.

Phương thức thực hiện **một request** và trả về **một giá trị chuỗi (`str`)**.

---

## Chữ ký phương thức

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `property_id` xác định **thuộc tính dạng chuỗi** cần truy vấn
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Kết quả được trả về dưới dạng chuỗi Python thông thường (`str`)

---

## 🧩 Ví dụ mã — Xác minh kết nối tới máy chủ

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Đã kết nối tới {server}, nhưng server dự kiến là {expected_server}")
        return False

    print(f"[OK] Đã xác nhận: kết nối tới {server}")
    return True
```

Trong ví dụ này, `account_info_string()` được dùng để lấy tên máy chủ, sau đó xác minh tài khoản đã kết nối đúng môi trường giao dịch dự kiến hay chưa.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Truy vấn thuộc tính dạng chuỗi

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Ở bước này, một thuộc tính dạng chuỗi của tài khoản được truy vấn.

* `ACCOUNT_SERVER` xác định **giá trị cần lấy**
* Phương thức bất đồng bộ chờ phản hồi
* Kết quả là một chuỗi Python thông thường

Những việc KHÔNG diễn ra ở đây:

* Không xác thực nội dung chuỗi
* Không chuẩn hóa chữ hoa, chữ thường
* Không diễn giải giá trị

Phương thức chỉ trả về giá trị văn bản nhận được từ terminal.

---

### 2️⃣ Làm việc với chuỗi đã nhận

```python
if server.lower() != expected_server.lower():
```

Sau khi nhận được giá trị, logic ứng dụng của bạn bắt đầu xử lý.

Trong ví dụ này:

* `server` — tên máy chủ thực tế nhận từ terminal
* `expected_server` — tên máy chủ mà người dùng hoặc chiến lược mong đợi

Cả hai giá trị được chuyển thành chữ thường để phép so sánh không phân biệt chữ hoa, chữ thường.

---

### 3️⃣ Phản hồi kết quả xác minh

```python
print(f"[WARNING] Đã kết nối tới {server}, máy chủ dự kiến là {expected_server}")
return False
```

Nếu tên máy chủ không khớp:

* Một cảnh báo được in ra
* Hàm trả về `False`

Bản thân `account_info_string()` không đưa ra quyết định này; đó là lựa chọn của mã ứng dụng. Phương thức:

* Không biết máy chủ nào được xem là đúng
* Không quyết định kết nối có hợp lệ hay không

---

```python
print(f"[OK] Đã xác nhận kết nối tới {server}")
return True
```

Nếu tên máy chủ khớp:

* Thông báo xác nhận được in ra
* Hàm trả về `True`

---

## Tóm tắt

Trong ví dụ này, `account_info_string()` được dùng làm nguồn cung cấp các tham số tài khoản dạng chuỗi.

Phương thức trả về một giá trị chuỗi; toàn bộ logic xác minh và phản hồi kết quả nằm trong mã gọi phương thức.
