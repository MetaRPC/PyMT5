## account_info_double — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **một thuộc tính tài khoản dạng số cụ thể** bằng phương thức bất đồng bộ cấp thấp `account_info_double()`.

Phương thức này được thiết kế để truy vấn **chính xác một giá trị tài khoản** được lưu dưới dạng số thực (ví dụ: số dư, vốn chủ sở hữu, mức ký quỹ).

Phương thức gửi **một request** và trả về **một giá trị kiểu `float`**.

Phương thức không tổng hợp dữ liệu, không xác thực và cũng không thực hiện logic giao dịch.

Nói đơn giản:

> Phương thức chỉ yêu cầu *"trả về thuộc tính tài khoản dạng số này"*
> rồi trả kết quả dưới dạng `float` thông thường của Python.

---

## Chữ ký phương thức

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Điểm chính:**

* Đây là phương thức **bất đồng bộ**, cần gọi bằng `await`.
* `property_id` xác định **thuộc tính tài khoản cần truy vấn**.
* `deadline` và `cancellation_event` kiểm soát **thời gian thực thi lời gọi**.
* Giá trị trả về là một **`float` thông thường của Python**.

---

## 🧩 Ví dụ mã — Kiểm tra mức ký quỹ trước khi giao dịch

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Mức ký quỹ: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Mức ký quỹ {margin_level:.2f}% thấp hơn mức tối thiểu {min_level:.2f}%"
        )

    return True
```

Trong ví dụ này, `account_info_double()` đóng vai trò là **thành phần nền tảng** cho bước kiểm tra an toàn đơn giản trước khi mở lệnh.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Gọi phương thức

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Dòng này gửi **một request** để lấy một thuộc tính tài khoản dạng số.

* `ACCOUNT_MARGIN_LEVEL` xác định **giá trị cần lấy**
* phương thức bất đồng bộ chờ phản hồi từ terminal
* nếu thực thi thành công, phương thức trả về một giá trị `float`

Ở bước này:

* không thực hiện xác thực
* không diễn giải giá trị
* số được trả về đúng như terminal cung cấp

---

### 2️⃣ Sử dụng giá trị trả về

```python
print(f"Mức ký quỹ: {margin_level:.2f}%")
```

Giá trị trả về là một **số thông thường của Python**.

* không phải đối tượng protobuf
* không có cấu trúc lồng nhau
* không cần phân tích dữ liệu bổ sung

Bạn có thể dùng ngay giá trị này trong phép tính, log hoặc điều kiện.

---

### 3️⃣ Áp dụng logic nghiệp vụ

```python
if margin_level < min_level:
    raise ValueError(...)
```

Sau khi nhận được giá trị dạng số, **logic thông thường của ứng dụng** sẽ được thực hiện.

Trong ví dụ này:

* `margin_level` là giá trị do `account_info_double()` trả về
* `min_level` là ngưỡng do logic chiến lược hoặc quy tắc quản lý rủi ro xác định

Đoạn mã chỉ so sánh hai số rồi đưa ra quyết định:

* nếu mức ký quỹ thấp hơn ngưỡng chấp nhận được — quá trình thực thi bị dừng
* nếu điều kiện được đáp ứng — hàm kết thúc thành công

Điều quan trọng là cần hiểu rõ phạm vi trách nhiệm:

* `account_info_double()` **chỉ trả về một con số**
* việc so sánh, diễn giải và phản ứng với giá trị đó **không thuộc API**

Đó chính là cách sử dụng các phương thức cấp thấp: chúng cung cấp dữ liệu để bạn xây dựng logic chiến lược của riêng mình.

---

## Phương thức này làm gì

* Truy vấn **một thuộc tính tài khoản dạng số**
* Thực hiện **một lời gọi bất đồng bộ**
* Trả về **một giá trị kiểu `float`**

Các trường hợp sử dụng phổ biến:

* kiểm tra số dư
* theo dõi vốn chủ sở hữu
* kiểm soát ký quỹ và ký quỹ khả dụng
* kiểm tra các điều kiện quản lý rủi ro


---

## Tóm tắt

* `account_info_double()` là **getter cấp thấp** dùng để lấy các thuộc tính tài khoản dạng số.
* Mỗi lần gọi, phương thức lấy **chính xác một thuộc tính**.
* Phương thức trả về một giá trị **`float` thuần của Python**, có thể dùng ngay.
* Toàn bộ logic ra quyết định nằm ở phía mã gọi phương thức.
