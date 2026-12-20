## symbol_exist — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách kiểm tra **một mã giao dịch có tồn tại trong terminal hay không** bằng phương thức bất đồng bộ cấp thấp `symbol_exist()`.

Phương thức này dùng để xác thực dữ liệu đầu vào cơ bản: trước khi đăng ký theo dõi, giao dịch hoặc tải tham số mã giao dịch.

Phương thức chỉ trả lời một câu hỏi:

> *Terminal có nhận diện mã giao dịch mang tên này không?*

---

## Chữ ký phương thức

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `symbol` — tên mã giao dịch dưới dạng chuỗi (ví dụ: `"EURUSD"`)
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Phương thức trả về một object chứa thông tin về sự tồn tại của mã giao dịch

---

## 🧩 Ví dụ mã — Kiểm tra nhiều mã giao dịch

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'tồn tại' if exists else 'không tìm thấy'}")

    return results
```

Trong ví dụ này, `symbol_exist()` được dùng để kiểm tra lần lượt danh sách mã giao dịch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Duyệt danh sách mã giao dịch

```python
for symbol in symbols:
```

Hàm duyệt qua danh sách chuỗi, trong đó mỗi chuỗi là tên một mã giao dịch.

Việc kiểm tra được thực hiện **lần lượt**, riêng cho từng mã giao dịch.

---

### 2️⃣ Kiểm tra mã giao dịch có tồn tại không

```python
data = await account.symbol_exist(symbol=symbol)
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

* Tên mã giao dịch được truyền vào phương thức
* Terminal kiểm tra xem có nhận diện mã giao dịch đó hay không
* Kết quả được trả về dưới dạng response object

Nếu không tìm thấy mã giao dịch, phương thức không phát sinh lỗi; thông tin này được trả về trong dữ liệu response.

---

### 3️⃣ Lấy kết quả kiểm tra

```python
results[symbol] = data.exists
```

Response object có trường `exists`.

* `True` — mã giao dịch tồn tại
* `False` — không tìm thấy mã giao dịch

Chỉ thông tin này được lưu vào dictionary, không kèm dữ liệu bổ sung về mã giao dịch.

---

### 4️⃣ Xử lý kết quả

```python
for symbol, exists in results.items():
```

Sau khi hoàn tất mọi lần kiểm tra, các kết quả được xử lý riêng.

Việc này giúp:

* Thu thập dữ liệu trước
* Sau đó đưa ra quyết định hoặc hiển thị thông tin

---

### 5️⃣ Hiển thị thông tin

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'tồn tại' if exists else 'không tìm thấy'}")
```

Ở đây sử dụng logic ứng dụng thông thường:

* Tạo trạng thái dễ đọc
* Hiển thị tên mã giao dịch và kết quả kiểm tra

Đoạn mã này không ảnh hưởng đến quá trình kiểm tra; nó chỉ giúp hiển thị kết quả thuận tiện hơn.

---

## Tóm tắt

Trong ví dụ này, `symbol_exist()` được dùng như một cách đơn giản để xác minh tên mã giao dịch có hợp lệ hay không.

Phương thức được gọi riêng cho từng mã giao dịch và trả về thông tin mã giao dịch có tồn tại hay không; toàn bộ logic xử lý kết quả nằm ở phía mã gọi phương thức.
