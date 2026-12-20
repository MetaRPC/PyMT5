## symbol_info_integer — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **các thuộc tính dạng số nguyên của mã giao dịch** bằng phương thức bất đồng bộ cấp thấp `symbol_info_integer()`.

Phương thức này dùng để đọc các tham số mã giao dịch được MetaTrader biểu diễn dưới dạng số nguyên, chẳng hạn số chữ số thập phân, spread, chế độ giao dịch và các đặc tính dạng số khác.

Mỗi lần gọi phương thức sẽ truy vấn **một thuộc tính số nguyên cụ thể của một mã giao dịch**.

---

## Chữ ký phương thức

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `symbol` — tên mã giao dịch (ví dụ: `"EURUSD"`)
* `property` xác định **thuộc tính số nguyên của mã giao dịch** cần lấy
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Phương thức trả về object chứa giá trị thuộc tính số nguyên

---

## 🧩 Ví dụ mã — Lấy số chữ số thập phân và spread

```python
# Lấy số chữ số thập phân
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Số chữ số thập phân: {result.value}")

# Lấy spread tính bằng point
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} điểm")
```

Trong ví dụ này, `symbol_info_integer()` được dùng để lấy các tham số ảnh hưởng trực tiếp đến phép tính giá và điều kiện giao dịch của mã giao dịch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Truy vấn số chữ số thập phân

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

* Tên mã giao dịch được truyền vào phương thức
* Đối số thứ hai xác định loại thuộc tính số nguyên (`SYMBOL_DIGITS`)
* Terminal trả về response object chứa kết quả

Giá trị dạng số nằm trong trường `result.value`.

---

### 2️⃣ Sử dụng giá trị đã lấy

```python
print(f"Số chữ số thập phân: {result.value}")
```

* `result.value` — số chữ số thập phân
* Kiểu dữ liệu — `int`
* Có thể dùng trực tiếp giá trị này trong các phép tính giá

Ở bước này không phát sinh thêm lời gọi API.

---

### 3️⃣ Truy vấn spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Phương thức được gọi lại cho cùng mã giao dịch nhưng với thuộc tính khác.

Lưu ý:

* Mỗi lần gọi chỉ lấy **chính xác một thuộc tính**
* Các giá trị không được tự động cache
* Mỗi thuộc tính cần một lời gọi riêng

---

### 4️⃣ Sử dụng giá trị spread

```python
print(f"Spread: {spread_result.value} điểm")
```

* `spread_result.value` — spread tính bằng point
* Giá trị có kiểu số nguyên
* Được dùng trực tiếp, không cần chuyển đổi

---

## Tóm tắt

Trong ví dụ này, `symbol_info_integer()` được dùng làm nguồn cung cấp các tham số số nguyên của mã giao dịch.

Phương thức được gọi riêng cho từng thuộc tính cần lấy; toàn bộ logic sử dụng các giá trị nhận được nằm ở phía mã gọi phương thức.
