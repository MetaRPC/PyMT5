## symbol_select — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbol_select()` để **quản lý nội dung Market Watch** — thêm hoặc xóa mã giao dịch.

Ví dụ thực hiện một tác vụ thực tế: xóa khỏi Market Watch mọi mã giao dịch không nằm trong danh sách đã định trước.

---

## Chữ ký phương thức

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `symbol` — tên mã giao dịch
* `select=True` thêm mã giao dịch vào Market Watch
* `select=False` xóa mã giao dịch khỏi Market Watch
* Phương thức trả về kết quả thao tác

---

## 🧩 Ví dụ mã — Dọn dẹp Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Đã xóa: {symbol}")

    print(f"Đã xóa {len(removed)} mã giao dịch khỏi Market Watch")
    return removed
```

Ví dụ này minh họa cách dùng `symbol_select()` trong thực tế để quản lý danh sách mã giao dịch hiển thị.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy số lượng mã giao dịch đã chọn

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Ở bước này:

* truy vấn số lượng mã giao dịch trong Market Watch
* dùng giá trị này làm giới hạn vòng lặp

---

### 2️⃣ Duyệt mã giao dịch theo chỉ số

```python
for i in range(total):
```

Đoạn mã lần lượt duyệt qua tất cả mã giao dịch hiện có trong Market Watch.

---

### 3️⃣ Lấy tên mã giao dịch

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Ở bước này:

* lấy tên mã giao dịch theo chỉ số
* dùng tên này để quyết định có xóa mã giao dịch hay không

---

### 4️⃣ Xóa mã giao dịch khỏi Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Nếu mã giao dịch không có trong danh sách `keep_symbols`:

* gọi `symbol_select()` với `select=False`
* gửi lệnh tới terminal để xóa mã giao dịch khỏi Market Watch

---

### 5️⃣ Kiểm tra kết quả thao tác

```python
if data.success:
```

Phương thức trả về object có flag `success`:

* `True` — thao tác hoàn tất thành công
* `False` — thao tác không hoàn tất

Mã ứng dụng quyết định cách diễn giải kết quả.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbol_select()`**:

* thêm hoặc xóa mã giao dịch khỏi Market Watch
* thực hiện một thao tác cụ thể
* trả về kết quả thao tác

**`cleanup_market_watch()`**:

* xác định những mã giao dịch cần giữ lại
* quản lý việc duyệt danh sách
* quyết định mã giao dịch cần xóa
* tổng hợp kết quả

---

## Tóm tắt

Ví dụ này minh họa quy trình quản lý trạng thái thông qua API cấp thấp:

> **lấy trạng thái hiện tại → đưa ra quyết định → thay đổi trạng thái → kiểm tra kết quả**

Phương thức `symbol_select()` thực hiện một thao tác đơn lẻ để thêm hoặc xóa mã giao dịch; toàn bộ logic quản lý Market Watch được triển khai ở phía mã ứng dụng.
