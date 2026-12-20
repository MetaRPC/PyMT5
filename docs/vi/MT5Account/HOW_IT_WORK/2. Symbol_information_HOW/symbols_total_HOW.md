## symbols_total — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `symbols_total()` để lấy **số lượng mã giao dịch** và dựa vào đó tính mức sử dụng Market Watch.

Phương thức `symbols_total()` chỉ trả về một giá trị số — tổng số mã giao dịch. Mọi phân tích và diễn giải đều được thực hiện ở phía mã ứng dụng.

---

## Chữ ký phương thức

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `selected_only=True` — chỉ đếm mã giao dịch trong Market Watch
* `selected_only=False` — đếm tất cả mã giao dịch khả dụng trên máy chủ
* Phương thức trả về object có giá trị số trong trường `total`

---

## 🧩 Ví dụ mã — Tính mức sử dụng Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Mức sử dụng Market Watch:")
    print(f"  Đang dùng {used}/{total} mã giao dịch ({usage_pct:.1f}%)")

    return result
```

Trong ví dụ này, phương thức được gọi hai lần với các tham số khác nhau để so sánh tổng số mã giao dịch với số mã giao dịch đã thêm vào Market Watch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy tổng số mã giao dịch

```python
all_data = await account.symbols_total(selected_only=False)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* máy chủ trả về số lượng tất cả mã giao dịch khả dụng trên nền tảng
* giá trị nằm trong trường `all_data.total`

---

### 2️⃣ Đếm số mã giao dịch trong Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Ở đây phương thức được gọi lại nhưng với phạm vi dữ liệu khác:

* chỉ đếm các mã giao dịch đã thêm vào Market Watch
* kết quả cũng được trả về trong trường `mw_data.total`

---

### 3️⃣ Trích xuất giá trị dạng số

```python
total = all_data.total
used = mw_data.total
```

Ở bước này:

* không gọi API nữa
* tiếp tục xử lý các con số bằng Python như thông thường

---

### 4️⃣ Tính tỷ lệ sử dụng

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Mã ứng dụng:

* tránh phép chia cho 0
* tính tỷ lệ phần trăm mã giao dịch đã thêm vào Market Watch

---

### 5️⃣ Tạo kết quả

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Phương thức `symbols_total()` chỉ trả về một con số; cấu trúc kết quả được tạo hoàn toàn ở phía ứng dụng.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbols_total()`**:

* trả về số lượng mã giao dịch
* không so sánh các giá trị
* không tính tỷ lệ phần trăm
* không đưa ra kết luận

**`calculate_mw_usage()`**:

* gọi phương thức với các tham số khác nhau
* so sánh kết quả
* thực hiện phép tính
* tổng hợp số liệu thống kê

---

## Tóm tắt

Ví dụ này minh họa quy trình đơn giản nhưng quan trọng khi làm việc với API cấp thấp:

> **lấy giá trị dạng số → thực hiện phép tính → diễn giải kết quả**

Phương thức `symbols_total()` cung cấp dữ liệu cơ bản; mọi phân tích và kết luận đều thuộc về phía mã ứng dụng.
