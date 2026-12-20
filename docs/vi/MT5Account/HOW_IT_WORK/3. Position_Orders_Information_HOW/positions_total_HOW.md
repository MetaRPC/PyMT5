## positions_total — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `positions_total()` để lấy **số vị thế đang mở hiện tại** trong tài khoản và so sánh với giá trị mục tiêu đã chỉ định.

Tình huống này thường gặp trong quản lý rủi ro và kiểm soát trạng thái giao dịch:

* giới hạn số vị thế tối đa
* duy trì số lượng giao dịch theo yêu cầu
* kiểm soát tình trạng quá tải của tài khoản

Phương thức chỉ được dùng làm nguồn cung cấp trạng thái thực tế.

---

## Chữ ký phương thức

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ và được gọi bằng `await`
* không nhận bộ lọc hoặc tham số nào
* chỉ trả về **số lượng vị thế đang mở**
* không thực hiện kiểm tra hoặc so sánh

---

## 🧩 Ví dụ mã — So sánh số vị thế với giá trị mục tiêu

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Đúng bằng mục tiêu: {current} vị thế")
    elif difference > 0:
        print(f"[INFO] Cao hơn mục tiêu {abs(difference)} vị thế ({current}/{target_positions})")
    else:
        print(f"[INFO] Thấp hơn mục tiêu {abs(difference)} vị thế ({current}/{target_positions})")

    return result
```

Ví dụ này minh họa cách kiểm tra trạng thái giao dịch dựa trên giới hạn đã chỉ định.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy số vị thế hiện tại

```python
data = await account.positions_total()
current = data.total_positions
```

Ở bước này:

* một request bất đồng bộ được gửi
* máy chủ trả về số lượng vị thế **đang mở**
* không truyền thêm thông tin nào khác

Phương thức trả về trạng thái hiện tại, không phải lịch sử.

---

### 2️⃣ So sánh với giá trị mục tiêu

```python
difference = current - target_positions
```

Logic của ứng dụng bắt đầu từ đây:

* tính độ lệch so với giá trị mục tiêu
* giá trị dương nghĩa là vượt giới hạn
* giá trị âm nghĩa là số vị thế chưa đủ

---

### 3️⃣ Tạo trạng thái

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Trạng thái do ứng dụng tự định nghĩa:

* `exact` — số lượng hiện tại đúng bằng mục tiêu
* `above` — số vị thế nhiều hơn yêu cầu
* `below` — số vị thế ít hơn yêu cầu

API không diễn giải kết quả.

---

### 4️⃣ Phản ứng với kết quả

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Ở bước này:

* đưa ra quyết định
* ghi log
* nếu cần, có thể đặt logic giao dịch tại đây (đóng/mở vị thế)

---

### 5️⃣ Trả về kết quả tổng hợp

```python
return result
```

Hàm trả về cấu trúc chứa trạng thái đã được diễn giải.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`positions_total()`**:

* chỉ trả về số lượng vị thế đang mở
* không biết "mục tiêu" hoặc "giới hạn" có ý nghĩa gì
* không đưa ra quyết định

**User code**:

* đặt giá trị mục tiêu
* so sánh trạng thái hiện tại với mục tiêu
* diễn giải kết quả
* thực hiện hành động tiếp theo

---

## Tóm tắt

Ví dụ này minh họa quy trình kiểm soát trạng thái đơn giản nhưng quan trọng:

> **lấy giá trị hiện tại → so sánh với mục tiêu → đưa ra quyết định**

Phương thức `positions_total()` cung cấp trạng thái thực tế của tài khoản; toàn bộ logic kiểm soát và quản lý được triển khai ở phía ứng dụng.
