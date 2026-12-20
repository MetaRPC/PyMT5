## symbol_info_string — Cách hoạt động (SYMBOL_PATH)

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbol_info_string()` để lấy thuộc tính dạng chuỗi của mã giao dịch và phân tích chuỗi đó trong mã ứng dụng.

Ví dụ sử dụng thuộc tính `SYMBOL_PATH`, mô tả vị trí của mã giao dịch trong cây phân cấp Market Watch của terminal MetaTrader.

---

## Chữ ký phương thức

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `symbol` — tên mã giao dịch
* `property` xác định thuộc tính chuỗi của mã giao dịch cần lấy
* Phương thức trả về object chứa giá trị thuộc tính dạng chuỗi

---

## 🧩 Ví dụ mã — Lấy và phân tích đường dẫn mã giao dịch

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Đường dẫn mã giao dịch: {path}")
print(f"Cây phân cấp: {' > '.join(folders)}")
```

Trong ví dụ này, phương thức `symbol_info_string()` được dùng để lấy đường dẫn mã giao dịch, sau đó chuỗi được tách thành các cấp riêng biệt.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Truy vấn thuộc tính chuỗi của mã giao dịch

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* tên mã giao dịch và loại thuộc tính chuỗi được gửi tới terminal
* phương thức trả về một response object

Bản thân phương thức không diễn giải giá trị mà chỉ trả về chuỗi tương ứng với mã giao dịch.

---

### 2️⃣ Trích xuất giá trị

```python
path = result.value
```

Ở đây:

* `result.value` — chuỗi Python thông thường
* ví dụ về giá trị:

```
Forex\\Majors\\EURUSD
```

Sau dòng này, API đã hoàn tất công việc; các bước tiếp theo chỉ sử dụng giá trị cục bộ.

---

### 3️⃣ Tách chuỗi thành các cấp

```python
folders = path.split("\\")
```

Ký tự phân tách các cấp là `\\`.

Kết quả là một danh sách chuỗi:

```python
["Forex", "Majors", "EURUSD"]
```

Việc phân tích chuỗi được thực hiện hoàn toàn ở phía mã ứng dụng.

---

### 4️⃣ Trình bày để dễ đọc

```python
print(f"Cây phân cấp: {' > '.join(folders)}")
```

Bước này không liên quan đến API.

Nó chỉ nhằm mục đích:

* hiển thị cây phân cấp
* debug
* xuất thông tin ra giao diện

---

## Ý nghĩa của SYMBOL_PATH

`SYMBOL_PATH` là chuỗi mô tả **vị trí của mã giao dịch trong cây Market Watch** của terminal MetaTrader.

Phần tử cuối cùng trong đường dẫn luôn là tên mã giao dịch; các phần tử trước đó là những nhóm chứa mã giao dịch.

For example:

```
Forex\\Majors\\EURUSD
```

nghĩa là:

> mã giao dịch `EURUSD` nằm trong nhóm `Majors`, thuộc nhóm `Forex`

---

## Lưu ý quan trọng

Cấu trúc `SYMBOL_PATH`:

* không được chuẩn hóa
* có thể khác nhau giữa các broker
* có thể có độ sâu phân cấp khác nhau

Vì vậy, hãy xem đường dẫn này là **metadata mang tính mô tả**, không phải định dạng cố định.

---

## Tóm tắt

Trong ví dụ này, `symbol_info_string()` được dùng để lấy thuộc tính chuỗi của mã giao dịch rồi phân tích trong mã ứng dụng.

Phương thức trả về chuỗi mà không diễn giải; toàn bộ logic phân tích và sử dụng giá trị do ứng dụng đảm nhiệm.
