## symbol_is_synchronized — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbol_is_synchronized()` để xác định **mã giao dịch đã sẵn sàng sử dụng hay chưa**, đồng thời dựa vào đó triển khai việc chờ mã giao dịch đồng bộ với máy chủ.

mã giao dịch được đồng bộ nghĩa là:

* terminal đã tải dữ liệu của công cụ giao dịch
* có thể lấy báo giá, phiên giao dịch và tick của mã giao dịch

Trước khi đồng bộ hoàn tất, nhiều phương thức thị trường có thể trả về dữ liệu trống hoặc không chính xác.

---

## Chữ ký phương thức

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `symbol` — tên mã giao dịch
* Phương thức trả về object chứa flag đồng bộ
* Phương thức không khởi động quá trình đồng bộ mà chỉ báo trạng thái hiện tại

---

## 🧩 Ví dụ mã — Chờ mã giao dịch đồng bộ

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} đã được đồng bộ")
        return True

    print(f"Đang chọn {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} đã đồng bộ sau {attempt + 1} lần thử")
            return True

        print(f"Lần thử {attempt + 1}/{max_retries}: vẫn đang chờ...")

    print(f"Không thể đồng bộ {symbol} sau {max_retries} lần thử")
    return False
```

Ví dụ này minh họa quy trình thường dùng: **kiểm tra → khởi tạo → chờ → kiểm tra lại**.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Kiểm tra trạng thái đồng bộ hiện tại

```python
result = await account.symbol_is_synchronized(symbol)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* máy chủ cho biết mã giao dịch đã được đồng bộ hay chưa
* kết quả nằm trong trường `result.synchronized`

Nếu giá trị là `True`, không cần thực hiện thêm thao tác nào.

---

### 2️⃣ Chọn mã giao dịch trong terminal

```python
await account.symbol_select(symbol, True)
```

Nếu mã giao dịch chưa được đồng bộ:

* mã giao dịch được chọn cưỡng bức (thêm vào Market Watch)
* thao tác này khởi động quá trình tải dữ liệu cho mã giao dịch

Lưu ý: quá trình đồng bộ không diễn ra ngay lập tức.

---

### 3️⃣ Chờ và kiểm tra lặp lại

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Thời gian chờ tăng dần theo mỗi lần thử:

* lần thử đầu tiên — sau 0,5 giây
* các lần sau sẽ chờ lâu hơn dần

Nhờ vậy, máy chủ có thời gian tải dữ liệu hoàn tất.

---

### 4️⃣ Kiểm tra lại sau khi chờ

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Sau mỗi lần tạm dừng:

* kiểm tra trạng thái được thực hiện lại
* nếu đã đồng bộ xong, hàm trả về `True`

---

### 5️⃣ Xử lý khi đồng bộ thất bại

```python
print(f"Không thể đồng bộ {symbol} sau {max_retries} lần thử")
return False
```

Nếu mã giao dịch vẫn chưa được đồng bộ sau tất cả lần thử:

* mã giao dịch được xem là không khả dụng
* không tiếp tục thao tác với mã giao dịch đó

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbol_is_synchronized()`**:

* báo trạng thái đồng bộ hiện tại của mã giao dịch
* không khởi động quá trình tải dữ liệu
* không chờ quá trình đồng bộ hoàn tất

**`ensure_symbol_synchronized()`**:

* quyết định cần làm gì khi mã giao dịch chưa được đồng bộ
* khởi tạo việc chọn mã giao dịch
* thực hiện chờ và thử lại
* đưa ra quyết định cuối cùng

---

## Tóm tắt

Ví dụ này minh họa quy trình thường dùng khi làm việc với trạng thái trong API cấp thấp:

> **kiểm tra trạng thái → thực hiện thao tác → kiểm tra lại → đưa ra quyết định**

Phương thức `symbol_is_synchronized()` chỉ cung cấp thông tin về trạng thái hiện tại; toàn bộ logic chờ và quản lý quá trình đồng bộ được triển khai ở phía mã ứng dụng.
