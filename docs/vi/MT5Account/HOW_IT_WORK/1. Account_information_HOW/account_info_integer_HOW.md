## account_info_integer — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **các thuộc tính tài khoản dạng số nguyên** bằng phương thức bất đồng bộ cấp thấp `account_info_integer()`.

Phương thức này dùng để truy vấn các giá trị được MetaTrader biểu diễn dưới dạng số nguyên, chẳng hạn trạng thái cho phép giao dịch, mức đòn bẩy, login tài khoản, chế độ giao dịch và các flag hoặc tham số khác.

Khác với `account_info_double()`, phương thức này luôn trả về **số nguyên (`int`)**.

---

## Chữ ký phương thức

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Điểm chính:**

* Phương thức bất đồng bộ và được gọi bằng `await`.
* `property_id` xác định **thuộc tính dạng số nguyên** của tài khoản cần truy vấn.
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi lời gọi.
* Kết quả được trả về dưới dạng `int` thông thường của Python.

---

## 🧩 Ví dụ mã — Kiểm tra sơ bộ tài khoản trước khi giao dịch

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kiểm tra: tài khoản có được phép giao dịch không
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Tài khoản này đã bị tắt quyền giao dịch")
        return False

    # Kiểm tra: mức đòn bẩy có được cấu hình đúng không
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Cấu hình đòn bẩy không hợp lệ")
        return False

    print(f"[OK] Tài khoản đã sẵn sàng giao dịch (Đòn bẩy: 1:{leverage})")
    return True
```

Trong ví dụ này, `account_info_integer()` cung cấp **flag và tham số** cần thiết để kiểm tra cơ bản xem tài khoản đã sẵn sàng giao dịch hay chưa.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Kiểm tra quyền giao dịch

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Ở đây, phương thức truy vấn một thuộc tính tài khoản dạng số nguyên — một flag cho biết tài khoản có được phép giao dịch hay không.

* phương thức thực hiện lời gọi bất đồng bộ
* giá trị trả về là số nguyên (`int`)

Trong thực tế, giá trị này được dùng như một flag boolean:

* `0` — đã tắt giao dịch
* giá trị khác `0` — được phép giao dịch

Bản thân phương thức **không diễn giải** giá trị này mà chỉ trả về một con số.

---

### 2️⃣ Dùng giá trị trong logic ứng dụng

```python
if not trade_allowed:
    print("[ERROR] Tài khoản này đã bị tắt quyền giao dịch")
    return False
```

Đến đây, logic thông thường của ứng dụng bắt đầu:

* giá trị nhận từ `account_info_integer()` được dùng trong điều kiện
* nếu giao dịch bị tắt, hàm sẽ kết thúc

Quyết định này hoàn toàn **nằm ngoài phạm vi trách nhiệm của API cấp thấp**.

---

### 3️⃣ Kiểm tra đòn bẩy

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Ở đây, method được gọi lần thứ hai nhưng với `property_id` khác.

Lưu ý:

* mỗi lời gọi truy vấn **chính xác một thuộc tính**
* phương thức không cache giá trị
* từng giá trị được lấy riêng biệt

---

### 4️⃣ Thực hiện kiểm tra

```python
if leverage < 1:
    print("[ERROR] Cấu hình đòn bẩy không hợp lệ")
    return False
```

Dùng trực tiếp giá trị nhận được:

* so sánh với ngưỡng dự kiến
* nếu giá trị không hợp lệ, quá trình thực thi sẽ dừng

Tương tự trường hợp trước:

* phương thức không biết mức đòn bẩy nào được xem là chấp nhận được
* việc diễn giải giá trị thuộc trách nhiệm của mã gọi phương thức

---

## Tóm tắt

Trong ví dụ này, `account_info_integer()` được dùng làm nguồn cung cấp các tham số tài khoản dạng số nguyên.

Phương thức được gọi nhiều lần với các `property_id` khác nhau; toàn bộ logic ra quyết định được xây dựng dựa trên những giá trị trả về.

Cách làm này giúp:

* tách riêng việc lấy dữ liệu và diễn giải dữ liệu
* tái sử dụng API cấp thấp trong nhiều chiến lược khác nhau
* chủ động kiểm soát hành vi của logic giao dịch
