## market_book_release — Cách hoạt động

---

## 📌 Tổng quan

Phương thức `market_book_release()` được thiết kế để **chủ động kết thúc việc sử dụng Độ sâu thị trường (DOM)** của một mã giao dịch.

Phương thức không dùng để lấy dữ liệu hoặc phân tích thị trường mà để **quản lý đúng vòng đời DOM như một tài nguyên**.

Phải luôn gọi phương thức này **khi đã hoàn tất làm việc với sổ lệnh**.

---

## Vì sao cần market_book_release

DOM **không phải request dùng một lần** mà là tài nguyên đang hoạt động:

* được mở bằng cách gọi `market_book_add()`
* được máy chủ và terminal duy trì
* tiêu tốn tài nguyên
* tồn tại trong một khoảng thời gian

`market_book_release()` dùng để **chủ động báo cho hệ thống** rằng:

> "Không cần sổ lệnh này nữa, có thể giải phóng tài nguyên"

Nếu không gọi phương thức này, DOM vẫn được xem là đang hoạt động.

---

## Chữ ký phương thức

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ
* hoạt động trên kết nối đã được thiết lập
* không trả về dữ liệu thị trường
* không đóng kết nối tới máy chủ

---

## 🧩 Ví dụ mã — Đảm bảo hủy đăng ký bằng context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Không thể đăng ký theo dõi DOM của {symbol}")

        print(f"[SUBSCRIBED] Đã đăng ký theo dõi DOM của {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] Đã giải phóng DOM của {symbol}")
```

Ví dụ này minh họa cách sử dụng đúng `market_book_release()`.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Mở DOM

```python
await account.market_book_add(symbol)
```

DOM được chuyển sang trạng thái hoạt động:

* terminal bắt đầu duy trì sổ lệnh
* có thể lấy dữ liệu qua `market_book_get()`

---

### 2️⃣ Làm việc với sổ lệnh bên trong context

```python
yield
```

Trong block này:

* DOM được đảm bảo luôn mở
* bạn có thể an toàn truy vấn trạng thái DOM
* mã ứng dụng có thể kết thúc theo bất kỳ cách nào

---

### 3️⃣ Tự động hủy đăng ký

```python
await account.market_book_release(symbol)
```

Đoạn mã này **luôn được thực thi**:

* khi thoát bình thường
* khi gặp `return`
* khi phát sinh exception

Đây là cơ chế quan trọng bảo đảm tài nguyên được giải phóng đúng cách.

---

## market_book_release làm gì và KHÔNG làm gì

**Có thực hiện:**

* đóng DOM của mã giao dịch
* giải phóng tài nguyên trên terminal và máy chủ
* kết thúc đăng ký theo dõi sổ lệnh

**Không thực hiện:**

* không đóng kết nối
* không kết thúc phiên giao dịch
* không ảnh hưởng đến mã giao dịch khác
* không trả về dữ liệu

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`market_book_release()`**:

* quản lý vòng đời DOM
* kết thúc việc sử dụng tài nguyên

**User code**:

* quyết định khi nào không cần DOM nữa
* đảm bảo gọi phương thức giải phóng
* xác định cách tổ chức mã (try/finally, context manager, v.v.)

---

## Tóm tắt

Phương thức `market_book_release()` được tạo ra với một mục đích cụ thể:

> **chủ động và an toàn kết thúc việc sử dụng sổ lệnh**

Đây không phải thao tác tùy chọn mà cần được xem là **bước bắt buộc** khi làm việc với DOM.

Quy trình sử dụng đúng:

> **mở DOM → sử dụng → luôn giải phóng tài nguyên**
