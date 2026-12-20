## symbol_params_many — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbol_params_many()` để lấy **tham số của tất cả mã giao dịch** bằng cách phân trang.

Phương thức `symbol_params_many()` được thiết kế để lấy thông tin hàng loạt cho nhiều mã giao dịch trong một lần. Vì số lượng mã giao dịch có thể lớn, API sử dụng **phân trang**.

---

## Chữ ký phương thức

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* Tham số request được truyền qua object `SymbolParamsManyRequest`
* Thiết lập phân trang được chỉ định trong request
* Mỗi lần gọi, phương thức trả về một trang dữ liệu

---

## 🧩 Ví dụ mã — Duyệt qua tất cả các trang

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Trang {page_number}: Đã lấy {len(data.symbol_infos)} mã giao dịch")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Tổng số mã giao dịch đã lấy: {len(all_symbols)}")
    return all_symbols
```

Trong ví dụ này, phương thức `symbol_params_many()` được gọi trong vòng lặp để lần lượt lấy tất cả các trang.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Khởi tạo tham số phân trang

```python
page_number = 0
items_per_page = 100
```

* `page_number` xác định số trang (bắt đầu từ `0`)
* `items_per_page` xác định số mã giao dịch tối đa trên mỗi trang

Người dùng chọn kích thước trang dựa trên sự cân bằng giữa tốc độ và lượng dữ liệu.

---

### 2️⃣ Tạo request

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Ở mỗi lượt lặp:

* tạo một request object mới
* thiết lập các tham số của trang hiện tại cho object đó

Phương thức không lưu trạng thái phân trang; toàn bộ việc quản lý trang do mã ứng dụng đảm nhiệm.

---

### 3️⃣ Lấy một trang dữ liệu

```python
data = await account.symbol_params_many(request)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* máy chủ trả về một trang mã giao dịch
* response chứa:

  * danh sách tham số mã giao dịch của trang hiện tại
  * tổng số mã giao dịch (`symbols_total`)

---

### 4️⃣ Gom kết quả

```python
all_symbols.extend(data.symbol_infos)
```

Dữ liệu vừa lấy được thêm vào danh sách tổng.

API không tự động gom các trang; mã ứng dụng thực hiện việc này.

---

### 5️⃣ Điều kiện thoát vòng lặp

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Vòng lặp kết thúc khi:

* số mã giao dịch đã gom đạt đến tổng số mã giao dịch

---

```python
if len(data.symbol_infos) == 0:
    break
```

Kiểm tra an toàn bổ sung:

* nếu máy chủ trả về trang rỗng
* không cần gửi thêm request

---

### 6️⃣ Chuyển sang trang tiếp theo

```python
page_number += 1
```

Sau khi xử lý trang hiện tại, số trang được tăng lên và vòng lặp tiếp tục.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbol_params_many()`**:

* trả về một trang tham số mã giao dịch
* báo tổng số mã giao dịch
* không quản lý việc phân trang
* không gom dữ liệu

**`get_all_symbols()`**:

* quản lý số trang
* gom kết quả
* xác định điều kiện kết thúc
* tạo danh sách cuối cùng

---

## Tóm tắt

Ví dụ này minh họa quy trình tiêu chuẩn khi làm việc với các phương thức cấp thấp có phân trang:

> **yêu cầu một trang → xử lý dữ liệu → kiểm tra điều kiện → yêu cầu trang tiếp theo**

Phương thức `symbol_params_many()` cho phép truy cập dữ liệu theo từng trang; toàn bộ logic duyệt và gom dữ liệu được triển khai ở phía mã ứng dụng.
